/**
 * Nút nổi trên bản đồ Khám phá (dùng ở 5a, 5b, 5c, 5d, 5e): nút vuông 46×56 (`.kp-sq`), nút tròn 44 (`.kp-round`),
 * thẻ bấm được (`.kp-status`, `.kp-peek`). Thẻ trắng `.e1`: viền 1 `lineSoft`, bóng `shadow.e1`.
 * Nút chỉ có icon đã chuyển thành `IconButton`, thẻ bấm được thành `MapCard` trong `ui/`; `MapIconButton`,
 * `MapCardButton` giữ làm lối tắt.
 */
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { IconButton, T } from '@/components/ui';
import { colors, radius, shadow } from '@/theme/tokens';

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

/** Thẻ bấm được trên bản đồ (`.kp-status`, `.kp-peek`): nay là `MapCard` của thư viện; giữ tên để màn đang trỏ tới khỏi gãy. */
export { MapCard as MapCardButton, type MapCardProps as MapCardButtonProps } from '@/components/ui';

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
