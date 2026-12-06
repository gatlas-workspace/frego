/** Khoảng cách và ước tính tuyến đường (chưa dùng API bản đồ; đủ cho ước tính giá). */
export interface LatLng {
  lat: number;
  lng: number;
}

/** Khoảng cách đường chim bay (mét). */
export function distanceM(a: LatLng, b: LatLng): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Hệ số đường vòng nội đô và tốc độ trung bình TP.HCM (≈ 17 km/h giờ cao điểm). */
export const ROUTE_DETOUR = 1.6;
export const MIN_PER_KM = 3.45;

export interface RouteEstimate {
  km: number;
  minutes: number;
}

/** Tuyến đã đo sẵn (khớp số trong thiết kế). Khóa: "placeA>placeB". */
const KNOWN_ROUTES: Record<string, RouteEstimate> = {
  'landmark81>ben-thanh': { km: 5.8, minutes: 20 },
  'landmark81>ben-thanh-bac': { km: 5.7, minutes: 20 },
  'landmark81>cho-dem-ben-thanh': { km: 5.8, minutes: 20 },
  'landmark81>metro-ben-thanh': { km: 5.9, minutes: 21 },
};

export function estimateRoute(from: LatLng & { id?: string }, to: LatLng & { id?: string }): RouteEstimate {
  const known = from.id && to.id ? KNOWN_ROUTES[`${from.id}>${to.id}`] : undefined;
  if (known) return known;
  const km = Math.max(0.5, Math.round(((distanceM(from, to) / 1000) * ROUTE_DETOUR) * 10) / 10);
  return { km, minutes: Math.max(3, Math.round(km * MIN_PER_KM)) };
}

/** Làm tròn khoảng cách hiển thị tới 50 m: 683 → 700, 154 → 150. */
export function roundMeters(m: number): number {
  return Math.round(m / 50) * 50;
}

/* ── Đi dọc tuyến: đường vẽ dần cùng avatar chạy (Khám phá · Chỉ đường, Bản đồ chuyến) ── */

/** Độ dài tuyến (mét): tổng các đoạn. Rỗng hoặc một điểm → 0. */
export function polylineLengthM(coords: readonly LatLng[]): number {
  let m = 0;
  for (let i = 1; i < coords.length; i++) m += distanceM(coords[i - 1]!, coords[i]!);
  return m;
}

/** Tìm đoạn chứa mốc `t` (tỷ lệ quãng đường, kẹp 0..1): chỉ số đỉnh đầu đoạn và điểm đúng mốc. */
function locate(coords: readonly LatLng[], t: number): { index: number; point: LatLng } {
  if (coords.length === 0) throw new Error('Tuyến rỗng');
  const first = coords[0]!;
  const k = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
  const total = polylineLengthM(coords);
  if (coords.length === 1 || total === 0 || k === 0) return { index: 0, point: first };
  if (k === 1) return { index: coords.length - 1, point: coords[coords.length - 1]! };
  const target = total * k;
  let run = 0;
  for (let i = 1; i < coords.length; i++) {
    const a = coords[i - 1]!;
    const b = coords[i]!;
    const seg = distanceM(a, b);
    if (run + seg >= target) {
      const f = seg === 0 ? 0 : (target - run) / seg;
      return { index: i - 1, point: { lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f } };
    }
    run += seg;
  }
  return { index: coords.length - 1, point: coords[coords.length - 1]! };
}

/** Điểm trên tuyến ở tỷ lệ quãng đường `t` (0 = đầu, 1 = cuối; ngoài khoảng thì kẹp lại). Tuyến rỗng → lỗi. */
export function pointAlong(coords: readonly LatLng[], t: number): LatLng {
  return locate(coords, t).point;
}

/**
 * Phần tuyến từ đầu tới tỷ lệ `t`: các đỉnh đã qua + điểm đúng mốc `t` (đầu đường đang vẽ trùng chỗ avatar).
 * Luôn ít nhất 2 điểm để vẽ được đường (t = 0 → điểm đầu lặp lại); t = 1 → cả tuyến.
 */
export function sliceAlong(coords: readonly LatLng[], t: number): LatLng[] {
  const { index, point } = locate(coords, t);
  if (coords.length > 1 && index === coords.length - 1) return [...coords];
  const out = coords.slice(0, index + 1);
  out.push(point);
  return out.length < 2 ? [out[0]!, out[0]!] : out;
}

/* ── Bản đồ: chiếu Web Mercator và gom cụm ghim theo khoảng cách trên màn hình ── */

const TILE_PX = 256;

/** Tọa độ điểm ảnh (Web Mercator) ở mức zoom `zoom` (cùng nghĩa zoom của Leaflet/Google). */
export function projectPx(p: LatLng, zoom: number): { x: number; y: number } {
  const scale = TILE_PX * 2 ** zoom;
  const s = Math.sin((Math.max(-85, Math.min(85, p.lat)) * Math.PI) / 180);
  return {
    x: ((p.lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * scale,
  };
}

/** Mức zoom tương ứng khung nhìn rộng `longitudeDelta` độ trên `widthPx` điểm ảnh (react-native-maps báo region, không báo zoom). */
export function zoomFromLongitudeDelta(longitudeDelta: number, widthPx: number): number {
  return Math.log2((widthPx * 360) / (TILE_PX * Math.max(longitudeDelta, 1e-9)));
}

export type PinGroup<T extends LatLng> =
  | { kind: 'single'; key: string; lat: number; lng: number; item: T }
  | { kind: 'cluster'; key: string; lat: number; lng: number; items: T[] };

/**
 * Gom các ghim cách nhau dưới `radiusPx` điểm ảnh ở mức zoom hiện tại thành một cụm (tâm = trung bình).
 * Tham lam theo thứ tự đầu vào: mỗi ghim vào cụm đầu tiên có ghim mở cụm đủ gần.
 */
export function clusterPins<T extends LatLng>(items: T[], zoom: number, radiusPx: number, keyOf: (item: T) => string): PinGroup<T>[] {
  const groups: { anchor: { x: number; y: number }; items: T[] }[] = [];
  for (const item of items) {
    const p = projectPx(item, zoom);
    const g = groups.find((x) => Math.hypot(x.anchor.x - p.x, x.anchor.y - p.y) < radiusPx);
    if (g) g.items.push(item);
    else groups.push({ anchor: p, items: [item] });
  }
  return groups.map(({ items: list }) => {
    if (list.length === 1) return { kind: 'single', key: keyOf(list[0]!), lat: list[0]!.lat, lng: list[0]!.lng, item: list[0]! };
    const lat = list.reduce((s, x) => s + x.lat, 0) / list.length;
    const lng = list.reduce((s, x) => s + x.lng, 0) / list.length;
    return { kind: 'cluster', key: list.map(keyOf).sort().join('+'), lat, lng, items: list };
  });
}
