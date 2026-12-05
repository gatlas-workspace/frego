import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, T } from '@/components/ui';
import { colors, HIT, iconSize } from '@/theme/tokens';

export interface TextLinkProps {
  label: string;
  onPress: () => void;
  accessibilityHint?: string;
  /** Mũi tên 16 sau chữ (V32-ChiTietVoucher "Quản lý quyền dữ liệu ›"). */
  chevron?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Liên kết chữ tím `.t-meta` 14/20, vùng chạm cao 44 (VD "Quản lý dữ liệu dùng để tặng mã"). */
export function TextLink({ label, onPress, accessibilityHint, chevron, style }: TextLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={[{ minHeight: HIT, justifyContent: 'center' }, style]}
    >
      {({ pressed }) => {
        const color = pressed ? colors.primaryDeep : colors.primary;
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <T variant="meta" weight={700} color={color}>
              {label}
            </T>
            {chevron ? <Icon name="chev" size={iconSize.sm} color={color} /> : null}
          </View>
        );
      }}
    </Pressable>
  );
}
