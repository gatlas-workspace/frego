import type { Ref } from 'react';
import type { LatLng, SponsorPinView, TripRouteLine } from '@frego/core';
import type { Traveler } from './TravelerMarker';

export interface MapPoint extends LatLng {
  /** Nhãn hiện cạnh điểm, VD "Vị trí của bạn", "Chợ Bến Thành" */
  label: string;
}

/** Điều khiển bản đồ từ ngoài (nút +/−, nút về vị trí nằm ở MapHeader, dùng chung hai nền tảng). */
export interface MapSurfaceHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  /** Canh lại khung nhìn ôm điểm đi, điểm đến và các quán. */
  recenter: () => void;
}

/** Bản đồ chuyến (V32-BanDoChuyen): điểm đi, điểm đến, đường đi, vòng 1 km nét đứt và ghim cuống vé của quán có voucher dùng được. Hai bản: app (react-native-maps) và web (Leaflet). */
export interface MapSurfaceProps {
  ref?: Ref<MapSurfaceHandle>;
  origin: MapPoint;
  dest: MapPoint;
  /** Đường theo phố (nét liền có viền trắng) hoặc nối thẳng khi chưa/không tìm được đường (nét đứt). */
  route: TripRouteLine;
  sponsors: SponsorPinView[];
  /** Bán kính vòng tham chiếu quanh điểm đến (m) — chỉ để nhìn, không lọc quán */
  nearbyRadiusM: number;
  /** businessId của quán đang chọn (hiện vùng tặng mã) */
  selectedId: string | null;
  onSelect: (businessId: string | null) => void;
  /** Khoảng dưới đáy bị tấm trượt/thẻ che: chừa ra khi canh khung nhìn. */
  bottomInset: number;
  /** Đổi giá trị này để canh lại khung nhìn (VD khi bản đồ giãn ra). */
  fitKey: string;
  /** false: chỉ để xem (nền phía sau tấm trượt) — không kéo, không phóng, không nhận bàn phím. Mặc định true. */
  interactive?: boolean;
  /** Bản web: nút ⓘ ghi nguồn ở góc dưới phải, cách đáy bản đồ ngần này px (đặt trên phần bị che). Mặc định 0. */
  attributionBottom?: number;
  /**
   * Có thì đường vẽ dần CÙNG LÚC avatar chạy từ điểm đi tới điểm đến (2,4 s, 1 lần mỗi tuyến mới; `useTravel`), như
   * Chỉ đường ở Khám phá (bảng 5k1, plan 19). Bỏ trống: đường vẽ sẵn cả tuyến, không avatar (nền tĩnh sau tấm trượt).
   */
  traveler?: Traveler | null;
}

/**
 * Bảng V32-BanDoChuyen không gom cụm: mỗi quán một ghim cuống vé (chỉ quán dùng được cho chuyến, quanh điểm đến),
 * ghim đang chọn nằm trên cùng.
 */

/** Đỉnh vòng bán kính quanh `center` (chỗ đặt nhãn "1 km"). */
export function ringTop(center: LatLng, radiusM: number): LatLng {
  return { lat: center.lat + radiusM / 111_320, lng: center.lng };
}

/**
 * Màu token `#RRGGBB` kèm độ trong suốt (`rgba`), cho vùng và nét trên bản đồ thật: react-native-maps không có
 * độ mờ riêng cho nét/nền như Leaflet. VD vùng tặng mã quanh quán: `badge` 12% nền, 45% nét (V32-BanDoChuyen).
 */
export function withAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex;
  return `rgba(${parseInt(m[1]!, 16)},${parseInt(m[2]!, 16)},${parseInt(m[3]!, 16)},${alpha})`;
}

/** Độ mờ vùng tặng mã quanh quán đang chọn (bảng: `rgba(194,65,12,.12)` nền, `.45` nét 1,5). */
export const ZONE_ALPHA = { fill: 0.12, stroke: 0.45, width: 1.5 } as const;

/** Các điểm cần lọt vào khung nhìn: điểm đi, điểm đến, đường đi, các quán và trọn vòng tìm quán quanh điểm đến. */
export function fitPoints({
  origin,
  dest,
  route,
  sponsors,
  nearbyRadiusM,
}: Pick<MapSurfaceProps, 'origin' | 'dest' | 'route' | 'sponsors' | 'nearbyRadiusM'>): LatLng[] {
  const dLat = nearbyRadiusM / 111_320;
  const dLng = dLat / Math.cos((dest.lat * Math.PI) / 180);
  const ring = [
    { lat: dest.lat + dLat, lng: dest.lng },
    { lat: dest.lat - dLat, lng: dest.lng },
    { lat: dest.lat, lng: dest.lng + dLng },
    { lat: dest.lat, lng: dest.lng - dLng },
  ];
  // Chỉ cần khung bao của đường: lấy 4 điểm cực trị thay vì cả nghìn điểm.
  const ext = route.coords.length
    ? [
        route.coords.reduce((a, b) => (b.lat > a.lat ? b : a)),
        route.coords.reduce((a, b) => (b.lat < a.lat ? b : a)),
        route.coords.reduce((a, b) => (b.lng > a.lng ? b : a)),
        route.coords.reduce((a, b) => (b.lng < a.lng ? b : a)),
      ]
    : [];
  return [origin, dest, ...ext, ...sponsors, ...ring];
}
