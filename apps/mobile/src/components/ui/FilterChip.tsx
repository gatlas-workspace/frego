import { Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { Icon } from './Icon';
import { T } from './Text';
import { useReducedMotion } from '@/components/motion';
import { colors, fchip, iconSize, shadow } from '@/theme/tokens';

/**
 * Vai của chip với trình đọc màn hình (trạng thái lấy từ đúng thuộc tính ARIA như canvas):
 * - `tab`: tab dạng viên (`aria-selected`), VD lọc Ví, Thông báo.
 * - `radio`: chọn một trong nhóm (`aria-checked`), VD chọn hãng ở Gắn voucher.
 * - `checkbox`: chọn nhiều (`aria-checked`).
 * - `button`: bật/tắt (`aria-pressed`), VD sở thích; hoặc chip điều hướng (Nhà, Công ty) khi không truyền `selected`.
 */
export type FilterChipRole = 'tab' | 'radio' | 'checkbox' | 'button';

export interface FilterChipProps {
  /** Chữ trên chip (`.t-meta` 14/20/600, không xuống dòng). */
  label: string;
  /** Đang bật: nền `ink`, chữ trắng. Bỏ trống khi chip chỉ để điều hướng (VD "Nhà"). */
  selected?: boolean;
  onPress?: () => void;
  /** Vai (xem `FilterChipRole`). Mặc định `button`. */
  role?: FilterChipRole;
  /** Icon 16 trước chữ (VD `home`, `brief`). Màu `ink2`, khi bật thì trắng; chip viền đứt thì `primary`. */
  icon?: IconName;
  /** Hiện dấu tích 16 trước chữ khi đang bật (chip sở thích ở V32-SuaThongTin). */
  checkWhenSelected?: boolean;
  /** Số đếm sau chữ (ô 20, VD số voucher của tab). Tắt: nền `primarySoft` chữ `primary`; bật: nền trắng 20% chữ trắng. */
  count?: number;
  /** Viền đứt `handle`, chữ `primary`: chip "Thêm", "Lưu Nhà, Công ty" (V32-TrangChu). */
  dashed?: boolean;
  /** Chip nổi trên bản đồ (V32-KhamPha): đệm 16, có bóng. */
  floating?: boolean;
  disabled?: boolean;
  /** Mặc định = chữ (+ số đếm). */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Kiểu cho khung ngoài (lề, alignSelf). Chip luôn ôm vừa chữ. */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Ô số đếm 20 trong chip. */
const COUNT = { size: 20, paddingHorizontal: 6 } as const;

/**
 * Chip lọc, tab dạng viên `.fchip` (GC-05): cao ≥ 44, bo 22, viền 1 `line`, chữ 14/20/600.
 * Bật: nền và viền `ink`, chữ trắng. Co .97 khi nhấn; vòng focus hai lớp trên web.
 */
export function FilterChip({
  label,
  selected,
  onPress,
  role = 'button',
  icon,
  checkWhenSelected,
  count,
  dashed,
  floating,
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: FilterChipProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const on = !!selected;
  const st = on ? fchip.on : fchip.off;
  const fg = on ? st.color : dashed ? colors.primary : st.color;
  const iconColor = on ? st.color : dashed ? colors.primary : colors.ink2;
  const hasCount = typeof count === 'number';
  const a11yLabel = accessibilityLabel ?? (hasCount ? `${label}, ${count}` : label);

  const box: ViewStyle = {
    minHeight: fchip.minHeight,
    paddingHorizontal: floating ? 16 : fchip.paddingHorizontal,
    borderRadius: fchip.radius,
    borderWidth: fchip.borderWidth,
    borderStyle: dashed && !on ? 'dashed' : 'solid',
    borderColor: dashed && !on ? colors.handle : st.borderColor,
    backgroundColor: dashed && !on ? 'transparent' : st.backgroundColor,
    flexDirection: 'row',
    alignItems: 'center',
    gap: fchip.gap,
    opacity: disabled ? 0.5 : 1,
  };
  const baseShadow = floating ? shadow.raised : undefined;

  const content = (
    <>
      {on && checkWhenSelected ? (
        <Icon name="check" size={iconSize.sm} color={iconColor} />
      ) : icon ? (
        <Icon name={icon} size={iconSize.sm} color={iconColor} />
      ) : null}
      <T variant="meta" color={fg} numberOfLines={1}>
        {label}
      </T>
      {hasCount ? (
        <View
          style={{
            minWidth: COUNT.size,
            height: COUNT.size,
            paddingHorizontal: COUNT.paddingHorizontal,
            borderRadius: COUNT.size / 2,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            backgroundColor: on ? 'transparent' : colors.primarySoft,
          }}
        >
          {/* Bật: lớp trắng mờ 20% trên nền ink như canvas (không thêm mã màu mới). */}
          {on ? (
            <View
              pointerEvents="none"
              style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.white, opacity: 0.2 }}
            />
          ) : null}
          <T variant="label" weight={700} color={on ? colors.white : colors.primary} tabular>
            {String(count)}
          </T>
        </View>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={[{ flexDirection: 'row' }, style]}>
        <View style={[box, baseShadow ? { boxShadow: baseShadow } : null]}>{content}</View>
      </View>
    );
  }

  const state =
    selected === undefined
      ? { disabled: !!disabled }
      : role === 'radio' || role === 'checkbox'
        ? { checked: on, disabled: !!disabled }
        : { selected: on, disabled: !!disabled };
  // Web: react-native-web không sinh aria-pressed từ accessibilityState, nên đặt thẳng thuộc tính ARIA.
  const pressedAttr =
    role === 'button' && selected !== undefined && Platform.OS === 'web' ? ({ 'aria-pressed': on } as object) : null;

  return (
    <View style={[{ flexDirection: 'row' }, style]}>
      <Pressable
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        onFocus={ring.onFocus}
        onBlur={ring.onBlur}
        accessibilityRole={role}
        accessibilityLabel={a11yLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={state}
        {...pressedAttr}
        style={({ pressed }) => [
          box,
          baseShadow && !ring.visible ? { boxShadow: baseShadow } : null,
          pressFeedback(pressed && !disabled, 'button', reduced),
          focusRingStyle(ring.visible, false, baseShadow),
        ]}
      >
        {content}
      </Pressable>
    </View>
  );
}

