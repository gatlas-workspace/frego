/**
 * 5f V32-KhamPhaViTri: thẻ xin quyền vị trí trên bản đồ (lần đầu) hoặc thẻ "chưa có quyền" (đã từ chối).
 * Hiện vào 260 ms (FadeIn). Chỉ xin quyền khi dùng app.
 */
import { View } from 'react-native';
import { Button, Card, Halo, Icon, Object3D, T } from '@/components/ui';
import { FadeIn } from '@/components/motion';
import { colors, iconSize, radius } from '@/theme/tokens';

export interface LocationCardProps {
  denied: boolean;
  onEnable: () => void;
  onOpenSettings: () => void;
  onSkip: () => void;
}

/** Thẻ nổi bo 20 (`.vt-card`). */
const CARD = { borderRadius: radius.panel } as const;

/** Điểm lợi ích (`.vt-li`): ô 36 bo 12. Ghim tông cam (`deal`/`dealInk`), lục giác tông tím (`primarySoft`/`primary`). */
const Point = ({ icon, text }: { icon: 'pin' | 'hexagon'; text: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
    <View
      style={{
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: icon === 'pin' ? colors.deal : colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={iconSize.md} color={icon === 'pin' ? colors.dealInk : colors.primary} />
    </View>
    <T variant="sub" style={{ flex: 1, paddingTop: 8 }}>
      {text}
    </T>
  </View>
);

export function LocationCard({ denied, onEnable, onOpenSettings, onSkip }: LocationCardProps) {
  return (
    <FadeIn duration={260}>
      {denied ? (
        <Card padding={20} gap={16} style={CARD}>
          {/* Ô 48 nền xám, ghim gạch chéo `ink2`: chưa có quyền vị trí. */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 48, height: 48, borderRadius: radius.chip, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="pinOff" size={iconSize.lg} color={colors.ink2} />
            </View>
            <T variant="sec" accessibilityRole="header" style={{ flex: 1 }}>
              Frego chưa có quyền vị trí
            </T>
          </View>
          <T variant="sub">Bạn vẫn xem quán đang tặng mã ở khu đang xem. Để thấy nơi quanh bạn và mở ô khám phá, bật vị trí trong Cài đặt.</T>
          <View style={{ gap: 4 }}>
            <Button label="Mở Cài đặt" size="md" onPress={onOpenSettings} />
            <Button label="Xem trung tâm Quận 1" variant="text" size="sm" onPress={onSkip} />
          </View>
        </Card>
      ) : (
        <Card padding={20} gap={16} style={CARD}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -8, marginRight: -8, marginBottom: -4 }}>
            <T variant="screen" accessibilityRole="header" style={{ flex: 1 }}>
              Bật vị trí để khám phá quanh bạn
            </T>
            {/* `.vt-hero`: quầng tròn 120 (trắng → primarySoft 60%), vật ghim 112. */}
            <Halo width={120} height={120} centerY={0.5} mid={0.6} style={{ borderRadius: 60, overflow: 'hidden' }}>
              <Object3D name="pin" size={112} />
            </Halo>
          </View>
          <View style={{ gap: 12 }}>
            <Point icon="pin" text="Thấy quán đang tặng mã và nơi bạn thích ở gần." />
            <Point icon="hexagon" text="Mở dần các ô trên bản đồ khám phá khi bạn đi qua. Chỉ lưu ô trên máy bạn." />
          </View>
          <View style={{ gap: 4 }}>
            <Button label="Bật vị trí khi dùng app" size="md" onPress={onEnable} />
            <Button label="Xem trung tâm Quận 1" variant="text" size="sm" onPress={onSkip} />
          </View>
        </Card>
      )}
    </FadeIn>
  );
}
