import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { icons, type IconName } from '@frego/core';
import { colors, iconSize } from '@/theme/tokens';
import { svgHidden } from './a11y';

/** Ba cỡ icon v3.2 (GC-08): 16 trong chip và dòng chữ; 20 trong hàng và nút; 24 ở nút tròn 44 và thanh điều hướng. */
export type IconSize = typeof iconSize.sm | typeof iconSize.md | typeof iconSize.lg;

export interface IconProps {
  name: IconName;
  /**
   * Cỡ (mặc định 20). v3.2 chỉ dùng 16, 20, 24 (`iconSize.sm/md/lg`).
   * Cỡ khác (14, 18, 22, 28…) còn ở màn v3 và vẫn vẽ đúng số truyền vào; chuyển về 16/20/24 khi làm lại màn.
   */
  size?: IconSize | number;
  color?: string;
  /**
   * Độ dày nét (mặc định 2, `iconSize.stroke`).
   * @deprecated v3.2 thống nhất nét 2; chỉ giữ cho màn v3 đang truyền 1,8–2,8. Ngoại lệ có trong bảng: dấu tích trong ô chọn của `CheckRow` (nét 3).
   */
  strokeWidth?: number;
  /** Tô đặc bằng `color` (VD tim đã thích ở V32-KhamPhaQuan). Mặc định chỉ vẽ nét. */
  filled?: boolean;
}

/**
 * Icon nét dùng chung (dữ liệu trong `@frego/core/icons`): nét 2, đầu và góc nét tròn.
 * Trang trí: luôn ẩn khỏi trình đọc màn hình. Nút chỉ có icon phải tự đặt `accessibilityLabel` trên nút.
 */
export function Icon({ name, size = iconSize.md, color = colors.ink, strokeWidth = iconSize.stroke, filled }: IconProps) {
  const shapes = icons[name];
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...svgHidden}
      pointerEvents="none"
    >
      {shapes.map((s, i) => {
        if (s.kind === 'path') return <Path key={i} d={s.d} strokeDasharray={s.dash} />;
        if (s.kind === 'circle') return <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} />;
        return <Rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx} />;
      })}
    </Svg>
  );
}
