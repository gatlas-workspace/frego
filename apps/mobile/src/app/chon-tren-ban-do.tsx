// Chọn trên bản đồ (bảng V32-ChonTrenBanDo; mở từ Điểm đón với `muc=diem-don`: V32-ChonDiemDonBanDo):
// kéo bản đồ để đặt ghim giữa màn, Frego đổi điểm ghim thành địa chỉ, bấm "Đến đây" / "Đón ở đây".
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LatLng } from '@frego/core';
import { ZoomButtons } from '@/components/ui/ZoomButtons';
import { PickMap } from '@/components/map/PickMap';
import { PickPin } from '@/components/map/PickPin';
import type { PickMapHandle } from '@/components/map/pick-types';
import { BackButton, Button, Icon, IconButton, Sheet, Skeleton, StateView, T } from '@/components/ui';
import { useStartTrip } from '@/components/screens/flow/useStartTrip';
import { useApi } from '@/lib/api';
import { usePickup } from '@/lib/pickup';
import { colors, elevation, HIT, iconSize, radius, shadow } from '@/theme/tokens';

/** Làm tròn ~1 m để không hỏi địa chỉ lại khi bản đồ chỉ nhích. */
const round = (p: LatLng) => ({ lat: Math.round(p.lat * 1e5) / 1e5, lng: Math.round(p.lng * 1e5) / 1e5 });
const FLOAT = { borderWidth: 1, borderColor: colors.lineSoft, boxShadow: shadow.e1 } as const;

export default function PickOnMapScreen() {
  const insets = useSafeAreaInsets();
  /** Chiều cao tấm dưới (đo thật): nút ⓘ ghi nguồn nằm ngay phía trên. */
  const [sheetH, setSheetH] = useState(0);
  const { svc } = useApi();
  const params = useLocalSearchParams<{ lat?: string; lng?: string; q?: string; muc?: string }>();
  const { go, busyId, error } = useStartTrip();
  /** Mở từ màn Điểm đón: ghim chọn điểm đón thay vì điểm đến. */
  const forPickup = params.muc === 'diem-don';
  const { setManual } = usePickup();
  const [pickupBusy, setPickupBusy] = useState(false);
  const [pickupError, setPickupError] = useState<string | null>(null);
  const confirmPickup = async (id: string) => {
    setPickupBusy(true);
    setPickupError(null);
    const p = await svc.pickupFromPlace(id).catch(() => null);
    setPickupBusy(false);
    if (!p) {
      setPickupError('Chưa đặt được điểm đón này. Thử lại sau giây lát.');
      return;
    }
    setManual(p);
    // Về màn trước màn Điểm đón (Trang chủ / Chọn điểm đến).
    if (router.canDismiss()) router.dismiss(2);
    else router.replace('/');
  };
  const mapRef = useRef<PickMapHandle>(null);

  const fromParams = params.lat && params.lng ? { lat: Number(params.lat), lng: Number(params.lng) } : null;
  const origin = useQuery({ queryKey: ['originPoint'], queryFn: () => svc.originPoint() });
  const initial = fromParams && Number.isFinite(fromParams.lat) && Number.isFinite(fromParams.lng) ? fromParams : origin.data;

  const [center, setCenter] = useState<LatLng | null>(null);
  // Chờ bản đồ đứng yên 400 ms mới hỏi địa chỉ.
  const [settled, setSettled] = useState<LatLng | null>(null);
  useEffect(() => {
    if (!center) return;
    const t = setTimeout(() => setSettled(round(center)), 400);
    return () => clearTimeout(t);
  }, [center]);

  const point = useQuery({
    queryKey: ['describePoint', settled?.lat, settled?.lng],
    queryFn: () => svc.describePoint(settled!),
    enabled: !!settled,
    staleTime: Infinity,
  });
  const moving = !!center && (!settled || round(center).lat !== settled.lat || round(center).lng !== settled.lng);
  const failed = !moving && point.isError;
  const ready = !!point.data && !moving && !point.isFetching && !failed;
  const busy = !!point.data && busyId === point.data.id;

  const confirmLabel = forPickup ? 'Đón ở đây' : 'Đến đây';
  const confirm = (
    <Button
      label={confirmLabel}
      disabled={!ready || (forPickup ? pickupBusy : busy)}
      loading={forPickup ? pickupBusy : busy}
      onPress={() => point.data && (forPickup ? confirmPickup(point.data.id) : go(point.data.id))}
      accessibilityHint={
        forPickup ? 'Chọn điểm đang ghim làm điểm đón' : 'Chọn điểm đang ghim làm điểm đến, rồi gắn voucher và so giá'
      }
      style={failed ? { flex: 1 } : undefined}
    />
  );

  const head = (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
      <View style={{ width: HIT, height: HIT, borderRadius: radius.chip, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        {forPickup ? (
          // Bảng V32-ChonDiemDonBanDo: vòng r=7 nét 2 xanh điểm đón (khác icon tâm ngắm của nút "Về vị trí của tôi").
          <View aria-hidden style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.pickupDot }} />
        ) : (
          <Icon name="pin" size={iconSize.lg} color={colors.primary} />
        )}
      </View>
      <View role="status" accessibilityLiveRegion="polite" style={{ flex: 1, minWidth: 0, minHeight: HIT, justifyContent: failed ? 'center' : 'flex-start', gap: 2 }}>
        {moving && forPickup ? null : (
          <T variant="label" color={colors.muted}>
            {forPickup ? 'Điểm đón' : 'Điểm đến'}
          </T>
        )}
        {moving ? (
          <T variant="card" color={colors.ink2} style={forPickup ? { paddingTop: 12 } : undefined}>
            Thả tay để chọn điểm này…
          </T>
        ) : ready ? (
          <>
            <T variant="sec" numberOfLines={2}>
              {point.data!.name}
            </T>
            {point.data!.address ? (
              <T variant="sub" numberOfLines={2}>
                {point.data!.address}
              </T>
            ) : null}
          </>
        ) : failed ? null : (
          <>
            <Skeleton width={168} height={18} style={{ marginTop: 2, marginBottom: 3 }} />
            <T variant="sub">Đang tìm địa chỉ…</T>
          </>
        )}
      </View>
      {moving && forPickup ? null : (
        <IconButton
          icon="locate"
          variant="e0"
          iconColor={colors.ink2}
          accessibilityLabel="Về vị trí của tôi"
          onPress={() => origin.data && mapRef.current?.centerOn(origin.data)}
        />
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.mapBg }}>
      {initial ? <PickMap ref={mapRef} initial={initial} onCenterChange={setCenter} attributionBottom={sheetH + 2} /> : null}
      {initial ? <PickPin pickup={forPickup} lifted={moving} /> : null}

      <View style={{ position: 'absolute', top: Math.max(insets.top + 8, 52), left: 16, right: 16, flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <BackButton variant="float" style={FLOAT} accessibilityLabel={forPickup ? 'Quay lại đổi điểm đón' : 'Quay lại tìm điểm đến'} />
        <View style={{ flex: 1, minWidth: 0 }}>
          {forPickup || params.q ? (
            <View style={[elevation.e1, { borderRadius: radius.row, paddingVertical: 10, paddingHorizontal: 14 }]}>
              <T variant="sub">
                {forPickup ? 'Kéo bản đồ để đặt ghim đúng chỗ ' : 'Kéo bản đồ để ghim đúng nhà trên '}
                <T variant="sub" weight={700} color={colors.ink}>
                  {forPickup ? 'tài xế đón' : params.q}
                </T>
              </T>
            </View>
          ) : null}
        </View>
        {initial ? <ZoomButtons onZoomIn={() => mapRef.current?.zoomIn()} onZoomOut={() => mapRef.current?.zoomOut()} /> : null}
      </View>

      <View onLayout={(e) => setSheetH(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <Sheet
          collapsed
          scroll={false}
          header={head}
          style={{ marginTop: 0 }}
          footer={
            <View style={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: Math.max(insets.bottom, 24), gap: 12 }}>
              {failed ? (
                <StateView kind="error" message="Chưa đọc được địa chỉ ở điểm này. Kéo ghim sang chỗ khác hoặc gõ địa chỉ." />
              ) : null}
              {error || pickupError ? <StateView kind="error" message={(error ?? pickupError)!} /> : null}
              {failed ? (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button
                    label="Gõ địa chỉ"
                    variant="secondary"
                    icon="search"
                    onPress={() => (router.canGoBack() ? router.back() : router.replace(forPickup ? '/diem-don' : '/tim-kiem'))}
                    style={{ flex: 1, paddingHorizontal: 12 }}
                  />
                  {confirm}
                </View>
              ) : (
                confirm
              )}
            </View>
          }
        />
      </View>
    </View>
  );
}
