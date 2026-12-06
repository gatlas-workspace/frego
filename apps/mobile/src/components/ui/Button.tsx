import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { formatVndSpoken, type IconName } from '@frego/core';
import { Icon } from './Icon';
import { Price } from './Price';
import { T } from './Text';
import { pressScale, useReducedMotion } from '@/components/motion';
import { button, chip, colors, focus, iconSize, radius, space, typeScale } from '@/theme/tokens';

/* ───────────── Dùng chung cho mọi thành phần bấm được (Button, FilterChip, Selectable, ListRow, CheckRow) ───────────── */

/**
 * Vòng focus hai lớp v3.2 (GC-03) chỉ khi focus bằng bàn phím (`:focus-visible`), chỉ trên web.
 * Trình duyệt cũ không hiểu `:focus-visible` (một số bản WebView của Zalo/Facebook) thì hiện vòng mỗi khi focus.
 * Trên máy (iOS, Android) trả về `null` và không làm gì.
 */
export function useFocusRing() {
  const [visible, setVisible] = useState(false);
  const onFocus = useCallback((e: unknown) => {
    if (Platform.OS !== 'web') return;
    const ev = e as { target?: unknown; nativeEvent?: { target?: unknown } };
    const el = (ev?.nativeEvent?.target ?? ev?.target) as { matches?: (q: string) => boolean } | undefined;
    let v = true;
    try {
      if (el && typeof el.matches === 'function') v = el.matches(':focus-visible');
    } catch {
      v = true;
    }
    setVisible(v);
  }, []);
  const onBlur = useCallback(() => setVisible(false), []);
  return { visible: Platform.OS === 'web' && visible, onFocus, onBlur };
}

/**
 * Kiểu vòng focus: viền 2 `primaryDeep` cách 2, lót trắng 4 (trên thẻ tím đảo màu).
 * `baseShadow`: bóng sẵn có của phần tử (VD `.e1`), được cộng dồn như `v32.css` "GC-03 sửa".
 */
export function focusRingStyle(visible: boolean, onHero = false, baseShadow?: string): ViewStyle | null {
  if (!visible) return null;
  const ring = onHero ? focus.onHero.ring : focus.ring;
  const halo = onHero ? focus.onHero.halo : focus.halo;
  return {
    outlineWidth: focus.width,
    outlineStyle: 'solid',
    outlineColor: ring,
    outlineOffset: focus.offset,
    boxShadow: [`0 0 0 ${focus.haloWidth}px ${halo}`, baseShadow].filter(Boolean).join(', '),
  };
}

/**
 * Co khi nhấn (GC-06): nút .97; hàng, thẻ rộng hết bề ngang .985. Cùng kết quả với `pressScale` của `@/components/motion`.
 * Giảm chuyển động vẫn co (bảng V32-ThanhPhan: "Co, không chuyển tiếp"); kiểu này vốn không có chuyển tiếp.
 * @param _reducedMotion Không còn dùng (giữ để chỗ gọi cũ khỏi đổi).
 */
export function pressFeedback(pressed: boolean, kind: 'button' | 'row', _reducedMotion?: boolean): ViewStyle | null {
  return pressScale(pressed, kind);
}

/* ───────────────────────────────────────────── Button ───────────────────────────────────────────── */

/**
 * Kiểu nút v3.2 (GC-04, `v32.css`):
 * - `primary` `.btn` tím đặc: hành động chính, **mỗi màn tối đa một**, ở vùng ngón cái.
 * - `secondary` `.btn-2` nền `primarySoft` chữ `primary` (6,45:1): nút trong thẻ, nút phụ.
 * - `outline` `.btn-o` nền trắng viền 1,5 `primary`: nút bật/tắt đang chưa chọn, "Chỉ đường".
 * - `onHero` nút trắng chữ tím trên thẻ tím `.hero`.
 * - `surface` `.btn.e0` nền trắng viền 1 `line`, chữ `ink` (VD "Đăng xuất").
 * - `surfaceBrand` như `surface` nhưng chữ và icon `primary` (V32-LienKet "Thêm thẻ ngân hàng khác").
 * - `surfaceDanger` như `surface` nhưng chữ và icon `errInk` (6,6:1 trên trắng): hành động xoá phụ, mở hộp xác nhận
 *   (V32-KhamPhaHanhTrinh "Xóa dữ liệu khám phá"). Không phải nút tím đặc.
 * - `danger` nền `bad` chữ trắng (4,6:1), chỉ cho xác nhận xoá vĩnh viễn.
 * - `good` nền `goodBg` chữ `goodInk` (6,8:1): trạng thái đã xong trên nút (V32-MoApp "Đã chép").
 * - `deal` nền `dealInk` chữ trắng: nút trong thẻ cảnh báo cam (V32-CaiDatThongBao `tatTrenMay` "Mở Cài đặt điện thoại").
 *   Không tính là nút tím đặc của màn.
 * - `text` nút chữ `primary` không nền (`.t-meta` 700, VD "Tải dữ liệu của tôi").
 * - `textNeutral` như `text` nhưng chữ `ink2` (V32-TaiKhoan "Xóa tài khoản").
 * - `dashed` viền đứt `handle`, nền `bg`, chữ `primary` (ô thêm ảnh).
 * - `ghost`, `white`: tên v3, xem ghi chú từng tên.
 */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'onHero'
  | 'surface'
  | 'surfaceBrand'
  | 'surfaceDanger'
  | 'danger'
  | 'good'
  | 'deal'
  | 'text'
  | 'textNeutral'
  | 'dashed'
  /** @deprecated v3.2 không còn nút xám; vẽ như `secondary` (`.btn-2`). */
  | 'ghost'
  /** @deprecated Dùng `surface` (nút trắng viền) hoặc `onHero` (nút trắng trên thẻ tím). Vẽ như `surface`. */
  | 'white';

/**
 * Cỡ nút:
 * - `lg` 56, chữ 16: nút chính đáy màn, nút xác nhận trong tấm trượt, cặp Chỉ đường / Đặt xe (quyết định 26).
 * - `md` 48, chữ 15: `.btn` chuẩn của bảng V32-ThanhPhan.
 * - `sm` 44, chữ 14, bo 14: `.btn-sm` (nút trong thẻ, trong hàng).
 * - `xs` 44, đệm 12: `.btn-sm` hẹp (VD nút "Chọn" trên thân vé).
 * Mặc định `lg` (giữ như v3; phần lớn nút `.btn` trên các màn V32 cao 56).
 */
export type ButtonSize = 'lg' | 'md' | 'sm' | 'xs';

export interface ButtonProps {
  /** Chữ trên nút. */
  label: string;
  /** Kiểu nút (xem `ButtonVariant`). Mặc định `primary`. */
  variant?: ButtonVariant;
  /** Cỡ nút (xem `ButtonSize`). Mặc định `lg`. */
  size?: ButtonSize;
  /** Icon 20 nét 2 trong nút. `external`, `chev` mặc định đứng sau chữ, icon khác đứng trước. */
  icon?: IconName;
  /** Ép vị trí icon. */
  iconPosition?: 'start' | 'end';
  /** Nhãn nhỏ bên phải chữ (VD "+50 điểm"), kiểu `.chip` cao 24. */
  badge?: string;
  /**
   * Tông nhãn nhỏ: `default` (chip trắng chữ tím trên nút tím/nút phụ, V32-BaoGia "Gửi") ·
   * `solid` (chip tím đặc chữ trắng đậm 700, V32-LichSu "Báo giá thật +10 điểm").
   */
  badgeTone?: 'default' | 'solid';
  /** Màu icon riêng (VD nút bỏ phiếu ở V32-ChiTietMa: icon `good` / `dealInk`). Mặc định theo màu chữ. */
  iconColor?: string;
  /**
   * Giá bên phải nút (V32-SoGia, V32-GanVoucherXe: "Mở app Be ~7.000đ"): chữ trái, giá `p-row` có dấu "~" phải.
   * `null` thì hiện `priceFallback` (VD "Xem giá trong app"). Bỏ trống: nút thường.
   */
  price?: number | null;
  /** Chữ bên phải khi `price` là null. Mặc định "Xem giá trong app". */
  priceFallback?: string;
  /** Kéo hết chiều ngang (mặc định true). Khi false, nút ôm vừa chữ; `style` áp cho khung ngoài (lề, alignSelf). */
  block?: boolean;
  /** Tắt nút: nền `line`, chữ `muted` (bảng ghi "Cần duyệt"). */
  disabled?: boolean;
  /** Đang chờ: vòng quay thay icon, không bấm được, trình đọc màn hình đọc "đang bận". */
  loading?: boolean;
  onPress?: (e: GestureResponderEvent) => void;
  /** Nhãn cho trình đọc màn hình (mặc định = chữ + nhãn nhỏ). */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Nút bật/tắt (VD "Chọn" trên vé): trình đọc màn hình đọc trạng thái chọn (`aria-pressed` trên web). */
  pressed?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** [chiều cao, đệm ngang, bo góc, cỡ chữ] theo cỡ. */
const DIMS: Record<ButtonSize, [number, number, number, number]> = {
  lg: [button.heightPair, button.paddingHorizontal, button.radius, 16],
  md: [button.height, button.paddingHorizontal, button.radius, typeScale.button.fontSize],
  sm: [button.heightSm, button.paddingHorizontalSm, button.radiusSm, typeScale.buttonSm.fontSize],
  xs: [button.heightSm, 12, button.radiusSm, typeScale.buttonSm.fontSize],
};

const END_ICONS: IconName[] = ['external', 'chev', 'arrow'];

interface Look {
  box: ViewStyle;
  fg: string;
  badgeBg: string;
  badgeFg: string;
}

function look(variant: ButtonVariant, pressed: boolean, disabled: boolean): Look {
  if (disabled) {
    const transparent = variant === 'text' || variant === 'textNeutral';
    return {
      box: { backgroundColor: transparent ? 'transparent' : button.disabled.backgroundColor },
      fg: button.disabled.color,
      badgeBg: colors.surface,
      badgeFg: button.disabled.color,
    };
  }
  switch (variant) {
    case 'primary':
      return {
        box: { backgroundColor: pressed ? colors.primaryDeep : button.primary.backgroundColor },
        fg: button.primary.color,
        badgeBg: colors.surface,
        badgeFg: colors.primary,
      };
    case 'secondary':
    case 'ghost':
      return {
        box: { backgroundColor: pressed ? colors.onPrimarySoft : button.secondary.backgroundColor },
        fg: button.secondary.color,
        badgeBg: colors.surface,
        badgeFg: colors.primary,
      };
    case 'outline':
      return {
        box: {
          backgroundColor: pressed ? colors.primarySoft : button.outline.backgroundColor,
          borderWidth: button.outlineWidth,
          borderColor: button.outline.borderColor,
        },
        fg: button.outline.color,
        badgeBg: colors.primarySoft,
        badgeFg: colors.primary,
      };
    case 'onHero':
      return {
        box: { backgroundColor: pressed ? colors.primarySoft : button.onHero.backgroundColor },
        fg: button.onHero.color,
        badgeBg: colors.primarySoft,
        badgeFg: colors.primary,
      };
    case 'surfaceBrand':
      return {
        box: { backgroundColor: pressed ? colors.surfaceAlt : colors.surface, borderWidth: 1, borderColor: colors.line },
        fg: colors.primary,
        badgeBg: colors.primarySoft,
        badgeFg: colors.primary,
      };
    case 'surfaceDanger':
      return {
        box: { backgroundColor: pressed ? colors.surfaceAlt : colors.surface, borderWidth: 1, borderColor: colors.line },
        fg: colors.errInk,
        badgeBg: colors.badSoft,
        badgeFg: colors.errInk,
      };
    case 'surface':
    case 'white':
      return {
        box: { backgroundColor: pressed ? colors.surfaceAlt : colors.surface, borderWidth: 1, borderColor: colors.line },
        fg: colors.ink,
        badgeBg: colors.primarySoft,
        badgeFg: colors.primary,
      };
    case 'danger':
      return {
        box: { backgroundColor: colors.bad, opacity: pressed ? 0.9 : 1 },
        fg: colors.white,
        badgeBg: colors.surface,
        badgeFg: colors.bad,
      };
    case 'good':
      return {
        box: { backgroundColor: colors.goodBg, opacity: pressed ? 0.9 : 1 },
        fg: colors.goodInk,
        badgeBg: colors.surface,
        badgeFg: colors.goodInk,
      };
    case 'deal':
      return {
        box: { backgroundColor: colors.dealInk, opacity: pressed ? 0.9 : 1 },
        fg: colors.white,
        badgeBg: colors.surface,
        badgeFg: colors.dealInk,
      };
    case 'text':
      return {
        box: { backgroundColor: pressed ? colors.primarySoft : 'transparent' },
        fg: pressed ? colors.primaryDeep : colors.primary,
        badgeBg: colors.primarySoft,
        badgeFg: colors.primary,
      };
    case 'textNeutral':
      return {
        box: { backgroundColor: pressed ? colors.surfaceAlt : 'transparent' },
        fg: pressed ? colors.ink : colors.ink2,
        badgeBg: colors.surfaceAlt,
        badgeFg: colors.ink2,
      };
    case 'dashed':
      return {
        box: {
          backgroundColor: pressed ? colors.surfaceAlt : colors.bg,
          borderWidth: button.outlineWidth,
          borderStyle: 'dashed',
          borderColor: colors.handle,
        },
        fg: colors.primary,
        badgeBg: colors.primarySoft,
        badgeFg: colors.primary,
      };
  }
}

/**
 * Nút v3.2: chữ 700, icon 20 nét 2, co .97 khi nhấn (bỏ khi giảm chuyển động), luôn cao ≥ 44.
 * Mỗi màn tối đa **một** nút `primary`.
 */
export function Button({
  label,
  variant = 'primary',
  size = 'lg',
  icon,
  iconPosition,
  badge,
  badgeTone = 'default',
  iconColor,
  price,
  priceFallback = 'Xem giá trong app',
  block = true,
  disabled,
  loading,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  pressed: toggled,
  style,
  testID,
}: ButtonProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const [h, px, r, fs] = DIMS[size];
  const off = !!disabled;
  const busy = !!loading;
  const atEnd = icon ? (iconPosition ? iconPosition === 'end' : END_ICONS.includes(icon)) : false;
  const hasPrice = price !== undefined;
  const a11yDefault = [label, badge, hasPrice ? (price === null ? priceFallback : `khoảng ${formatVndSpoken(price)}`) : undefined]
    .filter(Boolean)
    .join(', ');
  const pressedAttr =
    toggled === undefined ? null : Platform.OS === 'web' ? ({ 'aria-pressed': toggled } as object) : null;

  const btn = (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={off || busy}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? a11yDefault}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: off, busy, ...(toggled === undefined ? null : { selected: toggled }) }}
      {...pressedAttr}
      style={({ pressed }) => {
        const l = look(variant, pressed && !off && !busy, off);
        return [
          {
            minHeight: h,
            paddingHorizontal: px,
            borderRadius: r,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: hasPrice ? 'space-between' : 'center',
            gap: hasPrice ? space[3] : button.gap,
            alignSelf: block ? 'stretch' : 'auto',
          },
          l.box,
          pressFeedback(pressed && !off && !busy, 'button', reduced),
          focusRingStyle(ring.visible, variant === 'onHero'),
          block ? style : null,
        ];
      }}
    >
      {({ pressed }) => {
        const l = look(variant, pressed && !off && !busy, off);
        const ic = busy ? (
          <ActivityIndicator size="small" color={l.fg} />
        ) : icon ? (
          <Icon name={icon} size={iconSize.md} color={off ? l.fg : (iconColor ?? l.fg)} />
        ) : null;
        const solid = badgeTone === 'solid' && !off;
        return (
          <>
            {(busy || !atEnd) && ic}
            <T weight={700} size={fs} lineHeight={typeScale.button.lineHeight} color={l.fg} numberOfLines={1} style={{ flexShrink: 1 }}>
              {label}
            </T>
            {badge ? (
              <View
                style={{
                  minHeight: chip.heightSm,
                  justifyContent: 'center',
                  borderRadius: radius.chip,
                  paddingHorizontal: chip.paddingHorizontalSm,
                  backgroundColor: solid ? colors.primary : l.badgeBg,
                }}
              >
                <T variant="label" weight={solid ? 700 : undefined} color={solid ? colors.white : l.badgeFg} numberOfLines={1} tabular>
                  {badge}
                </T>
              </View>
            ) : null}
            {!busy && atEnd && ic}
            {hasPrice ? (
              <View aria-hidden accessible={false} importantForAccessibility="no-hide-descendants">
                {price !== null ? (
                  <Price amount={price} approx size="row" color={l.fg} />
                ) : (
                  <T weight={700} size={fs} lineHeight={typeScale.button.lineHeight} color={l.fg} numberOfLines={1}>
                    {priceFallback}
                  </T>
                )}
              </View>
            ) : null}
          </>
        );
      }}
    </Pressable>
  );
  // Nút không kéo dài: bọc hàng ngang để luôn ôm vừa nội dung, kể cả trong cột.
  return block ? btn : <View style={[{ flexDirection: 'row' }, style]}>{btn}</View>;
}
