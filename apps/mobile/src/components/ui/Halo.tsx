import { useId, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';
import { svgHidden } from './a11y';

/** Tông quầng: `brand` `primarySoft` (mặc định), `good` `goodBg`, `deal` `deal` (V32-MaKhongConDung `.mk-orb`). */
export type HaloTone = 'brand' | 'good' | 'deal';

const TONE_COLOR: Record<HaloTone, string> = {
  brand: colors.primarySoft,
  good: colors.goodBg,
  deal: colors.deal,
};

export interface HaloProps {
  /** Vật đặt giữa quầng (thường `<Object3D size="hero" />`). */
  children?: ReactNode;
  /** Khung quầng (mặc định 136×124 như V32-ViTrong, V32-ChaoMung). */
  width?: number;
  height?: number;
  /** Tông màu giữa vòng (mặc định `brand`). Bỏ qua khi có `color`. */
  tone?: HaloTone;
  /** Màu giữa vòng tuỳ ý (ghi đè `tone`). */
  color?: string;
  /** Tâm theo chiều dọc, phần của `height` (mặc định 0,52; V32-QuaChaoMung 0,45; V32-QuyenRiengTu 0,5). */
  centerY?: number;
  /** Điểm dừng màu giữa vòng (mặc định 0,58; V32-QuaChaoMung 0,62; V32-QuyenRiengTu 0,6). Trong suốt ở 0,72. */
  mid?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Quầng sáng tròn sau vật 3D lớn (V32-ViTrong, V32-ChaoMung, V32-YeuCauDangNhap, V32-MaKhongConDung):
 * `radial-gradient(circle at 50% 52%, trắng 0%, primarySoft 58%, trong suốt 72%)`. Trang trí, ẩn với trình đọc màn hình.
 */
export function Halo({
  children,
  width = 136,
  height = 124,
  tone = 'brand',
  color,
  centerY = 0.52,
  mid = 0.58,
  style,
}: HaloProps) {
  // Mỗi quầng một id gradient: trên web id SVG dùng chung cả trang, trùng id thì mọi quầng lấy màu của quầng đầu.
  const id = `frego-halo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const fill = color ?? TONE_COLOR[tone];
  const cx = width / 2;
  const cy = height * centerY;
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
          <RadialGradient id={id} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={colors.white} stopOpacity={1} />
            <Stop offset={String(mid)} stopColor={fill} stopOpacity={1} />
            <Stop offset="0.72" stopColor={fill} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}
