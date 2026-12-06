import { useRef } from 'react';
import { Platform, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { focusRingStyle, useFocusRing } from './Button';
import { Icon } from './Icon';
import { Pop, pressScale } from '@/components/motion';
import { haptics } from '@/lib/haptics';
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

interface IconButtonBase {
  onPress: () => void;
  variant?: IconButtonVariant;
  /**
   * `round` tròn 44 (mặc định) · `square` 46×56 bo 16 (thanh trên bản đồ Khám phá `.kp-sq`) ·
   * `rounded` 44 bo 14 (nút tim, chia sẻ trong tấm V32-KhamPhaQuan `.kq-ic`).
   */
  shape?: 'round' | 'square' | 'rounded';
  /** Nút bật/tắt: bật thì nền `primary`, icon trắng (`aria-pressed`). Bỏ trống với nút thường. Nút thích dùng `like`. */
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

/** Nút icon thường: `icon` và nhãn đọc bắt buộc. */
interface IconButtonPlain extends IconButtonBase {
  icon: IconName;
  /** Nhãn đọc (bắt buộc: nút chỉ có icon), VD "Chia sẻ liên kết mời". */
  accessibilityLabel: string;
  like?: undefined;
  likeTarget?: undefined;
}

/**
 * Nút "thích" bật/tắt (tim): bật thì tim tô đặc màu `bad` (trên `e0`/`e1` thêm nền `badSoft`, bỏ viền như `.kq-ic`
 * đã thích), tắt thì tim rỗng màu `iconColor`. Mỗi lần chuyển sang thích, tim bật nhẹ .85 → 1 trong 160ms (`Pop`,
 * `kpLike` của bảng); bấm thì rung `selection`.
 * Nhãn mặc định "Thích …" / "Bỏ thích …" theo `likeTarget`; `accessibilityState.selected` theo `like`.
 */
interface IconButtonLike extends IconButtonBase {
  /** Đang thích. */
  like: boolean;
  icon?: 'heart';
  /** Tên thứ được thích, đọc sau nhãn: "Thích Cà phê Mây". */
  likeTarget?: string;
  /** Nhãn đọc riêng (ghi đè "Thích …" / "Bỏ thích …"), VD theo câu của bảng. */
  accessibilityLabel?: string;
}

export type IconButtonProps = IconButtonPlain | IconButtonLike;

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
export function IconButton(props: IconButtonProps) {
  const {
    accessibilityLabel,
    onPress,
    variant = 'e1',
    shape = 'round',
    role = 'button',
    iconSize: size = iconSize.lg,
    disabled,
    accessibilityHint,
    style,
    testID,
  } = props;
  const ring = useFocusRing();
  const sq = shape === 'square';
  const isLike = props.like !== undefined;
  const liked = props.like === true;
  // Nút thích bật/tắt theo `like`; nút thường theo `pressed` (nền tím khi bật).
  const pressed = isLike ? props.like : props.pressed;
  const on = !isLike && pressed === true;
  const icon: IconName = props.icon ?? 'heart';
  const filled = isLike ? liked : props.filled;
  const baseColor = props.iconColor ?? colors.ink;
  const iconColor = on ? colors.white : liked ? colors.bad : baseColor;
  const label = accessibilityLabel ?? (isLike ? [liked ? 'Bỏ thích' : 'Thích', props.likeTarget].filter(Boolean).join(' ') : '');
  const pressedAttr = pressed !== undefined && Platform.OS === 'web' ? ({ 'aria-pressed': pressed === true } as object) : null;
  const handlePress = isLike
    ? () => {
        haptics.selection();
        onPress();
      }
    : onPress;
  // Đếm số lần chuyển sang "thích" để bật tim (bỏ thích thì không bật), như `kp-like-pop` của bảng.
  const likePop = useRef({ last: liked, n: 0 });
  if (liked !== likePop.current.last) {
    if (liked) likePop.current.n += 1;
    likePop.current.last = liked;
  }
  const glyph = <Icon name={icon} size={size} color={iconColor} filled={filled} />;
  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      disabled={disabled}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={pressed === undefined ? { disabled: !!disabled } : { selected: pressed === true, disabled: !!disabled }}
      {...pressedAttr}
      hitSlop={sq ? undefined : 4}
      style={({ pressed: p }) => [
        {
          width: sq ? 46 : HIT,
          height: sq ? 56 : HIT,
          borderRadius: sq ? radius.button : shape === 'rounded' ? radius.buttonSm : HIT / 2,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
        },
        LOOK[variant],
        p && !on && variant !== 'plain' ? { backgroundColor: colors.surfaceAlt } : null,
        p && variant === 'plain' ? { backgroundColor: colors.track } : null,
        on ? { backgroundColor: colors.primary, borderColor: colors.primary } : null,
        liked && variant !== 'plain' ? { backgroundColor: colors.badSoft, borderColor: colors.badSoft } : null,
        pressScale(p && !disabled),
        focusRingStyle(ring.visible, false, typeof LOOK[variant].boxShadow === 'string' ? (LOOK[variant].boxShadow as string) : undefined),
        style,
      ]}
    >
      {isLike ? (
        <Pop from={0.85} duration={160} fade={false} trigger={likePop.current.n} skipMount>
          {glyph}
        </Pop>
      ) : (
        glyph
      )}
    </Pressable>
  );
}
