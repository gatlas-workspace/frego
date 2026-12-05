import type { ReactNode } from 'react';
import { Platform, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { RadioMark } from './RadioMark';
import { useReducedMotion } from '@/components/motion';
import { colors, HIT, radius, sel } from '@/theme/tokens';

/**
 * Vai với trình đọc màn hình:
 * - `radio` (mặc định): chọn một trong nhóm (`aria-checked`), VD hàng hãng ở So giá.
 * - `tab`: ô loại xe đổi nội dung bên dưới (`aria-selected`).
 * - `checkbox`: chọn nhiều (`aria-checked`).
 * - `button`: bật/tắt (`aria-pressed`), VD ô loại xe hay đi ở V32-ThongTin.
 */
export type SelectableRole = 'radio' | 'tab' | 'checkbox' | 'button';

export interface SelectableProps {
  /** Đang chọn: viền 2 `primary`, nền `primarySoft` (`.sel-on`); chưa: viền 2 `line`, nền trắng (`.sel-off`). */
  selected: boolean;
  onPress?: () => void;
  /** Vai (xem `SelectableRole`). Mặc định `radio`. Nhóm bọc ngoài nên có `accessibilityRole="radiogroup"` hoặc `"tablist"`. */
  role?: SelectableRole;
  /** Ô rộng hết bề ngang (hàng hãng): co .985 khi nhấn thay vì .97. */
  wide?: boolean;
  /** Viền đứt `handle` khi chưa chọn (hàng hãng chưa có giá ở V32-SoGia). */
  dashed?: boolean;
  /**
   * Chấm radio 24 ở cuối hàng (`RadioMark`, `.rb-radio` của V32-RuBanChonNoi): chưa chọn vòng `muted`, đã chọn
   * tròn `primary` chấm trắng. Mặc định không có: ô xe và hàng hãng (V32-TrangChu, V32-SoGia, V32-ThanhPhan)
   * chỉ đổi viền + nền theo `sel-on`/`sel-off`. Chỉ dùng với hàng ngang (`style` không đổi `flexDirection`).
   */
  radio?: boolean;
  disabled?: boolean;
  /**
   * Nhãn đọc cho cả ô (nên truyền khi nội dung có hình, giá, chip), VD "Be, FREGO20, khoảng 7.000 đồng, giảm 20.000 đồng".
   * Không truyền thì trình đọc màn hình đọc chữ bên trong.
   */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Bố cục bên trong (đệm, khoảng, chiều cao tối thiểu, hướng). Mặc định hàng ngang, căn giữa dọc, cao ≥ 44, bo 16. */
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: ReactNode;
}

/**
 * Ô hoặc hàng chọn được theo quy tắc chọn duy nhất của v3.2 (GC-05): `sel-on` / `sel-off`, bo 16.
 * Dùng cho ô loại xe (Trang chủ, So giá, Thông tin) và hàng hãng (So giá). Nội dung (xe 3D, giá, chip) do màn truyền vào.
 */
export function Selectable({
  selected,
  onPress,
  role = 'radio',
  wide,
  dashed,
  radio,
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
  children,
}: SelectableProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const state =
    role === 'radio' || role === 'checkbox'
      ? { checked: selected, disabled: !!disabled }
      : { selected, disabled: !!disabled };
  const pressedAttr = role === 'button' && Platform.OS === 'web' ? ({ 'aria-pressed': selected } as object) : null;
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
      accessibilityState={state}
      {...pressedAttr}
      style={({ pressed }) => [
        { minHeight: HIT, borderRadius: radius.row, flexDirection: 'row', alignItems: 'center', opacity: disabled ? 0.5 : 1 },
        selected ? sel.on : sel.off,
        !selected && dashed ? { borderStyle: 'dashed', borderColor: colors.handle } : null,
        style,
        pressFeedback(pressed && !disabled, wide ? 'row' : 'button', reduced),
        focusRingStyle(ring.visible),
      ]}
    >
      {children}
      {radio ? <RadioMark selected={selected} /> : null}
    </Pressable>
  );
}
