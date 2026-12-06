/**
 * Lưới lục giác của lớp "ô khám phá" (docs/plan.md › Khám phá). Tự viết, không dùng H3.
 * - Lục giác đỉnh nhọn (pointy-top), toạ độ trục (q, r) trên mặt phẳng mét chiếu đều quanh vĩ độ TP.HCM.
 * - Mã ô "q:r" là thứ duy nhất được lưu (trên máy người dùng): không lưu toạ độ, đường đi hay giờ.
 * Sai số chiếu phẳng ở phạm vi một thành phố không đáng kể; ô ở Hà Nội vẫn đúng hình, chỉ lệch kích thước vài %.
 */
import type { LatLng } from './geo';

/**
 * Cạnh lục giác (m) = khoảng cách tâm → đỉnh. 10 m từ 06/12/2026 (chủ sản phẩm, DECISIONS #37); trước đó 150 m
 * (`LEGACY_HEX_SIZE_M`, mã ô cũ trên máy đổi sang ô mới bằng `migrateLegacyCells`).
 */
export const HEX_SIZE_M = 10;
/** Cạnh ô của mã đã lưu trước 06/12/2026. */
export const LEGACY_HEX_SIZE_M = 150;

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

/** Lớp ô gộp khi phóng xa (chủ sản phẩm 06/12/2026): mỗi bậc cạnh ô gấp đôi, 10 m → 20 m → … → 40,96 km. */
export const HEX_MAX_LEVEL = 12;
export const hexLevelSize = (level: number) => HEX_SIZE_M * 2 ** level;

/** Bề ngang ô (đỉnh nhọn: √3 × cạnh) trên màn, tính bằng px, khi khung nhìn `b` rộng `widthPx` px. */
export function hexCellPx(b: Bounds, widthPx: number, size = HEX_SIZE_M): number {
  const spanM = Math.abs(b.east - b.west) * M_PER_DEG_LNG;
  return spanM > 0 && widthPx > 0 ? (SQRT3 * size * widthPx) / spanM : 0;
}

/**
 * Lưới để vẽ lớp ô theo mức phóng: bậc nhỏ nhất mà khung nhìn còn ≤ `max` ô (phóng xa thì gộp thành ô lớn hơn,
 * không tắt lớp). Khung rộng quá bậc cuối → null.
 * `opts.minPx` (cần `opts.widthPx` của khung nhìn): ô thu nhỏ theo bản đồ tới khi hẹp hơn `minPx` mới gộp, nên phóng
 * xa thì ô nhỏ dần thành lớp lưới mịn (chủ sản phẩm 06/12/2026); ô gộp rộng `minPx`–2×`minPx`. `max` vẫn là trần.
 */
export function hexGridFor(
  b: Bounds,
  max: number,
  opts?: { widthPx: number; minPx: number },
): { size: number; cells: HexCell[] } | null {
  for (let k = 0; k <= HEX_MAX_LEVEL; k++) {
    const size = hexLevelSize(k);
    if (opts && k < HEX_MAX_LEVEL && hexCellPx(b, opts.widthPx, size) < opts.minPx) continue;
    const cells = cellsInBounds(b, max, size);
    if (cells) return { size, cells };
  }
  return null;
}

/**
 * Mã ô đã mở (cạnh `HEX_SIZE_M`) đổi sang lưới cạnh `size`: ô lớn tính là đã mở khi có tâm một ô nhỏ đã mở nằm trong nó.
 * Mã lưu trên máy vẫn là ô `HEX_SIZE_M`; hàm này chỉ dùng để vẽ.
 * Kết quả nhớ theo (tập, cạnh): kéo bản đồ không quét lại; tập mới chỉ thêm ô thì dùng `carryOpenedCache`.
 */
export function openedAtSize(opened: ReadonlySet<string>, size: number): ReadonlySet<string> {
  if (size === HEX_SIZE_M) return opened;
  let bySize = levelCache.get(opened);
  if (!bySize) levelCache.set(opened, (bySize = new Map()));
  let out = bySize.get(size);
  if (!out) {
    out = new Set<string>();
    addAtSize(out, opened, size);
    bySize.set(size, out);
  }
  return out;
}

/** Bộ nhớ đệm của `openedAtSize`: tập ô đã mở → (cạnh → tập ô gộp). */
const levelCache = new WeakMap<ReadonlySet<string>, Map<number, Set<string>>>();
function addAtSize(out: Set<string>, ids: Iterable<string>, size: number) {
  for (const id of ids) {
    const c = parseCellId(id);
    if (c) out.add(cellIdOf(cellCenter(c), size));
  }
}

/**
 * `next` = `prev` + `fresh` (ô vừa mở): chuyển bộ nhớ đệm các bậc gộp của `prev` sang `next`, chỉ tính thêm ô mới,
 * nên mỗi lần định vị không phải quét lại hàng chục nghìn ô. `prev` không còn bộ nhớ đệm (tính lại nếu còn dùng).
 */
export function carryOpenedCache(prev: ReadonlySet<string>, next: ReadonlySet<string>, fresh: Iterable<string>) {
  const bySize = levelCache.get(prev);
  if (!bySize || prev === next) return;
  const ids = [...fresh];
  for (const [size, out] of bySize) addAtSize(out, ids, size);
  levelCache.delete(prev);
  levelCache.set(next, bySize);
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

/**
 * Một ô lưới thô (mã `coarseId`, cạnh `from`) đổi thành các ô lưới mịn (cạnh `to`) có tâm nằm trong nó. Hai lưới không
 * khớp mép nên mép ô thô thành răng cưa nhỏ; tổng diện tích gần bằng ô thô. Mã sai → [].
 */
export function splitCell(coarseId: string, from: number, to = HEX_SIZE_M): string[] {
  const c = parseCellId(coarseId);
  if (!c || !(to > 0) || !(from > to)) return [];
  const poly = cellPolygon(c, from);
  const lats = poly.map((p) => p.lat);
  const lngs = poly.map((p) => p.lng);
  const box: Bounds = { north: Math.max(...lats), south: Math.min(...lats), east: Math.max(...lngs), west: Math.min(...lngs) };
  const fine = cellsInBounds(box, Number.POSITIVE_INFINITY, to) ?? [];
  const key = cellId(c);
  return fine.filter((f) => cellId(cellOf(cellCenter(f, to), from)) === key).map(cellId);
}

/** Mã ô 150 m lưu trước 06/12/2026 → mã ô `HEX_SIZE_M` (coi như đã đi cả vùng ô cũ; chủ sản phẩm chọn chuyển, không xoá). */
export function migrateLegacyCells(ids: Iterable<string>): string[] {
  const out = new Set<string>();
  for (const id of ids) for (const f of splitCell(id, LEGACY_HEX_SIZE_M)) out.add(f);
  return [...out];
}

/** Diện tích một ô (km²) — để đổi số ô ra "đã khám phá x km²". */
export function cellAreaKm2(size = HEX_SIZE_M): number {
  return (((3 * SQRT3) / 2) * size * size) / 1_000_000;
}
