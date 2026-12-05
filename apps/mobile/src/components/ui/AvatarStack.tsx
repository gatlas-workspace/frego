import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Avatar, type AvatarSize } from './Avatar';

export interface AvatarStackProps {
  /** Tên từng người (lấy chữ đầu), theo thứ tự hiện từ trái sang. */
  names: readonly string[];
  /** Cỡ mỗi ảnh. Mặc định 36 (V32-RuBanNhan). */
  size?: AvatarSize;
  /** Hiện tối đa bao nhiêu ảnh; phần dư gộp thành ô "+N" tông `neutral`. Mặc định 3. */
  max?: number;
  /** Phần chồng lên nhau (px). Mặc định 8 như `margin-left:-8px` của bảng. */
  overlap?: number;
  /**
   * Nhãn đọc cho cả chồng ảnh (VD "Minh và Hà"). Không truyền thì cả chồng là trang trí (tên đã viết ở dòng chữ bên cạnh).
   */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Chồng ảnh đại diện (V32-RuBanNhan): mỗi ảnh viền trắng 2, ảnh sau đè lên ảnh trước 8px. */
export function AvatarStack({ names, size = 36, max = 3, overlap = 8, accessibilityLabel, style }: AvatarStackProps) {
  const shown = names.length > max ? names.slice(0, Math.max(max - 1, 1)) : names;
  const rest = names.length - shown.length;
  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  return (
    <View {...a11y} style={[{ flexDirection: 'row', flexShrink: 0 }, style]}>
      {shown.map((n, i) => (
        <Avatar key={`${n}-${i}`} name={n} size={size} ring style={i > 0 ? { marginLeft: -overlap } : null} />
      ))}
      {rest > 0 ? (
        <Avatar initials={`+${rest}`} size={size} tone="neu" ring style={shown.length > 0 ? { marginLeft: -overlap } : null} />
      ) : null}
    </View>
  );
}
