/**
 * 5g V32-KhamPhaDongY: hỏi đồng ý ghi khám phá, tách khỏi quyền vị trí (`consents.exploreTracking`, Nghị định 13/2023).
 * Chỉ có "Khi mở app" (không chạy nền). Chạm nền tối hoặc X = không ghi.
 */
import { Linking, View } from 'react-native';
import { brand } from '@frego/core';
import { Button, Icon, Object3D, Sheet, T } from '@/components/ui';
import { colors, iconSize, radius } from '@/theme/tokens';

const POINTS = [
  'Ô khám phá chỉ lưu mã ô khoảng 150 m, không lưu đường đi hay giờ giấc',
  'Ô đã mở chỉ lưu trên máy bạn, không ai khác thấy',
  'Không ghi nơi bạn dừng lại; “Đã đến” chỉ tính từ chuyến đặt qua Frego',
];

export interface ConsentDialogProps {
  visible: boolean;
  busy?: boolean;
  onAgree: () => void;
  onDecline: () => void;
}

export function ConsentDialog({ visible, busy, onAgree, onDecline }: ConsentDialogProps) {
  return (
    <Sheet
      kind="dialog"
      visible={visible}
      onClose={onDecline}
      closeLabel="Đóng, không ghi khám phá"
      dismissOnScrim={!busy}
      header={
        // Ô vật 64 bo 20 nền tím nhạt, la bàn 56 (V32-KhamPhaDongY).
        <View aria-hidden style={{ width: 64, height: 64, borderRadius: radius.panel, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Object3D name="compass" size={56} />
        </View>
      }
      title="Bật ghi khám phá?"
      subtitle="Frego dùng vị trí để mở dần các ô trên bản đồ khám phá của bạn."
      gap={16}
    >
      {/* Ba cam kết trong khối nền `bg`, bo 16, đệm 16, cách 10. */}
      <View style={{ gap: 10, padding: 16, borderRadius: 16, backgroundColor: colors.bg }}>
        {POINTS.map((p) => (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.goodBg, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="check" size={iconSize.sm} color={colors.goodInk} />
            </View>
            <T style={{ flex: 1 }}>{p}</T>
          </View>
        ))}
      </View>
      <View style={{ gap: 8 }}>
        <Button label="Đồng ý, ghi khi mở app" onPress={onAgree} loading={busy} />
        <Button label="Không ghi, chỉ xem bản đồ" variant="secondary" size="md" onPress={onDecline} disabled={busy} />
      </View>
      <View style={{ gap: 2 }}>
        <T variant="sub">Tắt hoặc xóa bất cứ lúc nào ở Bản đồ khám phá hoặc Quyền dữ liệu.</T>
        <Button
          label="Chính sách dữ liệu"
          variant="text"
          size="sm"
          icon="external"
          block={false}
          accessibilityLabel="Chính sách dữ liệu (mở trang web)"
          onPress={() => Linking.openURL(`https://${brand.web.domain}/quyen-rieng-tu`).catch(() => {})}
        />
      </View>
    </Sheet>
  );
}
