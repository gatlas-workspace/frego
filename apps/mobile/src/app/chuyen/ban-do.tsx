// Màn 2b' · Bản đồ chuyến: quán tài trợ dùng được quanh điểm đến (bảng V32-BanDoChuyen).
// Mở từ chip "Quán tài trợ · N dùng được" (hoặc chạm ghim) ở Gắn voucher và So giá.
import { useQuery } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEST_RING_M, PROVIDER_ORDER, VEHICLE_TABS } from '@frego/core';
import { MapSurface } from '@/components/map/MapSurface';
import { useTraveler } from '@/components/map/TravelerMarker';
import { BackButton, Button, Chip, Icon, SheetHandle, T } from '@/components/ui';
import { ShopCard } from '@/components/screens/flow/ShopCard';
import { useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, elevation, iconSize, radius, shadow, space, srOnly } from '@/theme/tokens';

/** Chiều cao tấm "Bảng giá" ở đáy (tay nắm + hàng nút 56 + đệm), chừa ra khi canh khung bản đồ. */
const PANEL_H = 112;
/** Thẻ quán nổi phía trên tấm. */
const CARD_H = 250;

export default function TripMapScreen() {
  const insets = useSafeAreaInsets();
  const { svc } = useApi();
  const { plan, vehicleClass, start } = useTripFlow();
  // Avatar chạy từ điểm đón tới điểm đến, đường vẽ dần theo (plan 19).
  const traveler = useTraveler();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);

  const sponsors = useQuery({
    queryKey: ['usable-sponsors', plan?.dest.id, plan?.at],
    queryFn: () => svc.usableSponsors(plan!),
    enabled: !!plan,
  });
  const routeLine = useQuery({
    queryKey: ['route-line', plan?.origin.lat, plan?.origin.lng, plan?.dest.id, vehicleClass],
    queryFn: () => svc.routeLine(plan!, vehicleClass),
    enabled: !!plan,
    staleTime: Infinity,
  });
  const pins = sponsors.data ?? [];

  // Bảng: mở màn là thấy thẻ quán gần nhất; người dùng đóng thẻ thì giữ đóng.
  useEffect(() => {
    if (!touched && !selectedId && pins[0]) setSelectedId(pins[0].businessId);
  }, [pins, selectedId, touched]);

  if (!plan) return <Redirect href="/tim-kiem" />;

  const selected = pins.find((p) => p.businessId === selectedId) ?? null;
  const isDest = !!selected && plan.dest.id === `biz:${selected.businessId}`;
  const top = Math.max(insets.top + space[2], 48);
  const bottomInset = PANEL_H + (selected ? CARD_H : 0);
  const kindLabel = VEHICLE_TABS.find((t) => t.key === vehicleClass)?.label ?? '';
  const originName = plan.title.split(' → ')[0] ?? plan.origin.label;

  const goTo = async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      await start(`biz:${selected.businessId}`, { preferredCampaignId: selected.campaignId });
      router.dismissTo('/chuyen/gan-voucher');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.mapBg }}>
      <T accessibilityRole="header" style={srOnly}>
        {`Bản đồ chuyến ${plan.title.replace(' → ', ' đến ')}, quán tài trợ quanh điểm đến`}
      </T>
      <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
        <MapSurface
          origin={{ lat: plan.origin.lat, lng: plan.origin.lng, label: originName === 'Vị trí hiện tại' ? 'Vị trí của bạn' : originName }}
          dest={{ lat: plan.dest.lat, lng: plan.dest.lng, label: plan.dest.name }}
          route={routeLine.data ?? plan.route}
          sponsors={pins}
          nearbyRadiusM={DEST_RING_M}
          selectedId={selectedId}
          onSelect={(id) => {
            setTouched(true);
            setSelectedId(id);
          }}
          bottomInset={bottomInset}
          fitKey={selected ? 'the' : 'tron'}
          attributionBottom={PANEL_H + (selected ? CARD_H : 44) + 6}
          traveler={traveler}
        />
      </View>

      {/* Hàng trên: quay lại + số quán dùng được */}
      <View
        style={{ position: 'absolute', top, left: space[4], right: space[4], flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
      >
        <BackButton variant="float" onPress={() => (router.canGoBack() ? router.back() : router.replace('/chuyen/so-gia'))} accessibilityLabel="Quay lại bảng giá" />
        <View
          accessible
          accessibilityLabel={`${pins.length} quán tài trợ dùng được cho chuyến này`}
          style={[elevation.e1, { minHeight: 40, paddingLeft: space[3], paddingRight: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6 }]}
        >
          <Icon name="pin" size={iconSize.sm} color={colors.ink} strokeWidth={iconSize.stroke} />
          <T variant="sub" weight={600} color={colors.ink} numberOfLines={1}>
            {'Quán tài trợ · '}
            <T variant="sub" weight={600} color={colors.dealInk}>
              {`${pins.length} dùng được`}
            </T>
          </T>
        </View>
      </View>

      {/* Đáy: gợi ý / thẻ quán, rồi tấm Bảng giá */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, gap: 6 }}>
        {!selected && pins.length > 0 ? (
          <View style={{ paddingHorizontal: space[4], flexDirection: 'row' }}>
            <View accessibilityLiveRegion="polite" style={[elevation.e1, { paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: 14 }]}>
              <T variant="sub" weight={600}>
                Chạm ghim cam để xem quán
              </T>
            </View>
          </View>
        ) : null}
        {selected ? (
          <ShopCard
            category={selected.category}
            name={selected.name}
            nameVariant="card"
            gap={space[2]}
            onClose={() => {
              setTouched(true);
              setSelectedId(null);
            }}
            style={{ marginHorizontal: space[4], marginBottom: 6 }}
          >
            <T variant="sub" style={{ marginTop: -6 }}>
              {`${selected.address} · ${selected.distanceText.charAt(0).toLowerCase()}${selected.distanceText.slice(1)}`}
            </T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <Chip text={selected.amountText} tone="deal" size="sm" />
              <T variant="sub" weight={600} color={colors.ink} style={{ flex: 1, minWidth: 0 }}>
                {`${selected.serviceText} · ${selected.hoursText.charAt(0).toLowerCase()}${selected.hoursText.slice(1)}`}
              </T>
            </View>
            {/* Chip 1 dòng (bảng: "Điểm đến nằm trong vùng tặng mã"); câu dài của core chỉ giữ vế đầu, đọc đủ cho trình đọc màn hình. */}
            <View accessible accessibilityLabel={selected.statusText} style={{ alignSelf: 'flex-start', maxWidth: '100%' }}>
              <Chip text={selected.statusText.split(', ')[0] ?? selected.statusText} tone="good" size="sm" icon="check" />
            </View>
            {isDest ? null : (
              <Button
                label="Đặt xe tới quán"
                variant="secondary"
                size="sm"
                icon="map"
                loading={busy}
                onPress={goTo}
                accessibilityHint="Đổi điểm đến của chuyến thành quán này rồi gắn mã của quán"
              />
            )}
          </ShopCard>
        ) : null}
        <View
          style={{
            paddingTop: space[2],
            paddingHorizontal: space[4],
            paddingBottom: Math.max(insets.bottom, 26),
            gap: space[2],
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.sheetTop,
            borderTopRightRadius: radius.sheetTop,
            boxShadow: shadow.sheetUp,
          }}
        >
          <View style={{ marginTop: 2 }}>
            <SheetHandle />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
            <View style={{ flex: 1, minWidth: 0, paddingLeft: space[1], gap: 2 }}>
              <T variant="sec" accessibilityRole="header">
                Bảng giá
              </T>
              <T variant="sub" weight={600} numberOfLines={1}>
                {`${kindLabel} · ${PROVIDER_ORDER.length} hãng`}
              </T>
            </View>
            <Button label="Xem bảng giá" icon="chev" block={false} onPress={() => router.dismissTo('/chuyen/so-gia')} />
          </View>
        </View>
      </View>
    </View>
  );
}
