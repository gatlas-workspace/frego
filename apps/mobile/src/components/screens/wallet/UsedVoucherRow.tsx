import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { formatVndSpoken, type UsedVoucherView } from '@frego/core';
import { Icon, Price, T, focusRingStyle, pressFeedback, useFocusRing } from '@/components/ui';
import { useReducedMotion } from '@/components/motion';
import { colors, iconSize } from '@/theme/tokens';

/** "Đã dùng 22/11/2026" → "dùng 22/11/2026" (bảng V32-ViVoucher tab Đã dùng). */
const usedShort = (s: string) => s.replace(/^Đã\s+/, '');

export interface UsedVoucherRowProps {
  item: UsedVoucherView;
  onPress: (item: UsedVoucherView) => void;
}

/**
 * Hàng mã đã dùng (V32-ViVoucher tab Đã dùng): cao ≥ 68, tên t-card + "Grab xe máy · dùng 22/11/2026", số giảm p-row màu `ink2`,
 * mũi tên. Đặt trong `ListCard`. Bấm mở màn "Mã này không dùng lại được" (V32-MaKhongConDung).
 */
export const UsedVoucherRow = memo(function UsedVoucherRow({ item: u, onPress }: UsedVoucherRowProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const amount: number | null = u.amount;
  const sub = `${u.serviceText} · ${usedShort(u.usedText)}`;
  return (
    <Pressable
      onPress={() => onPress(u)}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={[u.title, sub, amount !== null ? `giảm ${formatVndSpoken(amount)}` : u.amountText].join(', ')}
      style={({ pressed }) => [
        { minHeight: 68, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
        pressFeedback(pressed, 'row', reduced),
        focusRingStyle(ring.visible),
      ]}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <T variant="card">{u.title}</T>
        <T variant="sub">{sub}</T>
      </View>
      {amount !== null ? <Price amount={amount} discount size="row" color={colors.ink2} /> : null}
      <Icon name="chev" size={iconSize.md} color={colors.muted} />
    </Pressable>
  );
});
