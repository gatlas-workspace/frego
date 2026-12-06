import { View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme/tokens';

export interface RadioMarkProps {
  selected: boolean;
  /** Cạnh vòng (mặc định 24 như V32-RuBanChonNoi `.rb-radio`). */
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Vòng chọn một (trang trí, ẩn với trình đọc màn hình; vai `radio` đặt ở hàng bấm được bọc ngoài, VD `Selectable`):
 * chưa chọn: viền 2 `muted` nền trắng; đã chọn: nền và viền `primary`, chấm trắng 8 ở giữa (V32-RuBanChonNoi).
 */
export function RadioMark({ selected, size = 24, style }: RadioMarkProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: selected ? colors.primary : colors.muted,
          backgroundColor: selected ? colors.primary : colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {selected ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.white }} /> : null}
    </View>
  );
}
