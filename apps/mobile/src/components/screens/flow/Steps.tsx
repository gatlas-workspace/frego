import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { T } from '@/components/ui';
import { colors } from '@/theme/tokens';

export interface StepsProps {
  /** Nội dung từng bước (chữ 14px; phần nhấn dùng <Strong>). */
  items: ReactNode[];
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Chữ nhấn trong một bước: đậm 700, màu chữ chính. */
export function Strong({ children }: { children: ReactNode }) {
  return (
    <T variant="body" weight={700}>
      {children}
    </T>
  );
}

/** Danh sách bước đánh số `.ma-steps` (vòng 28 tím nhạt, chữ t-body) — màn Mở app hãng (V32-MoApp). */
export function Steps({ items, accessibilityLabel, style }: StepsProps) {
  return (
    <View accessibilityRole="list" accessibilityLabel={accessibilityLabel} style={[{ gap: 10, paddingHorizontal: 2 }, style]}>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <T weight={700} size={13} lineHeight={16} color={colors.primary}>
              {String(i + 1)}
            </T>
          </View>
          <T variant="body" color={colors.ink} style={{ flex: 1, minWidth: 0, paddingTop: 3 }}>
            {item}
          </T>
        </View>
      ))}
    </View>
  );
}
