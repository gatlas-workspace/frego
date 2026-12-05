import { View } from 'react-native';
import { T } from '@/components/ui';
import { MapSquareButton } from '@/components/ui/MapSquareButton';
import { colors, shadow } from '@/theme/tokens';

/** Nút +/− nay ở thư viện (`components/ui/ZoomButtons`); giữ lối cũ cho nơi đang import từ đây. */
export { ZoomButtons } from '@/components/ui/ZoomButtons';

/** Ô đếm quán có voucher dùng được + nút canh lại bản đồ (góc dưới phải, như ô "Doanh nghiệp 79 / 1.111" của thongtincty). */
export function SponsorCounter({ count, onRecenter }: { count: number; onRecenter: () => void }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: 16,
        paddingLeft: 14,
        boxShadow: shadow.mapLabel,
      }}
    >
      <View accessible accessibilityLabel={`${count} quán tài trợ có voucher dùng được cho chuyến này`} style={{ paddingVertical: 8, gap: 2 }}>
        <T weight={700} size={11} lineHeight={13} color={colors.muted} style={{ letterSpacing: 0.6 }}>
          Quán tài trợ
        </T>
        <T weight={800} size={20} lineHeight={24}>
          {count}
          <T size={13} lineHeight={24} color={colors.muted}>
            {' dùng được'}
          </T>
        </T>
      </View>
      <View style={{ width: 1, alignSelf: 'stretch', marginVertical: 10, marginLeft: 12, backgroundColor: colors.line }} />
      <MapSquareButton icon="locate" accessibilityLabel="Canh lại bản đồ theo chuyến" onPress={onRecenter} />
    </View>
  );
}
