import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { focusRingStyle, useFocusRing } from './Button';
import { Icon } from './Icon';
import { T } from './Text';
import { pressScale } from '@/components/motion';
import { colors, HIT, iconSize } from '@/theme/tokens';

export interface TextLinkProps {
  /** Chữ hiện (`.t-meta` 14/20). */
  label: string;
  onPress: () => void;
  /** Nhãn đọc khi cần rõ hơn chữ hiện, VD "Bật hiện tên ở Bản đồ khám phá". Mặc định = `label`. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Mũi tên "›" 16 sau chữ (V32-ChiTietVoucher "Quản lý quyền dữ liệu ›", V32-KhamPhaNguoiThich "Bật hiện tên ›"). */
  chevron?: boolean;
  /** Độ đậm: 600 (`.t-meta`, mặc định) hoặc 700 ("Xem hết" ở V32-TrangChu). */
  weight?: 600 | 700;
  /** Vai: `link` (mặc định, mở màn khác) hoặc `button` (thao tác tại chỗ). */
  role?: 'link' | 'button';
  disabled?: boolean;
  /** Vị trí trong khối cha (VD `alignSelf: 'flex-start'`). Vùng chạm luôn cao ≥ 44, rộng ≥ 44. */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Liên kết chữ tím dùng chung (`a.t-meta` trên canvas): chữ `primary`, nhấn thì `primaryDeep` và co .97,
 * vùng chạm ≥ 44, vòng focus trên web. Liên kết gạch chân nằm giữa câu dùng `<T accessibilityRole="link">`.
 */
export function TextLink({
  label,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  chevron,
  weight = 600,
  role = 'link',
  disabled,
  style,
  testID,
}: TextLinkProps) {
  const ring = useFocusRing();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={disabled ? { disabled: true } : undefined}
      style={({ pressed }) => [
        { minHeight: HIT, minWidth: HIT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: disabled ? 0.5 : 1 },
        style,
        pressScale(pressed && !disabled),
        focusRingStyle(ring.visible),
      ]}
    >
      {({ pressed }) => {
        const color = pressed ? colors.primaryDeep : colors.primary;
        return (
          <>
            <T variant="meta" weight={weight} color={color} style={{ flexShrink: 1 }}>
              {label}
            </T>
            {chevron ? <Icon name="chev" size={iconSize.sm} color={color} /> : null}
          </>
        );
      }}
    </Pressable>
  );
}
