import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { PROVIDERS, spellCode, type PublicCodeCardView } from '@frego/core';
import { BrandLogo, Chip, Icon, T, focusRingStyle, pressFeedback, useFocusRing } from '@/components/ui';
import { useReducedMotion } from '@/components/motion';
import { colors, elevation, iconSize, radius } from '@/theme/tokens';

/** Viết thường chữ đầu để ghép sau dấu "·" ("Thẻ VPBank của bạn" → "thẻ VPBank của bạn"). */
const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** Dòng điều kiện: tiêu đề mã + thẻ, ví cần có ("… · thẻ VPBank của bạn" / "… · cần thẻ VPBank"). */
export function publicCodeCondition(c: PublicCodeCardView): string {
  const card = c.okText || c.warnText;
  return card ? `${c.title} · ${lowerFirst(card)}` : c.title;
}

/**
 * Chip dưới dòng điều kiện (V32-ViVoucher): chip tin cậy của core ("18 người báo dùng được hôm nay", tông `good`) nếu có;
 * không thì cần thẻ chưa liên kết → "Cần liên kết thẻ", hoặc ghi chú đầu của mã ("1 lần mỗi tháng"), tông `neu`.
 */
function trustChip(c: PublicCodeCardView): { text: string; tone: 'good' | 'neu' } | null {
  if (c.trustText) return { text: c.trustText, tone: c.trustTone ?? 'neu' };
  if (c.otherCard) return { text: 'Cần liên kết thẻ', tone: 'neu' };
  return c.plainText ? { text: c.plainText, tone: 'neu' } : null;
}

export interface PublicCodeRowProps {
  code: PublicCodeCardView;
  onPress: (c: PublicCodeCardView) => void;
}

/**
 * Hàng mã công khai trong Ví (V32-ViVoucher, V32-ViKhach, V32-ViTrong tab Công khai): thẻ `.e0` bo 16 cao ≥ 76,
 * logo hãng 40 · mã t-card + tên hãng · dòng điều kiện · chip; mũi tên. Cả hàng là một nút mở Chi tiết mã.
 */
export const PublicCodeRow = memo(function PublicCodeRow({ code: c, onPress }: PublicCodeRowProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const provider = PROVIDERS[c.logo].name;
  const cond = publicCodeCondition(c);
  const chip = trustChip(c);
  return (
    <Pressable
      onPress={() => onPress(c)}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={[`Mã ${spellCode(c.code)}`, provider, cond, chip?.text].filter(Boolean).join(', ')}
      accessibilityHint="Mở chi tiết mã"
      style={({ pressed }) => [
        elevation.e0,
        { minHeight: 76, paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius.row, flexDirection: 'row', alignItems: 'center', gap: 12 },
        pressFeedback(pressed, 'row', reduced),
        focusRingStyle(ring.visible),
      ]}
    >
      <View style={{ alignSelf: 'flex-start' }}>
        <BrandLogo kind={c.logo} size={40} radius={radius.small} />
      </View>
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <T variant="card" numberOfLines={1} style={{ letterSpacing: 0.4, flexShrink: 1 }}>
            {c.code}
          </T>
          <T variant="sub">{provider}</T>
        </View>
        <T variant="sub">{cond}</T>
        {chip ? <Chip text={chip.text} tone={chip.tone} size="sm" /> : null}
      </View>
      <Icon name="chev" size={iconSize.md} color={colors.muted} />
    </Pressable>
  );
});
