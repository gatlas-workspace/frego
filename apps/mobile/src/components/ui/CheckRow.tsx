import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Avatar } from './Avatar';
import { focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { Icon } from './Icon';
import { T } from './Text';
import { useReducedMotion } from '@/components/motion';
import { colors, iconSize, radius } from '@/theme/tokens';

export interface CheckRowProps {
  /** Chữ chính (`.t-card`, cắt một dòng). */
  title: string;
  /** Dòng phụ (`.t-sub`, màu `muted`). */
  sub?: string;
  /** Đang chọn. */
  checked: boolean;
  /** Bấm cả hàng để đổi; nhận giá trị mới. */
  onChange: (next: boolean) => void;
  /** Tên để vẽ ảnh đại diện 40 ở đầu hàng (V32-RuBanChonBan). */
  avatarName?: string;
  /** Phần đầu tuỳ ý (VD ô vật 3D); ưu tiên hơn `avatarName`. Phải là trang trí. */
  leading?: ReactNode;
  disabled?: boolean;
  /** Mặc định = tiêu đề (+ dòng phụ). */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Ô vuông chọn `.rb-box` 24, bo 8, viền 2; dấu tích 16 nét 3 như bảng. */
const BOX = { size: 24, border: 2, checkStroke: 3 } as const;

/**
 * Hàng có ô chọn (`role="checkbox"`, V32-RuBanChonBan): cao ≥ 64, ảnh đại diện, tên, ô vuông ở cuối.
 * Chưa chọn: ô trắng viền `muted`; đã chọn: ô `primary` có dấu tích trắng. Co .985 khi nhấn.
 * Đặt trong khung `.e0` (ListCard) để có nền trắng và vạch ngăn.
 */
export function CheckRow({
  title,
  sub,
  checked,
  onChange,
  avatarName,
  leading,
  disabled,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: CheckRowProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const lead = leading ?? (avatarName ? <Avatar name={avatarName} size={40} /> : null);
  return (
    <Pressable
      testID={testID}
      onPress={() => onChange(!checked)}
      disabled={disabled}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? [title, sub].filter(Boolean).join(', ')}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked, disabled: !!disabled }}
      style={({ pressed }) => [
        {
          minHeight: 64,
          paddingVertical: 10,
          paddingLeft: 12,
          paddingRight: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: colors.surface,
          opacity: disabled ? 0.5 : 1,
        },
        style,
        pressFeedback(pressed && !disabled, 'row', reduced),
        focusRingStyle(ring.visible),
      ]}
    >
      {lead ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {lead}
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T variant="card" numberOfLines={1}>
          {title}
        </T>
        {sub ? (
          <T variant="sub" color={colors.muted} numberOfLines={1}>
            {sub}
          </T>
        ) : null}
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          width: BOX.size,
          height: BOX.size,
          borderRadius: radius.skel,
          borderWidth: BOX.border,
          borderColor: checked ? colors.primary : colors.muted,
          backgroundColor: checked ? colors.primary : colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked ? <Icon name="check" size={iconSize.sm} color={colors.white} strokeWidth={BOX.checkStroke} /> : null}
      </View>
    </Pressable>
  );
}
