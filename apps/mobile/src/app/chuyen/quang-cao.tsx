// Màn 2c · Quảng cáo nhà tài trợ (bảng V32-QuangCao có banner, V32-QuangCaoGon chưa có banner; chốt 27/11/2026):
// sau khi chọn hãng ở So giá, nếu mã gắn ở hãng đó là của quán tài trợ thì hiện quảng cáo của quán, rồi mới sang Mở app.
// Nút "Nhận mã giảm giá" bấm được ngay; mỗi chuyến tính 1 lượt xem cho báo cáo doanh nghiệp (chỉ số tổng).
import { Redirect, router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Button, Chip, Sheet, SheetCloseButton, T, Ticket } from '@/components/ui';
import { BannerImage } from '@/components/screens/flow/BannerImage';
import { ShopCard } from '@/components/screens/flow/ShopCard';
import { TripMapBackdrop } from '@/components/screens/flow/TripMapBackdrop';
import { useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, space } from '@/theme/tokens';

export default function SponsorAdScreen() {
  const { svc } = useApi();
  const { plan, openView, sponsorAd: ad } = useTripFlow();
  const counted = useRef(false);

  // Ghi 1 lượt xem khi quảng cáo hiện (RPC tự bỏ qua nếu chuyến đã tính).
  useEffect(() => {
    if (!ad || !openView || counted.current) return;
    counted.current = true;
    void svc.recordAdView(openView.trip.id);
  }, [ad, openView, svc]);

  if (!plan) return <Redirect href="/tim-kiem" />;
  if (!openView) return <Redirect href="/chuyen/so-gia" />;
  if (!ad) return <Redirect href="/chuyen/mo-app" />;

  // Đóng hay bấm nút đều sang màn Mở app (mã đã được phát, không mất).
  const next = () => router.replace('/chuyen/mo-app');
  const closeLabel = `Đóng quảng cáo, ${ad.ctaLabel.charAt(0).toLowerCase()}${ad.ctaLabel.slice(1)}`;
  const shopLines = [
    { icon: 'pin' as const, text: ad.address, strong: ad.distanceText || undefined },
    ...(ad.hoursText ? [{ icon: 'clock' as const, text: ad.hoursText }] : []),
  ];

  return (
    <Sheet
      kind="screen"
      backdrop={<TripMapBackdrop vehicleClass={openView.vehicleClass} sponsorId={ad.businessId} />}
      onClose={next}
      closeLabel={closeLabel}
      showClose={false}
      scroll
      gap={ad.banner ? 10 : space[4]}
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Chip text="Tài trợ" tone="neu" />
          <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
            Quán tặng mã cho chuyến của bạn
          </T>
          <SheetCloseButton onPress={next} label={closeLabel} />
        </View>
      }
      footer={
        <View style={{ gap: space[2] }}>
          <Button label={ad.ctaLabel} onPress={next} />
          {ad.banner ? (
            <T variant="sub" color={colors.muted} align="center">
              Ưu đãi tại quán được lưu ở Ví › Tại quán, mở lại khi tới quán.
            </T>
          ) : null}
        </View>
      }
    >
      {ad.banner ? (
        <>
          {/* Ảnh banner quán tải lên (bảng vẽ mẫu dải cam + vật 3D; dữ liệu thật là ảnh). */}
          <BannerImage uri={ad.banner.imageUrl} label={`Ảnh quảng cáo của ${ad.name}: ${ad.banner.title}`} />
          <View style={{ gap: 6 }}>
            <T variant="screen" accessibilityRole="header">
              {ad.banner.title}
            </T>
            {ad.banner.body ? (
              <T variant="body" color={colors.ink2}>
                {ad.banner.body}
              </T>
            ) : null}
          </View>
        </>
      ) : null}

      <ShopCard
        category={ad.category}
        name={ad.name}
        nameVariant={ad.banner ? 'sec' : 'screen'}
        tag={ad.industry || undefined}
        lines={shopLines}
      />

      <Ticket
        tone="deal"
        amount={openView.codeAmount ?? undefined}
        providerId={openView.providerId}
        vehicleClass={openView.vehicleClass}
        title={ad.giftText}
        note
        serviceText={null}
        notchColor={colors.surface}
      />
    </Sheet>
  );
}
