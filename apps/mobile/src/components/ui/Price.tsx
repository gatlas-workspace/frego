import { Platform, type TextProps, type TextStyle } from 'react-native';
import { approxVnd, formatNumber, formatVndSpoken, MINUS } from '@frego/core';
import { colors, price, priceWeight, srOnly, type PriceSize } from '@/theme/tokens';
import { T } from './Text';

/** Một số tiền cố định, hoặc khoảng giá (thấp, cao) để hiện dạng "~" trung bình. */
type PriceValue =
  | {
      /** Số tiền (đồng). Với `discount` có thể truyền số dương hoặc âm, luôn hiện "−" + trị tuyệt đối. */
      amount: number;
      /**
       * Hiện dấu "~" trước số (đọc "khoảng"). Số vẫn được làm tròn tới nghìn như `formatVndApprox`
       * (truyền sẵn giá trung bình). Có khoảng giá thì dùng `range`.
       */
      approx?: boolean;
      range?: never;
    }
  | {
      /** Khoảng giá (thấp, cao): hiện "~" + trung bình làm tròn tới nghìn (quyết định 17, `approxVnd` của core). */
      range: readonly [low: number, high: number];
      amount?: never;
      approx?: never;
    };

export type PriceProps = PriceValue &
  Omit<TextProps, 'children'> & {
    /**
     * Cỡ theo thang giá v3.2 (mặc định `row`):
     * `hero` 32/40 ("đ" 20) · `mid` 26/32 ("đ" 16) · `card` 20/26 ("đ" 13) · `stub` 18/24 trên cuống vé ("đ" 12) · `row` 17/22 ("đ" 12).
     */
    size?: PriceSize;
    /** Số giảm: thêm dấu trừ U+2212 ("−20.000đ"), đọc "giảm 20.000 đồng". */
    discount?: boolean;
    /** Màu chữ (mặc định `ink`). Trên cuống vé: `dealInk` hoặc `primaryDeep`; trên thẻ tím: `white`. */
    color?: string;
    align?: TextStyle['textAlign'];
  };

/**
 * Giá tiền v3.2 (GC-02): số 800 đều độ rộng (tabular-nums) để cột giá thẳng hàng, chữ "đ" nhỏ hơn (`.dd`, 700).
 * Dạng "~7.000đ": dấu "~" chỉ để nhìn, trình đọc màn hình nghe "khoảng 7.000 đồng".
 *
 * Ví dụ: `<Price range={[5000, 9000]} />` → "~7.000đ" · `<Price amount={20000} discount size="stub" color={colors.dealInk} />` → "−20.000đ".
 */
export function Price(props: PriceProps) {
  const {
    amount,
    range,
    approx,
    size = 'row',
    discount = false,
    color = colors.ink,
    align,
    accessibilityLabel,
    style,
    ...rest
  } = props;

  const p = price[size];
  const isApprox = range != null || approx === true;
  const raw = range != null ? approxVnd(range[0], range[1]) : approx ? approxVnd(amount ?? 0) : (amount ?? 0);
  const value = discount ? Math.abs(raw) : raw;
  const spoken = (discount ? 'giảm ' : '') + (isApprox ? 'khoảng ' : '') + formatVndSpoken(value);
  const isWeb = Platform.OS === 'web';

  return (
    <T
      {...rest}
      accessible
      accessibilityLabel={accessibilityLabel ?? spoken}
      weight={priceWeight.amount}
      size={p.fontSize}
      lineHeight={p.lineHeight}
      color={color}
      align={align}
      tabular
      style={[{ letterSpacing: p.letterSpacing }, style]}
    >
      {/* Web: nhãn trên thẻ span không chắc được đọc, nên đặt thêm chữ ẩn "khoảng" như `.sr32` của canvas. */}
      {isApprox && isWeb ? (
        <T style={srOnly} size={p.fontSize} lineHeight={p.lineHeight}>
          {'khoảng '}
        </T>
      ) : null}
      {isApprox ? (
        <T aria-hidden weight={priceWeight.approx} size={p.fontSize} lineHeight={p.lineHeight} color={color}>
          ~
        </T>
      ) : null}
      {(discount ? MINUS : '') + formatNumber(value)}
      <T weight={priceWeight.dd} size={p.dd} lineHeight={p.lineHeight} color={color} style={DD}>
        đ
      </T>
    </T>
  );
}

/** `.dd`: không giãn chữ. */
const DD: TextStyle = { letterSpacing: 0 };
