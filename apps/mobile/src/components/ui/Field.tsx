import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import {
  Platform,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import type { IconName } from '@frego/core';
import { Button } from './Button';
import { Icon } from './Icon';
import { StateView } from './StateView';
import { T } from './Text';
import { colors, fontFamily, iconSize, radius } from '@/theme/tokens';

export interface FieldProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  /** Nhãn trên ô (`.t-label`, màu `muted`). Để trống khi nhãn nằm ngoài (VD tiêu đề "Có mã khác?") và truyền `accessibilityLabel`. */
  label?: string;
  /** Phần ghi chú nhạt sau nhãn, VD " · nếu có" (đậm 500). */
  labelNote?: string;
  /** Ghi chú (`.t-sub`, màu `muted`). Bị thay bởi `error` khi có lỗi. */
  help?: string;
  /** Vị trí ghi chú: top (giữa nhãn và ô) | bottom (dưới ô). Mặc định bottom. */
  helpPosition?: 'top' | 'bottom';
  /** Lỗi nội tuyến dưới ô (`.st-err`, đọc ngay): viền ô đổi sang `bad`. */
  error?: string;
  /** Tiền tố có vạch ngăn, nền `bg` (VD "+84"). */
  prefix?: string;
  /** Cách đọc tiền tố (mặc định: "+84" → "sau mã vùng +84"). */
  prefixLabel?: string;
  /** Hậu tố (`.t-card` màu `muted`), VD "đ" đứng sau số tiền. */
  suffix?: string;
  /** Icon 20 `ink2` ở đầu ô (VD `search` ô tìm địa chỉ). */
  leadingIcon?: IconName;
  /** Icon 20 ở cuối ô (VD `calendar` ô ngày sinh, `check` khi mã hợp lệ). */
  trailingIcon?: IconName;
  /** Màu icon cuối (mặc định `muted`; mã hợp lệ dùng `good`). */
  trailingIconColor?: string;
  /** Chữ số đều độ rộng (số điện thoại, ngày, số tiền). */
  tabular?: boolean;
  /** Ô nhập mã: chữ 700, giãn chữ +0,08em, viết hoa (V32-ThongTin, V32-GioiThieu). */
  code?: boolean;
  /** Cao ô: md 56 (ô trong form, mặc định) | sm 52 (ô liền nút, mặc định khi có `action`). */
  size?: 'md' | 'sm';
  /** Nút liền bên phải ô (`.btn-2`, cùng chiều cao ô), VD "Thêm", "Gửi", "Áp dụng". */
  action?: string;
  /** Nhãn nhỏ trong nút (chip trắng), VD "+50 điểm". */
  actionBadge?: string;
  /** Bấm nút bên phải. */
  onAction?: () => void;
  /** Tắt nút bên phải. */
  actionDisabled?: boolean;
  /** Nút bên phải đang chờ. */
  actionLoading?: boolean;
  /**
   * Ô chỉ đọc (V32-SuaThongTin "Số điện thoại"): nền `surfaceAlt`, viền 1 `line`, icon khoá 20 `muted` ở cuối,
   * không nhận nhập (`editable=false`, `aria-readonly`).
   */
  readOnly?: boolean;
  /** Ép kiểu viền: `focus` để vẽ trạng thái đang nhập (bảng thành phần). Bình thường tự theo focus thật. */
  state?: 'default' | 'focus';
  /** Kiểu cho khung ngoài cùng. */
  style?: StyleProp<ViewStyle>;
}

/** Ô nhập v3.2: viền 1,5; khi focus thêm vòng 3 `primarySoft` (V32-DangNhap `.dn-fld:focus-within`). */
const FIELD = { heightMd: 56, heightSm: 52, border: 1.5, focusRing: 3, padX: 16, padXPrefixed: 14 } as const;

/**
 * Ô nhập v3.2 (V32-DangNhap, V32-ThongTin): nhãn `.t-label` màu `muted`, ô trắng viền 1,5 `handle`, bo 16, cao 56;
 * chữ trong ô 16 (tránh iOS tự phóng to); focus viền `primary` + vòng `primarySoft`; lỗi viền `bad` + hộp `.st-err` bên dưới.
 * Bàn phím số: `inputMode="numeric"` (hoặc `"tel"`); tự điền: `autoComplete` (VD "tel-national", "birthdate-full").
 */
export const Field = forwardRef<TextInputInstance, FieldProps>(function Field(
  {
    label,
    labelNote,
    help,
    helpPosition = 'bottom',
    error,
    prefix,
    prefixLabel,
    suffix,
    leadingIcon,
    trailingIcon,
    trailingIconColor,
    tabular,
    code,
    size,
    action,
    actionBadge,
    onAction,
    actionDisabled,
    actionLoading,
    state,
    readOnly,
    style,
    onFocus,
    onBlur,
    accessibilityLabel,
    accessibilityHint,
    ...input
  },
  ref,
) {
  const inner = useRef<TextInputInstance>(null);
  useImperativeHandle(ref, () => inner.current as TextInputInstance);
  const [focused, setFocused] = useState(false);
  const isFocus = !readOnly && (state === 'focus' || focused);
  const endIcon = trailingIcon ?? (readOnly ? 'lock' : undefined);
  const hasError = !!error;
  const h = (size ?? (action ? 'sm' : 'md')) === 'sm' ? FIELD.heightSm : FIELD.heightMd;
  const spokenPrefix = prefix ? (prefixLabel ?? (prefix.startsWith('+') ? `sau mã vùng ${prefix}` : prefix)) : undefined;
  const a11yLabel = accessibilityLabel ?? ([label, spokenPrefix].filter(Boolean).join(', ') || undefined);
  const a11yHint = accessibilityHint ?? (hasError ? error : help);
  const invalidAttr = Platform.OS === 'web' ? ({ 'aria-invalid': hasError, ...(readOnly ? { 'aria-readonly': true } : null) } as object) : null;

  const helpText =
    help && !hasError ? (
      <T variant="sub" color={colors.muted}>
        {help}
      </T>
    ) : null;

  return (
    <View style={[{ gap: 8, alignSelf: 'stretch' }, style]}>
      {label ? (
        <T variant="label" color={colors.muted} onPress={() => inner.current?.focus()} accessible={false}>
          {label}
          {labelNote ? <T variant="label" weight={500} color={colors.muted}>{labelNote}</T> : null}
        </T>
      ) : null}
      {helpPosition === 'top' && helpText}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: h,
            flexDirection: 'row',
            alignItems: 'stretch',
            borderRadius: radius.block,
            borderWidth: readOnly ? 1 : FIELD.border,
            borderColor: hasError ? colors.bad : isFocus ? colors.primary : readOnly ? colors.line : colors.handle,
            backgroundColor: readOnly ? colors.surfaceAlt : colors.surface,
            boxShadow: isFocus ? `0 0 0 ${FIELD.focusRing}px ${colors.primarySoft}` : undefined,
            overflow: 'hidden',
          }}
        >
          {prefix ? (
            <View
              style={{
                paddingHorizontal: FIELD.padXPrefixed,
                justifyContent: 'center',
                backgroundColor: colors.bg,
                borderRightWidth: 1,
                borderRightColor: colors.line,
              }}
            >
              <T size={16} lineHeight={24} weight={600} tabular accessible={false}>
                {prefix}
              </T>
            </View>
          ) : null}
          {leadingIcon ? (
            <View style={{ justifyContent: 'center', paddingLeft: FIELD.padXPrefixed }}>
              <Icon name={leadingIcon} size={iconSize.md} color={colors.ink2} />
            </View>
          ) : null}
          <TextInput
            ref={inner}
            autoCapitalize={code ? 'characters' : undefined}
            {...input}
            {...(readOnly ? { editable: false } : null)}
            accessibilityLabel={a11yLabel}
            accessibilityHint={a11yHint}
            {...invalidAttr}
            placeholderTextColor={colors.muted}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: h - FIELD.border * 2,
              paddingLeft: prefix || leadingIcon ? (leadingIcon ? 10 : FIELD.padXPrefixed) : FIELD.padX,
              paddingRight: suffix || endIcon ? 4 : prefix ? FIELD.padXPrefixed : FIELD.padX,
              paddingVertical: 0,
              fontFamily: fontFamily[code ? 700 : 600],
              fontSize: 16,
              letterSpacing: code ? 1.28 : tabular ? 0.32 : 0,
              fontVariant: tabular || code ? ['tabular-nums', 'lining-nums'] : undefined,
              color: colors.ink,
              outlineWidth: 0,
              // Web: bỏ viền focus mặc định của trình duyệt (khung ô nhập đã có trạng thái focus riêng).
              ...({ outlineStyle: 'none' } as object),
            }}
          />
          {suffix ? (
            <View style={{ justifyContent: 'center', paddingRight: FIELD.padXPrefixed }}>
              <T variant="card" color={colors.muted} accessible={false}>
                {suffix}
              </T>
            </View>
          ) : null}
          {endIcon ? (
            <View style={{ justifyContent: 'center', paddingRight: FIELD.padX }}>
              <Icon name={endIcon} size={iconSize.md} color={trailingIconColor ?? colors.muted} />
            </View>
          ) : null}
        </View>
        {action ? (
          <Button
            label={action}
            badge={actionBadge}
            variant="secondary"
            size="md"
            onPress={onAction}
            disabled={actionDisabled}
            loading={actionLoading}
            style={{ alignSelf: 'center', minHeight: h, paddingHorizontal: 16 }}
          />
        ) : null}
      </View>
      {helpPosition === 'bottom' && helpText}
      {/* Hộp lỗi `.st-err` dùng chung với StateView (đọc ngay, iOS announce). */}
      {hasError ? <StateView kind="error" message={error} /> : null}
    </View>
  );
});
