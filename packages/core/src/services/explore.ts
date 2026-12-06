/**
 * Khám phá (docs/plan.md › Khám phá, duyệt 04/12/2026): bản đồ quán đang tặng mã + địa điểm (OSM) + nơi yêu thích,
 * lượt đã đến, danh sách người thích, xác nhận nơi vừa ghé.
 * - Nơi yêu thích lưu trên máy chủ (bảng favorite_places, chỉ chủ tài khoản); tổng lượt thích qua RPC (không lộ ai thích).
 * - Ô khám phá và lượt dừng chỉ lưu trên máy: app truyền vào qua `local` (không bao giờ gửi lên máy chủ).
 */
import {
  CATEGORY_LABEL,
  POI_KIND_PLACE_TYPE,
  placeObject3D,
  placeTone,
  serviceFullLabel,
  type Object3DKey,
  type Object3DTone,
} from '../catalog';
import type { Db } from '../db/types';
import { formatDate, formatDiscount, formatMeters, formatNumber, formatVnd, maskName, vnParts } from '../format';
import { distanceM, roundMeters, type LatLng } from '../geo';
import { geoPlaceId, parseGeoPlaceId, type Geocoder } from '../geocoding';
import { cellsInBounds, LEGACY_HEX_SIZE_M, type Bounds } from '../hexgrid';
import type { IconName } from '../icons';
import type { BusinessPublic, CampaignPublic, CategoryKey, FavoritePlace, Poi, PoiKind, ProviderId, VehicleClass } from '../types';
import { safeImageUrl } from './user';

/* ───────────────────────── Kiểu dữ liệu cho màn hình ───────────────────────── */

export type ExploreFilter = 'all' | 'deals' | 'liked' | 'visited' | 'cafe' | 'food';

export const EXPLORE_FILTERS: { key: ExploreFilter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'deals', label: 'Đang tặng mã' },
  { key: 'liked', label: 'Yêu thích' },
  { key: 'visited', label: 'Đã đến' },
  { key: 'cafe', label: 'Cà phê, trà' },
  { key: 'food', label: 'Ăn uống' },
];

export const POI_KIND_LABEL: Record<PoiKind, string> = {
  cafe: 'Quán cà phê',
  food: 'Ăn uống',
  park: 'Công viên',
  museum: 'Bảo tàng',
  shop: 'Mua sắm',
  station: 'Nhà ga',
  culture: 'Điểm tham quan',
  other: 'Địa điểm',
};

export const POI_KIND_ICON: Record<PoiKind, IconName> = {
  cafe: 'cup',
  food: 'bowl',
  park: 'tree',
  museum: 'museum',
  shop: 'bag',
  station: 'train',
  culture: 'landmark',
  other: 'pin',
};

/**
 * Lớp `poi` của OpenMapTiles (tile nền OpenFreeMap): `class` → loại của Frego. Lớp này gom thẻ OSM thành class
 * (vd. restaurant, cafe, park, shop, railway); class không có ở đây là "other".
 * Bản web dùng bảng này dựng biểu thức chọn icon loại cho lớp tên nền (`mapPois.web.ts`).
 */
export const POI_OSM_CLASS_KIND: Readonly<Record<string, PoiKind>> = {
  cafe: 'cafe',
  restaurant: 'food',
  fast_food: 'food',
  food_court: 'food',
  bar: 'food',
  beer: 'food',
  ice_cream: 'food',
  bakery: 'food',
  park: 'park',
  garden: 'park',
  playground: 'park',
  zoo: 'park',
  museum: 'museum',
  art_gallery: 'museum',
  shop: 'shop',
  grocery: 'shop',
  marketplace: 'shop',
  clothing_store: 'shop',
  jewelry: 'shop',
  furniture: 'shop',
  alcohol_shop: 'shop',
  railway: 'station',
  bus: 'station',
  aerialway: 'station',
  attraction: 'culture',
  place_of_worship: 'culture',
  monument: 'culture',
  castle: 'culture',
  theatre: 'culture',
  cinema: 'culture',
  library: 'culture',
  stadium: 'culture',
  town_hall: 'culture',
};

/** Loại của một điểm trong lớp `poi` (OpenMapTiles): thử `class` rồi tới `subclass`. */
export function poiKindOfOsm(cls: string | undefined, subclass?: string): PoiKind {
  return (cls && POI_OSM_CLASS_KIND[cls]) || (subclass && POI_OSM_CLASS_KIND[subclass]) || 'other';
}

/** Khoảng cách tối đa (m) giữa ghim Frego và điểm nền cùng tên để coi là một nơi (hai nguồn toạ độ lệch nhau). */
export const BASE_POI_DUP_MAX_M = 250;

/** Khoá so tên: cùng dạng Unicode, không phân biệt hoa thường, gộp dấu cách. */
const nameKey = (s: string) => s.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim();

/**
 * Điểm nền bản đồ trùng một ghim Frego: cùng tên (xem `nameKey`) và cách ghim ≤ `maxM`. Bản web ẩn các điểm này để một
 * nơi không hiện hai lần (ghim Frego và chấm xám lệch chỗ). Điểm lặp ở nhiều tile (cùng toạ độ, cùng tên) chỉ trả một lần.
 */
export function basePoiDuplicates<T extends LatLng & { name: string }>(
  pins: readonly (LatLng & { name: string })[],
  pois: readonly T[],
  maxM = BASE_POI_DUP_MAX_M,
): T[] {
  const byName = new Map<string, LatLng[]>();
  for (const p of pins) {
    const k = nameKey(p.name);
    if (k) byName.set(k, [...(byName.get(k) ?? []), p]);
  }
  if (!byName.size) return [];
  const seen = new Set<string>();
  const out: T[] = [];
  for (const poi of pois) {
    const k = nameKey(poi.name);
    const near = byName.get(k)?.some((p) => distanceM(p, poi) <= maxM);
    const id = `${k}|${poi.lat.toFixed(6)},${poi.lng.toFixed(6)}`;
    if (near && !seen.has(id)) {
      seen.add(id);
      out.push(poi);
    }
  }
  return out;
}

/**
 * Mã mở tấm chi tiết cho một điểm chạm trên nền bản đồ: "geo:lat,lng|Tên||loại". Lưu (thả tim) thì thành mã ngắn
 * "geo:lat,lng" như cột favorite_places.place_ref; tên, loại nằm ở cột riêng.
 */
export function mapPoiRef(p: { lat: number; lng: number; name: string; kind: PoiKind; address?: string }): string {
  return `${geoPlaceId({ lat: p.lat, lng: p.lng, name: p.name, address: p.address ?? '' })}|${p.kind}`;
}

/** Mã lưu của một nơi: "geo:…|…" rút về "geo:lat,lng"; "poi:", "biz:" giữ nguyên. */
const storedRef = (ref: string) => (ref.startsWith('geo:') ? ref.split('|')[0]! : ref);
/** Loại ghi ở phần thứ tư của mã "geo:" (mapPoiRef). */
const geoKindOf = (ref: string): PoiKind | null => {
  const k = ref.split('|')[3];
  return k && k in POI_KIND_LABEL ? (k as PoiKind) : null;
};

/** Ô màu cho ghim/ô logo: quán dùng màu ngành (CategoryKey), địa điểm dùng loại (PoiKind). App đổi ra màu token. */
export type ExploreTone = { category: CategoryKey } | { poiKind: PoiKind };

/** Lượt đến do dừng ≥ 5 phút (ghi trên máy). App cài bằng AsyncStorage. */
export interface ExploreLocalStore {
  /** placeRef → số lần đã đến (do dừng, người dùng xác nhận) */
  visits(): Promise<Record<string, number>>;
}

export interface ExplorePin {
  /** "poi:<id>" | "biz:<businessId>" | "geo:lat,lng" */
  ref: string;
  type: 'deal' | 'place';
  name: string;
  lat: number;
  lng: number;
  icon: IconName;
  tone: ExploreTone;
  /** Logo quán (chỉ quán, URL http/https) */
  logoUrl: string | null;
  liked: boolean;
  visits: number;
  likeCount: number;
  /** Quán: "−20.000đ" (giảm nhiều nhất đang tặng) */
  amountText: string | null;
  /** Quán: đang trong giờ tặng mã (ngoài giờ → ghim mờ) */
  offeringNow: boolean;
  a11yLabel: string;
}

export interface ExploreDealView {
  businessId: string;
  campaignId: string;
  amountText: string;
  serviceText: string;
  /** "Tặng mã 07:00–22:00" / "Tặng từ 13:00" */
  hoursText: string;
  offeringNow: boolean;
  /** "Đặt xe tới quán (điểm đến trong 500 m quanh quán) để nhận mã" */
  statusText: string;
}

export interface ExplorePlaceView {
  ref: string;
  name: string;
  address: string;
  kindLabel: string;
  icon: IconName;
  tone: ExploreTone;
  logoUrl: string | null;
  lat: number;
  lng: number;
  liked: boolean;
  likeCount: number;
  /** "12 người thích" / "Chưa ai thích" / "Bạn và 11 người khác thích" */
  likeText: string;
  visits: number;
  /** "Bạn đã đến 5 lần" / "Bạn chưa đến đây" */
  visitsText: string;
  /** "Mở cửa: Mo-Su 07:00-22:00" hoặc rỗng */
  hoursText: string;
  /** "Cách bạn 1,2 km" (khi biết vị trí) */
  distanceText: string;
  /** Quán này đang tặng mã */
  deal: ExploreDealView | null;
  /** Nơi này nằm trong vùng tặng mã của quán gần (đặt xe tới đây cũng nhận mã) */
  nearbyDeal: { businessId: string; campaignId: string; name: string; amountText: string; distanceText: string } | null;
  /** Id cho planTrip (useTripFlow().start) */
  bookId: string;
  preferredCampaignId: string | null;
}

export interface ExploreLikersView {
  /** "12 người thích" */
  title: string;
  likedByMe: boolean;
  /** Tên đã che, mới nhất trước ("Lan N.") — chỉ người tự bật hiện tên */
  names: string[];
  /** "và 9 người khác" / "" */
  othersText: string;
  /** Câu giải thích quyền riêng tư dưới danh sách */
  note: string;
}

export type ExploreListTab = 'nearby' | 'liked' | 'visited';

export interface ExploreListItem {
  ref: string;
  name: string;
  address: string;
  icon: IconName;
  tone: ExploreTone;
  logoUrl: string | null;
  liked: boolean;
  visits: number;
  /** "Đã đến 5 lần · 1,2 km" */
  metaText: string;
  amountText: string | null;
  lat: number;
  lng: number;
}

/** Một lượt dừng ghi trên máy (chưa xác nhận là nơi nào). */
export interface ExploreStay {
  id: string;
  lat: number;
  lng: number;
  startedAt: string;
  endedAt: string;
}

export interface ExploreStayView {
  /** "Thứ Sáu, 11:02" */
  title: string;
  /** "quanh Công viên 23/9 trong 3 giờ 40 phút" */
  sub: string;
}

export interface ExploreSettings {
  tracking: boolean;
  publicLikes: boolean;
}

/** Khoảng cách tối đa từ điểm đến của chuyến tới địa điểm để tính "đã đến" (m). */
export const VISIT_MATCH_M = 80;
/** Bán kính "Quanh đây" (màn Địa điểm của bạn) — cũng là vòng 1 km vẽ quanh vị trí trên bản đồ Khám phá. */
export const NEARBY_RADIUS_M = 1000;

/* ───────────────────────── Hàm thuần ───────────────────────── */

/** "07:00" → phút trong ngày */
const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** Giờ VN hiện tại nằm trong khung tặng mã (hỗ trợ khung qua nửa đêm, VD 18:00–02:00). */
export function inHours(from: string, to: string, now: Date): boolean {
  const p = vnParts(now);
  const t = p.hour * 60 + p.minute;
  const a = minutesOf(from);
  const b = minutesOf(to);
  if (a === b) return true;
  return a < b ? t >= a && t < b : t >= a || t < b;
}

export function likeText(count: number, likedByMe: boolean): string {
  if (count <= 0) return 'Chưa ai thích';
  if (likedByMe) return count === 1 ? 'Bạn thích nơi này' : `Bạn và ${formatNumber(count - 1)} người khác thích`;
  return `${formatNumber(count)} người thích`;
}

export function visitsText(n: number): string {
  return n > 0 ? `Bạn đã đến ${formatNumber(n)} lần` : 'Bạn chưa đến đây';
}

/** "3 giờ 40 phút", "12 phút" */
export function durationText(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000));
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} phút`;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}

const WEEKDAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const pad = (n: number) => String(n).padStart(2, '0');

const inBounds = (p: LatLng, b: Bounds) => p.lat >= b.south && p.lat <= b.north && p.lng >= b.west && p.lng <= b.east;

const toneOfCategory = (c: CategoryKey): ExploreTone => ({ category: c });
const iconOfCategory: Record<CategoryKey, IconName> = { cafe: 'cup', book: 'book', gym: 'gym', cake: 'cake', bowl: 'bowl', tea: 'lotus' };
const CAFE_CATS: CategoryKey[] = ['cafe', 'tea', 'cake'];
const FOOD_CATS: CategoryKey[] = ['bowl', 'cake'];

/* ───────────────────────── v3.2: hàng danh sách, chi tiết, giờ mở cửa (đợt 4) ───────────────────────── */

/** Vật 3D của ghim/hàng (quyết định 27, 28: địa điểm thường cũng dùng vật 3D theo loại). */
export function exploreObject3D(tone: ExploreTone): Object3DKey {
  if ('category' in tone) return placeObject3D(tone.category);
  return placeObject3D(POI_KIND_PLACE_TYPE[tone.poiKind]);
}

/** Tông ô nền sau vật 3D: quán đang tặng mã luôn `deal` (cam như bảng), còn lại theo nhóm loại địa điểm. */
export function exploreTileTone(tone: ExploreTone, isDeal = false): Object3DTone {
  if (isDeal) return 'deal';
  if ('category' in tone) return placeTone(tone.category);
  return placeTone(POI_KIND_PLACE_TYPE[tone.poiKind]);
}

/**
 * Loại của ghim chưa thích, để vẽ icon loại giống điểm nền bản đồ (chủ sản phẩm 06/12/2026, DECISIONS #34):
 * địa điểm giữ loại; quán đổi ngành ra cà phê / ăn uống / mua sắm như lúc thả tim.
 */
export function explorePoiKind(tone: ExploreTone): PoiKind {
  if ('poiKind' in tone) return tone.poiKind;
  return CAFE_CATS.includes(tone.category) ? 'cafe' : FOOD_CATS.includes(tone.category) ? 'food' : 'shop';
}

/** Khung "07:00–22:00" (chấp nhận "07:00 – 22:00", "07:00-22:00") → phút; không đọc được → null. */
function parseSpan(s: string): { from: number; to: number; toText: string; fromText: string } | null {
  const m = /(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/.exec(s);
  if (!m) return null;
  const fh = Number(m[1]);
  const th = Number(m[3]);
  const fromText = `${pad(fh)}:${m[2]}`;
  const toText = `${pad(th)}:${m[4]}`;
  return { from: fh * 60 + Number(m[2]), to: th * 60 + Number(m[4]), fromText, toText: toText === '24:00' ? '24:00' : toText };
}

const OSM_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** Đoạn OSM "Mo-Fr", "Sa,Su", "Tu-Su" có chứa thứ `wd` (0 = Chủ nhật) không; đoạn không ghi thứ → mọi ngày. */
function osmDaysMatch(spec: string, wd: number): boolean {
  const days = spec.match(/\b(Mo|Tu|We|Th|Fr|Sa|Su)(\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su))?/g);
  if (!days) return true;
  for (const d of days) {
    const [a, b] = d.split('-').map((x) => OSM_DAYS.indexOf(x.trim()));
    if (b === undefined) {
      if (a === wd) return true;
      continue;
    }
    // Khoảng theo thứ tự tuần bắt đầu thứ Hai (Mo=1 … Su=0 → 7).
    const n = (x: number) => (x === 0 ? 7 : x);
    if (n(wd) >= n(a!) && n(wd) <= n(b)) return true;
  }
  return false;
}

/**
 * Trạng thái mở cửa lúc `now` (giờ VN) từ giờ OSM ("Mo-Su 07:00-18:30", "24/7") hoặc giờ quán theo thứ.
 * → "Đang mở · đến 17:00" / "Đã đóng cửa · mở lúc 08:00" / "Đã đóng cửa" / "" (không rõ giờ).
 */
export function openNowText(
  hours: string | { weekdays: string; saturday: string; sunday: string } | null | undefined,
  now: Date,
): string {
  if (!hours) return '';
  const p = vnParts(now);
  const t = p.hour * 60 + p.minute;
  let span: ReturnType<typeof parseSpan> = null;
  if (typeof hours === 'string') {
    if (/24\/7/.test(hours)) return 'Đang mở cả ngày';
    const seg = hours
      .split(';')
      .map((x) => x.trim())
      .find((x) => osmDaysMatch(x.replace(/\d{1,2}:\d{2}.*/, ''), p.weekday) && parseSpan(x));
    if (!seg) return hours.split(';').some((x) => parseSpan(x)) ? 'Hôm nay đóng cửa' : '';
    span = parseSpan(seg);
  } else {
    span = parseSpan(p.weekday === 0 ? hours.sunday : p.weekday === 6 ? hours.saturday : hours.weekdays);
    if (!span) return '';
  }
  if (!span) return '';
  const open = span.from <= span.to ? t >= span.from && t < span.to : t >= span.from || t < span.to;
  if (open) return `Đang mở · đến ${span.toText}`;
  return t < span.from ? `Đã đóng cửa · mở lúc ${span.fromText}` : 'Đã đóng cửa';
}

/** Tab danh sách Khám phá: tấm "Quanh đây" (Đề xuất / Gần đây / Hay đến) và màn "Địa điểm của bạn" (Quanh đây / Yêu thích / Đã đến). */
export type ExploreRowTab = 'suggest' | 'recent' | 'frequent' | 'area' | 'liked' | 'visited';

export interface ExploreRow {
  ref: string;
  name: string;
  address: string;
  /** Vật 3D trong ô 48 */
  obj3d: Object3DKey;
  /** Tông ô nền (quán đang tặng mã: `deal`) */
  tileTone: Object3DTone;
  /** Quán đang tặng mã → chip cam `dealText`, bấm mở tấm quán (5b); còn lại mở tấm địa điểm (5c) */
  isDeal: boolean;
  liked: boolean;
  visits: number;
  /** Mét tới `near` (null khi chưa biết vị trí) */
  distanceM: number | null;
  /** "350 m", "1,1 km" hoặc "" */
  distanceText: string;
  /** "−20.000đ Grab ô tô" (quán đang tặng mã) */
  dealText: string | null;
  /** "5 lần" (tab Hay đến) */
  countText: string;
  /** "350 m · đã đến 3 lần" / "900 m · chưa đến" (màn Địa điểm của bạn) */
  metaText: string;
  /** Lúc thả tim (ISO), để xếp "Gần đây" và gắn nhãn "Mới" */
  likedAt: string | null;
  /** "Cà phê Mây, nơi bạn thích, giảm 20.000đ mã Grab ô tô, 350 m, đã đến 3 lần" */
  a11yLabel: string;
}

/** Một mã quán đang tặng, vẽ bằng Ticket cuống cam (5b, 5c). */
export interface ExploreDealTicket {
  businessId: string;
  campaignId: string;
  amount: number;
  providerId: ProviderId;
  vehicleClass: VehicleClass;
  /** "Khi điểm đến trong 500 m quanh quán" */
  ruleText: string;
  offeringNow: boolean;
  /** Trong giờ: "Đang tặng, đến 19:00" (chip good); ngoài giờ: "Tặng 13:00–19:00" (chip deal) */
  statusText: string;
  /** "HSD 31/12/2026" */
  expiryText: string;
  /** Ngoài giờ: "Bây giờ đặt xe tới đây chưa nhận được mã này. Quay lại sau 13:00." */
  warnText: string | null;
  /** "Đặt xe tới quán: giảm 20.000đ Grab ô tô" */
  a11yLabel: string;
}

export interface ExploreNearbyTicket extends ExploreDealTicket {
  shopName: string;
  shopRef: string;
  shopObj3d: Object3DKey;
  /** "Nơi này nằm trong vùng tặng mã của quán, cách 380 m" */
  note: string;
}

export interface ExplorePlaceDetail extends ExplorePlaceView {
  obj3d: Object3DKey;
  tileTone: Object3DTone;
  isDeal: boolean;
  /** "Cà phê · 46 Lê Thánh Tôn, Bến Thành" */
  infoText: string;
  /** "Đang mở · đến 22:00" hoặc "" */
  openText: string;
  /** "Bạn đã đến 3 lần" / "Chưa đến" */
  visitChip: string;
  /** "Quán đang tặng" / "Quán tặng mã từ 13:00" */
  dealHeading: string;
  dealTickets: ExploreDealTicket[];
  nearbyTicket: ExploreNearbyTicket | null;
  /** "900 m" (ô khoảng cách góc phải trên) hoặc "" */
  distanceShort: string;
  /** Nhãn đọc của nút mở danh sách người thích: "Xem 42 người thích nơi này" */
  likersA11y: string;
}

/**
 * Thẻ "Trong vòng 1 km" và dòng trạng thái: "3 quán đang tặng mã · 2 nơi bạn thích" (chỉ đếm ghim trong vòng `radiusM`).
 */
export function nearSummary(pins: Pick<ExplorePin, 'type' | 'liked' | 'lat' | 'lng'>[], near: LatLng | null, radiusM = NEARBY_RADIUS_M) {
  const inside = near ? pins.filter((p) => distanceM(near, p) <= radiusM) : pins;
  const deals = inside.filter((p) => p.type === 'deal').length;
  const liked = inside.filter((p) => p.liked).length;
  return { deals, liked, text: `${formatNumber(deals)} quán đang tặng mã · ${formatNumber(liked)} nơi bạn thích` };
}

/**
 * Khung nhìn quá rộng (nhiều quận) → app chỉ hiện ghim nơi đã thích (DECISIONS #39) và nhắc phóng gần (ngưỡng = 900 ô cạnh 150 m, khoảng 4×8 km; giữ đo
 * bằng ô 150 m khi ô khám phá đổi sang 10 m). Lớp ô lục giác vẫn vẽ, gộp thành ô lớn hơn (`hexGridFor`, 06/12/2026).
 */
export const EXPLORE_MAX_CELLS = 900;
export function isZoomedOut(b: Bounds): boolean {
  return cellsInBounds(b, EXPLORE_MAX_CELLS, LEGACY_HEX_SIZE_M) === null;
}

/* ───────────────────────── Dịch vụ ───────────────────────── */

export interface ExploreServiceOptions {
  /** Đổi toạ độ ra địa chỉ (lượt dừng ở chỗ không có địa điểm nào) */
  geocoder?: Geocoder | null;
  local?: ExploreLocalStore;
}

type Shop = { biz: BusinessPublic; best: CampaignPublic; camps: CampaignPublic[] };

interface Resolved {
  ref: string;
  name: string;
  address: string;
  kind: PoiKind;
  lat: number;
  lng: number;
  poi: Poi | null;
  biz: BusinessPublic | null;
  openingHours: string;
}

export function createExploreService(db: Db, opts: ExploreServiceOptions = {}) {
  const me = () => {
    const id = db.currentUserId();
    if (!id) throw new Error('Cần đăng nhập');
    return id;
  };

  /** Quán đang có chiến dịch phát mã, gom theo quán (chiến dịch giảm nhiều nhất trước). */
  async function shops(): Promise<Map<string, Shop>> {
    const [camps, bizs] = await Promise.all([
      db.list('campaigns_public', { where: { offering: true } }),
      db.list('businesses_public', { where: { status: 'active' } }),
    ]);
    const byId = new Map(bizs.map((b) => [b.id, b]));
    const out = new Map<string, Shop>();
    for (const c of camps) {
      const biz = byId.get(c.businessId);
      if (!biz) continue;
      const cur = out.get(biz.id);
      if (!cur) out.set(biz.id, { biz, best: c, camps: [c] });
      else {
        cur.camps.push(c);
        if (c.amount > cur.best.amount) cur.best = c;
      }
    }
    return out;
  }

  async function myFavorites(): Promise<FavoritePlace[]> {
    const uid = db.currentUserId();
    if (!uid) return [];
    return db.list('favorite_places', { where: { userId: uid }, order: { column: 'createdAt', ascending: false } });
  }

  async function likeCounts(refs: string[]): Promise<Map<string, number>> {
    if (!refs.length) return new Map();
    const rows = await db.rpc('place_like_counts', { placeRefs: refs.slice(0, 500) });
    return new Map(rows.map((r) => [r.placeRef, r.count]));
  }

  /** Điểm đến các chuyến của tôi (đã mở app hãng) → để đếm "đã đến". */
  async function tripDests(): Promise<{ ref: string | null; p: LatLng }[]> {
    const uid = db.currentUserId();
    if (!uid) return [];
    const trips = (await db.list('trips', { where: { userId: uid } })).filter((t) => t.openedAt);
    if (!trips.length) return [];
    const [places, bizs] = await Promise.all([db.list('places'), db.list('businesses_public')]);
    const placeById = new Map(places.map((p) => [p.id, p]));
    const bizById = new Map(bizs.map((b) => [b.id, b]));
    const out: { ref: string | null; p: LatLng }[] = [];
    for (const t of trips) {
      const id = t.destPlaceId;
      if (id.startsWith('biz:')) {
        const b = bizById.get(id.slice(4));
        if (b) out.push({ ref: id, p: b });
      } else if (id.startsWith('geo:')) {
        const g = parseGeoPlaceId(id);
        if (g) out.push({ ref: null, p: g });
      } else {
        const p = placeById.get(id);
        if (p) out.push({ ref: null, p });
      }
    }
    return out;
  }

  /** Lượt đến: chuyến có điểm đến ≤ 80 m (hoặc đúng quán) + lượt dừng đã xác nhận trên máy. */
  async function visitCounter() {
    const [dests, local] = await Promise.all([tripDests(), opts.local?.visits() ?? Promise.resolve({} as Record<string, number>)]);
    return (ref: string, p: LatLng) =>
      dests.filter((d) => d.ref === ref || distanceM(d.p, p) <= VISIT_MATCH_M).length + (local[ref] ?? 0);
  }

  async function resolve(ref: string): Promise<Resolved | null> {
    if (ref.startsWith('poi:')) {
      const poi = await db.get('pois', ref.slice(4));
      if (!poi) return null;
      return { ref, name: poi.name, address: poi.address, kind: poi.kind, lat: poi.lat, lng: poi.lng, poi, biz: null, openingHours: poi.openingHours };
    }
    if (ref.startsWith('biz:')) {
      const biz = await db.get('businesses_public', ref.slice(4));
      if (!biz) return null;
      const kind: PoiKind = CAFE_CATS.includes(biz.category) ? 'cafe' : FOOD_CATS.includes(biz.category) ? 'food' : 'shop';
      return { ref, name: biz.name, address: biz.address, kind, lat: biz.lat, lng: biz.lng, poi: null, biz, openingHours: bizHours(biz.openHours) };
    }
    if (ref.startsWith('geo:')) {
      // Đã lưu thì lấy dòng đã lưu (mã ngắn, hoặc mã dài nếu lưu từ bản cũ); chưa lưu thì `ref` là mã ngắn để thả tim.
      const key = storedRef(ref);
      const fav = (await myFavorites()).find((f) => f.placeRef === ref || f.placeRef === key);
      const g = parseGeoPlaceId(ref);
      if (!g) return null;
      return {
        ref: fav?.placeRef ?? key,
        name: fav?.name || g.name,
        address: fav?.address || g.address,
        kind: fav?.kind ?? geoKindOf(ref) ?? 'other',
        lat: g.lat,
        lng: g.lng,
        poi: null,
        biz: null,
        openingHours: '',
      };
    }
    return null;
  }

  function dealOf(s: Shop): ExploreDealView {
    const now = db.now();
    const offeringNow = s.camps.some((c) => inHours(c.hoursFrom, c.hoursTo, now));
    const c = s.best;
    const serviceText = serviceFullLabel(c.providerId, c.vehicleClass) + (s.camps.length > 1 ? ` · ${s.camps.length} ưu đãi` : '');
    return {
      businessId: s.biz.id,
      campaignId: c.id,
      amountText: formatDiscount(c.amount),
      serviceText,
      hoursText: offeringNow ? `Tặng mã ${c.hoursFrom}–${c.hoursTo}` : `Tặng từ ${c.hoursFrom}`,
      offeringNow,
      statusText: `Đặt xe tới quán hoặc nơi trong vòng ${formatMeters(c.radiusM)} quanh quán để nhận mã`,
    };
  }

  function bizIcon(b: BusinessPublic): IconName {
    return iconOfCategory[b.category] ?? 'pin';
  }

  const geoRef = (p: { lat: number; lng: number }) => `geo:${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;

  const api = {
    filters: EXPLORE_FILTERS,

    /**
     * Ghim trong khung nhìn theo bộ lọc. Quán đang tặng mã là ghim "deal" (viên thuốc số tiền), còn lại là ghim địa điểm.
     * Khách xem được (thích = false).
     */
    async pins(bounds: Bounds, filter: ExploreFilter = 'all'): Promise<ExplorePin[]> {
      const [shopMap, poiRows, favs, bizRows, visitsOf] = await Promise.all([
        shops(),
        // Phóng xa (app chỉ hiện nơi đã thích, DECISIONS #39): không tải địa điểm thường; vòng nơi đã thích bên dưới đủ.
        filter === 'deals' || (filter === 'liked' && isZoomedOut(bounds))
          ? Promise.resolve([] as Poi[])
          : db.list('pois', { between: { lat: [bounds.south, bounds.north], lng: [bounds.west, bounds.east] }, limit: 400 }),
        myFavorites(),
        db.list('businesses_public', { where: { status: 'active' } }),
        visitCounter(),
      ]);
      const liked = new Set(favs.map((f) => f.placeRef));
      const pins: ExplorePin[] = [];
      const seen = new Set<string>();
      const now = db.now();

      for (const s of shopMap.values()) {
        if (!inBounds(s.biz, bounds)) continue;
        const ref = `biz:${s.biz.id}`;
        const amountText = formatDiscount(s.best.amount);
        const offeringNow = s.camps.some((c) => inHours(c.hoursFrom, c.hoursTo, now));
        seen.add(ref);
        pins.push({
          ref,
          type: 'deal',
          name: s.biz.name,
          lat: s.biz.lat,
          lng: s.biz.lng,
          icon: bizIcon(s.biz),
          tone: toneOfCategory(s.biz.category),
          logoUrl: safeImageUrl(s.biz.logoUrl),
          liked: liked.has(ref),
          visits: visitsOf(ref, s.biz),
          likeCount: 0,
          amountText,
          offeringNow,
          a11yLabel: `${s.biz.name}, đang tặng mã ${amountText}${offeringNow ? '' : `, tặng từ ${s.best.hoursFrom}`}`,
        });
      }
      for (const p of poiRows) {
        const ref = `poi:${p.id}`;
        seen.add(ref);
        pins.push({
          ref,
          type: 'place',
          name: p.name,
          lat: p.lat,
          lng: p.lng,
          icon: POI_KIND_ICON[p.kind],
          tone: { poiKind: p.kind },
          logoUrl: null,
          liked: liked.has(ref),
          visits: visitsOf(ref, p),
          likeCount: 0,
          amountText: null,
          offeringNow: false,
          a11yLabel: `${p.name}, ${POI_KIND_LABEL[p.kind].toLowerCase()}`,
        });
      }
      // Nơi đã thích ngoài danh sách trên (quán không còn tặng mã, địa chỉ tự do).
      const bizById = new Map(bizRows.map((b) => [b.id, b]));
      for (const f of favs) {
        if (seen.has(f.placeRef) || !inBounds(f, bounds)) continue;
        const biz = f.placeRef.startsWith('biz:') ? bizById.get(f.placeRef.slice(4)) : undefined;
        seen.add(f.placeRef);
        pins.push({
          ref: f.placeRef,
          type: 'place',
          name: f.name,
          lat: f.lat,
          lng: f.lng,
          icon: biz ? bizIcon(biz) : POI_KIND_ICON[f.kind],
          tone: biz ? toneOfCategory(biz.category) : { poiKind: f.kind },
          logoUrl: biz ? safeImageUrl(biz.logoUrl) : null,
          liked: true,
          visits: visitsOf(f.placeRef, f),
          likeCount: 0,
          amountText: null,
          offeringNow: false,
          a11yLabel: `${f.name}, nơi bạn thích`,
        });
      }

      const counts = await likeCounts(pins.map((p) => p.ref));
      for (const p of pins) p.likeCount = counts.get(p.ref) ?? 0;

      const cafe = (p: ExplorePin) =>
        'category' in p.tone ? CAFE_CATS.includes(p.tone.category) : p.tone.poiKind === 'cafe';
      const food = (p: ExplorePin) => ('category' in p.tone ? FOOD_CATS.includes(p.tone.category) : p.tone.poiKind === 'food');
      const keep: Record<ExploreFilter, (p: ExplorePin) => boolean> = {
        all: () => true,
        deals: (p) => p.type === 'deal',
        liked: (p) => p.liked,
        visited: (p) => p.visits > 0,
        cafe,
        food,
      };
      return pins.filter(keep[filter]);
    },

    /** Tấm thông tin khi bấm một ghim. `near`: vị trí người dùng (để ghi khoảng cách). */
    async place(ref: string, near?: LatLng | null): Promise<ExplorePlaceView | null> {
      const r = await resolve(ref);
      if (!r) return null;
      // `r.ref`: mã đã lưu (nơi chạm trên nền bản đồ mở bằng mã dài "geo:…|tên", lưu bằng mã ngắn).
      const [shopMap, favs, counts, visitsOf] = await Promise.all([shops(), myFavorites(), likeCounts([r.ref]), visitCounter()]);
      const liked = favs.some((f) => f.placeRef === r.ref);
      const likeCount = counts.get(r.ref) ?? 0;
      const visits = visitsOf(ref, r);
      const own = r.biz ? shopMap.get(r.biz.id) : undefined;
      const deal = own ? dealOf(own) : null;
      // Quán gần có vùng tặng mã phủ nơi này (giảm nhiều nhất).
      let nearbyDeal: ExplorePlaceView['nearbyDeal'] = null;
      if (!deal) {
        const cands = [...shopMap.values()]
          .map((s) => ({ s, d: distanceM(s.biz, r) }))
          .filter((x) => x.d <= x.s.best.radiusM)
          .sort((a, b) => b.s.best.amount - a.s.best.amount);
        const top = cands[0];
        if (top) {
          nearbyDeal = {
            businessId: top.s.biz.id,
            campaignId: top.s.best.id,
            name: top.s.biz.name,
            amountText: formatDiscount(top.s.best.amount),
            distanceText: `cách ${formatMeters(roundMeters(top.d))}`,
          };
        }
      }
      const kindLabel = r.biz ? CATEGORY_LABEL[r.biz.category] : POI_KIND_LABEL[r.kind];
      const bookId = r.biz ? `biz:${r.biz.id}` : geoPlaceId({ lat: r.lat, lng: r.lng, name: r.name, address: r.address });
      return {
        ref,
        name: r.name,
        address: r.address,
        kindLabel,
        icon: r.biz ? bizIcon(r.biz) : POI_KIND_ICON[r.kind],
        tone: r.biz ? toneOfCategory(r.biz.category) : { poiKind: r.kind },
        logoUrl: r.biz ? safeImageUrl(r.biz.logoUrl) : null,
        lat: r.lat,
        lng: r.lng,
        liked,
        likeCount,
        likeText: likeText(likeCount, liked),
        visits,
        visitsText: visitsText(visits),
        hoursText: r.openingHours ? `Giờ mở cửa: ${r.openingHours}` : '',
        distanceText: near ? `Cách bạn ${formatMeters(roundMeters(distanceM(near, r)))}` : '',
        deal,
        nearbyDeal,
        bookId,
        preferredCampaignId: deal?.campaignId ?? nearbyDeal?.campaignId ?? null,
      };
    },

    /**
     * Thả tim. `ref` "poi:"/"biz:" tự lấy tên, toạ độ; địa chỉ tự do truyền `place` (ref sẽ là "geo:lat,lng").
     * Đã thích rồi thì giữ nguyên. Trả ref đã lưu.
     */
    async like(ref: string | null, place?: { name: string; address: string; lat: number; lng: number; kind?: PoiKind }): Promise<string> {
      const uid = me();
      let r: Resolved | null = null;
      if (ref && !ref.startsWith('geo:')) r = await resolve(ref);
      else if (place) {
        r = { ref: geoRef(place), name: place.name, address: place.address, kind: place.kind ?? 'other', lat: place.lat, lng: place.lng, poi: null, biz: null, openingHours: '' };
      } else if (ref) r = await resolve(ref);
      if (!r) throw new Error('Không tìm thấy địa điểm');
      const [existing] = await db.list('favorite_places', { where: { userId: uid, placeRef: r.ref }, limit: 1 });
      if (existing) return r.ref;
      await db.insert('favorite_places', {
        userId: uid,
        placeRef: r.ref,
        name: r.name,
        address: r.address,
        kind: r.kind,
        lat: r.lat,
        lng: r.lng,
        createdAt: db.now().toISOString(),
      });
      return r.ref;
    },

    async unlike(ref: string): Promise<void> {
      const uid = me();
      const refs = new Set([ref, storedRef(ref)]);
      for (const r of refs) {
        const rows = await db.list('favorite_places', { where: { userId: uid, placeRef: r } });
        for (const f of rows) await db.remove('favorite_places', f.id);
      }
    },

    /** Danh sách người thích (bấm vào số lượt thích). */
    async likers(ref: string): Promise<ExploreLikersView> {
      const r = await db.rpc('place_likers', { placeRef: storedRef(ref), limit: 30 });
      return {
        title: likeText(r.count, r.likedByMe),
        likedByMe: r.likedByMe,
        names: r.names,
        othersText: r.others > 0 ? `${r.names.length || r.likedByMe ? 'và ' : ''}${formatNumber(r.others)} người khác` : '',
        note: 'Chỉ hiện tên người đã bật "Hiện tên tôi khi thích địa điểm". Frego không cho biết ai ở đâu, lúc nào.',
      };
    },

    /** Màn "Địa điểm của bạn": quanh đây / yêu thích / đã đến. */
    async myPlaces(tab: ExploreListTab, near: LatLng | null): Promise<ExploreListItem[]> {
      const [favs, visitsOf, shopMap] = await Promise.all([myFavorites(), visitCounter(), shops()]);
      const liked = new Set(favs.map((f) => f.placeRef));
      const dist = (p: LatLng) => (near ? distanceM(near, p) : 0);
      type Cand = { ref: string; name: string; address: string; kind: PoiKind; lat: number; lng: number; biz: BusinessPublic | null };
      let cands: Cand[] = [];
      if (tab === 'liked') {
        const bizs = new Map((await db.list('businesses_public')).map((b) => [b.id, b]));
        cands = favs.map((f) => ({ ...f, ref: f.placeRef, biz: f.placeRef.startsWith('biz:') ? (bizs.get(f.placeRef.slice(4)) ?? null) : null }));
      } else {
        const center = near ?? { lat: 10.7769, lng: 106.7009 };
        const span = tab === 'nearby' ? NEARBY_RADIUS_M / 100_000 + 0.002 : 0.2;
        const [pois, bizs] = await Promise.all([
          db.list('pois', { between: { lat: [center.lat - span, center.lat + span], lng: [center.lng - span, center.lng + span] }, limit: 400 }),
          db.list('businesses_public', { where: { status: 'active' } }),
        ]);
        cands = [
          ...pois.map((p) => ({ ref: `poi:${p.id}`, name: p.name, address: p.address, kind: p.kind, lat: p.lat, lng: p.lng, biz: null })),
          ...bizs.map((b) => ({ ref: `biz:${b.id}`, name: b.name, address: b.address, kind: 'shop' as PoiKind, lat: b.lat, lng: b.lng, biz: b })),
        ];
        if (tab === 'visited') {
          const extra = favs.filter((f) => !cands.some((c) => c.ref === f.placeRef));
          cands.push(...extra.map((f) => ({ ...f, ref: f.placeRef, biz: null })));
        }
      }
      const items = cands.map((c) => {
        const visits = visitsOf(c.ref, c);
        const d = dist(c);
        const shop = c.biz ? shopMap.get(c.biz.id) : undefined;
        const meta = [visits ? `Đã đến ${formatNumber(visits)} lần` : '', near ? formatMeters(roundMeters(d)) : '', c.biz ? CATEGORY_LABEL[c.biz.category] : POI_KIND_LABEL[c.kind]]
          .filter(Boolean)
          .join(' · ');
        return {
          d,
          item: {
            ref: c.ref,
            name: c.name,
            address: c.address,
            icon: c.biz ? bizIcon(c.biz) : POI_KIND_ICON[c.kind],
            tone: c.biz ? toneOfCategory(c.biz.category) : ({ poiKind: c.kind } as ExploreTone),
            logoUrl: c.biz ? safeImageUrl(c.biz.logoUrl) : null,
            liked: liked.has(c.ref),
            visits,
            metaText: meta,
            amountText: shop ? formatDiscount(shop.best.amount) : null,
            lat: c.lat,
            lng: c.lng,
          } satisfies ExploreListItem,
        };
      });
      const filtered = tab === 'visited' ? items.filter((x) => x.item.visits > 0) : tab === 'nearby' ? items.filter((x) => !near || x.d <= NEARBY_RADIUS_M) : items;
      if (tab === 'visited') filtered.sort((a, b) => b.item.visits - a.item.visits || a.d - b.d);
      else if (tab === 'nearby') filtered.sort((a, b) => a.d - b.d);
      return filtered.slice(0, 60).map((x) => x.item);
    },

    /** Địa điểm quanh một lượt dừng (xác nhận nơi vừa ghé), gần nhất trước; `query` lọc theo tên. */
    async nearby(p: LatLng, query = '', radiusM = 200): Promise<ExploreListItem[]> {
      const span = radiusM / 100_000 + 0.001;
      const [pois, bizs, favs] = await Promise.all([
        db.list('pois', { between: { lat: [p.lat - span, p.lat + span], lng: [p.lng - span, p.lng + span] }, limit: 200 }),
        db.list('businesses_public', { where: { status: 'active' } }),
        myFavorites(),
      ]);
      const liked = new Set(favs.map((f) => f.placeRef));
      const q = fold(query);
      const all = [
        ...pois.map((x) => ({ ref: `poi:${x.id}`, name: x.name, address: x.address, lat: x.lat, lng: x.lng, label: POI_KIND_LABEL[x.kind], icon: POI_KIND_ICON[x.kind], tone: { poiKind: x.kind } as ExploreTone, logoUrl: null as string | null })),
        ...bizs.map((b) => ({ ref: `biz:${b.id}`, name: b.name, address: b.address, lat: b.lat, lng: b.lng, label: CATEGORY_LABEL[b.category], icon: bizIcon(b), tone: toneOfCategory(b.category), logoUrl: safeImageUrl(b.logoUrl) })),
      ];
      return all
        .map((x) => ({ x, d: distanceM(p, x) }))
        .filter(({ x, d }) => d <= radiusM && (!q || fold(x.name).includes(q)))
        .sort((a, b) => a.d - b.d)
        .slice(0, 30)
        .map(({ x, d }) => ({
          ref: x.ref,
          name: x.name,
          address: x.address,
          icon: x.icon,
          tone: x.tone,
          logoUrl: x.logoUrl,
          liked: liked.has(x.ref),
          visits: 0,
          metaText: `${x.label} · ${formatMeters(roundMeters(d))}`,
          amountText: null,
          lat: x.lat,
          lng: x.lng,
        }));
    },

    /** Tiêu đề thẻ lượt dừng: "Thứ Sáu, 11:02" · "quanh Công viên 23/9 trong 3 giờ 40 phút". */
    async describeStay(stay: ExploreStay): Promise<ExploreStayView> {
      const p = vnParts(stay.startedAt);
      const title = `${WEEKDAY[p.weekday]}, ${pad(p.hour)}:${pad(p.minute)}`;
      const dur = durationText(new Date(stay.endedAt).getTime() - new Date(stay.startedAt).getTime());
      const [closest] = await api.nearby(stay, '', 120);
      let where = closest?.name ?? '';
      if (!where && opts.geocoder) {
        try {
          where = (await opts.geocoder.reverse(stay))?.address ?? '';
        } catch {
          where = '';
        }
      }
      return { title, sub: where ? `quanh ${where} trong ${dur}` : `trong ${dur}` };
    },

    /**
     * Hàng danh sách v3.2 (đợt 4). Tấm "Quanh đây": `suggest` (trong 1 km quanh `near`, chưa thích, gần nhất trước),
     * `recent` (đã thích, mới nhất trước), `frequent` (đến nhiều nhất). Màn "Địa điểm của bạn": `area` (trong `bounds`,
     * gần `near` trước), `liked` (đã thích, đến nhiều trước), `visited`. "Đã đến" chỉ tính từ chuyến đặt qua Frego
     * khi app không truyền `local` (DECISIONS #24).
     */
    async rows(tab: ExploreRowTab, opts: { near?: LatLng | null; bounds?: Bounds | null } = {}): Promise<ExploreRow[]> {
      const near = opts.near ?? null;
      const [favs, visitsOf, shopMap, bizRows] = await Promise.all([
        myFavorites(),
        visitCounter(),
        shops(),
        db.list('businesses_public', { where: { status: 'active' } }),
      ]);
      const bizById = new Map(bizRows.map((b) => [b.id, b]));
      const favByRef = new Map(favs.map((f) => [f.placeRef, f]));
      type Cand = { ref: string; name: string; address: string; kind: PoiKind; lat: number; lng: number; biz: BusinessPublic | null };
      const fromFav = (f: FavoritePlace): Cand => ({
        ref: f.placeRef,
        name: f.name,
        address: f.address,
        kind: f.kind,
        lat: f.lat,
        lng: f.lng,
        biz: f.placeRef.startsWith('biz:') ? (bizById.get(f.placeRef.slice(4)) ?? null) : null,
      });
      let cands: Cand[];
      if (tab === 'recent' || tab === 'liked') cands = favs.map(fromFav);
      else {
        const box: Bounds =
          tab === 'area' && opts.bounds
            ? opts.bounds
            : (() => {
                const c = near ?? { lat: 10.7769, lng: 106.7009 };
                const span = tab === 'suggest' ? NEARBY_RADIUS_M / 100_000 + 0.002 : 0.2;
                return { north: c.lat + span, south: c.lat - span, east: c.lng + span, west: c.lng - span };
              })();
        const pois = await db.list('pois', { between: { lat: [box.south, box.north], lng: [box.west, box.east] }, limit: 400 });
        cands = [
          ...pois.map((p) => ({ ref: `poi:${p.id}`, name: p.name, address: p.address, kind: p.kind, lat: p.lat, lng: p.lng, biz: null })),
          ...bizRows.filter((b) => inBounds(b, box)).map((b) => ({ ref: `biz:${b.id}`, name: b.name, address: b.address, kind: 'shop' as PoiKind, lat: b.lat, lng: b.lng, biz: b })),
        ];
        if (tab !== 'suggest') {
          const seen = new Set(cands.map((c) => c.ref));
          cands.push(...favs.filter((f) => !seen.has(f.placeRef) && (tab !== 'area' || inBounds(f, box))).map(fromFav));
        }
      }
      const rows = cands.map((c) => {
        const visits = visitsOf(c.ref, c);
        const d = near ? distanceM(near, c) : null;
        const shop = c.biz ? shopMap.get(c.biz.id) : undefined;
        const tone: ExploreTone = c.biz ? toneOfCategory(c.biz.category) : { poiKind: c.kind };
        const liked = favByRef.has(c.ref);
        const distanceText = d === null ? '' : formatMeters(roundMeters(d));
        const svc = shop ? serviceFullLabel(shop.best.providerId, shop.best.vehicleClass) : '';
        const dealText = shop ? `${formatDiscount(shop.best.amount)} ${svc}` : null;
        const visitPart = visits ? `đã đến ${formatNumber(visits)} lần` : 'chưa đến';
        const a11y = [
          c.name,
          liked ? 'nơi bạn thích' : '',
          shop ? `giảm ${formatVnd(shop.best.amount)} mã ${svc}` : '',
          distanceText,
          visits ? `đã đến ${formatNumber(visits)} lần` : '',
        ]
          .filter(Boolean)
          .join(', ');
        return {
          ref: c.ref,
          name: c.name,
          address: c.address,
          obj3d: exploreObject3D(tone),
          tileTone: exploreTileTone(tone, !!shop),
          isDeal: !!shop,
          liked,
          visits,
          distanceM: d,
          distanceText,
          dealText,
          countText: `${formatNumber(visits)} lần`,
          metaText: distanceText ? `${distanceText} · ${visitPart}` : visitPart.charAt(0).toUpperCase() + visitPart.slice(1),
          likedAt: favByRef.get(c.ref)?.createdAt ?? null,
          a11yLabel: a11y,
        } satisfies ExploreRow;
      });
      const byDist = (a: ExploreRow, b: ExploreRow) => (a.distanceM ?? 0) - (b.distanceM ?? 0);
      const byVisits = (a: ExploreRow, b: ExploreRow) => b.visits - a.visits || byDist(a, b);
      switch (tab) {
        case 'suggest':
          return rows.filter((r) => !r.liked && (r.distanceM === null || r.distanceM <= NEARBY_RADIUS_M)).sort(byDist).slice(0, 60);
        case 'recent':
          return rows.sort((a, b) => (b.likedAt ?? '').localeCompare(a.likedAt ?? ''));
        case 'frequent':
        case 'visited':
          return rows.filter((r) => r.visits > 0).sort(byVisits).slice(0, 60);
        case 'liked':
          return rows.sort(byVisits);
        case 'area':
          return rows.sort(byDist).slice(0, 60);
      }
    },

    /** Tấm chi tiết v3.2: quán đang tặng mã (5b) hoặc địa điểm (5c). Vé "Quà riêng" (G08) không có ở đây. */
    async detail(ref: string, near?: LatLng | null): Promise<ExplorePlaceDetail | null> {
      const [view, r, shopMap] = await Promise.all([api.place(ref, near), resolve(ref), shops()]);
      if (!view || !r) return null;
      const now = db.now();
      const ticket = (s: Shop, c: CampaignPublic): ExploreDealTicket => {
        const offeringNow = inHours(c.hoursFrom, c.hoursTo, now);
        const svc = serviceFullLabel(c.providerId, c.vehicleClass);
        return {
          businessId: s.biz.id,
          campaignId: c.id,
          amount: c.amount,
          providerId: c.providerId,
          vehicleClass: c.vehicleClass,
          ruleText: `Khi điểm đến trong ${formatMeters(c.radiusM)} quanh quán`,
          offeringNow,
          statusText: offeringNow ? `Đang tặng, đến ${c.hoursTo}` : `Tặng ${c.hoursFrom}–${c.hoursTo}`,
          expiryText: `HSD ${formatDate(c.endsAt)}`,
          warnText: offeringNow ? null : `Bây giờ đặt xe tới đây chưa nhận được mã này. Quay lại sau ${c.hoursFrom}.`,
          a11yLabel: `Đặt xe tới quán: giảm ${formatVnd(c.amount)} ${svc}`,
        };
      };
      const own = r.biz ? shopMap.get(r.biz.id) : undefined;
      const dealTickets = own ? [...own.camps].sort((a, b) => b.amount - a.amount).map((c) => ticket(own, c)) : [];
      let nearbyTicket: ExploreNearbyTicket | null = null;
      if (!own && view.nearbyDeal) {
        const s = shopMap.get(view.nearbyDeal.businessId);
        const c = s?.camps.find((x) => x.id === view.nearbyDeal!.campaignId);
        if (s && c) {
          nearbyTicket = {
            ...ticket(s, c),
            shopName: s.biz.name,
            shopRef: `biz:${s.biz.id}`,
            shopObj3d: placeObject3D(s.biz.category),
            note: `Nơi này nằm trong vùng tặng mã của quán, ${view.nearbyDeal.distanceText}`,
          };
        }
      }
      const tone = view.tone;
      const firstFrom = own ? [...own.camps].sort((a, b) => minutesOf(a.hoursFrom) - minutesOf(b.hoursFrom))[0]?.hoursFrom : undefined;
      const anyNow = dealTickets.some((t) => t.offeringNow);
      const likeCount = view.likeCount;
      return {
        ...view,
        obj3d: exploreObject3D(tone),
        tileTone: exploreTileTone(tone, !!own),
        isDeal: !!own,
        infoText: [view.kindLabel, view.address].filter(Boolean).join(' · '),
        openText: openNowText(r.biz ? r.biz.openHours : r.openingHours, now),
        visitChip: view.visits > 0 ? `Bạn đã đến ${formatNumber(view.visits)} lần` : 'Chưa đến',
        dealHeading: !own || anyNow ? 'Quán đang tặng' : `Quán tặng mã từ ${firstFrom ?? ''}`,
        dealTickets,
        nearbyTicket,
        distanceShort: near ? formatMeters(roundMeters(distanceM(near, r))) : '',
        likersA11y:
          likeCount <= 0
            ? 'Chưa ai thích nơi này'
            : view.liked
              ? likeCount === 1
                ? `Xem người thích ${r.name}: chỉ có bạn`
                : `Xem bạn và ${formatNumber(likeCount - 1)} người khác thích ${r.name}`
              : `Xem ${formatNumber(likeCount)} người thích ${r.name}`,
      };
    },

    async settings(): Promise<ExploreSettings> {
      const uid = db.currentUserId();
      const c = uid ? await db.get('consents', uid) : null;
      return { tracking: !!c?.exploreTracking, publicLikes: !!c?.publicLikes };
    },

    /** Lưu lựa chọn (ghi khám phá / hiện tên khi thích) kèm thời điểm, để có bằng chứng đồng ý. */
    async updateSettings(patch: Partial<ExploreSettings>): Promise<ExploreSettings> {
      const uid = me();
      const row: { exploreTracking?: boolean; publicLikes?: boolean; updatedAt: string } = { updatedAt: db.now().toISOString() };
      if (patch.tracking !== undefined) row.exploreTracking = patch.tracking;
      if (patch.publicLikes !== undefined) row.publicLikes = patch.publicLikes;
      const cur = await db.get('consents', uid);
      if (cur) await db.update('consents', uid, row);
      else await db.insert('consents', { userId: uid, location: true, shareData: false, personalized: false, ...row });
      return api.settings();
    },

    /** Tên đã che của chính mình (hiện ở phần cài đặt "Hiện tên tôi…"). */
    async myMaskedName(): Promise<string> {
      const uid = db.currentUserId();
      const p = uid ? await db.get('profiles', uid) : null;
      return maskName(p?.displayName ?? '');
    },
  };
  return api;
}

export type ExploreService = ReturnType<typeof createExploreService>;

/** Giờ mở cửa của quán: "07:00–22:00" (mọi ngày) hoặc "T2–T6 07:00–22:00 · T7 … · CN …". */
function bizHours(h: { weekdays: string; saturday: string; sunday: string } | null | undefined): string {
  if (!h) return '';
  if (h.weekdays === h.saturday && h.saturday === h.sunday) return h.weekdays ? `Hằng ngày ${h.weekdays}` : '';
  return [`T2–T6 ${h.weekdays}`, `T7 ${h.saturday}`, `CN ${h.sunday}`].join(' · ');
}

/** Bỏ dấu, chữ thường — để tìm tên địa điểm. */
function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}
