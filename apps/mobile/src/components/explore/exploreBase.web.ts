/**
 * Khám phá bản web: tô lại nền Positron (OpenFreeMap) theo kiểu Apple Maps cho giống app iOS (chủ sản phẩm 06/12/2026,
 * DECISIONS #35, ảnh mẫu là app Bump trên iPhone). Chỉ đổi màu và cách vẽ chữ của các lớp có sẵn trong kiểu nền,
 * không thêm nguồn hay dịch vụ ngoài. Bản đồ chuyến và màn chọn điểm vẫn dùng Positron như cũ (chỉ ExploreMap gọi hàm này).
 * Tên lớp lấy từ kiểu `https://tiles.openfreemap.org/styles/positron` (kiểm 06/12/2026); lớp nào không có thì bỏ qua.
 */
import type { Map as GlMap } from 'maplibre-gl';
import { colors } from '@/theme/tokens';

type SetPaint = Parameters<GlMap['setPaintProperty']>;
type SetLayout = Parameters<GlMap['setLayoutProperty']>;
type Paint = [layer: string, prop: SetPaint[1], value: SetPaint[2]];
type Layout = [layer: string, prop: SetLayout[1], value: SetLayout[2]];

/** Mức MapLibre (thấp hơn Leaflet 1) từ đó ẩn tên khu phố, phường: Apple Maps không ghi ở mức xem phố. */
const HIDE_AREA_NAMES_ZOOM = 14;

const PAINT: Paint[] = [
  ['background', 'background-color', colors.mapExploreLand],
  ['landuse_residential', 'fill-color', colors.mapExploreLand],
  ['road_area_pier', 'fill-color', colors.mapExploreLand],
  ['road_pier', 'line-color', colors.mapExploreLand],
  ['park', 'fill-color', colors.mapExplorePark],
  ['landcover_wood', 'fill-color', colors.mapExploreWood],
  ['water', 'fill-color', colors.mapExploreWater],
  ['waterway', 'line-color', colors.mapExploreWater],
  ['building', 'fill-color', colors.mapExploreBuilding],
  ['building', 'fill-outline-color', colors.mapExploreBuildingLine],
  ['highway_path', 'line-color', colors.mapExplorePath],
  ['highway_minor', 'line-color', colors.mapExploreRoad],
  ['highway_minor', 'line-opacity', 1],
  ['highway_major_casing', 'line-color', colors.mapExploreRoadCasing],
  ['highway_major_inner', 'line-color', colors.mapExploreRoad],
  ['highway_motorway_casing', 'line-color', colors.mapExploreRoadCasing],
  ['highway_motorway_inner', 'line-color', colors.mapExploreRoad],
  ['highway_motorway_bridge_casing', 'line-color', colors.mapExploreRoadCasing],
  ['highway_motorway_bridge_inner', 'line-color', colors.mapExploreRoad],
  ['tunnel_motorway_casing', 'line-color', colors.mapExploreRoadCasing],
  ['tunnel_motorway_inner', 'line-color', colors.mapExploreRoad],
  ['highway-name-minor', 'text-color', colors.mapExploreRoadLabel],
  ['highway-name-major', 'text-color', colors.mapExploreRoadLabel],
  ['highway-name-minor', 'text-halo-color', colors.mapExploreRoad],
  ['highway-name-major', 'text-halo-color', colors.mapExploreRoad],
  ['highway-name-path', 'text-color', colors.mapExploreRoadLabel],
  ['waterway_line_label', 'text-color', colors.mapExploreWaterLabel],
  ['water_name_point_label', 'text-color', colors.mapExploreWaterLabel],
  ['water_name_line_label', 'text-color', colors.mapExploreWaterLabel],
];

/** Tên đường viết hoa, chữ thưa như Apple Maps. */
const LAYOUT: Layout[] = [
  ['highway-name-minor', 'text-transform', 'uppercase'],
  ['highway-name-major', 'text-transform', 'uppercase'],
  ['highway-name-minor', 'text-letter-spacing', 0.08],
  ['highway-name-major', 'text-letter-spacing', 0.08],
  ['highway-name-minor', 'text-size', 11],
  ['highway-name-major', 'text-size', 12],
];

/**
 * Công viên, vườn trong phố (Tao Đàn, 23/9…): OpenMapTiles để ở `landcover` lớp `grass` (lớp `park` chỉ có khu bảo tồn),
 * kiểu Positron không vẽ. Thêm một lớp tô xanh nằm dưới nhà, cùng nguồn tile đang tải.
 */
const GRASS = 'frego-kp-grass';

/** Tô lại nền Khám phá (gọi khi kiểu nền đã tải, trước khi thêm lớp riêng). */
export function applyExploreBaseStyle(gl: GlMap) {
  if (!gl.getLayer(GRASS) && gl.getSource('openmaptiles')) {
    gl.addLayer(
      {
        id: GRASS,
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['==', ['get', 'class'], 'grass'],
        paint: { 'fill-color': colors.mapExplorePark },
      },
      gl.getLayer('waterway') ? 'waterway' : undefined,
    );
  }
  for (const [id, prop, value] of PAINT) {
    if (gl.getLayer(id)) gl.setPaintProperty(id, prop, value);
  }
  for (const [id, prop, value] of LAYOUT) {
    if (gl.getLayer(id)) gl.setLayoutProperty(id, prop, value);
  }
  // Ẩn tên khu phố, phường bằng mức thu phóng tối đa, KHÔNG bằng độ mờ: chữ mờ 0 vẫn được xếp và chiếm chỗ,
  // làm mất tên đường và điểm nền quanh nó (MapLibre chỉ bỏ qua lớp ngoài minzoom/maxzoom hoặc visibility none).
  const area = gl.getLayer('label_other');
  if (area) gl.setLayerZoomRange('label_other', area.minzoom ?? 0, HIDE_AREA_NAMES_ZOOM);
}
