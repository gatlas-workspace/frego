/**
 * 5a · Khám phá (V32-KhamPha, 5a1–5a3 V32-KhamPhaDeXuat / GanDay / HayDen, 5b V32-KhamPhaQuan, 5c V32-KhamPhaDiaDiem,
 * 5f V32-KhamPhaViTri, 5g V32-KhamPhaDongY, 5h V32-KhamPhaLuotDung).
 * Bản đồ + lớp ô lục giác (chỉ ô trong khung nhìn) + vòng 1 km + ghim 3 kiểu; tấm "Quanh đây" 3 tab; tấm chi tiết quán /
 * địa điểm thay nội dung ngay khi bấm ghim khác. Dữ liệu: `createExploreService` (DEMO hoặc Supabase).
 * Ẩn vì chờ phần sau: nút "Bạn bè" (5h, luồng Rủ bạn M9), vé "Quà riêng" (G08). "Cả khi chạy nền" không làm (không quyền nền).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EXPLORE_FILTERS,
  formatNumber,
  isZoomedOut,
  nearSummary,
  NEARBY_RADIUS_M,
  type Bounds,
  type ExploreFilter,
  type ExploreRowTab,
} from '@frego/core';
import { BackButton, Button, FilterChip, StateView, T, Toast, useToast } from '@/components/ui';
import { ConsentDialog } from '@/components/explore/ConsentDialog';
import { useOpenedCells } from '@/components/explore/cellStore';
import { ExploreMap } from '@/components/explore/ExploreMap';
import { ExploreRowItem } from '@/components/explore/ExploreRowItem';
import { ExploreSheet } from '@/components/explore/ExploreSheet';
import { LocationCard } from '@/components/explore/LocationCard';
import { DistanceBadge, MapCardButton, MapIconButton } from '@/components/explore/MapButtons';
import type { ExploreMapHandle, ExploreSelected } from '@/components/explore/mapTypes';
import { PlaceDetail } from '@/components/explore/PlaceDetail';
import { EXPLORE_QK, Q1_CENTER, useExplore } from '@/components/explore/useExplore';
import { useExploreLocation } from '@/components/explore/useExploreLocation';
import { useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, layout } from '@/theme/tokens';

/** Đã hỏi đồng ý ghi khám phá (5g) trên máy này: chỉ hỏi một lần, sau đó đổi ở Bản đồ khám phá (5e). */
const ASKED_KEY = 'frego.explore.consentAsked.v1';
/** Tấm "Quanh đây" cao 500 trên bảng 390×844. */
const NEAR_SHEET_H = 500;

type SheetTab = Extract<ExploreRowTab, 'suggest' | 'recent' | 'frequent'>;
const TABS: { key: SheetTab; label: string; caption: string; empty: string }[] = [
  {
    key: 'suggest',
    label: 'Đề xuất',
    caption: 'Nơi trong vòng 1 km bạn chưa thêm · thả tim để thêm vào bản đồ của bạn',
    empty: 'Bạn đã thêm mọi nơi trong vòng 1 km. Kéo bản đồ sang khu khác để xem thêm.',
  },
  {
    key: 'recent',
    label: 'Gần đây',
    caption: 'Nơi bạn vừa thêm vào bản đồ, mới nhất trước',
    empty: 'Chưa có nơi nào. Thả tim ở tab Đề xuất để thêm vào bản đồ của bạn.',
  },
  { key: 'frequent', label: 'Hay đến', caption: 'Nơi bạn đến nhiều nhất, tính từ chuyến đặt qua Frego', empty: 'Chưa có nơi nào bạn đã đến.' },
];

const boundsKey = (b: Bounds | null) => (b ? [b.north, b.south, b.east, b.west].map((x) => x.toFixed(4)).join(',') : '');

export default function KhamPhaScreen() {
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  // Bảng: thanh trên cách đỉnh 52 (vùng trạng thái 48 + 4), khối dưới cách thanh điều hướng 40.
  const top = Math.max(insets.top + 4, layout.headerTop + 4);
  const ex = useExplore();
  const qc = useQueryClient();
  const { start } = useTripFlow();
  const { guest } = useApi();
  const toast = useToast();
  const mapRef = useRef<ExploreMapHandle>(null);
  const sheetTitleId = useId();
  const detailTitleId = useId();

  const [filter, setFilter] = useState<ExploreFilter>('all');
  const [fogOn, setFogOn] = useState(true);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [nearOpen, setNearOpen] = useState(false);
  const [tab, setTab] = useState<SheetTab>('suggest');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [detailSwap, setDetailSwap] = useState(false);
  const [skipLocation, setSkipLocation] = useState(false);
  const [askConsent, setAskConsent] = useState(false);
  const [recentNew, setRecentNew] = useState<string[]>([]);
  const [pop, setPop] = useState<{ ref: string; n: number }>({ ref: '', n: 0 });
  const [booking, setBooking] = useState(false);
  const [detailH, setDetailH] = useState(0);

  const settings = useQuery({ queryKey: [EXPLORE_QK, 'settings'], queryFn: () => ex.settings() });
  const tracking = !!settings.data?.tracking;
  const loc = useExploreLocation(tracking);
  const me = loc.me;
  const opened = useOpenedCells();

  const zoomedOut = bounds ? isZoomedOut(bounds) : false;
  const pins = useQuery({
    queryKey: [EXPLORE_QK, 'pins', boundsKey(bounds), filter],
    queryFn: () => ex.pins(bounds!, filter),
    enabled: !!bounds && !zoomedOut,
    placeholderData: keepPreviousData,
  });
  const pinList = useMemo(() => (zoomedOut ? [] : (pins.data ?? [])), [pins.data, zoomedOut]);

  const nearKey = me ? `${me.lat.toFixed(4)},${me.lng.toFixed(4)}` : boundsKey(bounds);
  const center = me ?? (bounds ? { lat: (bounds.north + bounds.south) / 2, lng: (bounds.east + bounds.west) / 2 } : Q1_CENTER);
  const rows = useQuery({
    queryKey: [EXPLORE_QK, 'rows', tab, nearKey],
    queryFn: () => ex.rows(tab, { near: center }),
    enabled: nearOpen,
  });
  const detail = useQuery({
    queryKey: [EXPLORE_QK, 'detail', selectedRef, me ? nearKey : 'none'],
    queryFn: () => ex.detail(selectedRef!, me),
    enabled: !!selectedRef,
    placeholderData: keepPreviousData,
  });

  // 5g: hỏi một lần khi đã có quyền vị trí mà chưa bật ghi khám phá.
  const maybeAskConsent = useCallback(async () => {
    const asked = await AsyncStorage.getItem(ASKED_KEY).catch(() => '1');
    if (!asked && settings.data && !settings.data.tracking) setAskConsent(true);
  }, [settings.data]);
  useEffect(() => {
    if (loc.status === 'granted') void maybeAskConsent();
  }, [loc.status, maybeAskConsent]);

  // Có vị trí lần đầu: đưa bản đồ về quanh bạn.
  const centered = useRef(false);
  useEffect(() => {
    if (me && !centered.current) {
      centered.current = true;
      mapRef.current?.focus(me);
    }
  }, [me]);

  const consent = useMutation({
    mutationFn: (tracking: boolean) => ex.updateSettings({ tracking }),
    onSettled: () => {
      AsyncStorage.setItem(ASKED_KEY, '1').catch(() => {});
      setAskConsent(false);
      qc.invalidateQueries({ queryKey: [EXPLORE_QK] });
    },
  });

  const like = useMutation({
    mutationFn: async ({ ref, liked }: { ref: string; liked: boolean; name: string }) => {
      if (liked) await ex.unlike(ref);
      else await ex.like(ref);
    },
    onSuccess: (_, v) => {
      if (v.liked) {
        setRecentNew((r) => r.filter((x) => x !== v.ref));
        toast.show(`Đã bỏ ${v.name} khỏi bản đồ của bạn`);
      } else {
        setRecentNew((r) => [v.ref, ...r.filter((x) => x !== v.ref)]);
        setPop((p) => ({ ref: v.ref, n: p.n + 1 }));
        toast.show(`Đã thêm ${v.name} vào bản đồ của bạn · xem ở tab Gần đây`);
      }
    },
    onError: () => toast.show('Chưa lưu được. Kiểm tra kết nối rồi thử lại.'),
    onSettled: () => qc.invalidateQueries({ queryKey: [EXPLORE_QK] }),
  });

  const sheetH = Math.min(NEAR_SHEET_H, Math.round(winH * 0.62));
  const openNear = () => {
    setSelectedRef(null);
    setNearOpen(true);
    if (me) mapRef.current?.focus(me, sheetH);
  };
  const closeNear = () => setNearOpen(false);
  const openPlace = (ref: string) => {
    setDetailSwap(!!selectedRef);
    setNearOpen(false);
    setSelectedRef(ref);
  };
  const closeDetail = () => {
    setSelectedRef(null);
    setDetailSwap(false);
  };

  // Mở từ màn "Địa điểm của bạn" (5d) hoặc liên kết: `/kham-pha?place=<ref>` → tấm chi tiết.
  const { place } = useLocalSearchParams<{ place?: string }>();
  useEffect(() => {
    if (!place) return;
    setNearOpen(false);
    setDetailSwap(false);
    setSelectedRef(place);
    router.setParams({ place: undefined });
  }, [place]);

  // Ghim đang chọn nằm trên mép tấm chi tiết.
  const d = selectedRef && detail.data?.ref === selectedRef ? detail.data : null;
  useEffect(() => {
    // Giữa khoảng từ dưới nút quay lại (52 + 44) tới mép tấm: không để bong bóng tên nằm dưới nút.
    if (d && detailH) mapRef.current?.focus(d, Math.max(0, detailH - (top + 44)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d?.ref, detailH]);

  const selected: ExploreSelected | null = d
    ? {
        ref: d.ref,
        kind: d.isDeal ? 'shop' : 'place',
        obj3d: d.obj3d,
        name: d.name,
        sub: d.visits > 0 ? `Đã đến ${formatNumber(d.visits)} lần` : 'Chưa đến',
        liked: d.liked,
        dim: d.isDeal && !d.dealTickets.some((t) => t.offeringNow),
        lat: d.lat,
        lng: d.lng,
      }
    : null;

  const book = async () => {
    if (!d || booking) return;
    setBooking(true);
    try {
      await start(d.bookId, { preferredCampaignId: d.preferredCampaignId });
      router.push('/chuyen/gan-voucher');
    } catch {
      toast.show('Chưa mở được chuyến tới điểm này. Thử lại sau giây lát.');
    } finally {
      setBooking(false);
    }
  };

  const dealCount = pinList.filter((p) => p.type === 'deal').length;
  const statusText = zoomedOut
    ? `${formatNumber(opened.size)} ô đã mở · phóng gần để xem quán`
    : `${formatNumber(opened.size)} ô đã mở · ${formatNumber(dealCount)} quán tặng mã`;
  const summary = nearSummary(pinList, me);
  const filterLabel = EXPLORE_FILTERS.find((f) => f.key === filter)?.label ?? '';
  const empty = !zoomedOut && pins.isSuccess && !pins.isPlaceholderData && pinList.length === 0;
  const needLocation = (loc.status === 'undetermined' || loc.status === 'denied') && !skipLocation;
  const showChrome = !nearOpen && !selectedRef && !needLocation;
  const cur = TABS.find((t) => t.key === tab)!;

  return (
    <View style={{ flex: 1, backgroundColor: colors.mapBg, overflow: 'hidden' }}>
      <ExploreMap
        ref={mapRef}
        initialCenter={Q1_CENTER}
        me={me}
        ringRadiusM={NEARBY_RADIUS_M}
        pins={pinList}
        selected={selected}
        onSelect={openPlace}
        onMapPress={() => {
          if (selectedRef) closeDetail();
        }}
        onBoundsChange={setBounds}
        fog={fogOn && !zoomedOut && !needLocation ? opened : null}
        fogHidden={nearOpen}
        hidePins={zoomedOut}
      />

      {/* Thanh trên: thẻ trạng thái (mở tấm Quanh đây) + lớp ô + bản đồ của bạn + chip lọc. Ẩn khi tấm mở. */}
      {showChrome ? (
        <View style={{ position: 'absolute', top, left: 16, right: 16, zIndex: 4, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <MapCardButton
              kind="status"
              object="compass"
              title="Khám phá"
              sub={statusText}
              live
              expanded={nearOpen}
              onPress={openNear}
              style={{ flex: 1, minWidth: 0 }}
            />
            <MapIconButton shape="square" icon="hexagon" label="Lớp khám phá" pressed={fogOn} onPress={() => setFogOn((v) => !v)} />
            <MapIconButton
              shape="square"
              icon="map"
              role="link"
              label="Bản đồ khám phá của bạn: ô đã mở, cài đặt ghi"
              onPress={() => router.push('/kham-pha/hanh-trinh')}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityRole="radiogroup"
            accessibilityLabel="Lọc địa điểm"
            style={{ marginHorizontal: -16 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 2, paddingBottom: 6, gap: 8 }}
          >
            {EXPLORE_FILTERS.map((f) => (
              <FilterChip
                key={f.key}
                label={f.label}
                role="radio"
                floating
                selected={filter === f.key}
                disabled={zoomedOut}
                onPress={() => setFilter(f.key)}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Dưới (tấm đóng): về vị trí + "Trong vòng 1 km" / phóng gần / trống */}
      {showChrome ? (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 40, zIndex: 4, gap: 10 }}>
          {me ? (
            <View style={{ flexDirection: 'row' }}>
              <MapIconButton icon="locate" label="Về vị trí của tôi" onPress={() => mapRef.current?.focus(me)} />
            </View>
          ) : null}
          {zoomedOut ? (
            <MapCardButton
              kind="peek"
              icon="search"
              title="Phóng gần hơn để xem quán và địa điểm"
              sub="Frego chỉ tải nơi trong khu bạn đang xem."
              onPress={() => mapRef.current?.zoomIn()}
            />
          ) : empty ? (
            <StateView
              kind="empty"
              size="sm"
              title={`Chưa có nơi nào “${filterLabel}” trong vùng này`}
              text="Kéo bản đồ sang khu khác, Frego tự tìm lại theo vùng bạn đang xem."
              actionLabel="Xem tất cả"
              onAction={() => setFilter('all')}
              card
              live
            />
          ) : pinList.length ? (
            <MapCardButton kind="peek" object="pin" title="Trong vòng 1 km" sub={summary.text} expanded={false} onPress={openNear} />
          ) : null}
        </View>
      ) : null}

      {/* 5f: xin quyền vị trí / chưa có quyền */}
      {needLocation && !selectedRef && !nearOpen ? (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 40, zIndex: 4 }}>
          <LocationCard
            denied={loc.status === 'denied'}
            onEnable={async () => {
              const ok = await loc.request();
              if (ok) void maybeAskConsent();
            }}
            onOpenSettings={() => Linking.openSettings().catch(() => {})}
            onSkip={() => {
              setSkipLocation(true);
              mapRef.current?.focus(Q1_CENTER);
            }}
          />
        </View>
      ) : null}

      {/* Tấm "Quanh đây": Đề xuất / Gần đây / Hay đến */}
      {nearOpen ? (
        <ExploreSheet onClose={closeNear} gripLabel="Thu gọn danh sách Khám phá" height={sheetH} labelledBy={sheetTitleId}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 12, paddingLeft: 20, paddingRight: 16 }}>
            <T variant="screen" accessibilityRole="header" nativeID={sheetTitleId} style={{ flex: 1 }}>
              Khám phá
            </T>
            <MapIconButton
              icon="list"
              role="link"
              raised={false}
              label="Địa điểm của bạn: quanh đây, yêu thích, đã đến"
              onPress={() =>
                router.push({
                  pathname: '/kham-pha/danh-sach',
                  params: bounds
                    ? { n: String(bounds.north), s: String(bounds.south), e: String(bounds.east), w: String(bounds.west), lat: String(center.lat), lng: String(center.lng) }
                    : {},
                })
              }
            />
          </View>
          <View accessibilityRole="tablist" accessibilityLabel="Danh sách Khám phá" style={{ flexDirection: 'row', gap: 6, paddingTop: 8, paddingHorizontal: 16 }}>
            {TABS.map((t) => (
              <FilterChip key={t.key} label={t.label} role="tab" selected={tab === t.key} onPress={() => setTab(t.key)} />
            ))}
          </View>
          <T variant="sub" style={{ paddingTop: 6, paddingBottom: 12, paddingHorizontal: 20 }}>
            {cur.caption}
          </T>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 44, gap: 10 }} accessibilityLabel={cur.label}>
            {rows.isError ? (
              <StateView kind="error" message="Chưa tải được danh sách. Kiểm tra kết nối rồi thử lại." onRetry={() => rows.refetch()} retrying={rows.isFetching} />
            ) : rows.isPending ? (
              <StateView kind="loading" rows={3} />
            ) : rows.data.length === 0 ? (
              <T align="center" style={{ paddingVertical: 28, paddingHorizontal: 16 }}>
                {cur.empty}
              </T>
            ) : (
              rows.data.map((r) => (
                <ExploreRowItem
                  key={r.ref}
                  row={r}
                  variant={tab}
                  isNew={tab === 'recent' && recentNew.includes(r.ref)}
                  popKey={pop.ref === r.ref ? pop.n : undefined}
                  onPress={() => openPlace(r.ref)}
                  onToggleLike={tab === 'frequent' ? undefined : () => like.mutate({ ref: r.ref, liked: r.liked, name: r.name })}
                />
              ))
            )}
          </ScrollView>
        </ExploreSheet>
      ) : null}

      {/* 5b / 5c: tấm chi tiết quán / địa điểm */}
      {selectedRef ? (
        <>
          <BackButton
            variant="float"
            accessibilityLabel="Quay lại bản đồ"
            onPress={closeDetail}
            style={{ position: 'absolute', top, left: 16, zIndex: 6 }}
          />
          {d?.distanceShort ? (
            <View style={{ position: 'absolute', top, right: 16, zIndex: 6 }}>
              <DistanceBadge text={d.distanceShort} />
            </View>
          ) : null}
          <ExploreSheet
            key="detail"
            onClose={closeDetail}
            gripLabel="Đóng, quay lại bản đồ"
            skipEnter={detailSwap}
            onHeight={setDetailH}
            labelledBy={detailTitleId}
            style={{ maxHeight: Math.round(winH * 0.78) }}
          >
            <ScrollView bounces={false}>
              {d ? (
                <PlaceDetail
                  detail={d}
                  titleId={detailTitleId}
                  likePopKey={pop.ref === d.ref ? pop.n : undefined}
                  onToggleLike={() => like.mutate({ ref: d.ref, liked: d.liked, name: d.name })}
                  onShare={() => Share.share({ message: [d.name, d.address].filter(Boolean).join(' · ') }).catch(() => {})}
                  onLikers={() => router.push({ pathname: '/kham-pha/nguoi-thich', params: { ref: d.ref, name: d.name } })}
                  onDirections={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}`).catch(() => {})}
                  onBook={book}
                  booking={booking}
                  onOpenShop={openPlace}
                />
              ) : detail.isError || (detail.isSuccess && !detail.data) ? (
                <View style={{ padding: 20 }}>
                  <StateView kind="error" message="Chưa tải được địa điểm này. Kiểm tra kết nối rồi thử lại." onRetry={() => detail.refetch()} retrying={detail.isFetching} />
                </View>
              ) : (
                <View style={{ padding: 20 }}>
                  <StateView kind="loading" rows={2} card={false} />
                </View>
              )}
            </ScrollView>
          </ExploreSheet>
        </>
      ) : null}

      <ConsentDialog
        visible={askConsent && !guest}
        busy={consent.isPending}
        onAgree={() => consent.mutate(true)}
        onDecline={() => {
          AsyncStorage.setItem(ASKED_KEY, '1').catch(() => {});
          setAskConsent(false);
        }}
      />
      <Toast {...toast.props} bottom={16} />
    </View>
  );
}

