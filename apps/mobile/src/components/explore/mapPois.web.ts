/**
 * Khám phá bản web: tên các địa điểm có sẵn trên nền bản đồ (lớp `poi` của OpenMapTiles trong tile OpenFreeMap,
 * dữ liệu OpenStreetMap) — chạm để mở tấm chi tiết và thả tim (yêu cầu chủ sản phẩm 06/12/2026).
 * Kiểu Positron không vẽ lớp này; ở đây thêm lớp icon loại kiểu Apple Maps: chấm 18 xám có icon loại trắng, tên 10
 * nét thường xám (DECISIONS #38; trước là 13 đậm), tự xuống dòng (chủ sản phẩm 06/12/2026, DECISIONS #35). Một màu xám để ghim Frego (`PoiPin` chấm 22 màu theo
 * loại; nơi đã thả tim là ô có vật 3D) nổi hơn: chạm rồi thả tim thì điểm nền thành ghim Frego.
 * Không thêm dịch vụ ngoài: dữ liệu nằm sẵn trong tile nền đang tải.
 * Tiếp cận: tên vẽ trên canvas nên bàn phím và trình đọc màn hình không tới được; đường thay thế là ô tìm kiếm
 * (tìm theo tên, thêm làm điểm đến) và danh sách "Địa điểm của bạn". Ghim Frego vẫn là nút thật.
 */
import type { LatLng } from '@frego/core';
import { POI_KIND_ICON, POI_OSM_CLASS_KIND, basePoiDuplicates, icons, poiKindOfOsm, type PoiKind } from '@frego/core';
import type { ExpressionSpecification, FilterSpecification, Map as GlMap } from 'maplibre-gl';
import { colors } from '@/theme/tokens';
import { VI_NAME } from '../map/BaseLayer.web';
import { POI_DOT } from './pins';
import type { MapPoi } from './mapTypes';

const LAYER = 'frego-poi';
/** Lớp tên nền thứ hai: điểm kém quan trọng hơn, chỉ hiện khi phóng gần thêm một mức (bớt dày chữ ở mức mở Khám phá). */
const LAYER_MORE = 'frego-poi-more';
const LAYERS = [LAYER, LAYER_MORE];
const KINDS = Object.keys(POI_KIND_ICON) as PoiKind[];
const iconId = (k: PoiKind) => `frego-pk-${k}`;
/** Đường kính chấm của địa điểm nền (px): nhỏ hơn chấm 22 của ghim Frego. */
const BASE_DOT = 18;
/** Icon trắng trong chấm nền (px). */
const BASE_GLYPH = 11;
/** Cỡ tên điểm nền và tên ghim Frego chưa thích (px, DECISIONS #38). Tên ghim yêu thích vẫn 12. */
const POI_TEXT = 10;
const FAV_TEXT = 12;
/** Lớp vô hình đặt đúng chỗ ghim Frego: chữ của nền bản đồ tự tránh (va chạm nhãn của MapLibre). */
const BLOCK_SRC = 'frego-pin-blocks';
const BLOCK = 'frego-pin-block';
/** Ô chắn nơi đến lệch phải: mép trái cách tâm chấm 21 px (bán kính 18 + 3), không chắn chữ nền bên trái chấm. */
const DEST_BLOCK_LEFT = 21;
/** Ô chắn theo kiểu ghim (px, xem `pins.tsx`): chấm loại 22, yêu thích 44, viên tặng mã, ghim đang chọn. */
const BLOCK_BOX = {
  /** Tên dưới chấm: đỉnh chữ cách tâm 11 + 2 px = 1,3 em của chữ 10 px. */
  poi: { w: POI_DOT + 4, h: POI_DOT + 4, anchor: 'center', textEm: 1.3 },
  fav: { w: 46, h: 46, anchor: 'center', textEm: 2.2 },
  deal: { w: 124, h: 48, anchor: 'bottom', textEm: 0 },
  sel: { w: 170, h: 120, anchor: 'bottom', textEm: 0 },
  /** Nơi đến khi chỉ đường (`RouteDestMarker`): chấm 36 ở tâm (mép trái cách tâm `DEST_BLOCK_LEFT`) + tên tới 206 px bên phải. */
  dest: { w: DEST_BLOCK_LEFT + 206, h: 44, anchor: 'left', textEm: 0 },
  /** Chỗ của điểm nền trùng tên một ghim Frego nhưng lệch toạ độ: chắn đúng chấm nền để nó không hiện (`basePoiDuplicates`). */
  dup: { w: BASE_DOT + 6, h: BASE_DOT + 6, anchor: 'center', textEm: 0 },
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
/** Vùng trống quanh mỗi điểm nền (px) khi xếp nhãn: điểm thưa hơn, tên đường có chỗ. */
const POI_PADDING = 10;
/**
 * Lớp tên điểm nằm DƯỚI các lớp tên đường của kiểu nền: MapLibre xếp nhãn lớp trên trước, nên tên đường được đặt trước
 * và điểm nền tránh chúng (như Apple Maps, tên đường luôn đọc được). Lớp chắn ghim Frego vẫn ở trên cùng.
 */
function beforeRoadNames(gl: GlMap): string | undefined {
  return ['highway-name-path', 'highway-name-minor', 'highway-name-major'].find((id) => gl.getLayer(id));
}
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

/**
 * Biểu thức MapLibre: `class` (rồi `subclass`) của lớp poi → loại, theo đúng bảng `POI_OSM_CLASS_KIND` của core
 * (như `poiKindOfOsm`), rồi đổi loại ra giá trị bằng `out`.
 */
function byKind(out: (k: PoiKind) => string): ExpressionSpecification {
  const groups = new Map<PoiKind, string[]>();
  for (const [cls, k] of Object.entries(POI_OSM_CLASS_KIND)) groups.set(k, [...(groups.get(k) ?? []), cls]);
  const arms = [...groups].flatMap(([k, list]) => [list, out(k)]);
  const field = (f: string) => ['coalesce', ['get', f], ''];
  return ['match', field('class'), ...arms, ['match', field('subclass'), ...arms, out('other')]] as unknown as ExpressionSpecification;
}

/** Đường SVG của một hình trong bộ icon (khung 24), để vẽ bằng Path2D. */
function shapePath(sh: (typeof icons)[keyof typeof icons][number]): string {
  if (sh.kind === 'path') return sh.d;
  if (sh.kind === 'circle') return `M${sh.cx - sh.r} ${sh.cy}a${sh.r} ${sh.r} 0 1 0 ${2 * sh.r} 0a${sh.r} ${sh.r} 0 1 0 ${-2 * sh.r} 0Z`;
  const rx = sh.rx ?? 0;
  const w = sh.width - 2 * rx;
  const h = sh.height - 2 * rx;
  return `M${sh.x + rx} ${sh.y}h${w}a${rx} ${rx} 0 0 1 ${rx} ${rx}v${h}a${rx} ${rx} 0 0 1 ${-rx} ${rx}h${-w}a${rx} ${rx} 0 0 1 ${-rx} ${-rx}v${-h}a${rx} ${rx} 0 0 1 ${rx} ${-rx}Z`;
}

/**
 * Chấm 18 px xám (viền trắng, icon loại trắng 11 px) vẽ bằng canvas: kiểu nền không có hình sẵn cho điểm quan tâm.
 * Trình duyệt thiếu Path2D (hiếm) thì chỉ có chấm xám.
 */
function kindImage(kind: PoiKind): ImageData | null {
  const ratio = 2;
  const size = BASE_DOT * ratio;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.scale(ratio, ratio);
  ctx.beginPath();
  ctx.arc(BASE_DOT / 2, BASE_DOT / 2, BASE_DOT / 2 - 0.75, 0, Math.PI * 2);
  ctx.fillStyle = colors.mapPoiBaseDot;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = colors.white;
  ctx.stroke();
  if (typeof Path2D === 'function') {
    ctx.translate((BASE_DOT - BASE_GLYPH) / 2, (BASE_DOT - BASE_GLYPH) / 2);
    ctx.scale(BASE_GLYPH / 24, BASE_GLYPH / 24);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const sh of icons[POI_KIND_ICON[kind]]) ctx.stroke(new Path2D(shapePath(sh)));
  }
  return ctx.getImageData(0, 0, size, size);
}

/** Thêm lớp tên địa điểm và lớp chắn ghim Frego (gọi một lần khi kiểu nền đã tải). */
export function addMapPoiLayer(gl: GlMap, marks: FregoMark[]) {
  if (gl.getLayer(LAYER)) return;
  for (const k of KINDS) {
    const img = gl.hasImage(iconId(k)) ? null : kindImage(k);
    if (img) gl.addImage(iconId(k), img, { pixelRatio: 2 });
  }
  // Thêm lớp điểm phụ trước, lớp điểm quan trọng sau (cùng chèn trước tên đường): lớp sau nằm trên nên được xếp trước,
  // điểm quan trọng thắng khi chồng nhau.
  for (const [id, minzoom, filter] of [
    [LAYER_MORE, MORE_ZOOM, POI_FILTER_MORE],
    [LAYER, MIN_ZOOM, POI_FILTER_FIRST],
  ] as const) {
    gl.addLayer({
      id,
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'poi',
      minzoom,
      filter,
      layout: {
        'icon-image': byKind(iconId),
        'icon-size': 1,
        'text-field': VI_NAME,
        // Tên 10 px nét thường (DECISIONS #38), cùng cỡ và màu với tên ghim Frego chưa thích (`POI_NAME`).
        'text-font': ['Noto Sans Regular'],
        'text-size': POI_TEXT,
        'text-line-height': 1.15,
        // Như Apple Maps: tên bên phải chấm, chật thì sang trái / dưới / trên. Cách tâm chấm 9 + 4 px = 1,3 em.
        'text-variable-anchor': ['left', 'right', 'top', 'bottom'],
        'text-radial-offset': 1.3,
        'text-justify': 'auto',
        // Tên dài xuống 2–3 dòng (~9 em = 90 px mỗi dòng) thay vì một dòng dài.
        'text-max-width': 9,
        // Điểm quan trọng hơn (rank nhỏ) được ưu tiên khi chữ chồng nhau.
        'symbol-sort-key': ['coalesce', ['get', 'rank'], 99],
        // Giãn các điểm ra như Apple Maps (thưa, không san sát): mỗi điểm giữ thêm một vùng trống quanh chữ và chấm.
        'text-padding': POI_PADDING,
        'icon-padding': POI_PADDING,
      },
      paint: {
        'text-color': colors.mapPoiBaseText,
        'text-halo-color': colors.mapExploreLand,
        'text-halo-width': 1.5,
      },
    }, beforeRoadNames(gl));
  }
  // Lớp chắn nằm trên cùng: MapLibre xếp nhãn lớp trên trước, nên chữ của nền tránh chỗ ghim Frego.
  for (const [k, b] of Object.entries(BLOCK_BOX)) {
    const id = `frego-blk-${k}`;
    if (!gl.hasImage(id)) gl.addImage(id, blankImage(b.w, b.h));
  }
  gl.addSource(BLOCK_SRC, { type: 'geojson', data: blockData(marks) });
  lastMarks.set(gl, marks);
  // Tile nền mới tải xong thì dò lại điểm nền trùng ghim Frego (chỉ thấy được điểm trong tile đã tải).
  gl.on('sourcedata', (e) => {
    if (e.sourceId === 'openmaptiles' && e.isSourceLoaded) scheduleRefresh(gl);
  });
  gl.addLayer({
    id: BLOCK,
    type: 'symbol',
    source: BLOCK_SRC,
    layout: {
      'icon-image': ['concat', 'frego-blk-', ['get', 'k']],
      'icon-anchor': ['match', ['get', 'k'], ['deal', 'sel'], 'bottom', 'dest', 'left', 'center'],
      'icon-offset': ['match', ['get', 'k'], 'dest', ['literal', [-DEST_BLOCK_LEFT, 0]], ['literal', [0, 0]]],
      'icon-allow-overlap': true,
      'icon-ignore-placement': false,
      'text-field': ['get', 'name'],
      // Chữ đậm hơn chữ thật một chút (chiếm chỗ rộng hơn): an toàn khi xếp nhãn. Cỡ như tên thật: yêu thích 12, còn lại 10.
      'text-font': ['Noto Sans Bold'],
      'text-size': ['match', ['get', 'k'], 'fav', FAV_TEXT, POI_TEXT],
      // Tên bên phải chấm (`PoiPin`): mép chữ cách tâm chấm 15 px = 1,5 em của chữ 10 px; còn lại dưới ghim.
      'text-anchor': ['match', ['get', 'side'], 'right', 'left', 'top'],
      'text-offset': [
        'case',
        ['==', ['get', 'side'], 'right'],
        ['literal', [1.5, 0]],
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

/** Ghim Frego đã nạp gần nhất và dữ liệu lớp chắn đang dùng, theo từng bản đồ. */
const lastMarks = new WeakMap<GlMap, FregoMark[]>();
const lastBlockKey = new WeakMap<GlMap, string>();
const refreshTimer = new WeakMap<GlMap, ReturnType<typeof setTimeout>>();

/**
 * Điểm nền (trong tile đã tải) trùng tên một ghim Frego và ở gần nó: hai nguồn toạ độ lệch nhau nên lớp chắn đặt ở ghim
 * không che được, một nơi hiện hai lần (vd. "Chung cư 42 Nguyễn Huệ"). Thêm ô chắn đúng chỗ chấm nền đó.
 * Dò bằng `querySourceFeatures` (không đổi bộ lọc lớp nền, để khỏi dựng lại tile; xem `POI_FILTER_FIRST`).
 */
function dupMarks(gl: GlMap, marks: FregoMark[]): FregoMark[] {
  const pins = marks.filter((m) => m.kind !== 'dup' && m.name);
  if (!pins.length) return [];
  const pois: { name: string; lat: number; lng: number }[] = [];
  for (const f of gl.querySourceFeatures('openmaptiles', { sourceLayer: 'poi', filter: ['has', 'name'] })) {
    if (f.geometry.type !== 'Point') continue;
    const [lng, lat] = f.geometry.coordinates as [number, number];
    const props = f.properties as { name?: string; 'name:vi'?: string; 'name:latin'?: string };
    // Cùng thứ tự với chữ đang vẽ (`VI_NAME`).
    pois.push({ name: props['name:vi'] || props['name:latin'] || props.name || '', lat, lng });
  }
  return basePoiDuplicates(pins, pois).map((p) => ({ lat: p.lat, lng: p.lng, kind: 'dup' as const, name: '' }));
}

/** Nạp lại lớp chắn: ghim Frego + chỗ các điểm nền trùng. Không đổi thì thôi (khỏi xếp lại nhãn thừa). */
function refreshBlocks(gl: GlMap) {
  try {
    const src = gl.getSource(BLOCK_SRC) as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined;
    if (!src?.setData) return;
    const marks = lastMarks.get(gl) ?? [];
    const data = blockData([...marks, ...dupMarks(gl, marks)]);
    const key = JSON.stringify(data);
    if (lastBlockKey.get(gl) === key) return;
    lastBlockKey.set(gl, key);
    src.setData(data);
  } catch {
    // Bản đồ đã gỡ giữa chừng: bỏ qua.
  }
}

/** Gộp nhiều lần tile tải xong liên tiếp thành một lần dò (200 ms). */
function scheduleRefresh(gl: GlMap) {
  const t = refreshTimer.get(gl);
  if (t) clearTimeout(t);
  refreshTimer.set(
    gl,
    setTimeout(() => refreshBlocks(gl), 200),
  );
}

/** Cập nhật ghim Frego đang vẽ: chữ của nền tránh chỗ ghim (chỉ nạp lại nguồn GeoJSON nhỏ của lớp chắn). */
export function setMapPoiFrego(gl: GlMap, marks: FregoMark[]) {
  lastMarks.set(gl, marks);
  refreshBlocks(gl);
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
    const props = f.properties as { name?: string; 'name:vi'?: string; 'name:latin'?: string; class?: string; subclass?: string };
    // Tên trong tấm chi tiết giống chữ trên bản đồ (`VI_NAME`).
    const name = (props['name:vi'] || props['name:latin'] || props.name || '').trim();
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
