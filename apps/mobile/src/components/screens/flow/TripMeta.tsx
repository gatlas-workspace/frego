import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { Icon, T } from '@/components/ui';
import { colors, iconSize, space } from '@/theme/tokens';

export interface TripMetaItem {
  icon: IconName;
  text: string;
}

export interface TripMetaProps {
  /** Từng mẩu số liệu có icon 16, VD `{ icon: 'map', text: '5,9 km' }`, `{ icon: 'clock', text: 'khoảng 17 phút' }`. */
  items: TripMetaItem[];
  /** Phần đứng đầu dòng (VD chip loại xe ở V32-GanVoucherXe). */
  lead?: ReactNode;
  /** Câu đọc cả dòng (bảng So giá: "Quãng đường 5,9 km, khoảng 17 phút, tới nơi khoảng 10:42"). Có thì các mẩu ẩn. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Dòng số liệu chuyến dưới tiêu đề tấm (t-sub, icon 16): V32-GanVoucher, V32-GanVoucherXe, V32-SoGia. */
export function TripMeta({ items, lead, accessibilityLabel, style }: TripMetaProps) {
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space[3], rowGap: space[1] }, style]}
    >
      {lead}
      {items.map((it) => (
        <View key={it.text} style={{ flexDirection: 'row', alignItems: 'center', gap: space[1] }}>
          <Icon name={it.icon} size={iconSize.sm} color={colors.ink2} strokeWidth={iconSize.stroke} />
          <T variant="sub" numberOfLines={1}>
            {it.text}
          </T>
        </View>
      ))}
    </View>
  );
}

/** Tách `plan.subtitle` ("5,8 km · khoảng 20 phút") thành hai mẩu có icon. */
export function tripMetaItems(subtitle: string): TripMetaItem[] {
  const [km, time] = subtitle.split(' · ');
  return [
    ...(km ? [{ icon: 'map' as const, text: km }] : []),
    ...(time ? [{ icon: 'clock' as const, text: time }] : []),
  ];
}
