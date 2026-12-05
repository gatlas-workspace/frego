import type { Ref } from 'react';
import { cellId, cellPolygon, cellsInBounds, neighbors, type Bounds, type ExplorePin, type LatLng, type Object3DKey, type PoiKind } from '@frego/core';

/** Ghim đang mở trong tấm chi tiết: quán (5b, ghim cuống vé) hoặc địa điểm (5c, bong bóng tên). */
export interface ExploreSelected {
  ref: string;
  kind: 'shop' | 'place';
  obj3d: Object3DKey;
  name: string;
  /** Dòng nhỏ: "Đã đến 3 lần" / "Chưa đến" */
  sub: string;
  liked: boolean;
  /** Ngoài giờ tặng mã: vật mờ */
  dim: boolean;
  lat: number;
  lng: number;
}

/** Một địa điểm có sẵn trên nền bản đồ (lớp `poi` của OpenStreetMap), người dùng vừa chạm vào. */
export interface MapPoi {
  name: string;
  kind: PoiKind;
  lat: number;
  lng: number;
}

/** Điều khiển bản đồ Khám phá từ ngoài. */
export interface ExploreMapHandle {
  /** Đưa điểm vào giữa phần bản đồ không bị che (chừa `bottomInset` px ở đáy). */
  focus: (p: LatLng, bottomInset?: number) => void;
  zoomIn: () => void;
}

/**
 * Bản đồ Khám phá (V32-KhamPha): nền, lớp ô lục giác (chỉ ô trong khung nhìn), vòng 1 km, ghim 3 kiểu, chấm vị trí.
 * Hai bản: app (`react-native-maps`) và web (Leaflet).
 */
export interface ExploreMapProps {
  ref?: Ref<ExploreMapHandle>;
  /** Tâm lúc mở (vị trí của bạn hoặc trung tâm Quận 1). */
  initialCenter: LatLng;
  /** Vị trí của bạn (null: chưa có quyền → không chấm, không vòng 1 km). */
  me: LatLng | null;
  ringRadiusM: number;
  pins: ExplorePin[];
  /** Ghim đang mở trong tấm chi tiết (vẽ bằng ghim đang chọn). */
  selected: ExploreSelected | null;
  onSelect: (ref: string) => void;
  /** Chạm nền bản đồ (đóng tấm). */
  onMapPress?: () => void;
  /**
   * Chạm tên một địa điểm có sẵn của nền bản đồ (không phải ghim Frego). Chỉ bản web: nền OpenFreeMap có lớp `poi`;
   * bản app (Apple Maps) chưa có sự kiện này, để làm cùng bản native.
   */
  onPoiPress?: (p: MapPoi) => void;
  onBoundsChange?: (b: Bounds) => void;
  /** Lớp ô lục giác: null = ẩn; có thì là tập mã ô đã mở. */
  fog: ReadonlySet<string> | null;
  /** Lớp ô đang mờ đi (tấm Quanh đây mở): web mờ dần 200 ms, app ẩn ngay. */
  fogHidden?: boolean;
  /** Ẩn ghim (khung nhìn quá rộng). */
  hidePins?: boolean;
  /** false: chỉ để xem (màn Bản đồ khám phá). */
  interactive?: boolean;
  /** Mức thu phóng ban đầu kiểu web (15 ≈ vòng 1 km vừa màn). */
  initialZoom?: number;
}

/** Ô khám phá phải phủ trong khung nhìn: ô chưa mở (`full`) và ô sát ô đã mở (`edge`, mờ nhẹ hơn). */
export function fogCells(b: Bounds, opened: ReadonlySet<string>, max: number): { full: LatLng[][]; edge: LatLng[][] } | null {
  const cells = cellsInBounds(b, max);
  if (!cells) return null;
  const full: LatLng[][] = [];
  const edge: LatLng[][] = [];
  for (const c of cells) {
    if (opened.has(cellId(c))) continue;
    const near = neighbors(c).some((n) => opened.has(cellId(n)));
    (near ? edge : full).push(cellPolygon(c));
  }
  return { full, edge };
}

/** Đỉnh bắc của vòng bán kính (để đặt nhãn "1 km"). */
export function ringTop(center: LatLng, radiusM: number): LatLng {
  return { lat: center.lat + radiusM / 111_320, lng: center.lng };
}
