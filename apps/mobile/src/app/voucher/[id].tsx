// 5b · Voucher tặng riêng (bảng V32-ChiTietVoucher); mã đã dùng / hết hạn: V32-MaKhongConDung.
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { placeObject3D, type VoucherDetailView } from '@frego/core';
import { BottomBar, Button, Icon, StateView, T, VehicleTile } from '@/components/ui';
import { AreaMap } from '@/components/screens/wallet/AreaMap';
import { BulletList, IconList } from '@/components/screens/wallet/DetailList';
import { Panel } from '@/components/screens/wallet/Panel';
import { TextLink } from '@/components/screens/wallet/TextLink';
import { UnavailableCode, voucherUnavailable } from '@/components/screens/wallet/UnavailableCode';
import { VoucherHero } from '@/components/screens/wallet/VoucherHero';
import { WalletHeader } from '@/components/screens/wallet/WalletHeader';
import { useApi } from '@/lib/api';
import { colors, iconSize, layout } from '@/theme/tokens';

const backToWallet = () => router.dismissTo('/vi');

/** Nơi người nhận hay đến (vẽ trên bản đồ): lấy từ ghi chú "…hay đến khu X" hoặc địa chỉ "…gần X". */
function placeFrom(d: VoucherDetailView): string | null {
  if (d.landmark) return d.landmark;
  const fromNote = /khu\s+(.+?)\.?$/i.exec(d.voucher.note)?.[1];
  if (fromNote) return fromNote.trim();
  const fromAddress = /gần\s+([^,]+)/i.exec(d.businessAddress)?.[1];
  return fromAddress ? fromAddress.trim() : null;
}

export default function VoucherDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { svc } = useApi();
  const q = useQuery({ queryKey: ['voucher', id], queryFn: () => svc.getVoucher(String(id)), enabled: !!id });
  const d = q.data;
  const unavailable = d ? voucherUnavailable(d) : null;
  const tripId = unavailable === 'used' ? d?.voucher.tripId ?? null : null;
  // Mã đã dùng: chuyến dùng mã còn chưa báo giá thì mời báo giá (V32-MaKhongConDung).
  const trip = useQuery({ queryKey: ['trip', tripId], queryFn: () => svc.getTrip(tripId!), enabled: !!tripId });
  const reportTripId = trip.data && (trip.data.trip.status === 'opened' || trip.data.trip.status === 'code_used') ? tripId : null;

  if (d && unavailable) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <WalletHeader title="Chi tiết mã" backLabel="Quay lại Ví voucher" onBack={backToWallet} />
        <UnavailableCode kind={unavailable} voucher={d} reportTripId={reportTripId} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <WalletHeader title="Voucher tặng riêng" backLabel="Quay lại Ví voucher" onBack={backToWallet} />
      {q.isPending ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }}>
          <StateView kind="loading" label="Đang tải voucher" rows={3} />
        </View>
      ) : q.isError ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }}>
          <StateView kind="error" message="Chưa tải được voucher. Kiểm tra kết nối rồi thử lại." onRetry={() => q.refetch()} />
        </View>
      ) : !d ? (
        <StateView
          kind="empty"
          object="coupon"
          title="Không tìm thấy voucher này"
          text="Có thể mã đã hết hạn hoặc thuộc tài khoản khác."
          actionLabel="Về Ví voucher"
          onAction={backToWallet}
        />
      ) : (
        <>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}>
            <VoucherHero
              businessName={d.businessName}
              businessAddress={d.businessAddress}
              category={d.category}
              sponsor={d.voucher.source === 'sponsor'}
              amount={d.voucher.amount}
              amountText={d.amountText}
              serviceText={d.serviceText}
              expiresText={d.expiresText}
              endsText={d.endsText}
              providerId={d.voucher.providerId}
              vehicleClass={d.voucher.vehicleClass}
              code={d.voucher.code}
            />

            {d.reasons.length ? (
              <Panel gap={10} style={{ paddingBottom: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name="spark" size={iconSize.md} color={colors.primary} />
                  <T variant="sec" accessibilityRole="header" style={{ flex: 1 }}>
                    Vì sao bạn được tặng
                  </T>
                </View>
                <BulletList items={d.reasons} />
                <T variant="sub" style={{ paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.lineSoft }}>
                  {`Frego tự chọn người nhận từ lịch sử chuyến bạn cho phép dùng. ${d.businessName} chỉ biết số mã đã tặng và đã dùng, không biết bạn là ai.`}
                </T>
                <TextLink
                  label="Quản lý quyền dữ liệu"
                  chevron
                  onPress={() => router.push('/quyen-rieng-tu?tu=tai-khoan')}
                  style={{ alignSelf: 'flex-start' }}
                />
              </Panel>
            ) : null}

            {d.area && d.radiusText ? (
              <Panel>
                <View style={{ gap: 4 }}>
                  <T variant="sec" accessibilityRole="header">{`Vùng áp dụng: ${d.radiusText} quanh quán`}</T>
                  <T variant="sub">Đặt điểm đến trong vòng tròn là dùng được mã.</T>
                </View>
                <AreaMap
                  businessName={d.businessName}
                  radiusText={d.radiusText}
                  placeLabel={placeFrom(d)}
                  object={d.category === 'frego' ? 'gift' : placeObject3D(d.category)}
                />
              </Panel>
            ) : null}

            <Panel>
              <T variant="sec" accessibilityRole="header">
                Điều kiện
              </T>
              {d.conditions.length ? (
                <View style={{ gap: 10 }}>
                  <View
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.lineSoft }}
                  >
                    <View accessible={false} aria-hidden>
                      <VehicleTile brand={d.voucher.providerId} kind={d.voucher.vehicleClass} />
                    </View>
                    <T variant="body" style={{ flex: 1, minWidth: 0 }}>
                      {d.conditions[0]}
                    </T>
                  </View>
                  <IconList items={d.conditions.slice(1).map((text) => ({ text, icon: 'check' as const }))} />
                </View>
              ) : null}
            </Panel>
          </ScrollView>
          <BottomBar flat>
            <Button label={d.area ? 'Tìm điểm đến trong vùng' : 'So giá và dùng mã'} onPress={() => router.push('/tim-kiem')} />
          </BottomBar>
        </>
      )}
    </View>
  );
}
