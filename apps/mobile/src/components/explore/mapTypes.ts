import type { Ref } from 'react';
import { cellId, cellPolygon, hexGridFor, neighbors, openedAtSize, type Bounds, type ExplorePin, type LatLng, type Object3DKey, type PoiKind } from '@frego/core';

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
  /** Quán ngoài giờ: chip "Tặng từ 13:00" cạnh ghim (`.kq-tag`); null/không có thì không vẽ. */
  dealFrom?: string | null;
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
  /** Hướng la bàn (độ, 0 = bắc) cho nón hướng của chấm vị trí; null/không có thì chỉ vẽ chấm. */
  heading?: number | null;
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

/**
 * Ô khám phá phải phủ trong khung nhìn: ô chưa mở (`full`) và ô sát ô đã mở (`edge`, mờ nhẹ hơn).
 * Phóng xa thì gộp thành ô lớn hơn (`hexGridFor`); chỉ null khi khung rộng quá bậc cuối. `opts.minPx`: gộp theo cỡ ô trên
 * màn (ô nhỏ dần tới `minPx` rồi mới gộp, lớp lưới mịn) thay vì chỉ theo số ô. `size`: cạnh ô đã dùng (m).
 */
export function fogCells(
  b: Bounds,
  opened: ReadonlySet<string>,
  max: number,
  opts?: { widthPx: number; minPx: number },
): { full: LatLng[][]; edge: LatLng[][]; size: number } | null {
  const grid = hexGridFor(b, max, opts);
  if (!grid) return null;
  const open = openedAtSize(opened, grid.size);
  const full: LatLng[][] = [];
  const edge: LatLng[][] = [];
  for (const c of grid.cells) {
    if (open.has(cellId(c))) continue;
    const near = neighbors(c).some((n) => open.has(cellId(n)));
    (near ? edge : full).push(cellPolygon(c, grid.size));
  }
  return { full, edge, size: grid.size };
}

/** Đỉnh bắc của vòng bán kính. */
export function ringTop(center: LatLng, radiusM: number): LatLng {
  return { lat: center.lat + radiusM / 111_320, lng: center.lng };
}

/** Điểm trên vòng bán kính ở góc 45° dưới phải (đông nam), chỗ đặt nhãn "1 km" (`.kp-km` V32-KhamPha). */
export function ringCorner(center: LatLng, radiusM: number): LatLng {
  const d = (radiusM * Math.SQRT1_2) / 111_320;
  return { lat: center.lat - d, lng: center.lng + d / Math.cos((center.lat * Math.PI) / 180) };
}

/** Nhãn đọc của vòng 1 km (bảng: `role="img"` trên lớp vòng). */
export const RING_LABEL = 'Vòng bán kính 1 km quanh vị trí của bạn';

/** Chỗ đặt tên ghim: bên phải chấm (`.kp-poi` mặc định), dưới chấm (`.kp-stack`, gần mép phải) hoặc ẩn tên (chồng ghim khác). */
export type PinNameSide = 'right' | 'below' | 'none';

export interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

/** Một ghim đã đổi ra điểm ảnh, để xếp tên. */
export interface PinLabelInput {
  ref: string;
  x: number;
  y: number;
  kind: 'poi' | 'fav' | 'deal';
  name: string;
  /** Chữ số tiền trên viên thuốc (ghim quán). */
  amountText?: string;
}

/** Bề rộng ước lượng của tên 12/16 · 700–800 (Be Vietnam Pro): ~7 px một ký tự (tên ghim yêu thích, số tiền viên thuốc). */
const nameW = (s: string) => Math.ceil(s.length * 7);
/** Tên địa điểm chưa thích 10 px nét thường (`POI_NAME` trong `pins.tsx`, DECISIONS #38): ~5,5 px một ký tự. */
const poiNameW = (s: string) => Math.ceil(s.length * 5.5);
const hit = (a: Box, b: Box) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

/**
 * Xếp tên ghim Frego trên bản đồ để không chồng nhau (SS-01; bảng V32-KhamPha: mỗi ghim một tên riêng, không đè).
 * Thân ghim luôn vẽ; tên ghim yêu thích xếp trước rồi tới địa điểm thường (theo thứ tự dữ liệu). Địa điểm thường ưu tiên
 * tên bên phải chấm, gần mép phải thì xuống dưới; vẫn đè tên hay ghim khác thì ẩn tên (nhãn đọc của nút vẫn còn).
 * `blocked`: vùng khác đã chiếm (ghim đang chọn, chấm vị trí, nhãn "1 km").
 */
export function layoutPinNames(pins: PinLabelInput[], width: number, blocked: Box[] = []): Map<string, PinNameSide> {
  const bodies: (Box & { ref: string })[] = pins.map((p) =>
    p.kind === 'deal'
      ? { ref: p.ref, l: p.x - (26 + nameW(p.amountText ?? '') / 2), r: p.x + 26 + nameW(p.amountText ?? '') / 2, t: p.y - 46, b: p.y }
      : p.kind === 'fav'
        ? { ref: p.ref, l: p.x - 22, r: p.x + 22, t: p.y - 22, b: p.y + 22 }
        : { ref: p.ref, l: p.x - 11, r: p.x + 11, t: p.y - 11, b: p.y + 11 },
  );
  const taken: Box[] = [...blocked];
  const out = new Map<string, PinNameSide>();
  const order = [...pins.filter((p) => p.kind === 'fav'), ...pins.filter((p) => p.kind === 'poi')];
  const free = (box: Box, self: string) => box.l >= 0 && box.r <= width && !taken.some((t) => hit(t, box)) && !bodies.some((o) => o.ref !== self && hit(o, box));
  for (const p of order) {
    const w = p.kind === 'fav' ? nameW(p.name) : poiNameW(p.name);
    const options: [PinNameSide, Box][] =
      p.kind === 'fav'
        ? [['below', { l: p.x - w / 2, r: p.x + w / 2, t: p.y + 26, b: p.y + 42 }]]
        : [
            ['right', { l: p.x + 15, r: p.x + 15 + w, t: p.y - 8, b: p.y + 8 }],
            ['below', { l: p.x - w / 2, r: p.x + w / 2, t: p.y + 13, b: p.y + 29 }],
          ];
    const pick = options.find(([, box]) => free(box, p.ref));
    if (pick) {
      taken.push(pick[1]);
      out.set(p.ref, pick[0]);
    } else out.set(p.ref, 'none');
  }
  return out;
}
