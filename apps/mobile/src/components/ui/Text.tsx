import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { colors, fontFamily, type, type FontWeight, type TypeStyle, type TypeVariant } from '@/theme/tokens';

export interface TProps extends TextProps {
  /**
   * Kiểu chữ trong thang (mặc định: body).
   * v3.2: hero, display, tab, screen, sec, card, body, meta, sub, label, code, codeSm, button, buttonSm.
   * Tên cũ v3 (tabTitle, screenTitle, section, itemTitle, amount) vẫn dùng được nhưng đã bỏ (trỏ sang kiểu v3.2).
   * Giá tiền dùng `<Price>`, mã voucher dùng `<Code>`.
   */
  variant?: TypeVariant;
  /** Ghi đè độ đậm: 400 | 500 | 600 | 700 | 800 */
  weight?: FontWeight;
  size?: number;
  /** Ghi đè màu; mặc định là màu của kiểu (`sub`: ink2) hoặc `ink`. */
  color?: string;
  align?: TextStyle['textAlign'];
  lineHeight?: number;
  /** Chữ số đều độ rộng (tabular-nums). Mặc định theo kiểu (`code`, `codeSm`, `amount`: bật). */
  tabular?: boolean;
}

/**
 * Chữ chuẩn của app: luôn dùng Be Vietnam Pro đúng độ đậm.
 * Dùng <T variant="screen">…</T> thay cho <Text> của React Native.
 */
export function T({ variant = 'body', weight, size, color, align, lineHeight, tabular, style, ...rest }: TProps) {
  const v: TypeStyle = type[variant];
  const w = weight ?? v.weight;
  const fs = size ?? v.fontSize;
  const tnum = tabular ?? v.tabular ?? false;
  return (
    <RNText
      {...rest}
      style={[
        {
          fontFamily: fontFamily[w],
          fontSize: fs,
          lineHeight: lineHeight ?? (size ? Math.round(size * 1.35) : v.lineHeight),
          letterSpacing: v.letterSpacing,
          color: color ?? v.color ?? colors.ink,
          textAlign: align,
        },
        tnum ? TABULAR : null,
        style,
      ]}
    />
  );
}

/** Số đều độ rộng: cột giá thẳng hàng (GC-02). */
const TABULAR: TextStyle = { fontVariant: ['tabular-nums', 'lining-nums'] };
