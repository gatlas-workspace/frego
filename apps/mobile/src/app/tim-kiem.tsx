// Màn 1b · Chọn điểm đến (bảng V32-TimKiem)
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { stripDiacritics, type PlaceView } from '@frego/core';
import { Button, Chip, FilterChip, ListCard, ListRow, Object3D, SearchField, StateView, T } from '@/components/ui';
import { PickupLine, pickupLines } from '@/components/screens/home/PickupLine';
import { TopBar } from '@/components/screens/home/TopBar';
import { useStartTrip } from '@/components/screens/flow/useStartTrip';
import { useApi } from '@/lib/api';
import { usePickup } from '@/lib/pickup';
import { colors, elevation, radius } from '@/theme/tokens';

/** Phần tên khớp từ đầu với chữ đã gõ (không dấu), kéo đến hết từ: "Chợ Bến" + "Thành". */
function splitHighlight(name: string, query: string): { hl?: string; title: string } {
  const q = stripDiacritics(query.trim()).toLowerCase();
  if (!q) return { title: name };
  name = name.normalize('NFC');
  const n = stripDiacritics(name).toLowerCase();
  if (!n.startsWith(q) || q.length >= name.length) return { title: name };
  let end = q.length;
  while (end < name.length && name[end] !== ' ') end++;
  const rest = name.slice(end).replace(/^\s+/, '');
  if (!rest) return { title: name };
  return { hl: name.slice(0, end), title: rest };
}

/** Giá trị trễ `ms` sau lần đổi cuối (ngừng gõ mới hỏi máy chủ địa chỉ). */
function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Mở màn Chọn trên bản đồ, có thể đặt sẵn tâm (VD con đường vừa tìm). */
function openPicker(at?: { lat: number; lng: number }, label?: string) {
  router.push(
    at
      ? { pathname: '/chon-tren-ban-do', params: { lat: String(at.lat), lng: String(at.lng), ...(label ? { q: label } : {}) } }
      : '/chon-tren-ban-do',
  );
}

export default function SearchScreen() {
  const { svc } = useApi();
  const { pickup } = usePickup();
  const [query, setQuery] = useState('');
  const q = useDebounced(query.trim(), 300);
  const { go, busyId, error } = useStartTrip();
  const provider = svc.geocodingProvider();

  const origin = useQuery({ queryKey: ['originLabel'], queryFn: () => svc.currentOriginLabel() });
  const home = useQuery({ queryKey: ['home'], queryFn: () => svc.getHome() });
  const recent = useQuery({ queryKey: ['recentSearches'], queryFn: () => svc.recentSearches() });
  const results = useQuery({
    queryKey: ['searchPlaces', q],
    queryFn: () => svc.searchPlaces(q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  });

  const typed = q.length > 0;
  const saved = home.data?.savedPlaces ?? [];
  const where = pickupLines(pickup, origin.data ?? '');

  const placeRow = (p: PlaceView, mode: 'recent' | 'result') => {
    const parts = mode === 'result' ? splitHighlight(p.name, q) : { title: p.name };
    // Chỉ có tên đường (dữ liệu không có số nhà): mở bản đồ tại đường đó để ghim đúng nhà.
    const street = p.pickOnMap;
    return (
      <ListRow
        key={p.id}
        icon={street ? 'map' : mode === 'result' ? 'pin' : 'clock'}
        leadTone={street ? 'tint' : 'neu'}
        hl={parts.hl}
        title={parts.title}
        sub={street ? [p.address, 'Chạm để ghim đúng nhà trên bản đồ'].filter(Boolean).join(' · ') : p.address}
        meta={mode === 'result' ? p.distanceText || undefined : undefined}
        chip={p.voucherChip || undefined}
        onPress={() => (street ? openPicker(street, p.name) : go(p.id))}
        disabled={busyId === p.id}
      />
    );
  };

  const mapButton = (
    <Button
      label="Chọn trên bản đồ"
      variant="text"
      size="sm"
      icon="map"
      block={false}
      onPress={() => openPicker()}
      style={{ alignSelf: 'flex-start', paddingHorizontal: 4 }}
    />
  );
  const chipPlace = results.data?.find((p) => p.voucherCount > 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar backLabel="Quay lại trang chủ">
        <View
          role="region"
          aria-label="Tìm chuyến đi"
          style={[elevation.e1, { flex: 1, minWidth: 0, borderRadius: radius.panel, paddingTop: 6, paddingHorizontal: 8, paddingBottom: 8, gap: 4 }]}
        >
          <PickupLine mode="row" label={where.label} value={where.value || 'Đang lấy điểm đón…'} />
          <SearchField
            size="lg"
            accessibilityLabel="Điểm đến"
            placeholder="Bạn muốn đi đâu?"
            value={query}
            onChangeText={setQuery}
            onClear={() => setQuery('')}
            clearLabel="Xóa điểm đến"
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            style={{ height: 56, borderRadius: radius.small, backgroundColor: colors.bg }}
          />
        </View>
      </TopBar>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 28, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4 }}>
          <Object3D name="coupon" size="row" tile="deal" />
          <T variant="sub" style={{ flex: 1 }}>
            Chọn điểm đến để Frego gắn voucher hợp nhất cho từng hãng, rồi mới so giá.
          </T>
        </View>

        {saved.length > 0 ? (
          <View accessibilityRole="toolbar" accessibilityLabel="Địa điểm đã lưu" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {saved.map((s) => (
              <FilterChip
                key={s.id}
                label={s.label}
                icon={s.icon}
                onPress={() => go(s.placeId)}
                disabled={busyId === s.placeId}
                accessibilityLabel={`Đi tới ${s.label}`}
              />
            ))}
          </View>
        ) : null}

        {error ? <StateView kind="error" message={error} /> : null}

        {typed ? (
          <View style={{ gap: 12 }}>
            <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
              {`Kết quả cho “${q}”`}
            </T>
            {results.isError ? (
              <StateView kind="error" message="Chưa tìm được. Kiểm tra mạng rồi thử lại." onRetry={() => results.refetch()} retrying={results.isFetching} />
            ) : !results.data ? (
              <StateView kind="loading" rows={2} label="Đang tìm địa điểm" />
            ) : results.data.length === 0 ? (
              <StateView kind="empty" size="sm" card live object="compass" title="Chưa thấy địa điểm nào khớp" text="Thử gõ tên đường hoặc tên toà nhà." />
            ) : (
              <ListCard accessibilityLabel="Kết quả tìm kiếm">{results.data.map((p) => placeRow(p, 'result'))}</ListCard>
            )}
            {mapButton}
            {provider && q.length >= 2 ? (
              <T variant="label" color={colors.muted} style={{ paddingHorizontal: 4 }}>
                {provider === 'goong' ? 'Gợi ý địa chỉ: Goong' : 'Gợi ý địa chỉ: Photon · © OpenStreetMap'}
              </T>
            ) : null}
            {chipPlace ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 }}>
                <Chip text={chipPlace.voucherChip} size="sm" />
                <T variant="sub" style={{ flex: 1 }}>
                  Số voucher tài trợ dùng được nếu bạn đi đến đó.
                </T>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {recent.isError ? (
              <StateView kind="error" message="Chưa tải được tìm gần đây. Kiểm tra mạng rồi thử lại." onRetry={() => recent.refetch()} retrying={recent.isFetching} />
            ) : recent.isPending ? (
              <StateView kind="loading" rows={2} label="Đang tải tìm gần đây" />
            ) : recent.data.length > 0 ? (
              <>
                <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
                  Tìm gần đây
                </T>
                <ListCard accessibilityLabel="Tìm gần đây">{recent.data.map((p) => placeRow(p, 'recent'))}</ListCard>
              </>
            ) : null}
            {mapButton}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
