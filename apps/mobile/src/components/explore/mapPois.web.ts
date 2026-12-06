/**
 * Khám phá bản web: tên các địa điểm có sẵn trên nền bản đồ (lớp `poi` của OpenMapTiles trong tile OpenFreeMap,
 * dữ liệu OpenStreetMap) — chạm để mở tấm chi tiết và thả tim (yêu cầu chủ sản phẩm 06/12/2026).
 * Kiểu Positron không vẽ lớp này; ở đây thêm một lớp chữ xám nhỏ có chấm, để ghim Frego vẫn nổi hơn.
 * Không thêm dịch vụ ngoài: dữ liệu nằm sẵn trong tile nền đang tải.
 * Tiếp cận: tên vẽ trên canvas nên bàn phím và trình đọc màn hình không tới được; đường thay thế là ô tìm kiếm
 * (tìm theo tên, thêm làm điểm đến) và danh sách "Địa điểm của bạn". Ghim Frego vẫn là nút thật.
 */
import type { LatLng } from '@frego/core';
import { poiKindOfOsm } from '@frego/core';
import type { FilterSpecification, Map as GlMap } from 'maplibre-gl';
import { colors } from '@/theme/tokens';
import type { MapPoi } from './mapTypes';

const LAYER = 'frego-poi';
/** Lớp tên nền thứ hai: điểm kém quan trọng hơn, chỉ hiện khi phóng gần thêm một mức (bớt dày chữ ở mức mở Khám phá). */
const LAYER_MORE = 'frego-poi-more';
const LAYERS = [LAYER, LAYER_MORE];
const DOT = 'frego-poi-dot';
/** Lớp vô hình đặt đúng chỗ ghim Frego: chữ của nền bản đồ tự tránh (va chạm nhãn của MapLibre). */
const BLOCK_SRC = 'frego-pin-blocks';
const BLOCK = 'frego-pin-block';
/** Ô chắn theo kiểu ghim (px, xem `pins.tsx`): ghim địa điểm 26, yêu thích 44, viên tặng mã, ghim đang chọn. */
const BLOCK_BOX = {
  poi: { w: 30, h: 30, anchor: 'center', textEm: 1.3 },
  fav: { w: 46, h: 46, anchor: 'center', textEm: 2.2 },
  deal: { w: 124, h: 48, anchor: 'bottom', textEm: 0 },
  sel: { w: 170, h: 120, anchor: 'bottom', textEm: 0 },
} as const;
/** Loại không giúp chọn nơi đến, lại dày đặc: trạm xe buýt, cây ATM, lối vào. */
const SKIP_CLASSES = ['bus', 'atm', 'entrance'];
/** Mức MapLibre (gắn vào Leaflet nên thấp hơn Leaflet 1): 14 = Leaflet 15, mức mở Khám phá; thấp hơn thì quá dày. */
const MIN_ZOOM = 14;
/**
 * Ở mức mở Khám phá chỉ hiện điểm quan trọng (`rank` của OpenMapTiles ≤ 14, như kiểu OSM Bright); điểm còn lại từ mức
 * MapLibre 15 (Leaflet 16). Bảng V32-KhamPha: bản đồ ít chữ nền để ghim Frego nổi (SS-01, 06/12/2026).
 */
const RANK_FIRST = 14;
const MORE_ZOOM = MIN_ZOOM + 1;
/** Nửa cạnh ô dò quanh chỗ chạm (px): ngón tay ≈ 44 px. */
const HIT = 22;

/** Ghim Frego đang vẽ trên bản đồ (để chữ của nền không đè lên). */
export interface FregoMark {
  lat: number;
  lng: number;
  kind: keyof typeof BLOCK_BOX;
  /** Tên vẽ cạnh ghim địa điểm (chiếm chỗ như chữ thật). */
  name: string;
  /** Chỗ tên ghim đang vẽ (xem `layoutPinNames`): mặc định dưới ghim. */
  side?: 'right' | 'below' | 'none';
}

/**
 * Chỉ điểm có tên, bỏ loại dày đặc. Bộ lọc cố định: đổi bộ lọc của lớp trên nguồn `openmaptiles` làm MapLibre dựng lại
 * mọi tile nền. Chữ trùng ghim Frego do lớp chắn lo (va chạm nhãn); chạm tên trùng ghim gần thì màn mở ghim Frego.
 * Không lọc theo tên: lọc tên sẽ ẩn mọi chi nhánh cùng tên (lưu một Circle K thì mất mọi Circle K).
 */
const POI_FILTER_FIRST = [
  'all',
  ['has', 'name'],
  ['!', ['in', ['get', 'class'], ['literal', SKIP_CLASSES]]],
  ['<=', ['coalesce', ['get', 'rank'], 99], RANK_FIRST],
] as FilterSpecification;
const POI_FILTER_MORE = [
  'all',
  ['has', 'name'],
  ['!', ['in', ['get', 'class'], ['literal', SKIP_CLASSES]]],
  ['>', ['coalesce', ['get', 'rank'], 99], RANK_FIRST],
] as FilterSpecification;

function blockData(marks: FregoMark[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: marks.map((m) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
      properties: { k: m.kind, name: BLOCK_BOX[m.kind].textEm && m.side !== 'none' ? m.name : '', side: m.side ?? 'below' },
    })),
  };
}

/** Hình trong suốt w×h: chỉ để chiếm chỗ khi xếp nhãn. */
function blankImage(w: number, h: number) {
  return { width: w, height: h, data: new Uint8Array(w * h * 4) };
}

/** Chấm tròn 10 px (viền trắng) vẽ bằng canvas: kiểu nền không có hình sẵn cho điểm quan tâm. */
function dotImage(): ImageData | null {
  const size = 20; // pixelRatio 2
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
  ctx.fillStyle = colors.surface;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
  ctx.fillStyle = colors.ink2;
  ctx.fill();
  return ctx.getImageData(0, 0, size, size);
}

/** Thêm lớp tên địa điểm và lớp chắn ghim Frego (gọi một lần khi kiểu nền đã tải). */
export function addMapPoiLayer(gl: GlMap, marks: FregoMark[]) {
  if (gl.getLayer(LAYER)) return;
  const img = dotImage();
  if (img && !gl.hasImage(DOT)) gl.addImage(DOT, img, { pixelRatio: 2 });
  for (const [id, minzoom, filter] of [
    [LAYER, MIN_ZOOM, POI_FILTER_FIRST],
    [LAYER_MORE, MORE_ZOOM, POI_FILTER_MORE],
  ] as const) {
    gl.addLayer({
      id,
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'poi',
      minzoom,
      filter,
      layout: {
        'icon-image': img ? DOT : '',
        'icon-size': 1,
        'text-field': ['coalesce', ['get', 'name'], ['get', 'name:latin']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 12,
        'text-anchor': 'top',
        'text-offset': [0, 0.6],
        'text-max-width': 8,
        // Điểm quan trọng hơn (rank nhỏ) được ưu tiên khi chữ chồng nhau.
        'symbol-sort-key': ['coalesce', ['get', 'rank'], 99],
      },
      paint: {
        'text-color': colors.ink2,
        'text-halo-color': colors.surface,
        'text-halo-width': 1.5,
      },
    });
  }
  // Lớp chắn nằm trên cùng: MapLibre xếp nhãn lớp trên trước, nên chữ của nền tránh chỗ ghim Frego.
  for (const [k, b] of Object.entries(BLOCK_BOX)) {
    const id = `frego-blk-${k}`;
    if (!gl.hasImage(id)) gl.addImage(id, blankImage(b.w, b.h));
  }
  gl.addSource(BLOCK_SRC, { type: 'geojson', data: blockData(marks) });
  gl.addLayer({
    id: BLOCK,
    type: 'symbol',
    source: BLOCK_SRC,
    layout: {
      'icon-image': ['concat', 'frego-blk-', ['get', 'k']],
      'icon-anchor': ['match', ['get', 'k'], ['deal', 'sel'], 'bottom', 'center'],
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
      'text-field': ['get', 'name'],
      'text-font': ['Noto Sans Bold'],
      'text-size': 12,
      // Tên bên phải chấm (`.kp-poi`): mép chữ cách tâm chấm 17 px ≈ 1,4 em; còn lại dưới ghim.
      'text-anchor': ['match', ['get', 'side'], 'right', 'left', 'top'],
      'text-offset': [
        'case',
        ['==', ['get', 'side'], 'right'],
        ['literal', [1.4, 0]],
        ['==', ['get', 'k'], 'fav'],
        ['literal', [0, BLOCK_BOX.fav.textEm]],
        ['literal', [0, BLOCK_BOX.poi.textEm]],
      ],
      'text-max-width': 12,
      'text-allow-overlap': true,
      'text-ignore-placement': false,
      'text-optional': true,
    },
    paint: { 'icon-opacity': 0, 'text-opacity': 0 },
  });
}

/** Cập nhật ghim Frego đang vẽ: chữ của nền tránh chỗ ghim (chỉ nạp lại nguồn GeoJSON nhỏ của lớp chắn). */
export function setMapPoiFrego(gl: GlMap, marks: FregoMark[]) {
  const src = gl.getSource(BLOCK_SRC) as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined;
  src?.setData?.(blockData(marks));
}

/** Địa điểm nền gần chỗ chạm `at` (toạ độ), hoặc null. */
export function mapPoiAt(gl: GlMap, at: LatLng): MapPoi | null {
  const layers = LAYERS.filter((id) => gl.getLayer(id));
  if (!layers.length) return null;
  const p = gl.project([at.lng, at.lat]);
  const hits = gl.queryRenderedFeatures(
    [
      [p.x - HIT, p.y - HIT],
      [p.x + HIT, p.y + HIT],
    ],
    { layers },
  );
  let best: MapPoi | null = null;
  let bestD = Infinity;
  for (const f of hits) {
    if (f.geometry.type !== 'Point') continue;
    const [lng, lat] = f.geometry.coordinates as [number, number];
    const props = f.properties as { name?: string; 'name:latin'?: string; class?: string; subclass?: string };
    const name = (props.name || props['name:latin'] || '').trim();
    if (!name) continue;
    const q = gl.project([lng, lat]);
    const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = { name, kind: poiKindOfOsm(props.class, props.subclass), lat, lng };
    }
  }
  return best;
}
