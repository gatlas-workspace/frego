import { useId } from "react";

/**
 * Ảnh bìa mặc định Trang chủ "Sài Gòn tím" (UiBannerTrangChu), bản web tĩnh.
 * Chép từ HomeCoverArt trong apps/mobile/src/components/screens/home/HomeHero.tsx: tranh 390×220 phủ kín khung,
 * neo góc dưới phải (`xMaxYMax slice`); vé "−20K", xe máy và ô tô đứng yên đúng chỗ như app. Không có chuyển động.
 * Màu: token `app-cover-*` (globals.css, chép từ colors.cover* của app) và token app sẵn có.
 * `width`/`height` là cỡ khung hiển thị (px) để tính tỉ lệ như app; SVG giãn theo khung cha (100%).
 */
const VB_W = 390;
const VB_H = 220;

const WINDOWS: [number, number, number][] = [
  [326, 80, 2], [331, 80, 2], [341, 80, 2], [326, 96, 2], [336, 96, 2], [341, 110, 2], [331, 124, 2], [326, 138, 2],
  [258, 96, 2], [266, 108, 2], [262, 122, 2], [258, 140, 2], [212, 148, 3], [222, 148, 3], [356, 134, 3], [364, 146, 3],
];

// Viết đủ tên biến CSS: Tailwind chỉ giữ biến @theme khi thấy tên đầy đủ trong mã nguồn.
const stop = (color: string, opacity?: number) => ({ stopColor: color, stopOpacity: opacity });

export type HomeCoverDefaultProps = {
  /** Rộng khung (px). Mặc định 390 (Trang chủ). Xem trước QT 13: 320. */
  width?: number;
  /** Cao khung (px). Mặc định 220. Xem trước QT 13: 172. */
  height?: number;
  className?: string;
};

export function HomeCoverDefault({ width = VB_W, height = VB_H, className }: HomeCoverDefaultProps) {
  const uid = useId().replace(/:/g, "");
  const id = (k: string) => `hc-${uid}-${k}`;
  // Tỉ lệ và gốc toạ độ của tranh 390×220 khi phủ kín và neo góc dưới phải (như HomeCoverArt).
  const s = Math.max(width / VB_W, height / VB_H);
  const ox = width - VB_W * s;
  const oy = height - VB_H * s;
  // Chữ trên vé: app dùng cỡ max(8, 9·s) px, nét đứt 1 px; đổi về đơn vị tranh.
  const px = 1 / s;
  const ticketFont = Math.max(8, 9 * s) / s;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="100%"
      height="100%"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMaxYMax slice"
      className={className ?? "block bg-app-primary"}
    >
      <defs>
        <linearGradient id={id("sky")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={stop("var(--color-app-cover-sky-top)")} />
          <stop offset="1" style={stop("var(--color-app-cover-sky-bottom)")} />
        </linearGradient>
        <radialGradient id={id("glow")} cx="0.82" cy="0.18" r="0.55">
          <stop offset="0" style={stop("var(--color-app-cover-glow)", 0.75)} />
          <stop offset="1" style={stop("var(--color-app-cover-glow)", 0)} />
        </radialGradient>
        <linearGradient id={id("road")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("var(--color-app-cover-road-top)")} />
          <stop offset="1" style={stop("var(--color-app-cover-road-bottom)")} />
        </linearGradient>
      </defs>
      <g transform={`translate(${ox} ${oy}) scale(${s})`}>
        {/* Tranh nền: trời, chân trời thành phố, đường (CityArt). */}
        <rect width={VB_W} height={VB_H} fill={`url(#${id("sky")})`} />
        <rect width={VB_W} height={VB_H} fill={`url(#${id("glow")})`} />
        <circle cx={-10} cy={210} r={90} fill="none" strokeWidth={1.5} opacity={0.5} className="stroke-app-cover-ring" />
        <circle cx={-10} cy={210} r={130} fill="none" strokeWidth={1} opacity={0.35} className="stroke-app-cover-ring" />
        <g opacity={0.7} className="fill-white">
          <circle cx={232} cy={22} r={1.4} />
          <circle cx={300} cy={14} r={1.1} />
          <circle cx={366} cy={40} r={1.3} />
          <circle cx={186} cy={44} r={1} />
        </g>
        <g transform="translate(0 -22)">
          <g className="fill-app-cover-back">
            <rect x={196} y={120} width={22} height={58} rx={2} />
            <rect x={222} y={102} width={18} height={76} rx={2} />
            <rect x={286} y={92} width={20} height={86} rx={2} />
            <rect x={366} y={108} width={24} height={70} rx={2} />
          </g>
          <path d="M322 178V70h4V52h4V36h3V22h2l1-10 1 10h2v14h3v16h4v18h4v108Z" className="fill-app-cover-tower" />
          <path d="M336 12v166" fill="none" strokeWidth={1.5} className="stroke-app-cover-tower-line" />
          <path d="M252 178V84c0-9 4-16 8-20l2-6h6l2 6c4 4 8 11 8 20v94Z" className="fill-app-cover-tower-2" />
          <rect x={274} y={88} width={14} height={4} rx={2} className="fill-app-cover-tower-2" />
          <g className="fill-app-cover-front">
            <rect x={206} y={140} width={26} height={38} rx={2} />
            <rect x={236} y={128} width={16} height={50} rx={2} />
            <rect x={300} y={132} width={20} height={46} rx={2} />
            <rect x={352} y={126} width={20} height={52} rx={2} />
          </g>
          <g opacity={0.8} className="fill-app-cover-window">
            {WINDOWS.map(([x, y, w], i) => (
              <rect key={i} x={x} y={y} width={w} height={3} />
            ))}
          </g>
        </g>
        <path d="M0 163C110 153 250 155 390 159V220H0Z" fill={`url(#${id("road")})`} />
        <path
          d="M0 175C120 166 260 168 390 171"
          fill="none"
          strokeWidth={2}
          strokeDasharray="10 9"
          opacity={0.55}
          className="stroke-app-veh-light"
        />

        {/* Vé "−20K" nghiêng −10° quanh tâm (Ticket). */}
        <g transform="translate(298 118) rotate(-10 22 12)">
          <rect width={44} height={24} rx={3} className="fill-white" />
          <circle cx={7} cy={12} r={3} className="fill-app-veh-light" />
          <path d={`M${13 + px / 2} 3V21`} fill="none" strokeWidth={px} strokeDasharray={`${2 * px} ${2 * px}`} className="stroke-app-deal-dash" />
          <text
            x={13 + px + 3}
            y={12}
            dominantBaseline="central"
            fontSize={ticketFont}
            fontWeight={800}
            className="fill-app-deal-ink font-app"
          >
            −20K
          </text>
        </g>

        {/* Xe máy đứng yên (Bike, khung 0 −2 34 22). */}
        <g transform="translate(70 151)">
          <circle cx={8} cy={16} r={4.5} className="fill-app-ink" />
          <circle cx={30} cy={16} r={4.5} className="fill-app-ink" />
          <path d="M3 13c0-5 3-7 8-7h10c2 0 3 1 3.5 3l1 4Z" className="fill-app-veh-tail" />
          <path d="M26 14c-1-6 1-11 4-14l2 1c-3 4-3 8-2 13Z" className="fill-app-veh-tail" />
          <circle cx={14} cy={1} r={3.2} className="fill-app-veh-light" />
          <path d="M11 4h7l1 4h-9Z" className="fill-white" />
        </g>

        {/* Ô tô đứng yên (Car). */}
        <g transform="translate(270 155)">
          <path d="M2 14c0-3 2-5 5-5l6-1 6-5c1-1 3-2 5-2h10c2 0 4 1 5 2l6 5 4 1c3 0 4 2 4 5v3H2Z" className="fill-white" />
          <path d="M17 8l5-4h6v4Z M31 4h5l5 4H31Z" className="fill-app-cover-car-glass" />
          <circle cx={13} cy={18} r={4.5} className="fill-app-ink" />
          <circle cx={41} cy={18} r={4.5} className="fill-app-ink" />
          <rect x={49} y={11} width={4} height={2.5} rx={1} className="fill-app-veh-light" />
        </g>
      </g>
    </svg>
  );
}
