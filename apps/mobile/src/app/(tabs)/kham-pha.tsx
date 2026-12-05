// 5a · Khám phá (V32-KhamPha): TẠM là màn chờ. Bản đồ, lớp ô khám phá, chip lọc, tấm "Quanh đây" dựng ở đợt Khám phá
// (chặn bởi spike S2/S3, L2, L3, T6, P11, P18 — docs/research/ra-soat-frontend-v32.md). Bảng không có chữ cho màn chờ
// nên dùng câu "Khám phá đang được dựng" (đề bài đợt 0f).
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StateView } from '@/components/ui/StateView';
import { T } from '@/components/ui';
import { colors, layout, space } from '@/theme/tokens';

export default function KhamPhaScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: Math.max(insets.top + space[3], layout.topInset), paddingHorizontal: layout.gutter }}>
        <T variant="tab" accessibilityRole="header">
          Khám phá
        </T>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: layout.gutter }}>
        <StateView kind="empty" object="compass" title="Khám phá đang được dựng" />
      </View>
    </View>
  );
}
