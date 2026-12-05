import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';
import { svgHidden } from './a11y';

export interface HaloProps {
  /** Vật đặt giữa quầng (thường `<Object3D size="hero" />`). */
  children?: ReactNode;
  /** Khung quầng (mặc định 136×124 như V32-ViTrong, V32-ChaoMung). */
  width?: number;
  height?: number;
  /** Màu giữa vòng (mặc định `primarySoft`). */
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Quầng sáng tròn sau vật 3D lớn (V32-ViTrong, V32-ChaoMung): `radial-gradient(circle at 50% 52%, trắng 0%, primarySoft 58%,
 * trong suốt 72%)`. Trang trí, ẩn với trình đọc màn hình.
 */
export function Halo({ children, width = 136, height = 124, color = colors.primarySoft, style }: HaloProps) {
  const cx = width / 2;
  const cy = height * 0.52;
  // CSS "circle" mặc định farthest-corner: bán kính tới góc xa nhất.
  const r = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[{ width, height, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }} {...svgHidden} pointerEvents="none">
        <Defs>
          <RadialGradient id="frego-halo" cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={colors.white} stopOpacity={1} />
            <Stop offset="0.58" stopColor={color} stopOpacity={1} />
            <Stop offset="0.72" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#frego-halo)" />
      </Svg>
      {children}
    </View>
  );
}
