// Đổi điểm đón (bảng V32-DiemDon): vị trí hiện tại (GPS / trình duyệt), tìm địa chỉ, địa điểm đã lưu, hoặc ghim trên bản đồ (chốt 27/11/2026).
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { PlaceView } from '@frego/core';
import { Button, FilterChip, ListCard, ListRow, Object3D, SearchField, StateView, T } from '@/components/ui';
import { TopBar } from '@/components/screens/home/TopBar';
import { useApi } from '@/lib/api';
import { usePickup, type LocateResult } from '@/lib/pickup';
import { colors, elevation, radius, shadow } from '@/theme/tokens';

const LOCATE_NOTE: Record<Exclude<LocateResult, 'ok'>, string> = {
  denied: 'Frego chưa được phép dùng vị trí. Bật lại trong Cài đặt của máy (hoặc của trình duyệt), hoặc gõ điểm đón bên dưới.',
  unavailable: 'Chưa lấy được vị trí lúc này. Thử lại ở nơi thoáng hơn, hoặc gõ điểm đón bên dưới.',
};

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Nhãn nút quay lại theo màn trước (`tu`); bảng V32-DiemDon vẽ khi mở từ Tìm kiếm: "Quay lại tìm điểm đến". */
const BACK_LABEL: Record<string, string> = { 'tim-kiem': 'Quay lại tìm điểm đến', 'trang-chu': 'Quay lại Trang chủ' };

export default function PickupScreen() {
  const { svc } = useApi();
  const { tu } = useLocalSearchParams<{ tu?: string }>();
  const { pickup, locating, locate, setManual } = usePickup();
  const [query, setQuery] = useState('');
  const q = useDebounced(query.trim(), 300);
  const [note, setNote] = useState<string | null>(null);
  const [noteDenied, setNoteDenied] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const home = useQuery({ queryKey: ['home'], queryFn: () => svc.getHome() });
  // Tên điểm đón mặc định lấy từ service như Trang chủ (`originLabel`), không ghi cứng dữ liệu mẫu.
  const originLabel = useQuery({ queryKey: ['originLabel'], queryFn: () => svc.currentOriginLabel(), enabled: !pickup });
  const results = useQuery({
    queryKey: ['searchPlaces', q],
    queryFn: () => svc.searchPlaces(q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  });

  const done = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const locateHere = async () => {
    setNote(null);
    const r = await locate();
    if (r === 'ok') done();
    else {
      setNoteDenied(r === 'denied');
      setNote(LOCATE_NOTE[r]);
    }
  };

  const pick = async (placeId: string) => {
    setBusyId(placeId);
    const p = await svc.pickupFromPlace(placeId).catch(() => null);
    setBusyId(null);
    if (!p) {
      setNoteDenied(false);
      setNote('Chưa đặt được điểm đón này. Thử chọn trên bản đồ.');
      return;
    }
    setManual(p);
    done();
  };

  const openMap = (at?: { lat: number; lng: number }, label?: string) =>
    router.push({
      pathname: '/chon-tren-ban-do',
      params: { muc: 'diem-don', ...(at ? { lat: String(at.lat), lng: String(at.lng) } : {}), ...(label ? { q: label } : {}) },
    });

  const row = (p: PlaceView) => (
    <ListRow
      key={p.id}
      icon={p.pickOnMap ? 'map' : 'pin'}
      leadTone={p.pickOnMap ? 'tint' : 'neu'}
      title={p.name}
      sub={p.pickOnMap ? [p.address, 'Chạm để ghim đúng nhà trên bản đồ'].filter(Boolean).join(' · ') : p.address}
      onPress={() => (p.pickOnMap ? openMap(p.pickOnMap, p.name) : pick(p.id))}
      disabled={busyId === p.id}
    />
  );

  const saved = home.data?.savedPlaces ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Điểm đón" backLabel={(tu && BACK_LABEL[tu]) || 'Quay lại'} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 28, gap: 12 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          role="region"
          aria-label="Điểm đón hiện tại"
          style={[elevation.e1, { padding: 16, borderRadius: radius.panel, flexDirection: 'row', alignItems: 'center', gap: 12 }]}
        >
          <Object3D name="pin" size="row" tile="brand" />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <T variant="label" color={colors.muted}>
              Đang đón ở
            </T>
            <T variant="sec">{pickup ? pickup.name : (originLabel.data ?? ' ')}</T>
            {pickup?.address ? <T variant="sub">{pickup.address}</T> : null}
          </View>
        </View>

        <Button
          label="Dùng vị trí hiện tại"
          icon="locate"
          variant="secondary"
          size="md"
          loading={locating}
          disabled={locating}
          onPress={locateHere}
        />
        {note ? <StateView kind="error" message={note} object={noteDenied ? 'lock' : undefined} /> : null}

        <SearchField
          tone="surface"
          accessibilityLabel="Tìm điểm đón"
          placeholder="Gõ địa chỉ, tên đường, toà nhà"
          value={query}
          onChangeText={setQuery}
          onClear={() => setQuery('')}
          clearLabel="Xóa chữ đã gõ"
          autoCorrect={false}
          returnKeyType="search"
          style={{ marginTop: 4, height: 56, borderRadius: radius.row, borderWidth: 1, borderColor: colors.lineSoft, boxShadow: shadow.e1 }}
        />

        {q ? (
          <View style={{ paddingTop: 4, gap: 12 }}>
            <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
              {`Kết quả cho “${q}”`}
            </T>
            {results.isError ? (
              <StateView kind="error" message="Chưa tìm được. Kiểm tra mạng rồi thử lại." onRetry={() => results.refetch()} retrying={results.isFetching} />
            ) : !results.data ? (
              <StateView kind="loading" rows={2} label="Đang tìm điểm đón" />
            ) : results.data.length === 0 ? (
              <StateView kind="empty" size="sm" card live object="compass" title="Chưa thấy địa điểm nào khớp" text="Thử gõ tên đường hoặc chọn trên bản đồ." />
            ) : (
              <ListCard accessibilityLabel="Kết quả tìm điểm đón">{results.data.map(row)}</ListCard>
            )}
          </View>
        ) : saved.length > 0 ? (
          <View accessibilityRole="toolbar" accessibilityLabel="Địa điểm đã lưu" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {saved.map((s) => (
              <FilterChip
                key={s.id}
                label={s.label}
                icon={s.icon}
                onPress={() => pick(s.placeId)}
                disabled={busyId === s.placeId}
                accessibilityLabel={`Đón ở ${s.label}`}
              />
            ))}
          </View>
        ) : null}

        <Button
          label="Chọn trên bản đồ"
          variant="text"
          size="sm"
          icon="map"
          block={false}
          onPress={() => openMap()}
          style={{ alignSelf: 'flex-start', paddingHorizontal: 4 }}
        />
      </ScrollView>
    </View>
  );
}
