import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName, Object3DKey } from '@frego/core';
import { focusRingStyle, useFocusRing } from './Button';
import { Icon } from './Icon';
import { Object3D } from './Object3D';
import { T } from './Text';
import { pressScale } from '@/components/motion';
import { colors, elevation, iconSize, radius } from '@/theme/tokens';

export interface MapCardProps {
  /** Vật 3D 40 trong ô 48 tím nhạt; hoặc `icon` 24. */
  object?: Object3DKey;
  icon?: IconName;
  title: string;
  sub: string;
  onPress: () => void;
  /** `status`: thẻ trạng thái cao 56 trên đầu màn, không mũi tên (`.kp-status`) · `peek`: thẻ dưới cao 72, có mũi tên (`.kp-peek`). */
  kind: 'status' | 'peek';
  /** Thẻ này mở/thu một tấm: tấm đang mở hay đóng. Bỏ trống nếu thẻ không mở tấm. */
  expanded?: boolean;
  /** Dòng phụ đổi theo dữ liệu: báo cho trình đọc màn hình. */
  live?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Thẻ trắng `.e1` bấm được nổi trên bản đồ (V32-KhamPha `.kp-status`, `.kp-peek`): ô 48 tím nhạt chứa vật 3D,
 * tiêu đề `card`, dòng phụ `sub`. Nút thật (vai trò button), nhấn co theo GC-06, vòng focus trên web.
 */
export function MapCard({ object, icon, title, sub, onPress, kind, expanded, live, accessibilityLabel, style }: MapCardProps) {
  const ring = useFocusRing();
  const peek = kind === 'peek';
  return (
    <Pressable
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${title}. ${sub}`}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      style={({ pressed }) => [
        elevation.e1,
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: peek ? 12 : 6,
          minHeight: peek ? 72 : 56,
          paddingVertical: peek ? 12 : 3,
          paddingLeft: peek ? 12 : 3,
          paddingRight: peek ? 14 : 4,
          borderRadius: peek ? radius.panel : radius.button,
        },
        pressScale(pressed, peek ? 'row' : 'button'),
        focusRingStyle(ring.visible),
        style,
      ]}
    >
      <View style={{ width: 48, height: 48, borderRadius: radius.chip, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        {object ? <Object3D name={object} size={40} /> : icon ? <Icon name={icon} size={iconSize.lg} color={colors.primary} /> : null}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T variant="card" numberOfLines={peek ? 2 : 1}>
          {title}
        </T>
        <T variant="sub" numberOfLines={2} accessibilityLiveRegion={live ? 'polite' : undefined}>
          {sub}
        </T>
      </View>
      {peek ? <Icon name="chev" size={iconSize.md} color={colors.muted} /> : null}
    </Pressable>
  );
}
