// Dòng "Điểm đón" của nhóm Trang chủ (V32-TrangChu, V32-TrangChuKhach, V32-TimKiem): chấm vòng, nhãn, địa chỉ, "Đổi".
import { router } from 'expo-router';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { PickupPoint } from '@frego/core';
import { T } from '@/components/ui';
import { pressScale } from '@/components/motion';
import { colors, HIT } from '@/theme/tokens';

/** Nhãn và địa chỉ hiện ở dòng điểm đón, theo nguồn điểm đón (GPS, sửa tay, mặc định). */
export function pickupLines(pickup: PickupPoint | null, fallback: string): { label: string; value: string } {
  if (!pickup) return { label: 'Điểm đón', value: fallback };
  return { label: pickup.source === 'gps' ? 'Điểm đón · Vị trí hiện tại' : 'Điểm đón', value: pickup.name };
}

export interface PickupLineProps {
  label: string;
  value: string;
  /**
   * `link` (Trang chủ): chỉ chữ "Đổi" là nút. `row` (Tìm kiếm): cả dòng là một nút "Điểm đón: …. Đổi điểm đón".
   */
  mode?: 'link' | 'row';
  style?: StyleProp<ViewStyle>;
}

/**
 * Chấm 12 viền 3 xanh (`pickupDot` / `pickupRing`),
 * nhãn t-label `muted`, địa chỉ t-card tối đa 2 dòng, "Đổi" t-meta 700 màu chính, vùng chạm 44.
 */
export function PickupLine({ label, value, mode = 'link', style }: PickupLineProps) {
  const open = () => router.push('/diem-don');
  const dot = (
    <View
      aria-hidden
      style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 3, borderColor: colors.pickupRing, backgroundColor: colors.pickupDot }}
    />
  );
  const text = (
    <View style={{ flex: 1, minWidth: 0 }}>
      <T variant="label" color={colors.muted} numberOfLines={1}>
        {label}
      </T>
      <T variant="card" numberOfLines={mode === 'row' ? 1 : 2}>
        {value}
      </T>
    </View>
  );
  const change = (
    <View style={{ minWidth: HIT, minHeight: HIT, alignItems: 'center', justifyContent: 'center' }}>
      <T variant="meta" weight={700} color={colors.primary}>
        Đổi
      </T>
    </View>
  );

  if (mode === 'row') {
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Điểm đón: ${label === 'Điểm đón' ? '' : 'Vị trí hiện tại · '}${value}. Đổi điểm đón`}
        style={({ pressed }) => [
          { minHeight: 48, paddingLeft: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
          pressScale(pressed, 'row'),
          style,
        ]}
      >
        {dot}
        {text}
        {change}
      </Pressable>
    );
  }

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 }, style]}>
      {dot}
      {text}
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel="Đổi điểm đón" style={({ pressed }) => pressScale(pressed)}>
        {change}
      </Pressable>
    </View>
  );
}
