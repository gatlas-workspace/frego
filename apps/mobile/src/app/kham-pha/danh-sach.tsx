/**
 * 5d · Địa điểm của bạn (V32-KhamPhaDanhSach): ba tab Quanh đây / Yêu thích / Đã đến, mỗi hàng là liên kết mở tấm chi tiết
 * trên bản đồ (5b quán, 5c địa điểm). "Quanh đây" theo vùng bản đồ vừa xem (tham số n/s/e/w từ tab Khám phá).
 * Nút nổi "Xem bản đồ" quay lại bản đồ; thanh điều hướng 5 ô như bảng.
 */
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { formatNumber, type Bounds, type ExploreRowTab, type LatLng } from '@frego/core';
import { FilterChip, focusRingStyle, Icon, pressFeedback, StateView, T, useFocusRing } from '@/components/ui';
import { ExploreHeader } from '@/components/explore/ExploreHeader';
import { ExploreNavBar } from '@/components/explore/ExploreNavBar';
import { ExploreRowItem } from '@/components/explore/ExploreRowItem';
import { EXPLORE_QK, openOnMap, useExplore } from '@/components/explore/useExplore';
import { colors, iconSize, shadow } from '@/theme/tokens';

type ListTab = Extract<ExploreRowTab, 'area' | 'liked' | 'visited'>;
const TABS: { key: ListTab; label: string; count: (n: number) => string; hint: string; empty: string }[] = [
  {
    key: 'area',
    label: 'Quanh đây',
    count: (n) => `${formatNumber(n)} nơi trong vùng bản đồ`,
    hint: 'Nơi quanh vùng bản đồ bạn vừa xem: quán đang tặng mã, nơi bạn thích và địa điểm phổ biến.',
    empty: 'Chưa có nơi nào trong vùng bản đồ này. Kéo bản đồ sang khu khác rồi mở lại danh sách.',
  },
  {
    key: 'liked',
    label: 'Yêu thích',
    count: (n) => `${formatNumber(n)} nơi bạn thích`,
    hint: 'Nơi bạn đã thả tim. Chỉ bạn thấy danh sách này; người khác chỉ thấy tổng số người thích.',
    empty: 'Chưa có nơi nào. Thả tim ở tab Đề xuất để thêm vào bản đồ của bạn.',
  },
  {
    key: 'visited',
    label: 'Đã đến',
    count: (n) => `${formatNumber(n)} nơi bạn đã đến`,
    hint: 'Tính từ chuyến bạn đặt qua Frego.',
    empty: 'Chưa có nơi nào bạn đã đến.',
  },
];

/** `.ds-map`: viên tối cao 48, đệm 20, bo 24, icon bản đồ 20, chữ 15/20 · 700 trắng. */
function MapPill({ onPress }: { onPress: () => void }) {
  const ring = useFocusRing();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Xem bản đồ"
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      style={({ pressed }) => [
        {
          minHeight: 48,
          paddingHorizontal: 20,
          borderRadius: 24,
          backgroundColor: colors.ink,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          boxShadow: shadow.toast,
        },
        pressFeedback(pressed, 'button'),
        focusRingStyle(ring.visible, false, shadow.toast),
      ]}
    >
      <Icon name="map" size={iconSize.md} color={colors.white} />
      <T size={15} lineHeight={20} weight={700} color={colors.white} numberOfLines={1}>
        Xem bản đồ
      </T>
    </Pressable>
  );
}

const num = (v: string | string[] | undefined) => {
  const x = typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(x) ? x : null;
};

export default function ExploreListScreen() {
  const ex = useExplore();
  const p = useLocalSearchParams<{ n?: string; s?: string; e?: string; w?: string; lat?: string; lng?: string }>();
  const [tab, setTab] = useState<ListTab>('area');
  const n = num(p.n);
  const s = num(p.s);
  const e = num(p.e);
  const w = num(p.w);
  const bounds: Bounds | null = n !== null && s !== null && e !== null && w !== null ? { north: n, south: s, east: e, west: w } : null;
  const lat = num(p.lat);
  const lng = num(p.lng);
  const near: LatLng | null = lat !== null && lng !== null ? { lat, lng } : null;

  const rows = useQuery({
    queryKey: [EXPLORE_QK, 'rows', tab, 'list', p.n, p.s, p.e, p.w, p.lat, p.lng],
    queryFn: () => ex.rows(tab, { near, bounds }),
  });
  const cur = TABS.find((t) => t.key === tab)!;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ExploreHeader
        title="Địa điểm của bạn"
        backLabel="Quay lại bản đồ"
        onBack={() => router.dismissTo('/kham-pha')}
        sub={rows.data ? cur.count(rows.data.length) : ' '}
        subLive
      >
        <View accessibilityRole="tablist" accessibilityLabel="Nhóm địa điểm" style={{ flexDirection: 'row', gap: 6 }}>
          {TABS.map((t) => (
            <FilterChip key={t.key} role="tab" label={t.label} selected={tab === t.key} onPress={() => setTab(t.key)} />
          ))}
        </View>
      </ExploreHeader>
      <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 96, gap: 10 }}>
        {rows.isError ? (
          <StateView kind="error" message="Chưa tải được danh sách. Kiểm tra kết nối rồi thử lại." onRetry={() => rows.refetch()} retrying={rows.isFetching} />
        ) : rows.isPending ? (
          <StateView kind="loading" rows={4} label="Đang tải địa điểm của bạn" />
        ) : (
          <View accessibilityRole="list" accessibilityLabel={cur.label} style={{ gap: 10 }}>
            {rows.data.length === 0 ? (
              <StateView kind="empty" size="sm" card live object="compass" title={cur.empty} />
            ) : (
              rows.data.map((r) => <ExploreRowItem key={r.ref} row={r} variant="list" onPress={() => openOnMap(r.ref)} />)
            )}
          </View>
        )}
        <T variant="sub" style={{ paddingHorizontal: 4, paddingTop: 6 }}>
          {cur.hint}
        </T>
      </ScrollView>
      {/* `.ds-map`: viên tối nổi giữa, cách thanh điều hướng 24 */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center', zIndex: 4 }}>
        <MapPill onPress={() => router.dismissTo('/kham-pha')} />
      </View>
      </View>
      <ExploreNavBar />
    </View>
  );
}
