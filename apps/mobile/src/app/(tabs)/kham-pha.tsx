/**
 * 5a · Khám phá (V32-KhamPha, 5a1–5a3 V32-KhamPhaDeXuat / GanDay / HayDen, 5b V32-KhamPhaQuan, 5c V32-KhamPhaDiaDiem,
 * 5f V32-KhamPhaViTri, 5g V32-KhamPhaDongY, 5h V32-KhamPhaLuotDung).
 * Bản đồ + lớp ô lục giác (chỉ ô trong khung nhìn) + vòng 1 km + ghim 3 kiểu; tấm "Quanh đây" 3 tab; tấm chi tiết quán /
 * địa điểm thay nội dung ngay khi bấm ghim khác. Dữ liệu: `createExploreService` (DEMO hoặc Supabase).
 * Nút "Bạn bè" góc dưới trái mở Rủ bạn (5h → 5j1 `/ru-ban`), nút về vị trí góc dưới phải (bảng 5h, 05/12/2026).
 * Bản web: chạm tên địa điểm có sẵn trên nền bản đồ (lớp `poi` OpenStreetMap) mở tấm chi tiết để thả tim (06/12/2026).
 * Khối dưới: ô "Tìm quán, địa điểm" (giống ô tìm của Rủ bạn) thay thẻ "Trong vòng 1 km" theo yêu cầu chủ sản phẩm 06/12/2026
 * (lệch bảng V32-KhamPha, ghi ở DECISIONS.md #31); tấm "Quanh đây" vẫn mở từ thẻ trạng thái ở đầu màn.
 * Ẩn vì chờ phần sau: vé "Quà riêng" (G08). "Cả khi chạy nền" không làm (không quyền nền).
 * Chỉ đường trong app (plan 19, 5k1–5k4 V32-KhamPhaChiDuong*): bấm Chỉ đường ở tấm chi tiết thì vẽ tuyến xe máy từ vị trí
 * của bạn (chụp lúc bật, không đổi theo GPS) tới nơi đang mở, avatar chạy theo tuyến; chưa có quyền vị trí thì thẻ xin quyền.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EXPLORE_FILTERS,
  formatKm,
  formatNumber,
  isZoomedOut,
  mapPoiRef,
  NEARBY_RADIUS_M,
  type Bounds,
  type ExploreFilter,
  type ExploreRowTab,
  type LatLng,
  type PlaceView,
} from '@frego/core';
import { BackButton, Button, FilterChip, ListCard, ListRow, MapCard, SearchField, StateView, T, Toast, useToast } from '@/components/ui';
import { ConsentDialog } from '@/components/explore/ConsentDialog';
import { useOpenedCells } from '@/components/explore/cellStore';
import { DirectionsLocationCard, DirectionsSheet, type DirectionsLocationKind } from '@/components/explore/DirectionsSheet';
import { ExploreMap } from '@/components/explore/ExploreMap';
import { ExploreRowItem } from '@/components/explore/ExploreRowItem';
import { ExploreSheet } from '@/components/explore/ExploreSheet';
import { LocationCard } from '@/components/explore/LocationCard';
import { DistanceBadge, MapFriendButton, MapIconButton } from '@/components/explore/MapButtons';
import type { ExploreDirections, ExploreMapHandle, ExploreSelected } from '@/components/explore/mapTypes';
import { PlaceDetail, PlaceDetailActions } from '@/components/explore/PlaceDetail';
import { EXPLORE_QK, Q1_CENTER, useExplore } from '@/components/explore/useExplore';
import { useExploreLocation } from '@/components/explore/useExploreLocation';
import { useTraveler, type Traveler } from '@/components/map/TravelerMarker';
import { useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, layout } from '@/theme/tokens';

/** Đã hỏi đồng ý ghi khám phá (5g) trên máy này: chỉ hỏi một lần, sau đó đổi ở Bản đồ khám phá (5e). */
const ASKED_KEY = 'frego.explore.consentAsked.v1';
/** Tấm "Quanh đây" cao 500 trên bảng 390×844. */
const NEAR_SHEET_H = 500;
/** Hộp hỏi đồng ý (5g): bảng dịch bản đồ để chấm vị trí nằm cách đỉnh khoảng 85 px, trên hộp. */
const CONSENT_DOT_TOP = 85;
/** Đầu tiêu đề phần mã của quán ngoài giờ (`dealHeading` của services: "Quán tặng mã từ 13:00"). */
const DEAL_FROM = 'Quán tặng mã từ ';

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

/** Ô tìm: đợi người dùng ngừng gõ 300 ms rồi mới hỏi (như màn Điểm đón). */
function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
/** Số kết quả tìm hiện trên bản đồ (khối dưới không che quá nửa bản đồ). */
const SEARCH_MAX = 4;

const boundsKey = (b: Bounds | null) => (b ? [b.north, b.south, b.east, b.west].map((x) => x.toFixed(4)).join(',') : '');

export default function KhamPhaScreen() {
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  // Bảng: thanh trên cách đỉnh 52 (vùng trạng thái 48 + 4), khối dưới cách thanh điều hướng 40.
  const top = Math.max(insets.top + 4, layout.headerTop + 4);
  const ex = useExplore();
  const qc = useQueryClient();
  const { start } = useTripFlow();
  const { guest, svc } = useApi();
  const toast = useToast();
  const mapRef = useRef<ExploreMapHandle>(null);
  const sheetTitleId = useId();
  const detailTitleId = useId();
  const dirTitleId = useId();

  const [filter, setFilter] = useState<ExploreFilter>('all');
  // Lớp ô khám phá tắt khi vào màn; người dùng bấm nút lục giác để xem nơi mình đã đi qua (chủ sản phẩm 06/12/2026, DECISIONS #32).
  const [fogOn, setFogOn] = useState(false);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [nearOpen, setNearOpen] = useState(false);
  const [tab, setTab] = useState<SheetTab>('suggest');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [detailSwap, setDetailSwap] = useState(false);
  const [skipLocation, setSkipLocation] = useState(false);
  const [askConsent, setAskConsent] = useState(false);
  const [recentNew, setRecentNew] = useState<string[]>([]);
  const [booking, setBooking] = useState(false);
  const [detailH, setDetailH] = useState(0);
  const [detailPeek, setDetailPeek] = useState<number | undefined>(undefined);
  const [query, setQuery] = useState('');
  const q = useDebounced(query.trim(), 300);
  // Chỉ đường (plan 19) cho nơi đang mở: điểm xuất phát chụp một lần khi có vị trí, chiều cao tấm chỉ đường.
  const [dirOn, setDirOn] = useState(false);
  const [dirFrom, setDirFrom] = useState<LatLng | null>(null);
  const [dirH, setDirH] = useState(0);

  const settings = useQuery({ queryKey: [EXPLORE_QK, 'settings'], queryFn: () => ex.settings() });
  const tracking = !!settings.data?.tracking;
  // Nón hướng của chấm vị trí: chỉ đọc la bàn khi tab đang hiện.
  const focused = useIsFocused();
  const loc = useExploreLocation(tracking, { heading: focused });
  const me = loc.me;
  const opened = useOpenedCells();

  const zoomedOut = bounds ? isZoomedOut(bounds) : false;
  // Phóng xa (nhiều quận tới cả nước): chỉ hiện nơi đã thích, ở mọi mức phóng (chủ sản phẩm 06/12/2026, DECISIONS #39).
  const pinFilter: ExploreFilter = zoomedOut ? 'liked' : filter;
  const pins = useQuery({
    queryKey: [EXPLORE_QK, 'pins', boundsKey(bounds), pinFilter],
    queryFn: () => ex.pins(bounds!, pinFilter),
    enabled: !!bounds,
    placeholderData: keepPreviousData,
  });
  // Dữ liệu cũ (giữ trong lúc tải) có thể còn ghim chưa thích: lọc lại khi phóng xa.
  const pinList = useMemo(() => {
    const all = pins.data ?? [];
    return zoomedOut ? all.filter((p) => p.liked) : all;
  }, [pins.data, zoomedOut]);
  // Nơi đang mở vẽ bằng ghim đang chọn; ẩn ghim thường của nó. Nơi chạm trên nền bản đồ mở bằng mã dài "geo:…|tên",
  // lưu xong thì ghim yêu thích mang mã ngắn "geo:lat,lng" (phần trước dấu "|").
  const mapPins = useMemo(() => {
    const key = selectedRef?.split('|')[0];
    return key ? pinList.filter((p) => p.ref !== key) : pinList;
  }, [pinList, selectedRef]);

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

  // Có vị trí lần đầu: đưa bản đồ về quanh bạn. Hộp hỏi đồng ý (5g) đang mở thì để effect của hộp đặt chấm lên trên hộp.
  // Đang chỉ đường (vừa bật vị trí ở thẻ 5k3) thì để khung ôm tuyến.
  const centered = useRef(false);
  useEffect(() => {
    if (me && !centered.current) {
      centered.current = true;
      if (!(askConsent && !guest) && !dirOn) mapRef.current?.focus(me);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    /** `reopen`: mã đầy đủ để tấm chi tiết giữ tên sau khi bỏ thích một nơi lưu bằng toạ độ (mã ngắn không có tên). */
    // Trả mã đã lưu: nơi chạm trên nền bản đồ mở bằng mã dài, lưu bằng mã ngắn (hàng "Gần đây" dùng mã ngắn).
    mutationFn: async ({ ref, liked }: { ref: string; liked: boolean; name: string; reopen?: string }): Promise<string> => {
      if (liked) {
        await ex.unlike(ref);
        return ref.split('|')[0]!;
      }
      return ex.like(ref);
    },
    onSuccess: (saved, v) => {
      if (v.liked) {
        if (v.reopen) setSelectedRef((cur) => (cur === v.ref ? v.reopen! : cur));
        setRecentNew((r) => r.filter((x) => x !== saved && x !== v.ref));
        toast.show(`Đã bỏ ${v.name} khỏi bản đồ của bạn`);
      } else {
        setRecentNew((r) => [saved, ...r.filter((x) => x !== saved)]);
        toast.show(`Đã thêm ${v.name} vào bản đồ của bạn · xem ở tab Gần đây`);
      }
    },
    onError: () => toast.show('Chưa lưu được. Kiểm tra kết nối rồi thử lại.'),
    onSettled: () => qc.invalidateQueries({ queryKey: [EXPLORE_QK] }),
  });

  const sheetH = Math.min(NEAR_SHEET_H, Math.round(winH * 0.62));
  /** Thoát chỉ đường: bỏ tuyến, bỏ điểm xuất phát đã chụp. */
  const exitDirections = () => {
    setDirOn(false);
    setDirFrom(null);
    setDirH(0);
    setDirLocFailed(false);
    setDirCardH(0);
  };
  const openNear = () => {
    exitDirections();
    setSelectedRef(null);
    setNearOpen(true);
    if (me) mapRef.current?.focus(me, sheetH);
  };
  const closeNear = () => setNearOpen(false);
  const openPlace = (ref: string) => {
    exitDirections();
    setDetailSwap(!!selectedRef);
    setNearOpen(false);
    setSelectedRef(ref);
  };
  const closeDetail = () => {
    exitDirections();
    setSelectedRef(null);
    setDetailSwap(false);
  };

  // Mở từ màn "Địa điểm của bạn" (5d) hoặc liên kết: `/kham-pha?place=<ref>` → tấm chi tiết.
  const { place } = useLocalSearchParams<{ place?: string }>();
  useEffect(() => {
    if (!place) return;
    exitDirections();
    setNearOpen(false);
    setDetailSwap(false);
    setSelectedRef(place);
    router.setParams({ place: undefined });
  }, [place]);

  // Ghim đang chọn nằm trên mép tấm chi tiết. So theo phần trước dấu "|": đổi giữa mã ngắn và mã đầy đủ của cùng một
  // nơi (bỏ thích) không làm tấm nháy trạng thái đang tải.
  const d = selectedRef && detail.data && detail.data.ref.split('|')[0] === selectedRef.split('|')[0] ? detail.data : null;
  useEffect(() => {
    // Giữa khoảng từ dưới nút quay lại (52 + 44) tới mép tấm: không để bong bóng tên nằm dưới nút.
    // Đang chỉ đường thì khung ôm tuyến; thoát chỉ đường thì đưa nơi đang mở về như cũ.
    if (d && detailH && !dirOn) mapRef.current?.focus(d, Math.max(0, detailH - (top + 44)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d?.ref, detailH, dirOn]);

  // Chỉ đường: lấy lại vị trí ngay khi bật (khi chưa đồng ý ghi khám phá, `me` chỉ là lần định vị lúc mở màn, có thể đã cũ)
  // rồi chụp làm điểm xuất phát (không đổi theo GPS trong lúc chỉ đường). Định vị hỏng thì dùng `me` nếu có; không có
  // thì thẻ "Chưa lấy được vị trí" (Thử lại tăng `dirTry`). Có quyền giữa chừng (5k3) thì chạy lại.
  const [dirTry, setDirTry] = useState(0);
  /** Lần lấy vị trí cho chỉ đường vừa xong mà không có vị trí nào (cả lần định vị cũ). Thử lại thì giữ thẻ tới khi xong. */
  const [dirLocFailed, setDirLocFailed] = useState(false);
  const [dirRetrying, setDirRetrying] = useState(false);
  const meRef = useRef(me);
  meRef.current = me;
  const refreshLoc = loc.refresh;
  const needFrom = dirOn && !dirFrom && loc.status === 'granted';
  useEffect(() => {
    if (!needFrom) return;
    let alive = true;
    refreshLoc().then((here) => {
      if (!alive) return;
      setDirRetrying(false);
      const from = here ?? meRef.current;
      if (from) {
        setDirFrom(from);
        setDirLocFailed(false);
      } else setDirLocFailed(true);
    });
    return () => {
      alive = false;
    };
  }, [needFrom, dirTry, refreshLoc]);
  // Thẻ "Chưa lấy được vị trí" đang hiện mà lần định vị khác (lúc mở màn, đang ghi khám phá) về sau: dùng luôn.
  useEffect(() => {
    if (dirOn && !dirFrom && dirLocFailed && me) {
      setDirFrom(me);
      setDirLocFailed(false);
    }
  }, [dirOn, dirFrom, dirLocFailed, me]);
  const dirRoute = useQuery({
    queryKey: ['directions', d?.ref, dirFrom?.lat.toFixed(5), dirFrom?.lng.toFixed(5)],
    queryFn: () => svc.routeBetween(dirFrom!, { lat: d!.lat, lng: d!.lng }),
    enabled: dirOn && !!dirFrom && !!d,
    // Chỉ nhớ mãi đường theo phố. Đường ước tính (máy chủ tìm đường lỗi) hỏi lại lần vào sau, như services không nhớ lần lỗi.
    staleTime: (q) => (q.state.data?.source === 'road' ? Infinity : 0),
  });
  const route = dirOn && dirFrom ? (dirRoute.data ?? null) : null;
  // Avatar trên tuyến: giữ cùng một đối tượng khi hồ sơ không đổi (bản đồ không vẽ lại mỗi lần màn vẽ).
  const tv = useTraveler();
  const tvInitials = tv.kind === 'me' ? tv.initials : '';
  const tvUri = tv.kind === 'me' ? tv.uri : null;
  const traveler = useMemo<Traveler>(
    () => (tv.kind === 'me' ? { kind: 'me', initials: tvInitials, uri: tvUri } : { kind: 'guest' }),
    [tv.kind, tvInitials, tvUri],
  );
  const directions = useMemo<ExploreDirections | null>(() => {
    // Chưa có vị trí (thẻ xin quyền 5k3/5k4) vẫn vào chế độ chỉ đường: ẩn ghim khác, chỉ chấm nơi đến như bảng.
    if (!dirOn || !d) return null;
    const a11yLabel = !dirFrom
      ? `Nơi đến: ${d.name}`
      : !route
      ? `Đang tìm đường tới ${d.name}`
      : route.source === 'road'
        ? `Đường xe máy từ vị trí của bạn tới ${d.name}, ${formatKm(route.km)}`
        : `Đường thẳng ước tính từ vị trí của bạn tới ${d.name}, ${formatKm(route.km)}`;
    return { route, from: dirFrom, dest: { lat: d.lat, lng: d.lng, name: d.name, obj3d: d.obj3d }, traveler, a11yLabel };
  }, [dirOn, dirFrom, d, route, traveler]);
  // Khung ôm cả tuyến (kể cả điểm xuất phát, nơi đến) trên phần bản đồ giữa nút quay lại và tấm chỉ đường: mỗi tuyến mới
  // một lần, và khi tấm đổi chiều cao. Đang tìm đường thì ôm điểm xuất phát và nơi đến.
  // Gom các lần đổi liền nhau (có tuyến rồi tấm cao thêm vì ghi chú ước tính) thành một lần canh, đỡ giật khung.
  useEffect(() => {
    if (!dirOn || !dirFrom || !d || !dirH) return;
    const dest = { lat: d.lat, lng: d.lng };
    const t = setTimeout(
      () =>
        mapRef.current?.fitRoute(route ? [...route.coords, dirFrom, dest] : [dirFrom, dest], { topInset: top + 44 + 16, bottomInset: dirH, labelAt: dest }),
      150,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, dirFrom, dirH]);

  // Thẻ xin quyền (5k3/5k4): nơi đến nằm giữa phần bản đồ phía trên thẻ.
  const [dirCardH, setDirCardH] = useState(0);
  useEffect(() => {
    if (dirOn && !dirFrom && d && dirCardH) mapRef.current?.focus(d, dirCardH);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirOn, dirFrom, d?.ref, dirCardH]);

  const dim = !!d && d.isDeal && !d.dealTickets.some((t) => t.offeringNow);
  const selected: ExploreSelected | null = d
    ? {
        ref: d.ref,
        kind: d.isDeal ? 'shop' : 'place',
        obj3d: d.obj3d,
        name: d.name,
        sub: d.visits > 0 ? `Đã đến ${formatNumber(d.visits)} lần` : 'Chưa đến',
        liked: d.liked,
        dim,
        // `.kq-tag` (V32-KhamPhaQuan): ngoài giờ có chip "Tặng từ 13:00", lấy giờ từ tiêu đề "Quán tặng mã từ 13:00" của services.
        dealFrom: dim && d.dealHeading.startsWith(DEAL_FROM) && d.dealHeading.length > DEAL_FROM.length ? `Tặng từ ${d.dealHeading.slice(DEAL_FROM.length)}` : null,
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
  const results = useQuery({
    queryKey: ['searchPlaces', q],
    queryFn: () => svc.searchPlaces(q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  });
  // Chỉ nơi có tọa độ mới bay tới được (kết quả Goong chưa hỏi tọa độ thì bỏ).
  const found = (results.data ?? []).filter((p) => p.at).slice(0, SEARCH_MAX);
  const searching = query.trim().length > 0;
  const pickResult = (p: PlaceView) => {
    const at = p.at!;
    setQuery('');
    // Trùng một ghim Frego đang vẽ (cùng tên, cách < 150 m) thì mở ghim đó; không thì mở như địa điểm chạm trên bản đồ.
    const twin = pinList.find((x) => x.name === p.name && Math.abs(x.lat - at.lat) < 0.0014 && Math.abs(x.lng - at.lng) < 0.0014);
    openPlace(twin ? twin.ref : mapPoiRef({ lat: at.lat, lng: at.lng, name: p.name, address: p.address, kind: 'other' }));
    mapRef.current?.focus(at);
  };
  const filterLabel = EXPLORE_FILTERS.find((f) => f.key === filter)?.label ?? '';
  const empty = !zoomedOut && pins.isSuccess && !pins.isPlaceholderData && pinList.length === 0;
  const needLocation = (loc.status === 'undetermined' || loc.status === 'denied') && !skipLocation;
  // Đang chỉ đường thì để hộp hỏi đồng ý tới lúc thoát (khỏi che tấm chỉ đường, khỏi dời khung đang ôm tuyến).
  // Đang mở một nơi (tấm chi tiết) cũng để tới lúc về bản đồ: hộp không che tấm, không dời khung khỏi nơi đang xem.
  const consentOpen = askConsent && !guest && !dirOn && !selectedRef;
  // Chỉ đường mà chưa có điểm xuất phát: thẻ 5k3 (chưa hỏi) / 5k4 (đã từ chối) / chưa lấy được vị trí thay tấm, không vẽ tuyến.
  // Đã có điểm xuất phát thì luôn vẽ tuyến (trạng thái quyền đọc lại sau không làm mất tuyến đã có).
  const dirLocKind: DirectionsLocationKind | null = !dirOn || dirFrom
    ? null
    : loc.status === 'undetermined'
      ? 'ask'
      : loc.status === 'denied'
        ? 'denied'
        : loc.status === 'granted' && !dirFrom && dirLocFailed
          ? 'unavailable'
          : null;
  const dirNeedLocation = dirLocKind !== null;
  // 5g: bảng không vẽ thanh trên/dưới khi hộp hỏi đồng ý mở (chấm vị trí dời lên vùng đó).
  const showChrome = !nearOpen && !selectedRef && !needLocation && !consentOpen;
  // 5g: hộp mở thì dời chấm vị trí lên trên hộp (bảng dịch bản đồ lên 370 px); đóng hộp thì đưa về giữa.
  // Chạy lại khi có vị trí lần đầu: hộp thường mở trước khi `getCurrentPositionAsync` trả vị trí.
  const consentShown = useRef(false);
  const hasMe = !!me;
  useEffect(() => {
    if (!me) return;
    if (consentOpen && !consentShown.current) {
      consentShown.current = true;
      mapRef.current?.focus(me, Math.max(0, winH - 2 * CONSENT_DOT_TOP));
    } else if (!consentOpen && consentShown.current) {
      consentShown.current = false;
      mapRef.current?.focus(me);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consentOpen, hasMe]);
  const cur = TABS.find((t) => t.key === tab)!;

  return (
    <View style={{ flex: 1, backgroundColor: colors.mapBg, overflow: 'hidden' }}>
      <ExploreMap
        ref={mapRef}
        initialCenter={Q1_CENTER}
        me={me}
        heading={loc.heading}
        ringRadiusM={NEARBY_RADIUS_M}
        pins={mapPins}
        selected={selected}
        onSelect={openPlace}
        onMapPress={() => {
          // Đang chỉ đường: chạm nền bản đồ không làm gì (thoát bằng nút quay lại, nút thoát, tay nắm).
          if (selectedRef && !dirOn) closeDetail();
        }}
        onPoiPress={(p) => {
          if (!dirOn) openPlace(mapPoiRef(p));
        }}
        onBoundsChange={setBounds}
        fog={fogOn && !(needLocation && loc.status === 'denied') ? opened : null}
        fogHidden={nearOpen}
        directions={directions}
      />

      {/* Thanh trên: thẻ trạng thái (mở tấm Quanh đây) + lớp ô + bản đồ của bạn + chip lọc. Ẩn khi tấm mở. */}
      {showChrome ? (
        <View style={{ position: 'absolute', top, left: 16, right: 16, zIndex: 4, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <MapCard
              kind="status"
              object="gift"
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

      {/* Dưới (tấm đóng): Bạn bè (trái) + về vị trí (phải), rồi ô tìm (kết quả hiện ngay trên ô) / phóng gần / trống */}
      {showChrome ? (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 40, zIndex: 4, gap: 10 }}>
          {searching ? (
            results.isError ? (
              <StateView kind="error" message="Chưa tìm được. Kiểm tra mạng rồi thử lại." onRetry={() => results.refetch()} retrying={results.isFetching} />
            ) : !results.data || q !== query.trim() ? (
              <StateView kind="loading" rows={2} label="Đang tìm quán, địa điểm" />
            ) : found.length === 0 ? (
              <StateView kind="empty" size="sm" card live object="pin" title={`Không thấy nơi nào tên “${q}”`} text="Thử gõ tên khác hoặc kéo bản đồ để tìm quanh đó." />
            ) : (
              <ListCard accessibilityLabel={`Kết quả tìm “${q}”`}>
                {found.map((p) => (
                  <ListRow key={p.id} icon="pin" leadTone="neu" title={p.name} sub={p.address} onPress={() => pickResult(p)} />
                ))}
              </ListCard>
            )
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <MapFriendButton onPress={() => router.push('/ru-ban')} />
              {me ? (
                <MapIconButton
                  icon="locate"
                  label="Về vị trí của tôi"
                  onPress={() => {
                    // Bản web trên iPhone: xin quyền la bàn ngay trong lần bấm (nón hướng), chủ sản phẩm 06/12/2026.
                    loc.enableCompass();
                    // Về vị trí và mức phóng lúc mở Khám phá (khung ôm vòng 1 km), chủ sản phẩm 06/12/2026.
                    mapRef.current?.focus(me, 0, { resetZoom: true });
                  }}
                />
              ) : null}
            </View>
          )}
          {zoomedOut ? (
            <MapCard
              kind="peek"
              icon="zoomIn"
              title="Phóng gần hơn để xem quán và địa điểm"
              sub="Đang phóng xa: chỉ hiện nơi bạn đã lưu."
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
          ) : (
            <SearchField
              tone="surface"
              accessibilityLabel="Tìm quán, địa điểm"
              placeholder="Tìm quán, địa điểm"
              value={query}
              onChangeText={setQuery}
              onClear={() => setQuery('')}
              clearLabel="Xóa chữ tìm"
              autoCorrect={false}
              returnKeyType="search"
            />
          )}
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
              style={{ backgroundColor: colors.primarySoft }}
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
              <T align="center" color={colors.ink2} style={{ paddingVertical: 16, paddingHorizontal: 12 }}>
                {cur.empty}
              </T>
            ) : (
              rows.data.map((r) => (
                <ExploreRowItem
                  key={r.ref}
                  row={r}
                  variant={tab}
                  isNew={tab === 'recent' && recentNew.includes(r.ref)}
                  onPress={() => openPlace(r.ref)}
                  onToggleLike={tab === 'frequent' ? undefined : () => like.mutate({ ref: r.ref, liked: r.liked, name: r.name })}
                />
              ))
            )}
          </ScrollView>
        </ExploreSheet>
      ) : null}

      {/* 5k1–5k4: chỉ đường tới nơi đang mở (thay tấm chi tiết) */}
      {selectedRef && dirOn && d ? (
        <>
          <BackButton
            variant="float"
            accessibilityLabel={`Quay lại ${d.name}`}
            onPress={exitDirections}
            style={{ position: 'absolute', top, left: 16, zIndex: 6 }}
          />
          {dirNeedLocation ? (
            <View onLayout={(e) => setDirCardH(e.nativeEvent.layout.height + 40)} style={{ position: 'absolute', left: 16, right: 16, bottom: 40, zIndex: 4 }}>
              <DirectionsLocationCard
                name={d.name}
                kind={dirLocKind!}
                onEnable={() => void loc.request()}
                onOpenSettings={() => Linking.openSettings().catch(() => {})}
                retrying={dirRetrying}
                onRetry={() => {
                  setDirRetrying(true);
                  setDirTry((n) => n + 1);
                }}
                onSkip={exitDirections}
              />
            </View>
          ) : (
            <ExploreSheet key="directions" onClose={exitDirections} gripLabel="Thoát chỉ đường" dismissAbove={false} onHeight={setDirH} labelledBy={dirTitleId}>
              <DirectionsSheet
                name={d.name}
                obj3d={d.obj3d}
                lat={d.lat}
                lng={d.lng}
                route={route}
                titleId={dirTitleId}
                onClose={exitDirections}
                onBook={book}
                booking={booking}
              />
            </ExploreSheet>
          )}
        </>
      ) : null}

      {/* 5b / 5c: tấm chi tiết quán / địa điểm */}
      {selectedRef && !(dirOn && d) ? (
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
            scrollable
            maxHeight={Math.round(winH * 0.78)}
            peekAt={d ? detailPeek : undefined}
            resetKey={d?.ref}
            footer={
              d ? (
                <PlaceDetailActions detail={d} onDirections={() => setDirOn(true)} onBook={book} booking={booking} />
              ) : undefined
            }
          >
            {d ? (
              <PlaceDetail
                detail={d}
                titleId={detailTitleId}
                onToggleLike={() =>
                  like.mutate({
                    ref: d.ref,
                    liked: d.liked,
                    name: d.name,
                    reopen:
                      d.liked && /^geo:[^|]*$/.test(d.ref)
                        ? mapPoiRef({ lat: d.lat, lng: d.lng, name: d.name, address: d.address, kind: 'poiKind' in d.tone ? d.tone.poiKind : 'other' })
                        : undefined,
                  })
                }
                onShare={() => Share.share({ message: [d.name, d.address].filter(Boolean).join(' · ') }).catch(() => {})}
                onLikers={() => router.push({ pathname: '/kham-pha/nguoi-thich', params: { ref: d.ref, name: d.name } })}
                onOpenShop={openPlace}
                onPeekAt={setDetailPeek}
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
          </ExploreSheet>
        </>
      ) : null}

      <ConsentDialog
        visible={consentOpen}
        busy={consent.isPending}
        onAgree={() => consent.mutate(true)}
        onDecline={() => {
          AsyncStorage.setItem(ASKED_KEY, '1').catch(() => {});
          setAskConsent(false);
        }}
      />
      <Toast {...toast.props} bottom={40} />
    </View>
  );
}

