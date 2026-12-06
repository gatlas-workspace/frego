import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { CategoryKey, IconName } from '@frego/core';
import { BackButton, Chip, Icon, Object3D, T } from '@/components/ui';
import { categoryBandColor, colors, elevation, iconSize, radius, space } from '@/theme/tokens';

/** Chiều cao dải màu đầu thẻ; vật 56 lòi xuống 22 (bảng: `height:64px`, `bottom:-22px`). */
const BAND = 64;
const OBJECT_DROP = 22;

export interface ShopCardLine {
  icon: IconName;
  text: string;
  /** Phần nhấn cuối dòng (600, `ink`), VD "Cách điểm đến 150 m". */
  strong?: string;
}

export interface ShopCardProps {
  category: CategoryKey;
  name: string;
  /** Cỡ tên: `screen` (V32-QuangCaoGon), `sec` (V32-QuangCao), `card` (V32-BanDoChuyen). */
  nameVariant?: 'screen' | 'sec' | 'card';
  /** Tên là tiêu đề hộp thoại (aria-labelledby). */
  nameId?: string;
  /** Chip trắng góc phải dải màu, VD "Ăn uống · Cà phê". */
  tag?: string;
  /** Dòng có icon 16 (địa chỉ, giờ mở cửa). */
  lines?: ShopCardLine[];
  /** Nút X nổi góc phải (thẻ quán trên bản đồ). */
  onClose?: () => void;
  closeLabel?: string;
  /** Khoảng giữa các khối trong thân (QuangCao 12, BanDoChuyen 8). */
  gap?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Thẻ quán `.e1` bo 20: dải màu 64 có vật 3D 56 của ngành quán lòi xuống, tên quán, các dòng có icon
 * (V32-QuangCao, V32-QuangCaoGon, V32-BanDoChuyen). Dải màu theo ngành (`categoryBandColor`).
 */
export function ShopCard({
  category,
  name,
  nameVariant = 'sec',
  nameId,
  tag,
  lines = [],
  onClose,
  closeLabel = 'Đóng thẻ quán',
  gap = space[3],
  children,
  style,
}: ShopCardProps) {
  return (
    <View style={[elevation.e1, { borderRadius: radius.panel, overflow: 'hidden' }, style]}>
      <View style={{ height: BAND, backgroundColor: categoryBandColor(category) }}>
        <Object3D name={category} size="card" style={{ position: 'absolute', left: space[4], bottom: -OBJECT_DROP }} />
        {tag ? <Chip text={tag} tone="neu" size="sm" style={{ position: 'absolute', right: space[3], top: space[3] }} /> : null}
        {onClose ? (
          <BackButton
            variant="float"
            icon="close"
            onPress={onClose}
            accessibilityLabel={closeLabel}
            style={{ position: 'absolute', right: 10, top: 10 }}
          />
        ) : null}
      </View>
      <View style={{ paddingTop: space[7], paddingHorizontal: space[4], paddingBottom: space[4], gap }}>
        <T variant={nameVariant} nativeID={nameId} accessibilityRole="header">
          {name}
        </T>
        {lines.length > 0 ? (
          <View style={{ gap: space[2] }}>
            {lines.map((l) => (
              <View key={l.icon + l.text} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
                <View style={{ marginTop: 2 }}>
                  <Icon name={l.icon} size={iconSize.sm} color={colors.ink2} strokeWidth={iconSize.stroke} />
                </View>
                <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
                  {l.text}
                  {l.strong ? (
                    <>
                      {' · '}
                      <T variant="sub" weight={600} color={colors.ink}>
                        {l.strong}
                      </T>
                    </>
                  ) : null}
                </T>
              </View>
            ))}
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
}
