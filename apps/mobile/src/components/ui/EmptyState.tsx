import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { svgHidden } from './a11y';
import { StateView } from './StateView';
import { colors, space } from '@/theme/tokens';

/** Hình vé trống (Ví lần đầu v3). */
function TicketArt() {
  return (
    <Svg width={160} height={112} viewBox="0 0 160 112" {...svgHidden}>
      <Ellipse cx={80} cy={104} rx={56} ry={5} fill={colors.line} />
      <Rect x={22} y={26} width={116} height={66} rx={12} fill={colors.primarySoft} />
      <Path d="M22 46h116v10a9 9 0 0 0 0 18v6a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12v-6a9 9 0 0 0 0-18Z" fill={colors.surface} stroke={colors.onPrimarySoft} strokeWidth={2} />
      <Path d="M60 50v36" stroke={colors.onPrimarySoft} strokeWidth={2} strokeDasharray="4 4" />
      <Rect x={72} y={60} width={44} height={8} rx={4} fill={colors.primarySoft} />
      <Rect x={72} y={74} width={28} height={6} rx={3} fill={colors.surfaceAlt} />
      <Circle cx={118} cy={22} r={14} fill={colors.deal} />
      <Path d="M112 22h12M118 16v12" stroke={colors.dealInk} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Trạng thái trống có hình vé, tiêu đề, lời gợi ý và phần hành động tùy chọn (Ví lần đầu v3).
 * v3.2: vẽ qua `<StateView kind="empty" size="lg">` (`.st-empty`, tiêu đề t-sec), hình đứng yên (bỏ Float).
 * @deprecated Dùng `<StateView kind="empty" object="…" title text actionLabel onAction />` (vật 3D theo bảng V32).
 */
export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <StateView kind="empty" size="lg" art={<TicketArt />} title={title} text={text} style={{ paddingVertical: space[2] }}>
      {children}
    </StateView>
  );
}
