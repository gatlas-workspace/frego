import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { pressScale } from '@/components/motion';
import { colors, elevation, radius, shadow } from '@/theme/tokens';

export interface CardProps {
  children?: ReactNode;
  /** Đệm trong (thiết kế: 16 cho thẻ nội dung, 14 cho thẻ tìm kiếm, 20 cho thẻ điểm). Mặc định 16. */
  padding?: number;
  /** Khoảng cách giữa các con (thiết kế hay dùng 8–12). */
  gap?: number;
  /**
   * Nền: surface (v3: trắng viền `line`, bóng nhẹ, bo 16) · primary (tím, không bóng — thẻ Điểm thưởng) · bg (xám nền, không bóng) ·
   * e1 (v3.2 `.e1`: thẻ nội dung nổi, viền `lineSoft`, bóng e1, bo 20) · e0 (v3.2 `.e0`: viền `line`, không bóng, bo 16).
   */
  tone?: 'surface' | 'primary' | 'bg' | 'e1' | 'e0';
  /** Cắt nội dung theo bo góc (thẻ có vạch răng cưa / dải màu ở đáy). */
  clip?: boolean;
  /** Có onPress thì cả thẻ là một nút. */
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

/** Thẻ trắng bo 16, viền mảnh (UI v3) — khối nội dung cơ bản của mọi màn. */
export function Card({
  children,
  padding = 16,
  gap,
  tone = 'surface',
  clip,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  style,
}: CardProps) {
  const bg = tone === 'primary' ? colors.primary : tone === 'bg' ? colors.bg : colors.surface;
  const r = tone === 'e1' ? radius.panel : tone === 'e0' ? radius.row : radius.card;
  const outer: ViewStyle =
    tone === 'e1' || tone === 'e0'
      ? { ...elevation[tone], borderRadius: r }
      : {
          borderRadius: r,
          backgroundColor: bg,
          boxShadow: tone === 'surface' ? shadow.card : undefined,
          ...(tone === 'surface' ? { borderWidth: 1, borderColor: colors.line } : null),
        };
  // Bóng nằm ở khung ngoài, phần cắt theo bo góc ở khung trong để không mất bóng.
  const inner = clip ? <View style={{ borderRadius: r, overflow: 'hidden', padding, gap }}>{children}</View> : children;
  const own: ViewStyle = clip ? {} : { padding, gap };
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        style={({ pressed }) => [
          outer,
          own,
          pressed && { backgroundColor: tone === 'primary' ? colors.primaryDeep : tone === 'bg' ? colors.track : colors.surfaceAlt },
          pressScale(pressed),
          style,
        ]}
      >
        {inner}
      </Pressable>
    );
  }
  return (
    <View accessibilityLabel={accessibilityLabel} style={[outer, own, style]}>
      {inner}
    </View>
  );
}
