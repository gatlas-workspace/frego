/** Danh mục cố định: hãng xe, loại xe, tên dịch vụ, nhãn hiển thị. */
import { brand } from './brand';
import type { CategoryKey, PoiKind, Provider, ProviderId, Service, ServiceKey, VehicleClass } from './types';

export const PROVIDERS: Record<ProviderId, Provider> = {
  grab: {
    id: 'grab',
    name: 'Grab',
    mono: 'Gr',
    appUrl: 'grab://open',
    storeUrl: 'https://www.grab.com/vn/download/',
    prefillsDestination: true,
    autoPromo: null,
  },
  be: {
    id: 'be',
    name: 'Be',
    mono: 'Be',
    appUrl: 'be://',
    storeUrl: 'https://be.com.vn/',
    prefillsDestination: false,
    autoPromo: null,
  },
  gsm: {
    id: 'gsm',
    name: 'Green SM',
    mono: 'GS',
    appUrl: 'xanhsm://',
    storeUrl: 'https://www.xanhsm.com/',
    prefillsDestination: false,
    autoPromo: {
      percent: 0.25,
      until: '2027-02-28T16:59:59Z',
      note: 'Green SM đang tự giảm 25%, không cần mã',
      source: 'greensm.com',
    },
  },
};

export const PROVIDER_ORDER: ProviderId[] = ['grab', 'be', 'gsm'];

/**
 * Ưu đãi tự giảm của hãng còn hiệu lực tại `at` (mặc định bây giờ), hoặc `null`.
 * Hết hạn khi `at` đã qua `autoPromo.until`.
 */
function activeAutoPromo(provider: ProviderId | Provider, at?: string | Date): NonNullable<Provider['autoPromo']> | null {
  const p = typeof provider === 'string' ? PROVIDERS[provider] : provider;
  const promo = p?.autoPromo;
  if (!promo) return null;
  const t = at === undefined ? Date.now() : new Date(at).getTime();
  return new Date(promo.until).getTime() > t ? promo : null;
}

/**
 * Chip ngắn cho hãng tự giảm (V32-GanVoucherXe `promo`): "Tự giảm 25%". Hãng không có hoặc đã hết ưu đãi: `null`.
 * Số phần trăm lấy từ `autoPromo.percent`.
 */
export function autoPromoChip(provider: ProviderId | Provider, at?: string | Date): string | null {
  const promo = activeAutoPromo(provider, at);
  return promo ? `Tự giảm ${Math.round(promo.percent * 100)}%` : null;
}

/**
 * Câu ngắn cho hãng tự giảm (V32-SoGia, V32-Landing): "Tự giảm 25%, không cần mã". Hãng không có hoặc đã hết ưu đãi: `null`.
 * Khác `autoPromo.note` (câu dài có tên hãng, giữ nguyên cho chỗ đang dùng).
 */
export function autoPromoLabel(provider: ProviderId | Provider, at?: string | Date): string | null {
  const chip = autoPromoChip(provider, at);
  return chip ? `${chip}, không cần mã` : null;
}
export const VEHICLE_ORDER: VehicleClass[] = ['bike', 'car4', 'car7'];

/** Nhãn tab loại xe ở màn So giá. */
export const VEHICLE_TABS: { key: VehicleClass; label: string; icon: 'bike' | 'car' | 'suv' }[] = [
  { key: 'bike', label: 'Xe máy', icon: 'bike' },
  { key: 'car4', label: 'Ô tô 4 chỗ', icon: 'car' },
  { key: 'car7', label: 'Ô tô 6–7 chỗ', icon: 'suv' },
];

/** Nhãn ngắn dùng chung "Grab ô tô", "Be xe máy" (vé voucher, thẻ tài trợ). */
export const VEHICLE_SHORT: Record<VehicleClass, string> = {
  bike: 'xe máy',
  car4: 'ô tô',
  car7: 'ô tô 7 chỗ',
};

export const SERVICES: Record<ServiceKey, Service> = {
  'grab-bike': { key: 'grab-bike', providerId: 'grab', vehicleClass: 'bike', name: 'Xe máy', productName: 'GrabBike' },
  'grab-car4': { key: 'grab-car4', providerId: 'grab', vehicleClass: 'car4', name: 'Ô tô 4 chỗ', productName: 'GrabCar' },
  'grab-car7': { key: 'grab-car7', providerId: 'grab', vehicleClass: 'car7', name: 'Ô tô 6 chỗ', productName: 'GrabCar 7 chỗ' },
  'be-bike': { key: 'be-bike', providerId: 'be', vehicleClass: 'bike', name: 'Xe máy', productName: 'beBike' },
  'be-car4': { key: 'be-car4', providerId: 'be', vehicleClass: 'car4', name: 'Ô tô 4 chỗ', productName: 'beCar' },
  'be-car7': { key: 'be-car7', providerId: 'be', vehicleClass: 'car7', name: 'Ô tô 7 chỗ', productName: 'beCar 7 chỗ' },
  'gsm-bike': { key: 'gsm-bike', providerId: 'gsm', vehicleClass: 'bike', name: 'Xe máy điện', productName: 'Xanh SM Bike' },
  'gsm-car4': { key: 'gsm-car4', providerId: 'gsm', vehicleClass: 'car4', name: 'Ô tô điện', productName: 'Xanh SM Taxi' },
  'gsm-car7': { key: 'gsm-car7', providerId: 'gsm', vehicleClass: 'car7', name: 'Ô tô 7 chỗ', productName: 'Xanh SM Luxury' },
};

export function serviceKey(providerId: ProviderId, vehicleClass: VehicleClass): ServiceKey {
  return `${providerId}-${vehicleClass}`;
}

export function parseServiceKey(key: ServiceKey): { providerId: ProviderId; vehicleClass: VehicleClass } {
  const [providerId, vehicleClass] = key.split('-') as [ProviderId, VehicleClass];
  return { providerId, vehicleClass };
}

/** "Grab ô tô", "Be xe máy", "Green SM xe máy" */
export function serviceShortLabel(providerId: ProviderId, vehicleClass: VehicleClass): string {
  return `${PROVIDERS[providerId].name} ${VEHICLE_SHORT[vehicleClass]}`;
}

/** "Grab · Ô tô 4 chỗ" */
export function serviceLongLabel(providerId: ProviderId, vehicleClass: VehicleClass): string {
  return `${PROVIDERS[providerId].name} · ${SERVICES[serviceKey(providerId, vehicleClass)].name}`;
}

/** "Grab ô tô 4 chỗ" (web, chi tiết voucher) */
export function serviceFullLabel(providerId: ProviderId, vehicleClass: VehicleClass): string {
  return `${PROVIDERS[providerId].name} ${SERVICES[serviceKey(providerId, vehicleClass)].name.toLowerCase()}`;
}

export const CATEGORY_LABEL: Record<CategoryKey, string> = {
  cafe: 'Cà phê',
  book: 'Nhà sách',
  gym: 'Phòng tập',
  cake: 'Tiệm bánh',
  bowl: 'Quán bún',
  tea: 'Tiệm trà',
};

export const INTERESTS: { key: string; label: string }[] = [
  { key: 'cafe', label: 'Cà phê' },
  { key: 'food', label: 'Ăn uống' },
  { key: 'shop', label: 'Mua sắm' },
  { key: 'travel', label: 'Du lịch' },
  { key: 'sport', label: 'Thể thao' },
  { key: 'book', label: 'Sách' },
  { key: 'movie', label: 'Phim ảnh' },
  { key: 'beauty', label: 'Làm đẹp' },
];

export const VEHICLE_PREFS: { key: VehicleClass; label: string }[] = [
  { key: 'bike', label: 'Xe máy' },
  { key: 'car4', label: 'Ô tô 4 chỗ' },
  { key: 'car7', label: 'Ô tô 7 chỗ' },
];

export const SAVED_PLACE_KINDS = [
  { key: 'school', label: 'Trường học' },
  { key: 'gym', label: 'Phòng tập' },
  { key: 'relative', label: 'Nhà người thân' },
  { key: 'other', label: 'Khác' },
] as const;

/** Điểm thưởng khi báo giá. */
export const POINTS_RULES = {
  tap: 10,
  amount: 50,
  receipt: 50,
  /** Nhân đôi khi báo giá ở nơi chưa có dữ liệu (VD Green SM). */
  noDataMultiplier: 2,
  /** Tối đa mỗi người mỗi ngày; vượt thì giữ lại để kiểm tra. */
  dailyCap: 300,
  /** Số tiền nhập lệch quá 30% so với khoảng ước tính thì không cộng điểm. */
  maxDeviation: 0.3,
  /**
   * Giới thiệu bạn bè: người giới thiệu +200, người mới +100 khi người mới báo giá được cộng điểm lần đầu trong
   * `qualifyDays` ngày kể từ lúc nhập mã. Nhập mã trong `enterDays` ngày đầu sau khi tạo tài khoản. Tối đa
   * `monthlyCap` lượt được thưởng mỗi người giới thiệu mỗi tháng (giờ VN), vượt thì giữ để kiểm tra.
   * Điểm giới thiệu không tính vào giới hạn 300 điểm báo giá/ngày.
   */
  referral: { referrer: 200, referee: 100, enterDays: 7, qualifyDays: 30, monthlyCap: 10 },
  /** Ảnh chụp tại quán tài trợ sau chuyến dùng mã của quán, cộng khi Frego duyệt. */
  shopPhoto: 50,
} as const;

/** Điều kiện nhận ảnh tại quán (máy chủ kiểm, SQL submit_shop_photo dùng cùng số). */
export const SHOP_PHOTO_RULES = {
  /** Vị trí lúc chụp cách quán tối đa (m) */
  maxDistanceM: 150,
  /** Chụp trong số giờ này sau khi tạo chuyến */
  windowHours: 24,
} as const;

/** Ảnh bìa Trang chủ (QT 13): kích thước, dung lượng, lớp phủ cho phép. */
export const HOME_COVER_RULES = {
  width: 1170,
  height: 630,
  maxBytes: 500 * 1024,
  types: ['image/jpeg', 'image/png', 'image/webp'] as readonly string[],
  overlays: [0, 0.2, 0.4, 0.6] as readonly number[],
  /** Màu lớp phủ tối (brand.colors.coverOverlay) */
  overlayColor: brand.colors.coverOverlay,
  /** Tương phản tối thiểu của chữ trắng trên ảnh */
  minContrast: 4.5,
} as const;

/* ───────────────────── Vật 3D (Thiings) và xe 3D ─────────────────────
 * Bảng gốc: V31-ThanhPhanDiaDiem (41 loại, 6 nhóm như Google Maps), GUIDE v3.2 mục "Vật 3D Thiings",
 * quyết định 15, 23, 27, 28 trong docs/design/v32/DECISIONS.md. Ảnh nằm ở apps/mobile/assets/3d,
 * chép bằng `node tools/3d/export.mjs`. Khách sạn, nhà nghỉ thuộc tab Lưu trú (để sau) nên chưa có.
 */

/**
 * Khoá vật 3D cho UI (thiings/dl, không gồm xe chưa tô). Dùng cùng tên với `CategoryKey` (ngành quán)
 * và `Obj3DThing` (types.ts) để khoá `obj3d` của services đưa thẳng vào thành phần `Object3D`.
 * Ảnh: cafe=Reusable Coffee Cup, book=Closed Book, cake=Matcha Cake, bowl=Pho, tea=trà, shop=Convenience Store,
 * coupon=Coupon, coins=Coins, wallet=Wallet, envelope=Red Envelope (lì xì),
 * cheaper/within/pricier = Chart Decreasing / Balance Scale / Chart Increasing (báo giá).
 */
export type Object3DUiKey =
  | 'cafe' | 'book' | 'cake' | 'bowl' | 'tea' | 'shop'
  | 'gift' | 'coupon' | 'coins' | 'wallet' | 'envelope'
  | 'check' | 'hourglass' | 'pin' | 'bell' | 'lock' | 'compass'
  | 'cheaper' | 'within' | 'pricier'
  /** Rủ bạn, lịch hẹn (FLOW5J.md) */
  | 'buddy' | 'invite' | 'popper' | 'group' | 'wave';

/** Khoá vật 3D cho loại địa điểm (thiings/dl2). */
export type Object3DPlaceKey =
  | 'restaurant' | 'beer' | 'icecream' | 'supermarket' | 'market' | 'mall' | 'fashion' | 'phone'
  | 'pharmacy' | 'hospital' | 'spa' | 'hair' | 'gym' | 'park' | 'museum' | 'cinema' | 'karaoke'
  | 'metro' | 'bus' | 'airport' | 'fuel' | 'parking' | 'school' | 'pagoda' | 'church' | 'pet'
  | 'bubbletea' | 'fastfood' | 'atm' | 'laundry' | 'flower' | 'dental' | 'amusement';

/**
 * Khoá mọi vật 3D có ảnh (registry `OBJECT_3D` của app dùng đúng tập khoá này).
 * Bao trọn `CategoryKey` và `Obj3DThing`; `Obj3DKey` của types.ts = tập con của `Object3DKey | VehicleClass`.
 */
export type Object3DKey = Object3DUiKey | Object3DPlaceKey;

/** Tông ô nền đặt sau vật 3D (trùng tên tông chip: `brand` #ECEBFF, `deal` #FFF0E5, `good` #DCFCE7, `neu` #F1F2F8). */
export type Object3DTone = 'brand' | 'deal' | 'good' | 'neu';

/** Nhóm (ngành) địa điểm. */
export type PlaceGroupKey = 'food' | 'shop' | 'health' | 'fun' | 'transit' | 'service';

/** 41 loại địa điểm trên bảng V31-ThanhPhanDiaDiem. */
export type PlaceTypeKey =
  | 'cafe' | 'tea' | 'bubbletea' | 'eatery' | 'restaurant' | 'fastfood' | 'bakery' | 'icecream' | 'bar'
  | 'convenience' | 'supermarket' | 'market' | 'mall' | 'fashion' | 'electronics' | 'bookstore' | 'flower' | 'gift'
  | 'pharmacy' | 'hospital' | 'dental' | 'spa' | 'salon' | 'gym'
  | 'park' | 'amusement' | 'museum' | 'cinema' | 'karaoke' | 'event'
  | 'metro' | 'bus' | 'airport' | 'fuel' | 'parking'
  | 'atm' | 'school' | 'pagoda' | 'church' | 'laundry' | 'pet';

export interface PlaceType {
  key: PlaceTypeKey;
  label: string;
  group: PlaceGroupKey;
  object3d: Object3DKey;
}

export interface PlaceGroup {
  key: PlaceGroupKey;
  label: string;
  /** Tông ô nền của vật 3D trong nhóm (bảng: "Ô nền theo tông nhóm") */
  tone: Object3DTone;
  types: PlaceTypeKey[];
}

/** Bảng ngành → loại → vật 3D, đúng thứ tự trên bảng. */
export const PLACE_GROUPS: PlaceGroup[] = [
  {
    key: 'food',
    label: 'Ăn uống',
    tone: 'deal',
    types: ['cafe', 'tea', 'bubbletea', 'eatery', 'restaurant', 'fastfood', 'bakery', 'icecream', 'bar'],
  },
  {
    key: 'shop',
    label: 'Mua sắm',
    tone: 'brand',
    types: ['convenience', 'supermarket', 'market', 'mall', 'fashion', 'electronics', 'bookstore', 'flower', 'gift'],
  },
  {
    key: 'health',
    label: 'Sức khỏe, làm đẹp',
    tone: 'good',
    types: ['pharmacy', 'hospital', 'dental', 'spa', 'salon', 'gym'],
  },
  { key: 'fun', label: 'Vui chơi, giải trí', tone: 'brand', types: ['park', 'amusement', 'museum', 'cinema', 'karaoke', 'event'] },
  { key: 'transit', label: 'Đi lại', tone: 'neu', types: ['metro', 'bus', 'airport', 'fuel', 'parking'] },
  {
    key: 'service',
    label: 'Dịch vụ, nơi khác',
    tone: 'neu',
    types: ['atm', 'school', 'pagoda', 'church', 'laundry', 'pet'],
  },
];

const placeType = (key: PlaceTypeKey, label: string, group: PlaceGroupKey, object3d: Object3DKey): PlaceType => ({
  key,
  label,
  group,
  object3d,
});

export const PLACE_TYPES: Record<PlaceTypeKey, PlaceType> = {
  cafe: placeType('cafe', 'Cà phê', 'food', 'cafe'),
  tea: placeType('tea', 'Trà', 'food', 'tea'),
  bubbletea: placeType('bubbletea', 'Trà sữa', 'food', 'bubbletea'),
  eatery: placeType('eatery', 'Bún, phở, quán ăn', 'food', 'bowl'),
  restaurant: placeType('restaurant', 'Nhà hàng', 'food', 'restaurant'),
  fastfood: placeType('fastfood', 'Ăn nhanh', 'food', 'fastfood'),
  bakery: placeType('bakery', 'Tiệm bánh', 'food', 'cake'),
  icecream: placeType('icecream', 'Kem, chè', 'food', 'icecream'),
  bar: placeType('bar', 'Quán bia, bar', 'food', 'beer'),
  convenience: placeType('convenience', 'Cửa hàng tiện lợi', 'shop', 'shop'),
  supermarket: placeType('supermarket', 'Siêu thị', 'shop', 'supermarket'),
  market: placeType('market', 'Chợ', 'shop', 'market'),
  mall: placeType('mall', 'Trung tâm thương mại', 'shop', 'mall'),
  fashion: placeType('fashion', 'Thời trang', 'shop', 'fashion'),
  electronics: placeType('electronics', 'Điện thoại, điện máy', 'shop', 'phone'),
  bookstore: placeType('bookstore', 'Nhà sách', 'shop', 'book'),
  flower: placeType('flower', 'Hoa', 'shop', 'flower'),
  gift: placeType('gift', 'Quà tặng', 'shop', 'gift'),
  pharmacy: placeType('pharmacy', 'Nhà thuốc', 'health', 'pharmacy'),
  hospital: placeType('hospital', 'Bệnh viện, phòng khám', 'health', 'hospital'),
  dental: placeType('dental', 'Nha khoa', 'health', 'dental'),
  spa: placeType('spa', 'Spa, massage', 'health', 'spa'),
  salon: placeType('salon', 'Cắt tóc, salon', 'health', 'hair'),
  gym: placeType('gym', 'Phòng gym', 'health', 'gym'),
  park: placeType('park', 'Công viên', 'fun', 'park'),
  amusement: placeType('amusement', 'Khu vui chơi', 'fun', 'amusement'),
  museum: placeType('museum', 'Bảo tàng', 'fun', 'museum'),
  cinema: placeType('cinema', 'Rạp phim', 'fun', 'cinema'),
  karaoke: placeType('karaoke', 'Karaoke', 'fun', 'karaoke'),
  event: placeType('event', 'Sự kiện, vé', 'fun', 'coupon'),
  metro: placeType('metro', 'Ga metro', 'transit', 'metro'),
  bus: placeType('bus', 'Trạm xe buýt', 'transit', 'bus'),
  airport: placeType('airport', 'Sân bay', 'transit', 'airport'),
  fuel: placeType('fuel', 'Cây xăng', 'transit', 'fuel'),
  parking: placeType('parking', 'Bãi đỗ xe', 'transit', 'parking'),
  atm: placeType('atm', 'ATM, ngân hàng', 'service', 'atm'),
  school: placeType('school', 'Trường học', 'service', 'school'),
  pagoda: placeType('pagoda', 'Chùa', 'service', 'pagoda'),
  church: placeType('church', 'Nhà thờ', 'service', 'church'),
  laundry: placeType('laundry', 'Giặt ủi', 'service', 'laundry'),
  pet: placeType('pet', 'Thú cưng', 'service', 'pet'),
};

/** Nơi không khớp loại nào: ghim bản đồ 3D (bảng: "Nơi không khớp loại nào dùng ghim bản đồ 3D"). */
export const OBJECT3D_FALLBACK: Object3DKey = 'pin';

/** Ngành quán (CategoryKey cũ) → loại địa điểm. GUIDE: cà phê=cafe, sách=book, bánh=cake, bún/phở=bowl (Pho), trà=tea. */
export const CATEGORY_PLACE_TYPE: Record<CategoryKey, PlaceTypeKey> = {
  cafe: 'cafe',
  book: 'bookstore',
  gym: 'gym',
  cake: 'bakery',
  bowl: 'eatery',
  tea: 'tea',
};

/**
 * Loại điểm quan tâm OSM (PoiKind) → loại địa điểm; `null` = dùng `OBJECT3D_FALLBACK`.
 * `culture` ("Điểm tham quan") chưa có vật riêng trên bảng, tạm dùng Bảo tàng.
 */
export const POI_KIND_PLACE_TYPE: Record<PoiKind, PlaceTypeKey | null> = {
  cafe: 'cafe',
  food: 'eatery',
  park: 'park',
  museum: 'museum',
  shop: 'convenience',
  station: 'metro',
  culture: 'museum',
  other: null,
};

export function isPlaceType(key: string): key is PlaceTypeKey {
  return Object.prototype.hasOwnProperty.call(PLACE_TYPES, key);
}

/** Vật 3D của một loại địa điểm (nhận cả CategoryKey cũ); không rõ loại thì trả ghim. */
export function placeObject3D(type: PlaceTypeKey | CategoryKey | null | undefined): Object3DKey {
  if (!type) return OBJECT3D_FALLBACK;
  if (isPlaceType(type)) return PLACE_TYPES[type].object3d;
  const mapped = CATEGORY_PLACE_TYPE[type as CategoryKey];
  return mapped ? PLACE_TYPES[mapped].object3d : OBJECT3D_FALLBACK;
}

/** Tông ô nền theo nhóm của loại địa điểm; không rõ loại thì `neu`. */
export function placeTone(type: PlaceTypeKey | CategoryKey | null | undefined): Object3DTone {
  const key = type && !isPlaceType(type) ? CATEGORY_PLACE_TYPE[type as CategoryKey] : type;
  if (!key) return 'neu';
  const group = PLACE_TYPES[key].group;
  return PLACE_GROUPS.find((g) => g.key === group)?.tone ?? 'neu';
}

/** Loại xe trong ảnh 3D: xe máy, ô tô 4 chỗ, ô tô 6–7 chỗ. */
export type VehicleArtKind = 'bike' | 'car' | 'suv';
/** Màu xe 3D: màu hãng, `other` = tím Frego (tab loại xe chưa chọn hãng). */
export type VehicleArtBrand = ProviderId | 'other';

export const VEHICLE_ART_KIND: Record<VehicleClass, VehicleArtKind> = { bike: 'bike', car4: 'car', car7: 'suv' };

/**
 * Bảng cân tỷ lệ xe 3D (GUIDE v3.2, style transform trên ảnh xe): dịch xuống theo % cạnh ảnh, rồi phóng.
 * xe máy `translateY(.4%) scale(.87)`, ô tô `translateY(4.9%) scale(1.12)`, 7 chỗ `translateY(1.6%) scale(1)`.
 */
export const VEHICLE_ART_FIT: Record<VehicleArtKind, { shiftY: number; scale: number }> = {
  bike: { shiftY: 0.004, scale: 0.87 },
  car: { shiftY: 0.049, scale: 1.12 },
  suv: { shiftY: 0.016, scale: 1 },
};
