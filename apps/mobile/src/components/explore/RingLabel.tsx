import { View } from 'react-native';
import { T } from '@/components/ui';
import { colors, radius, shadow } from '@/theme/tokens';

/**
 * Nhãn "1 km" ở góc dưới phải vòng bán kính quanh vị trí của bạn (`.kp-km`, thẻ `.e1`). Ẩn với trình đọc màn hình:
 * khối bọc ngoài (Marker / lớp phủ web) mang nhãn đọc `RING_LABEL` của cả vòng.
 */
export function RingLabel() {
  return (
    <View
      aria-hidden
      style={{
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: radius.skel,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.lineSoft,
        boxShadow: shadow.e1,
      }}
    >
      <T variant="label" weight={800} color={colors.primary}>
        1 km
      </T>
    </View>
  );
}
