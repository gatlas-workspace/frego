import { memo } from 'react';
import { formatVndSpoken, serviceShortLabel, type Object3DKey, type WalletGiftView } from '@frego/core';
import { Ticket, type TicketChip } from '@/components/ui';

/** Chip hạn dùng cuối vé: mã quán luôn đếm ngày (cam); mã Frego đếm ngày khi còn ≤ 7 ngày, xa hơn ghi "HSD dd/mm/yyyy" (xám). */
function statusChip(g: WalletGiftView): TicketChip {
  if (g.source === 'sponsor' && g.daysLeftText) return { text: g.daysLeftText, tone: 'deal' };
  if (/^HSD/.test(g.endsText)) return { text: g.expiresText || g.endsText, tone: 'neu' };
  return { text: g.endsText, tone: 'deal' };
}

/** Vật 3D: ngành quán (mã quán), đồng xu (mã đổi điểm, bảng V32-ViVoucher), quà (mã Frego khác). */
function objectOf(g: WalletGiftView, sponsor: boolean): Object3DKey {
  if (g.origin === 'reward') return 'coins';
  const k = g.obj3d;
  if (sponsor && k && k !== 'bike' && k !== 'car4' && k !== 'car7') return k;
  return sponsor && g.category ? g.category : 'gift';
}

/**
 * Vé trong Ví › Tặng bạn (V32-ViVoucher), ghép từ `Ticket`:
 * - Mã quán tài trợ: cuống cam có ô xe + logo hãng, số giảm; thân: vật ngành 20 + tên quán, lý do tặng, địa chỉ có ghim, "Còn N ngày", nút "Xem mã".
 * - Quà chào mừng: cuống tím vật quà 56, số giảm, nhãn hãng + loại xe; thân: mã, lời ghi, hạn, nút "Đặt xe".
 * - Mã đổi điểm: cuống tím vật đồng xu; thân: "Đổi từ … điểm", "Frego tài trợ, dùng như mã thường", HSD, nút "Đặt xe".
 * Cả vé là một nút (nút cuối vé chỉ để nhìn, không lồng nút trong nút).
 */
export const GiftTicket = memo(function GiftTicket({ gift: g, onPress }: { gift: WalletGiftView; onPress: (g: WalletGiftView) => void }) {
  const sponsor = g.tag === 'sponsor';
  const service = serviceShortLabel(g.providerId, g.vehicleClass);
  const status = statusChip(g);
  const action = sponsor ? 'Xem mã' : 'Đặt xe';
  const amountSpoken = typeof g.amount === 'number' ? `giảm ${formatVndSpoken(g.amount)}` : g.amountText;

  let title: string;
  let sub: string;
  if (sponsor) {
    title = g.title;
    sub = g.line;
  } else if (g.origin === 'reward') {
    title = g.line.replace(/\s+thưởng$/, '');
    sub = 'Frego tài trợ, dùng như mã thường';
  } else {
    title = g.code ?? g.title;
    sub = g.line;
  }

  const label = [
    sponsor ? `Xem voucher ${title}` : title,
    amountSpoken,
    `dùng cho ${service}`,
    sub,
    sponsor ? g.address : null,
    status.text,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Ticket
      tone={sponsor ? 'deal' : 'brand'}
      amount={g.amount}
      amountText={g.amount === undefined ? g.amountText : undefined}
      object={objectOf(g, sponsor)}
      providerId={g.providerId}
      vehicleClass={g.vehicleClass}
      showVehicle={sponsor}
      // Bảng: quà chào mừng ghi hãng + loại xe dưới số tiền; mã đổi điểm và mã quán chỉ đọc (ô xe đã có logo).
      sourceLabel={g.origin === 'welcome' ? service : undefined}
      title={title}
      serviceText={null}
      sub={sub}
      address={sponsor ? g.address : null}
      addressIcon
      compactSub
      status={status}
      action={{ label: action }}
      onPress={() => onPress(g)}
      accessibilityLabel={label}
    />
  );
});
