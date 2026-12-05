/**
 * Nút nổi trên bản đồ Khám phá (dùng ở 5a, 5b, 5c, 5d, 5e): nút vuông 46×56 (`.kp-sq`), nút tròn 44 (`.kp-round`),
 * thẻ bấm được (`.kp-status`, `.kp-peek`). Thẻ trắng `.e1`: viền 1 `lineSoft`, bóng `shadow.e1`.
 * Nút chỉ có icon đã chuyển thành `IconButton` trong `ui/`; `MapIconButton` giữ làm lối tắt.
 */
import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName, Object3DKey } from '@frego/core';
import { focusRingStyle, Icon, IconButton, Object3D, T, useFocusRing } from '@/components/ui';
import { pressScale } from '@/components/motion';
import { colors, iconSize, radius, shadow } from '@/theme/tokens';

const E1 = { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.lineSoft, boxShadow: shadow.e1 } as const;

export interface MapIconButtonProps {
  icon: IconName;
  /** Nhãn đọc (bắt buộc: nút chỉ có icon). */
  label: string;
  onPress: () => void;
  /** `square` 46×56 bo 16 (thanh trên bản đồ), `round` 44 tròn. */
  shape?: 'square' | 'round';
  /** Nút bật/tắt (lớp ô khám phá): bật thì nền `primary`, icon trắng. */
  pressed?: boolean;
  /** `link`: mở màn khác. Mặc định `button`. */
  role?: 'button' | 'link';
  /** Nền trắng nổi `.e1` (mặc định có); tắt khi nút nằm trong tấm trắng. */
  raised?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Nay là lối tắt của `IconButton` trong thư viện (icon `primary` khi tròn, `ink` khi vuông; bật thì trắng trên nền tím). */
export function MapIconButton({ icon, label, onPress, shape = 'round', pressed, role = 'button', raised = true, style }: MapIconButtonProps) {
  return (
    <IconButton
      icon={icon}
      accessibilityLabel={label}
      onPress={onPress}
      shape={shape}
      pressed={pressed}
      role={role}
      variant={raised ? 'e1' : 'plain'}
      iconColor={shape === 'square' ? colors.ink : colors.primary}
      style={style}
    />
  );
}

export interface MapCardButtonProps {
  /** Vật 3D trong ô 48 tím nhạt; hoặc `icon` 24. */
  object?: Object3DKey;
  icon?: IconName;
  title: string;
  sub: string;
  onPress: () => void;
  /** `status` (thẻ trạng thái 56 trên đầu màn, không mũi tên) · `peek` (thẻ dưới 72, có mũi tên). */
  kind: 'status' | 'peek';
  /** Tấm đang mở hay đóng (thẻ này mở/thu tấm Quanh đây). */
  expanded?: boolean;
  /** Dòng phụ đổi theo dữ liệu: báo cho trình đọc màn hình. */
  live?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function MapCardButton({ object, icon, title, sub, onPress, kind, expanded, live, accessibilityLabel, style }: MapCardButtonProps) {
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
        E1,
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: peek ? 12 : 6,
          minHeight: peek ? 72 : 56,
          paddingVertical: peek ? 12 : 3,
          paddingLeft: peek ? 12 : 3,
          paddingRight: peek ? 14 : 4,
          borderRadius: peek ? 20 : radius.button,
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

/** Ô khoảng cách góc phải trên tấm chi tiết: "900 m" / "từ bạn" (`.kq-dist`). */
export function DistanceBadge({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <View
      accessible
      accessibilityLabel={`Cách bạn ${text}`}
      style={[E1, { paddingVertical: 6, paddingHorizontal: 14, borderRadius: radius.button }]}
    >
      <T variant="sec" weight={800} tabular>
        {text}
      </T>
      <T variant="label" color={colors.ink2}>
        từ bạn
      </T>
      {children}
    </View>
  );
}
