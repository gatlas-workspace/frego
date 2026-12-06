import { Platform, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { spellCode } from '@frego/core';
import { colors, srOnly } from '@/theme/tokens';
import { T } from './Text';

export interface CodeProps {
  /** Mã voucher, VD "FREGO20", "MAYXHDT". */
  code: string;
  /** `md` = `.t-code` 28/36 · +0.08em (mặc định); `sm` = `.t-code-sm` 22/28 · +0.06em khi chật. */
  size?: 'md' | 'sm';
  /** Màu chữ (mặc định `ink`; trên thẻ tím dùng `white`). */
  color?: string;
  align?: TextStyle['textAlign'];
  /**
   * Cho chọn chữ để chép tay khi không chép tự động được (`user-select: all` của canvas). Mặc định bật.
   */
  selectable?: boolean;
  /** Mã dài tự thu nhỏ cho vừa một dòng (`white-space: nowrap`). Mặc định bật. */
  fit?: boolean;
  /** Chữ đứng trước phần đánh vần cho trình đọc màn hình (mặc định "Mã"). */
  spokenPrefix?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Mã voucher v3.2 (`.t-code`): 800, giãn chữ, số đều độ rộng, một dòng.
 * Trình đọc màn hình nghe đánh vần từng ký tự: "Mã M A Y X H D T" (`spellCode` của core), chữ hiển thị bị ẩn khỏi trình đọc.
 * Chỉ là phần chữ; khung (viền đứt, nền) do thẻ chứa lo (CodeBox, CodeCard, Ticket…).
 */
export function Code({
  code,
  size = 'md',
  color = colors.ink,
  align = 'center',
  selectable = true,
  fit = true,
  spokenPrefix = 'Mã',
  style,
  testID,
}: CodeProps) {
  const spoken = `${spokenPrefix} ${spellCode(code)}`;
  const isWeb = Platform.OS === 'web';
  return (
    <View accessible accessibilityLabel={spoken} style={style} testID={testID}>
      <T
        variant={size === 'sm' ? 'codeSm' : 'code'}
        color={color}
        align={align}
        selectable={selectable}
        numberOfLines={1}
        adjustsFontSizeToFit={fit}
        aria-hidden={isWeb ? true : undefined}
      >
        {code}
      </T>
      {/* Web: `aria-label` trên div không chắc được đọc, nên đặt thêm chữ ẩn như `.sr32` của canvas. */}
      {isWeb ? <T style={srOnly}>{spoken}</T> : null}
    </View>
  );
}
