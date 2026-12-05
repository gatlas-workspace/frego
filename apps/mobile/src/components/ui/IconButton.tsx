import { Platform, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { focusRingStyle, useFocusRing } from './Button';
import { Icon } from './Icon';
import { pressScale } from '@/components/motion';
import { colors, elevation, HIT, iconSize, radius, shadow } from '@/theme/tokens';

/**
 * Kiểu nút chỉ có icon:
 * - `e1` (mặc định): trắng viền `lineSoft`, bóng `.e1` (nút nổi trên bản đồ Khám phá, nút đầu màn v3.2).
 * - `e0`: trắng viền 1 `line`, không bóng (nút tim, chia sẻ trong tấm V32-KhamPhaQuan `.kq-ic`).
 * - `float`: trắng, bóng nổi `floatButton` (nút chia sẻ ở V32-RuBanDaGui).
 * - `soft`: nền `surfaceAlt` (nút trong hộp thoại).
 * - `plain`: trong suốt.
 */
export type IconButtonVariant = 'e1' | 'e0' | 'float' | 'soft' | 'plain';

export interface IconButtonProps {
  icon: IconName;
  /** Nhãn đọc (bắt buộc: nút chỉ có icon), VD "Chia sẻ liên kết mời". */
  accessibilityLabel: string;
  onPress: () => void;
  variant?: IconButtonVariant;
  /** `round` tròn 44 (mặc định) · `square` 46×56 bo 16 (thanh trên bản đồ Khám phá `.kp-sq`). */
  shape?: 'round' | 'square';
  /** Nút bật/tắt: bật thì nền `primary`, icon trắng (`aria-pressed`). Bỏ trống với nút thường. */
  pressed?: boolean;
  /** `link` khi nút mở màn khác. Mặc định `button`. */
  role?: 'button' | 'link';
  /** Màu icon (mặc định `ink`). */
  iconColor?: string;
  /** Cỡ icon: 24 (mặc định, nút 44) hoặc 20 (nút trong tấm). */
  iconSize?: number;
  /** Tô đặc icon (tim đã thích). */
  filled?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const LOOK: Record<IconButtonVariant, ViewStyle> = {
  e1: elevation.e1,
  e0: elevation.e0,
  float: { backgroundColor: colors.surface, boxShadow: shadow.floatButton },
  soft: { backgroundColor: colors.surfaceAlt },
  plain: { backgroundColor: 'transparent' },
};

/**
 * Nút chỉ có icon dùng chung (gộp `MapIconButton` của Khám phá và `ShareRoundButton` của Rủ bạn): vùng chạm ≥ 44,
 * co .97 khi nhấn, vòng focus trên web. Nút quay lại/đóng dùng `BackButton`.
 */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'e1',
  shape = 'round',
  pressed,
  role = 'button',
  iconColor = colors.ink,
  iconSize: size = iconSize.lg,
  filled,
  disabled,
  accessibilityHint,
  style,
  testID,
}: IconButtonProps) {
  const ring = useFocusRing();
  const sq = shape === 'square';
  const on = pressed === true;
  const pressedAttr = pressed !== undefined && Platform.OS === 'web' ? ({ 'aria-pressed': on } as object) : null;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={pressed === undefined ? { disabled: !!disabled } : { selected: on, disabled: !!disabled }}
      {...pressedAttr}
      hitSlop={sq ? undefined : 4}
      style={({ pressed: p }) => [
        {
          width: sq ? 46 : HIT,
          height: sq ? 56 : HIT,
          borderRadius: sq ? radius.button : HIT / 2,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
        },
        LOOK[variant],
        p && !on && variant !== 'plain' ? { backgroundColor: colors.surfaceAlt } : null,
        p && variant === 'plain' ? { backgroundColor: colors.track } : null,
        on ? { backgroundColor: colors.primary, borderColor: colors.primary } : null,
        pressScale(p && !disabled),
        focusRingStyle(ring.visible, false, typeof LOOK[variant].boxShadow === 'string' ? (LOOK[variant].boxShadow as string) : undefined),
        style,
      ]}
    >
      <Icon name={icon} size={size} color={on ? colors.white : iconColor} filled={filled} />
    </Pressable>
  );
}
