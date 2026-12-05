import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { focusRingStyle, useFocusRing } from './Button';
import { Icon } from './Icon';
import { pressScale } from '@/components/motion';
import { colors, HIT, iconSize } from '@/theme/tokens';

export interface MapSquareButtonProps {
  icon: IconName;
  /** Nhãn đọc (bắt buộc: nút chỉ có icon), VD "Phóng to bản đồ". */
  accessibilityLabel: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Ô bấm vuông 44 trong suốt, icon 20 nét 2 màu `ink2` (nút trong khối `.e1` trên bản đồ:
 * nút +/− của V32-ChonTrenBanDo, V32-ChonDiemDonBanDo; nút canh lại của ô đếm quán).
 * Không có nền riêng: khối chứa (VD `ZoomButtons`) lo nền trắng, bo góc và bóng.
 */
export function MapSquareButton({ icon, accessibilityLabel, onPress, style }: MapSquareButtonProps) {
  const ring = useFocusRing();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      style={({ pressed }) => [
        { width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' },
        pressScale(pressed),
        focusRingStyle(ring.visible),
        style,
      ]}
    >
      <Icon name={icon} size={iconSize.md} color={colors.ink2} strokeWidth={iconSize.stroke} />
    </Pressable>
  );
}
