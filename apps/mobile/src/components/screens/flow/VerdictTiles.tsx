import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName, PriceVerdict } from '@frego/core';
import { Icon, T, useFocusRing, focusRingStyle } from '@/components/ui';
import { pressScale } from '@/components/motion';
import { colors, elevation, iconSize, radius, shadow } from '@/theme/tokens';

const TILES: { key: PriceVerdict; label: string; icon: IconName; bg: string; fg: string }[] = [
  { key: 'cheaper', label: 'Rẻ hơn', icon: 'cheaper', bg: colors.goodBg, fg: colors.goodInk },
  { key: 'within', label: 'Đúng khoảng', icon: 'range', bg: colors.primarySoft, fg: colors.primary },
  { key: 'pricier', label: 'Đắt hơn', icon: 'pricier', bg: colors.badSoft, fg: colors.errInk },
];

export interface VerdictTilesProps {
  onPick: (verdict: PriceVerdict) => void;
  /** Đang gửi: khóa cả ba ô. */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

function Tile({ t, onPick, disabled }: { t: (typeof TILES)[number]; onPick: (v: PriceVerdict) => void; disabled?: boolean }) {
  const ring = useFocusRing();
  return (
    <Pressable
      onPress={() => onPick(t.key)}
      disabled={disabled}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={t.label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        elevation.e1,
        {
          flex: 1,
          minWidth: 0,
          minHeight: 100,
          paddingVertical: 12,
          paddingHorizontal: 4,
          borderRadius: radius.panel,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.5 : 1,
        },
        focusRingStyle(ring.visible, false, shadow.e1),
        pressScale(pressed),
      ]}
    >
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={t.icon} size={iconSize.lg} color={t.fg} strokeWidth={iconSize.stroke} />
      </View>
      <T variant="card" color={t.fg} align="center" numberOfLines={2}>
        {t.label}
      </T>
    </Pressable>
  );
}

/** Ba ô báo giá một chạm `.e1` bo 20: Rẻ hơn · Đúng khoảng · Đắt hơn (bảng V32-BaoGia). */
export function VerdictTiles({ onPick, disabled, style }: VerdictTilesProps) {
  return (
    <View role="group" accessibilityLabel="Giá thật so với ước tính" style={[{ flexDirection: 'row', gap: 10 }, style]}>
      {TILES.map((t) => (
        <Tile key={t.key} t={t} onPick={onPick} disabled={disabled} />
      ))}
    </View>
  );
}
