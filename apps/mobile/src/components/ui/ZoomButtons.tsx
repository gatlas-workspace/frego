import { View, type StyleProp, type ViewStyle } from 'react-native';
import { MapSquareButton } from './MapSquareButton';
import { colors, elevation, HIT, radius } from '@/theme/tokens';

export interface ZoomButtonsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Nút +/− của bản đồ (góc trên phải): khối `.e1` rộng 44 bo 16, hai ô 44 ngăn bằng vạch 1 `line`
 * (V32-ChonTrenBanDo, V32-ChonDiemDonBanDo).
 */
export function ZoomButtons({ onZoomIn, onZoomOut, style }: ZoomButtonsProps) {
  return (
    <View accessibilityRole="toolbar" accessibilityLabel="Phóng to, thu nhỏ bản đồ" style={[elevation.e1, { width: HIT, borderRadius: radius.row, overflow: 'hidden' }, style]}>
      <MapSquareButton icon="plus" accessibilityLabel="Phóng to bản đồ" onPress={onZoomIn} />
      <View aria-hidden style={{ height: 1, backgroundColor: colors.line }} />
      <MapSquareButton icon="minus" accessibilityLabel="Thu nhỏ bản đồ" onPress={onZoomOut} />
    </View>
  );
}
