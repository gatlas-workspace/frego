import { View, type StyleProp, type ViewStyle } from 'react-native';
import { spellCode as spell } from '@frego/core';
import { T } from '@/components/ui';
import { colors, radius } from '@/theme/tokens';

export interface CodeBoxProps {
  code: string;
  /** Cỡ chữ: 26 (mã riêng, giãn chữ 3) · 22 (mã công khai, giãn chữ 1). */
  size?: number;
  letterSpacing?: number;
  /**
   * Mã không còn dùng được (V32-MaKhongConDung `.mk-code`): nền `bg`, viền đứt `handle`, chữ `muted` gạch ngang.
   * `stateText` được đọc sau mã, VD "đã dùng", "đã hết hạn", "đang tạm ẩn".
   */
  struck?: boolean;
  stateText?: string;
  style?: StyleProp<ViewStyle>;
}

/** Đọc từng ký tự cho trình đọc màn hình: "M A Y 7 K 2 Q". Giữ để chỗ gọi cũ dùng; bản chung là `spellCode` của core. */
export function spellCode(code: string) {
  return spell(code);
}

/** Ô mã nền xám viền đứt (MAY7K2Q, VPBTRANSPORT). Chữ chọn được để chép tay khi không chép được tự động. */
export function CodeBox({ code, size = 26, letterSpacing = 3, struck, stateText, style }: CodeBoxProps) {
  if (struck) {
    return (
      <View
        accessible
        accessibilityLabel={[`Mã ${spell(code)}`, stateText].filter(Boolean).join(', ')}
        style={[
          {
            paddingVertical: 9,
            paddingHorizontal: 8,
            borderRadius: radius.small,
            backgroundColor: colors.bg,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: colors.handle,
          },
          style,
        ]}
      >
        <T variant="card" color={colors.muted} align="center" numberOfLines={1} adjustsFontSizeToFit style={{ textDecorationLine: 'line-through' }}>
          {code}
        </T>
      </View>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={`Mã ${spell(code)}`}
      style={[
        {
          padding: 14,
          borderRadius: radius.block,
          backgroundColor: colors.surfaceAlt,
          borderWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: colors.dash,
        },
        style,
      ]}
    >
      <T weight={800} size={size} align="center" numberOfLines={1} adjustsFontSizeToFit selectable style={{ letterSpacing }}>
        {code}
      </T>
    </View>
  );
}
