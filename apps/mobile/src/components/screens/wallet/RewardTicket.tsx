import { View } from 'react-native';
import type { RewardView, VehicleClass } from '@frego/core';
import { Chip, Ticket } from '@/components/ui';
import { HIT } from '@/theme/tokens';

export interface RewardTicketProps {
  reward: RewardView;
  /** Vừa đổi xong trong phiên này: hiện chip "Đã đổi". */
  redeemed: boolean;
  /** Đang gửi lệnh đổi (khóa nút). */
  busy?: boolean;
  onRedeem: () => void;
}

/** `RewardView.kind` (bike/car/suv) → loại xe của `Ticket`. */
const VEHICLE: Record<RewardView['kind'], VehicleClass> = { bike: 'bike', car: 'car4', suv: 'car7' };

/**
 * Vé quà đổi điểm (V32-DiemThuong), ghép từ `Ticket`: cuống cam có ô xe + logo hãng và số giảm (tên hãng chỉ đọc);
 * thân vé: số điểm t-card, "Vào Ví ngay khi đổi"; cuối vé bên phải: nút "Đổi", hoặc chip "Thiếu N điểm", hoặc chip "Đã đổi".
 */
export function RewardTicket({ reward: r, redeemed, busy, onRedeem }: RewardTicketProps) {
  const canRedeem = !redeemed && r.canRedeem;
  const amount: number | null = r.amount;
  return (
    <Ticket
      tone="deal"
      amount={amount ?? undefined}
      amountText={amount === null ? r.amountText : undefined}
      providerId={r.providerId}
      vehicleClass={VEHICLE[r.kind]}
      showVehicle
      title={r.costText}
      serviceText={null}
      sub={redeemed ? 'Đã thêm vào Ví voucher' : 'Vào Ví ngay khi đổi'}
      action={
        canRedeem
          ? {
              label: 'Đổi',
              onPress: onRedeem,
              disabled: busy,
              accessibilityLabel: `Đổi ${r.costText} lấy voucher ${r.serviceText} ${r.amountText}`,
            }
          : undefined
      }
    >
      {canRedeem ? null : (
        <View style={{ marginTop: 'auto', minHeight: HIT, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
          {redeemed ? <Chip text="Đã đổi" tone="brand" icon="check" size="sm" /> : <Chip text={r.shortText} tone="neu" size="sm" />}
        </View>
      )}
    </Ticket>
  );
}
