/**
 * Lưới lục giác của lớp "ô khám phá" (docs/plan.md › Khám phá). Tự viết, không dùng H3.
 * - Lục giác đỉnh nhọn (pointy-top), toạ độ trục (q, r) trên mặt phẳng mét chiếu đều quanh vĩ độ TP.HCM.
 * - Mã ô "q:r" là thứ duy nhất được lưu (trên máy người dùng): không lưu toạ độ, đường đi hay giờ.
 * Sai số chiếu phẳng ở phạm vi một thành phố không đáng kể; ô ở Hà Nội vẫn đúng hình, chỉ lệch kích thước vài %.
 */
import type { LatLng } from './geo';

/** Cạnh lục giác (m) = khoảng cách tâm → đỉnh. */
export const HEX_SIZE_M = 150;

/** Vĩ độ chuẩn của phép chiếu (TP.HCM). Cố định để mã ô không đổi theo nơi đang đứng. */
const REF_LAT = 10.78;
const M_PER_DEG_LAT = 110_574;
const M_PER_DEG_LNG = 111_320 * Math.cos((REF_LAT * Math.PI) / 180);
const SQRT3 = Math.sqrt(3);

export interface HexCell {
  q: number;
  r: number;
}

export interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

const toXY = (p: LatLng) => ({ x: p.lng * M_PER_DEG_LNG, y: p.lat * M_PER_DEG_LAT });
const toLatLng = (x: number, y: number): LatLng => ({ lat: y / M_PER_DEG_LAT, lng: x / M_PER_DEG_LNG });

export const cellId = (c: HexCell) => `${c.q}:${c.r}`;

export function parseCellId(id: string): HexCell | null {
  const m = /^(-?\d+):(-?\d+)$/.exec(id);
  return m ? { q: Number(m[1]), r: Number(m[2]) } : null;
}

/** Làm tròn toạ độ trục lẻ về ô gần nhất (qua toạ độ khối). */
function roundAxial(qf: number, rf: number): HexCell {
  const sf = -qf - rf;
  let q = Math.round(qf);
  let r = Math.round(rf);
  const s = Math.round(sf);
  const dq = Math.abs(q - qf);
  const dr = Math.abs(r - rf);
  const ds = Math.abs(s - sf);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  return { q: q + 0, r: r + 0 };
}

/** Ô chứa điểm. */
const cellAtXY = (x: number, y: number, size: number) => roundAxial(((SQRT3 / 3) * x - y / 3) / size, ((2 / 3) * y) / size);

export function cellOf(p: LatLng, size = HEX_SIZE_M): HexCell {
  const { x, y } = toXY(p);
  return cellAtXY(x, y, size);
}

export const cellIdOf = (p: LatLng, size = HEX_SIZE_M) => cellId(cellOf(p, size));

/** Tâm ô. */
export function cellCenter(c: HexCell, size = HEX_SIZE_M): LatLng {
  return toLatLng(size * (SQRT3 * c.q + (SQRT3 / 2) * c.r), size * 1.5 * c.r);
}

/** 6 đỉnh của ô (đỉnh nhọn ở trên), theo chiều kim đồng hồ bắt đầu từ đỉnh trên-phải. */
export function cellPolygon(c: HexCell, size = HEX_SIZE_M): LatLng[] {
  const cx = size * (SQRT3 * c.q + (SQRT3 / 2) * c.r);
  const cy = size * 1.5 * c.r;
  const out: LatLng[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((60 * i - 30) * Math.PI) / 180;
    out.push(toLatLng(cx + size * Math.cos(a), cy - size * Math.sin(a)));
  }
  return out;
}

const DIRS: HexCell[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

export function neighbors(c: HexCell): HexCell[] {
  return DIRS.map((d) => ({ q: c.q + d.q, r: c.r + d.r }));
}

/**
 * Các ô phủ khung nhìn (thêm một vòng ở rìa để không hở mép). Quá `max` ô (phóng quá xa) → null:
 * lớp ô chuyển sang lưới ô lớn hơn (`hexGridFor`).
 */
export function cellsInBounds(b: Bounds, max = 900, size = HEX_SIZE_M): HexCell[] | null {
  const sw = toXY({ lat: b.south, lng: b.west });
  const ne = toXY({ lat: b.north, lng: b.east });
  const w = size * SQRT3;
  const h = size * 1.5;
  const rMin = Math.floor(sw.y / h) - 1;
  const rMax = Math.ceil(ne.y / h) + 1;
  const rows = rMax - rMin + 1;
  const cols = Math.ceil((ne.x - sw.x) / w) + 3;
  if (rows * cols > max || rows <= 0 || cols <= 0) return null;
  const out: HexCell[] = [];
  for (let r = rMin; r <= rMax; r++) {
    // x tâm = w·(q + r/2) → q chạy từ (x_min / w − r/2)
    const qMin = Math.floor(sw.x / w - r / 2) - 1;
    const qMax = Math.ceil(ne.x / w - r / 2) + 1;
    for (let q = qMin; q <= qMax; q++) out.push({ q, r });
  }
  return out;
}

/** Lớp ô gộp khi phóng xa (chủ sản phẩm 06/12/2026): mỗi bậc cạnh ô gấp đôi, 150 m → 300 m → … → 38,4 km. */
export const HEX_MAX_LEVEL = 8;
export const hexLevelSize = (level: number) => HEX_SIZE_M * 2 ** level;

/**
 * Lưới để vẽ lớp ô theo mức phóng: bậc nhỏ nhất mà khung nhìn còn ≤ `max` ô, nên ô trên màn luôn cỡ gần nhau
 * (phóng xa thì gộp thành ô lớn hơn, không tắt lớp). Khung rộng quá bậc cuối → null.
 */
export function hexGridFor(b: Bounds, max: number): { size: number; cells: HexCell[] } | null {
  for (let k = 0; k <= HEX_MAX_LEVEL; k++) {
    const size = hexLevelSize(k);
    const cells = cellsInBounds(b, max, size);
    if (cells) return { size, cells };
  }
  return null;
}

/**
 * Mã ô đã mở (cạnh `HEX_SIZE_M`) đổi sang lưới cạnh `size`: ô lớn tính là đã mở khi có tâm một ô nhỏ đã mở nằm trong nó.
 * Mã lưu trên máy vẫn là ô 150 m; hàm này chỉ dùng để vẽ.
 */
export function openedAtSize(opened: ReadonlySet<string>, size: number): ReadonlySet<string> {
  if (size === HEX_SIZE_M) return opened;
  const out = new Set<string>();
  for (const id of opened) {
    const c = parseCellId(id);
    if (c) out.add(cellIdOf(cellCenter(c), size));
  }
  return out;
}

/**
 * Ô đi qua giữa hai lần định vị (lấy mẫu mỗi nửa cạnh ô) — để vệt đi xe không bị đứt quãng.
 * Bước nhảy xa hơn `maxGapM` (mất tín hiệu, định vị sai) thì chỉ tính hai đầu.
 */
export function cellsAlong(a: LatLng, b: LatLng, size = HEX_SIZE_M, maxGapM = 2000): string[] {
  const pa = toXY(a);
  const pb = toXY(b);
  const len = Math.hypot(pb.x - pa.x, pb.y - pa.y);
  const ids = new Set<string>([cellIdOf(a, size), cellIdOf(b, size)]);
  if (len > maxGapM) return [...ids];
  const steps = Math.ceil(len / (size / 2));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    ids.add(cellId(cellAtXY(pa.x + (pb.x - pa.x) * t, pa.y + (pb.y - pa.y) * t, size)));
  }
  return [...ids];
}

/** Diện tích một ô (km²) — để đổi số ô ra "đã khám phá x km²". */
export function cellAreaKm2(size = HEX_SIZE_M): number {
  return (((3 * SQRT3) / 2) * size * size) / 1_000_000;
}
