/**
 * Lớp ô khám phá vẽ bằng MapLibre (bản web có WebGL; DECISIONS #37). Vẽ được hàng chục nghìn ô 10 m mà vẫn mượt, co giãn
 * liền theo bản đồ khi chụm/phóng, nằm dưới mọi chữ của nền (tên đường, địa điểm). Máy không có WebGL thì
 * `ExploreMap.web.tsx` vẽ bằng SVG của Leaflet như cũ (ít ô hơn).
 * Màu và độ mờ như bản SVG: ô chưa mở tím 0,1, ô sát ô đã mở tím 0,05, viền trắng; ô càng nhỏ trên màn thì viền càng mảnh
 * và nhạt để thành lớp lưới mịn. Ẩn/hiện mờ dần 200 ms (tấm Quanh đây mở).
 */
import type { GeoJSONSource, Map as GlMap } from 'maplibre-gl';
import type { LatLng } from '@frego/core';
import { colors } from '@/theme/tokens';

const SRC = 'frego-fog';
const FULL = 'frego-fog-full';
const EDGE = 'frego-fog-edge';
const LINE = 'frego-fog-line';
const FADE = { duration: 200, delay: 0 };
const FULL_OPACITY = 0.1;
const EDGE_OPACITY = 0.05;

export interface FogShapes {
  full: LatLng[][];
  edge: LatLng[][];
  /** Bề ngang ô trên màn (px) lúc tính: chỉnh nét viền. */
  cellPx: number;
}

type Ring = [number, number][];
const ring = (poly: LatLng[]): Ring => {
  const r: Ring = poly.map((p) => [p.lng, p.lat]);
  if (r.length) r.push(r[0]!);
  return r;
};
/** Hai đối tượng MultiPolygon (chưa mở / sát ô đã mở) thay vì mỗi ô một đối tượng: nhẹ cho MapLibre. */
function toGeo(d: FogShapes | null): GeoJSON.FeatureCollection {
  if (!d) return { type: 'FeatureCollection', features: [] };
  const feature = (polys: LatLng[][], e: 0 | 1): GeoJSON.Feature => ({
    type: 'Feature',
    properties: { e },
    geometry: { type: 'MultiPolygon', coordinates: polys.map((p) => [ring(p)]) },
  });
  return { type: 'FeatureCollection', features: [feature(d.full, 0), feature(d.edge, 1)] };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Ô 30 px trở lên: viền 1 px, mờ 0,7 (như bản SVG); ô 6 px: viền 0,35 px, mờ 0,4. */
export const fogLineWidth = (cellPx: number) => clamp(cellPx / 30, 0.35, 1);
export const fogLineOpacity = (cellPx: number) => clamp(0.3 + cellPx / 75, 0.4, 0.7);

/** Lớp chữ đầu tiên của nền: lớp ô chèn ngay dưới để chữ nằm trên. */
function firstSymbol(gl: GlMap): string | undefined {
  return gl.getStyle()?.layers?.find((l) => l.type === 'symbol')?.id;
}

/** Thêm nguồn và 3 lớp (rỗng). Gọi một lần khi kiểu nền đã tải, trước các lớp chữ riêng (`addMapPoiLayer`). */
export function addFogLayer(gl: GlMap) {
  if (gl.getSource(SRC)) return;
  gl.addSource(SRC, { type: 'geojson', data: toGeo(null), tolerance: 0, buffer: 4 });
  const before = firstSymbol(gl);
  gl.addLayer(
    {
      id: FULL,
      type: 'fill',
      source: SRC,
      filter: ['==', ['get', 'e'], 0],
      paint: { 'fill-color': colors.primary, 'fill-opacity': FULL_OPACITY, 'fill-opacity-transition': FADE, 'fill-antialias': false },
    },
    before,
  );
  gl.addLayer(
    {
      id: EDGE,
      type: 'fill',
      source: SRC,
      filter: ['==', ['get', 'e'], 1],
      paint: { 'fill-color': colors.primary, 'fill-opacity': EDGE_OPACITY, 'fill-opacity-transition': FADE, 'fill-antialias': false },
    },
    before,
  );
  gl.addLayer(
    {
      id: LINE,
      type: 'line',
      source: SRC,
      paint: { 'line-color': colors.white, 'line-width': 1, 'line-opacity': perStroke(0.7), 'line-opacity-transition': FADE },
    },
    before,
  );
}

/**
 * Cạnh chung của hai ô kề nhau nằm trong hai vòng nên lớp viền vẽ hai lần (độ mờ chồng thành 1 − (1 − a)²). Đặt độ mờ
 * mỗi nét sao cho hai nét chồng ra đúng `a` như bản SVG; viền quanh vùng đã mở (một nét) nhạt hơn một chút.
 */
const perStroke = (a: number) => 1 - Math.sqrt(1 - a);

/** Nạp hình ô (null: tắt lớp) và cỡ viền. Chỉ gọi khi ô đổi (tốn: gửi hình sang worker của MapLibre). */
export function setFogShapes(gl: GlMap, d: FogShapes | null) {
  const src = gl.getSource(SRC) as GeoJSONSource | undefined;
  if (!src) return;
  src.setData(toGeo(d));
  gl.setPaintProperty(LINE, 'line-width', fogLineWidth(d?.cellPx ?? 30));
}

/** Độ mờ lớp ô. `hidden`: mờ dần về 0 nhưng giữ hình (tấm Quanh đây mở); không gửi lại hình. */
export function setFogOpacity(gl: GlMap, cellPx: number, hidden: boolean) {
  if (!gl.getLayer(LINE)) return;
  gl.setPaintProperty(FULL, 'fill-opacity', hidden ? 0 : FULL_OPACITY);
  gl.setPaintProperty(EDGE, 'fill-opacity', hidden ? 0 : EDGE_OPACITY);
  gl.setPaintProperty(LINE, 'line-opacity', hidden ? 0 : perStroke(fogLineOpacity(cellPx)));
}
