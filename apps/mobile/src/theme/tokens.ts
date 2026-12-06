/**
 * Token giao diện app Frego — hướng A "Sáng, bo mềm" (trang "Nền tảng: màu, chữ, bo góc, icon").
 * Mọi màu, cỡ chữ, bo góc, bóng đổ trong app lấy từ đây; không viết mã màu rời trong màn hình.
 *
 * v3.2 (05/12/2026): đối chiếu `docs/design/v32/v32.css` và bảng V32-ThanhPhan trên canvas. Tên cũ của v3 vẫn giữ
 * (đánh dấu @deprecated khi đã có tên v3.2 thay thế) để 24 màn v3 còn chạy; các màn chuyển dần sang tên mới theo đợt.
 */
import type { TextStyle, ViewStyle } from 'react-native';
import { brand, placeTone, type PoiKind } from '@frego/core';

export const colors = {
  /** Nền trang (v3.2: #F4F5FA theo canvas; v3 là #F5F6FA). Cũng là màu khuyết vé `.tk-n`. */
  bg: '#F4F5FA',
  /** Bề mặt thẻ */
  surface: '#FFFFFF',
  /** Nền phụ, ô nhập */
  surfaceAlt: '#F1F2F8',
  /** Rãnh tab */
  track: '#E9EBF3',
  /** Chữ chính */
  ink: '#14152B',
  /** Chữ phụ */
  ink2: '#4A4E66',
  /** Chữ mờ */
  muted: '#62677E',
  /** Đường kẻ */
  line: '#E8EAF2',
  /** Thanh kéo của tấm trượt */
  handle: '#C9CDD8',
  /** Màu chính */
  primary: brand.colors.primary,
  /** Màu chính đậm (nhấn, hover) */
  primaryDeep: brand.colors.primaryDeep,
  /** Nền màu chính nhạt */
  primarySoft: brand.colors.primarySoft,
  /** Chữ trên màu chính */
  onPrimarySoft: '#DCDBFF',
  /** Nền ưu đãi */
  deal: brand.colors.deal,
  /** Chữ ưu đãi */
  dealInk: brand.colors.dealInk,
  /** Huy hiệu số */
  badge: '#C2410C',
  /** v3.2 mảnh pháo giấy màu cam (V32-DiemThuong `.dt-cf`); chỉ trang trí, không dùng cho chữ */
  confetti: '#F26522',
  /** Công tắc tắt */
  toggleOff: '#8A8FA6',
  /** Icon đồng hồ giờ cao điểm */
  amber: '#7A4B00',
  white: '#FFFFFF',
  /** Nền khung thông báo đẩy */
  pushBg: '#E9EBF3',

  /* ── Bổ sung từ trang "Thành phần UI" ── */
  /** Viền nét đứt / viền nhãn "Tài trợ" (nút dashed, ô thêm, nhãn outline) */
  dash: '#8E92A6',
  /** Vạch ngăn tiền tố trong ô nhập (+84) */
  fieldDivider: '#DADDE8',
  /** Đường răng cưa trên vé voucher */
  ticketDash: '#E8B48F',
  /** Lớp phủ tối sau tấm trượt dạng hộp thoại */
  scrim: 'rgba(20,21,43,0.50)',
  /** Thanh tiến độ trên nền màu chính (rãnh) */
  onPrimaryTrack: 'rgba(255,255,255,0.28)',
  /** Khối giữ chỗ (skeleton) sau hộp thoại */
  skeleton: '#E2E5EF',
  /** Vòng trang trí nhạt trên nền màu chính nhạt (màn chào mừng) */
  primarySoft2: '#E3E2FF',
  /** Báo giá: rẻ hơn */
  good: '#13884A',
  goodSoft: '#E3F5EA',
  /** Báo giá: đắt hơn */
  bad: '#D63A3A',
  badSoft: '#FDECEC',
  /** Vùng bán kính quanh quán trên bản đồ nhỏ */
  areaFill: 'rgba(194,65,12,0.10)',

  /** Ảnh bìa mặc định Trang chủ v3 "Sài Gòn tím" (khi quản trị chưa đặt ảnh) */
  coverSkyTop: '#4442DC',
  coverSkyBottom: '#2C2AA8',
  coverGlow: '#7C7AF6',
  coverRing: '#5250E0',
  coverBack: '#4B49DE',
  coverTower: '#5856E6',
  coverTowerLine: '#6E6CF0',
  coverTower2: '#5452E4',
  coverFront: '#605EEA',
  coverWindow: '#8A88F5',
  coverRoadTop: '#2A2898',
  coverRoadBottom: '#1F1E7C',
  coverCarGlass: '#C9D4F2',
  /** Lớp phủ tối trên ảnh bìa do quản trị tải lên (độ mờ do quản trị chọn) */
  coverOverlay: '#14152B',

  /** Banner trang chủ: hai vòng trang trí và thẻ nghiêng phía sau */
  bannerCircle1: '#4B49E0',
  bannerCircle2: '#5A58EA',

  /** Màu thân xe theo hãng (minh họa xe) */
  providerGrab: '#02B150',
  providerBe: '#FFD21F',
  providerGsm: '#00B8D9',
  providerOther: '#5B59E6',
  /** Chi tiết minh họa xe */
  vehicleDark: '#23263F',
  vehicleHub: '#D9DCE6',
  vehicleGlass: '#DCE3F5',
  vehicleHeadlight: '#FFD27A',
  vehicleTaillight: '#FF8A65',
  vehicleShadow: 'rgba(20,21,43,0.10)',

  /** Ô vuông ngành của quán (logo nhãn hàng) */
  catCafe: '#6B4226',
  catBook: '#2D5A88',
  catGym: '#1F6B5C',
  catCake: '#A8522A',
  catBowl: '#B4442B',
  catTea: '#2F6B4F',

  /** Bản đồ minh họa */
  mapBg: '#EEF1F6',
  mapWater: '#D3E4F7',
  mapPark: '#D9EEDF',
  mapBlock: '#E2E6EF',
  /** Vùng tặng mã quanh quán trên bản đồ thật (màu chính, trong suốt) */
  mapZoneFill: 'rgba(61,59,212,0.12)',
  mapZoneStroke: 'rgba(61,59,212,0.55)',
  /** Vòng 1 km tìm quán quanh điểm đến (kiểu thongtincty) */
  mapNearbyFill: 'rgba(61,59,212,0.08)',
  mapNearbyStroke: 'rgba(61,59,212,0.70)',
  /** Chấm "Vị trí của bạn" */
  mapUser: '#10B981',
  /** Bong bóng cụm ghim (kiểu leaflet.markercluster: viền xanh lá nhạt, lõi xanh lá) */
  mapClusterOuter: 'rgba(181,226,140,0.75)',
  mapClusterInner: 'rgba(110,204,57,0.85)',
  /**
   * Icon loại địa điểm trên bản đồ Khám phá, kiểu Google: chấm màu có icon trắng (chủ sản phẩm 06/12/2026, DECISIONS #34).
   * Tên địa điểm không còn cùng màu: xám `mapPoiBaseText` (DECISIONS #38). Dùng qua `mapPoiColor`.
   */
  mapPoiFood: '#C2410C',
  mapPoiCafe: '#A0522D',
  mapPoiShop: '#1565C0',
  mapPoiPark: '#1E7B34',
  mapPoiCulture: '#0F766E',
  mapPoiStation: '#3949AB',
  mapPoiOther: '#5F6368',
  /**
   * Nền bản đồ Khám phá bản web, tô lại kiểu Apple Maps (chủ sản phẩm 06/12/2026, DECISIONS #35): đất be ấm, nhà be
   * viền mảnh, công viên xanh lá, nước xanh dương nhạt, đường trắng viền be. Chữ tên đường đạt 4.5:1 trên đất và đường;
   * chữ tên sông, hồ đạt 4.5:1 trên màu nước. Bản đồ chuyến và màn chọn điểm vẫn dùng Positron.
   */
  mapExploreLand: '#F6F4EF',
  mapExploreBuilding: '#ECE9E2',
  mapExploreBuildingLine: '#DEDAD1',
  mapExplorePark: '#D4ECC7',
  mapExploreWood: '#DDEFD2',
  mapExploreWater: '#AFD6F3',
  mapExploreRoad: '#FFFFFF',
  mapExploreRoadCasing: '#E3DFD6',
  mapExplorePath: '#FBFAF7',
  mapExploreRoadLabel: '#6F6B65',
  mapExploreWaterLabel: '#2D5A85',
  /**
   * Địa điểm có sẵn của nền bản đồ Khám phá (bản web): một màu xám cho chấm và chữ; lưu (thả tim) thì thành ghim Frego
   * (chủ sản phẩm 06/12/2026, DECISIONS #35). Chấm đạt 3:1 (hình), chữ đạt 4.5:1 trên đất `mapExploreLand`.
   * Từ DECISIONS #38 cũng là màu tên ghim Frego chưa thích (10 px nét thường).
   */
  mapPoiBaseDot: '#80868B',
  mapPoiBaseText: '#5F6368',

  /* ── v3.2 (v32.css, V32-ThanhPhan) ── */
  /** Viền thẻ nổi `.e1` (nhạt hơn `line`; thẻ `.e0` vẫn dùng `line`) */
  lineSoft: '#EEF0F5',
  /** Viền thẻ thông báo chưa đọc (V32-ThongBao: thẻ `.e1` viền tím nhạt) */
  lineUnread: '#CFCDF7',
  /** Thẻ tím `.hero`: đầu dải màu 140° (giữa là `primary` ở 52%, cuối là `primaryDeep`) */
  heroFrom: '#4B49E0',
  /** Chữ nhãn và chữ phụ trên thẻ tím `.hero` (t-label, t-sub) */
  onHero: '#E3E2FF',
  /** Chip `c-good` (Rẻ nhất…): nền và chữ, 6,8:1 */
  goodBg: '#DCFCE7',
  goodInk: '#166534',
  /** Chữ lỗi trên nền `badSoft` (`.st-err`), 5,9:1 */
  errInk: '#B42318',
  /** Cuống vé quán, nhãn hàng tặng (`stub-deal`): dải 165° và nét đứt ngăn cuống; chữ dùng `dealInk` */
  stubDealFrom: '#FFF6EF',
  stubDealTo: '#FFE6D3',
  stubDealDash: '#F2C9AA',
  /** Cuống vé Frego tặng (`stub-brand`): dải 165° và nét đứt ngăn cuống; chữ dùng `primaryDeep` */
  stubBrandFrom: '#F4F3FF',
  stubBrandTo: '#E3E1FF',
  stubBrandDash: '#CFCDF7',
  /** Lớp phủ tối sau tấm trượt dạng hộp thoại v3.1/v3.2 (nhạt hơn `scrim` của v3) */
  scrimSoft: 'rgba(20,21,43,0.32)',
  /** Chấm điểm đón (V32-TrangChu, V32-TimKiem, V32-ChonDiemDonBanDo): viền xanh và quầng nhạt. Chỉ trang trí, không dùng cho chữ. */
  pickupDot: '#2563EB',
  pickupRing: '#DBE7FF',
  /** Dải màu đầu thẻ quán theo ngành (V32-TrangChu `band`, V32-BanDoChuyen). Dùng qua `categoryBand`. */
  bandCafe: '#FFE9D6',
  bandBook: '#E4ECFF',
  bandBowl: '#FFF1C7',
  /** Nền mờ trắng 14% trên thẻ tím (dòng lỗi chép ở V32-MoApp `.ma-err`). */
  onHeroSoft: 'rgba(255,255,255,0.14)',
} as const;

/**
 * Dải màu đầu thẻ quán theo ngành (bảng V32-TrangChu: Cà phê Mây #FFE9D6, Nhà sách Gió #E4ECFF, Phòng tập Nhịp #DCFCE7,
 * Quán bún #FFF1C7, Tiệm bánh #ECEBFF). Trà chưa có trên bảng: tạm dùng xanh như phòng tập. Ngành khác: tông chip theo nhóm.
 */
export const categoryBand: Record<'cafe' | 'book' | 'gym' | 'bowl' | 'cake' | 'tea', string> = {
  cafe: colors.bandCafe,
  book: colors.bandBook,
  gym: colors.goodBg,
  bowl: colors.bandBowl,
  cake: colors.primarySoft,
  tea: colors.goodBg,
};

/** Màu icon loại của ghim Frego chưa thích trên bản đồ Khám phá, theo `PoiKind` (lớp tên nền bản web dùng một màu xám). */
export const mapPoiColor: Record<PoiKind, string> = {
  food: colors.mapPoiFood,
  cafe: colors.mapPoiCafe,
  shop: colors.mapPoiShop,
  park: colors.mapPoiPark,
  museum: colors.mapPoiCulture,
  culture: colors.mapPoiCulture,
  station: colors.mapPoiStation,
  other: colors.mapPoiOther,
};

export const radius = {
  /**
   * Thẻ (UI v3: 16, phẳng hơn).
   * @deprecated v3.2 tách hai cỡ: `row` (16, hàng và danh sách `.e0`) và `panel` (20, thẻ nội dung `.e1`).
   */
  card: 16,
  /** Khối, ô nhập, nút */
  block: 16,
  /** Phần tử nhỏ */
  small: 12,
  /** Nhãn, viên */
  pill: 999,
  /**
   * Tấm trượt trên bản đồ (UI v3: 24).
   * @deprecated v3.2 dùng `sheetTop` (28, góc trên).
   */
  sheet: 24,

  /* ── v3.2 ── */
  /** Hàng, danh sách `.e0`, ô chọn (`sel-on`/`sel-off`), ô xe, hộp lỗi `.st-err` */
  row: 16,
  /** Thẻ nội dung `.e1`, thẻ vé `.tk`, cuống vé */
  panel: 20,
  /** Thẻ nổi bật (`.hero`, tối đa 1 mỗi màn) */
  feature: 24,
  /** Tấm trượt: hai góc trên */
  sheetTop: 28,
  /** Nút `.btn` (48) */
  button: 16,
  /** Nút nhỏ `.btn-sm` (44) */
  buttonSm: 14,
  /** Chip trạng thái `.chip` (cao 28) */
  chip: 14,
  /** Chip lọc `.fchip` (cao 44) */
  fchip: 22,
  /** Khối chờ `.st-skel`, logo hãng gắn góc ô xe */
  skel: 8,
} as const;

/** Khoảng cách (bước 4). v3.2: lề màn 16–20, giữa các thẻ 12, đệm thẻ 16; khối trống `.st-empty` đệm 28. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32 } as const;

/** Bóng đổ (RN 0.88 hỗ trợ boxShadow dạng chuỗi CSS trên iOS, Android, web). */
export const shadow = {
  /**
   * UI v3: thẻ phẳng, viền 1px `line` + bóng rất nhẹ.
   * @deprecated v3.2 dùng `e1` (thẻ nội dung nổi) hoặc không bóng (`.e0`, xem `elevation`).
   */
  card: '0 1px 2px rgba(20,21,43,0.04)',
  /** v3.2 `.e1`: thẻ trắng nổi nhẹ (kèm viền 1px `lineSoft`) */
  e1: '0 1px 2px rgba(20,21,43,0.05), 0 12px 24px -14px rgba(20,21,43,0.22)',
  /** v3.2 `.hero`: thẻ tím nổi bật */
  hero: '0 18px 32px -18px rgba(20,21,43,0.55)',
  /** v3.2 ô xe "vtile" (nền trắng, xe 3D) */
  vtile: '0 4px 12px -6px rgba(20,21,43,0.28)',
  /** v3.2 logo hãng 24 đè góc trên trái ô xe */
  vtileLogo: '0 2px 6px rgba(20,21,43,0.20)',
  /** v3.1/v3.2 tấm trượt, bóng hướng lên */
  sheetUp: '0 -10px 32px -12px rgba(20,21,43,0.22)',
  bottomBar: '0 -10px 28px -16px rgba(41,43,120,0.30)',
  sheet: '0 -10px 30px -12px rgba(20,21,43,0.25)',
  float: '0 2px 8px rgba(20,21,43,0.16)',
  /** Nút/viên trắng nổi nhẹ (Button white, Pill mặc định) */
  raised: '0 1px 2px rgba(20,21,43,0.06), 0 6px 14px -8px rgba(41,43,120,0.30)',
  /** Nút quay lại nổi trên bản đồ */
  floatButton: '0 4px 14px rgba(20,21,43,0.18)',
  /** Ô đang chọn trong tab phân đoạn */
  segment: '0 1px 3px rgba(20,21,43,0.12)',
  /** Núm công tắc */
  knob: '0 1px 3px rgba(20,21,43,0.25)',
  /** Lỗ đục trên cuống vé quà chào mừng (V32-QuaChaoMung `.hole`) */
  hole: 'inset 0 1px 2px rgba(20,21,43,0.25)',
  /** Logo hãng gắn góc ô minh họa xe */
  logoBadge: '0 2px 6px rgba(20,21,43,0.18)',
  /** Nhãn điểm đi/đến trên bản đồ */
  mapLabel: '0 4px 12px rgba(20,21,43,0.16)',
  /** Vé nghiêng trên banner */
  bannerTicket: '0 10px 22px rgba(10,10,40,0.28)',
  /** Vé minh họa ở màn chào mừng */
  illoTicket: '0 10px 22px -10px rgba(41,43,120,0.35)',
  /** Thẻ giá minh họa (nền màu chính) ở màn chào mừng */
  illoPrimary: '0 14px 26px -12px rgba(41,43,120,0.6)',
  /** v3.2 nút tròn Khám phá trên NavBar (V32-ThanhDieuHuong): màu `primary` độ mờ .6 */
  navFab: '0 8px 18px -6px rgba(61,59,212,0.6)',
  /** v3.2 toast nền `ink` (V32-GanVoucher, V32-RuBanDaGui) */
  toast: '0 12px 24px -12px rgba(20,21,43,0.55)',
  /** v3.2 ghim cuống vé quán trên bản đồ chuyến (V32-BanDoChuyen `.bd-pf`) */
  mapPin: '0 6px 14px -6px rgba(20,21,43,0.40)',
  /** v3.2 ghim quán đang chọn (V32-BanDoChuyen `.bd-pin[aria-pressed=true] .bd-pf`): bóng màu `dealInk` */
  mapPinOn: '0 8px 18px -6px rgba(154,52,18,0.55)',
  /** v3.2 ghim giữa màn chọn trên bản đồ (V32-ChonDiemDonBanDo, V32-ChonTrenBanDo `.bd-pw` drop-shadow) */
  pickPin: '0 8px 9px rgba(20,21,43,0.30)',
  /** v3.2 ghim đang nhấc khi kéo bản đồ (V32-ChonDiemDonBanDo `pinShadow` lúc kéo) */
  pickPinLifted: '0 18px 12px rgba(20,21,43,0.26)',
  /** v3.2 vé mini trên thẻ tím Chào mừng (V32-ChaoMung `.cm-mt`) */
  miniTicket: '0 1px 2px rgba(20,21,43,0.08), 0 12px 22px -12px rgba(20,21,43,0.45)',
} as const;

export type FontWeight = 400 | 500 | 600 | 700 | 800;

/** Một kiểu chữ trong thang. `letterSpacing` tính bằng px (em của canvas × cỡ chữ). */
export interface TypeStyle {
  readonly fontSize: number;
  readonly weight: FontWeight;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  /** Màu mặc định của kiểu (VD `.t-sub` là `ink2`); không có thì `ink`. */
  readonly color?: string;
  /** Chữ số đều độ rộng (tabular-nums), cho mã và số. */
  readonly tabular?: boolean;
}

/**
 * Thang chữ v3.2 (GC-01, `v32.css` + V32-ThanhPhan). Đậm 800 chỉ cho tiêu đề lớn, giá, mã; 700 tiêu đề; 600 nhãn.
 * Chữ thân không nhỏ hơn 13; chỉ `label` (và badge đếm) được 12.
 */
export const typeScale = {
  /** `.t-hero` 36/46 · 800 · −0.02em: tiêu đề lớn nhất (Trang chủ "Đi đâu đây?") */
  hero: { fontSize: 36, weight: 800, lineHeight: 46, letterSpacing: -0.72 },
  /** `.t-display` 30/38 · 800 · −0.02em: tiêu đề lớn trên nền tím, màn chào */
  display: { fontSize: 30, weight: 800, lineHeight: 38, letterSpacing: -0.6 },
  /** `.t-tab` 26/34 · 800 · −0.018em: tiêu đề màn tab (h1) */
  tab: { fontSize: 26, weight: 800, lineHeight: 34, letterSpacing: -0.47 },
  /** `.t-screen` 20/28 · 700 · −0.015em: tiêu đề màn con, tiêu đề tấm trượt */
  screen: { fontSize: 20, weight: 700, lineHeight: 28, letterSpacing: -0.3 },
  /** `.t-sec` 18/24 · 700 · −0.01em: tiêu đề mục */
  sec: { fontSize: 18, weight: 700, lineHeight: 24, letterSpacing: -0.18 },
  /** `.t-card` 15/22 · 700: tên thẻ, tên hàng */
  card: { fontSize: 15, weight: 700, lineHeight: 22, letterSpacing: 0 },
  /** `.t-body` 15/22 · 400: thân bài */
  body: { fontSize: 15, weight: 400, lineHeight: 22, letterSpacing: 0 },
  /** `.t-meta` 14/20 · 600: link, chữ nút nhỏ, chip lọc `.fchip` */
  meta: { fontSize: 14, weight: 600, lineHeight: 20, letterSpacing: 0 },
  /** `.t-sub` 13/20 · 400 · màu `ink2`: chữ phụ */
  sub: { fontSize: 13, weight: 400, lineHeight: 20, letterSpacing: 0, color: colors.ink2 },
  /** `.t-label` 12/16 · 600 · +0.01em: nhãn, chip trạng thái `.chip` */
  label: { fontSize: 12, weight: 600, lineHeight: 16, letterSpacing: 0.12 },
  /** `.t-code` 28/36 · 800 · +0.08em · số đều: mã voucher (dùng `<Code>`) */
  code: { fontSize: 28, weight: 800, lineHeight: 36, letterSpacing: 2.24, tabular: true },
  /** `.t-code-sm` 22/28 · 800 · +0.06em · số đều: mã voucher khi chật */
  codeSm: { fontSize: 22, weight: 800, lineHeight: 28, letterSpacing: 1.32, tabular: true },
  /** Chữ nút `.btn` 15 · 700 */
  button: { fontSize: 15, weight: 700, lineHeight: 20, letterSpacing: 0 },
  /** Chữ nút nhỏ `.btn-sm` 14 · 700 */
  buttonSm: { fontSize: 14, weight: 700, lineHeight: 20, letterSpacing: 0 },
} as const satisfies Record<string, TypeStyle>;

/**
 * Thang chữ dùng cho `<T variant>`: thang v3.2 cộng các tên cũ của v3 (trỏ sang kiểu v3.2 tương ứng).
 * Lưu ý: `display`, `sub`, `label` giữ tên nhưng đã đổi số theo v3.2 (30/38; 13/20 màu ink2; 12/16 · 600).
 */
export const type = {
  ...typeScale,
  /** @deprecated v3 (26/32). Dùng `tab` (`.t-tab` 26/34). */
  tabTitle: typeScale.tab,
  /** @deprecated v3 (20/26 · 800). Dùng `screen` (`.t-screen` 20/28 · 700). */
  screenTitle: typeScale.screen,
  /** @deprecated v3 (17/22 · 800). Dùng `sec` (`.t-sec` 18/24 · 700). */
  section: typeScale.sec,
  /** @deprecated v3 (15/20). Dùng `card` (`.t-card` 15/22). */
  itemTitle: typeScale.card,
  /** @deprecated v3 (17/22 · 800). Tiền dùng `<Price size="row">` (`.p-row`). */
  amount: { fontSize: 17, weight: 800, lineHeight: 22, letterSpacing: -0.17, tabular: true },
} as const satisfies Record<string, TypeStyle>;

export type TypeVariant = keyof typeof type;

/** Cỡ giá v3.2 (GC-02): luôn 800, số đều độ rộng; chữ "đ" nhỏ hơn (`.dd`, 700, tối thiểu 12). */
export interface PriceStyle {
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  /** Cỡ chữ "đ" (`.dd`) */
  readonly dd: number;
}

export const price = {
  /** `.p-hero` 32/40 · −0.02em · "đ" 20: giá chính của màn (thẻ tím, Mở app) */
  hero: { fontSize: 32, lineHeight: 40, letterSpacing: -0.64, dd: 20 },
  /** `.p-mid` 26/32 · −0.02em · "đ" 16 */
  mid: { fontSize: 26, lineHeight: 32, letterSpacing: -0.52, dd: 16 },
  /** `.p-card` 20/26 · −0.015em · "đ" 13: số tiền trong thẻ */
  card: { fontSize: 20, lineHeight: 26, letterSpacing: -0.3, dd: 13 },
  /** `.tk-stub .p-card` 18/24 · −0.015em · "đ" 12: số tiền trên cuống vé (rộng 108) */
  stub: { fontSize: 18, lineHeight: 24, letterSpacing: -0.27, dd: 12 },
  /** `.p-row` 17/22 · −0.01em · "đ" 12: giá trong hàng (So giá, Lịch sử) */
  row: { fontSize: 17, lineHeight: 22, letterSpacing: -0.17, dd: 12 },
} as const satisfies Record<string, PriceStyle>;

/** Độ đậm của số tiền, của chữ "đ" và của dấu "~" (`.ap`). */
export const priceWeight = { amount: 800, dd: 700, approx: 700 } as const satisfies Record<string, FontWeight>;

export type PriceSize = keyof typeof price;

/** Họ font theo độ đậm (React Native cần tên riêng cho mỗi độ đậm). */
export const fontFamily: Record<FontWeight, string> = {
  400: 'BeVietnamPro_400Regular',
  500: 'BeVietnamPro_500Medium',
  600: 'BeVietnamPro_600SemiBold',
  700: 'BeVietnamPro_700Bold',
  800: 'BeVietnamPro_800ExtraBold',
};

/** Vùng chạm tối thiểu. */
export const HIT = 44;

/**
 * Thời lượng hiệu ứng (ms).
 * - UI v3: `fast` nhấn, `base` hiện dần, `slow` tấm trượt, `stagger` trễ nối tiếp (v3.2 cấm stagger danh sách khi vào màn).
 * - v3.2 (GC-06, GC-10, bảng "Chuyển động" của V32-ThanhPhan): `press` 120 khi nhấn xuống, `fast` 180 khi nhả và đổi
 *   màu nền; `swap` 200 đổi giá có chiều; `fade` 150 là thứ duy nhất còn lại khi giảm chuyển động; `toast` 240.
 *   Khung chờ chỉ hiện khi chờ quá `skelDelay` và giữ ít nhất `skelMin`. Đường cong: `easeOut`.
 */
export const motion = {
  fast: 180,
  base: 420,
  slow: 550,
  stagger: 70,
  press: 120,
  swap: 200,
  fade: 150,
  toast: 240,
  skelDelay: 300,
  skelMin: 400,
  /** cubic-bezier(.23,1,.32,1); không dùng ease-in */
  easeOut: [0.23, 1, 0.32, 1],
} as const;

/** Mức co khi nhấn (GC-06): nút .97; hàng, thẻ rộng hết bề ngang .985; thanh điều hướng không co. */
export const press = { button: 0.97, row: 0.985, nav: 1 } as const;

/** Khung thiết kế: 390 × 844, lề trang 20. */
export const layout = { gutter: 20, topInset: 56, headerTop: 48 } as const;

/* ───────────────────────── Token thành phần v3.2 ───────────────────────── */

/** Icon nét (GC-08): 16 trong chip và dòng chữ; 20 trong hàng và nút; 24 ở nút tròn 44 và thanh điều hướng. Nét 2, đầu tròn. */
export const iconSize = { sm: 16, md: 20, lg: 24, stroke: 2 } as const;

/** Lớp nền thẻ: `.e0` viền, không bóng (hàng, danh sách bấm được); `.e1` nổi nhẹ (thẻ nội dung). */
export const elevation = {
  e0: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  e1: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.lineSoft, boxShadow: shadow.e1 },
} as const satisfies Record<string, ViewStyle>;

/** Thẻ tím `.hero`: dải 140°, ba điểm màu; chữ trắng, nhãn và chữ phụ `onHero`. */
export const gradient = {
  hero: { colors: [colors.heroFrom, colors.primary, colors.primaryDeep], locations: [0, 0.52, 1], angle: 140 },
  stubDeal: { colors: [colors.stubDealFrom, colors.stubDealTo], locations: [0, 1], angle: 165 },
  stubBrand: { colors: [colors.stubBrandFrom, colors.stubBrandTo], locations: [0, 1], angle: 165 },
} as const;

/** Trạng thái chọn (GC-05): ô hoặc hàng chọn được. Chọn: viền 2 `primary`, nền `primarySoft`; chưa chọn: viền 2 `line`, nền trắng. */
export const sel = {
  on: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft },
  off: { borderWidth: 2, borderColor: colors.line, backgroundColor: colors.surface },
} as const satisfies Record<string, ViewStyle>;

/** Chip lọc, tab dạng viên `.fchip` (GC-05): cao 44, bo 22, chữ `meta` 14/20/600; bật thì nền `ink` chữ trắng. */
export const fchip = {
  minHeight: HIT,
  paddingHorizontal: 14,
  radius: radius.fchip,
  borderWidth: 1,
  gap: 6,
  on: { backgroundColor: colors.ink, borderColor: colors.ink, color: colors.white },
  off: { backgroundColor: colors.surface, borderColor: colors.line, color: colors.ink },
} as const;

/** Chip trạng thái `.chip` (không bấm): cao 28 (24 trong thẻ), chữ `label` 12/16/600, bốn tông. */
export const chip = {
  height: 28,
  heightSm: 24,
  paddingHorizontal: 10,
  paddingHorizontalSm: 8,
  radius: radius.chip,
  gap: 4,
  tone: {
    good: { backgroundColor: colors.goodBg, color: colors.goodInk },
    deal: { backgroundColor: colors.deal, color: colors.dealInk },
    brand: { backgroundColor: colors.primarySoft, color: colors.primary },
    neu: { backgroundColor: colors.surfaceAlt, color: colors.ink2 },
  },
} as const;

/**
 * Nút (GC-04): mỗi màn tối đa một nút `primary` (tím đặc) ở vùng ngón cái.
 * `secondary` = `.btn-2` (6,45:1); `outline` = `.btn-o` (viền trong 1,5); `onHero` = nút trắng trên thẻ tím.
 * Cao 48 (`.btn`), 44 (`.btn-sm`); cặp Chỉ đường / Đặt xe cao 56 (quyết định 26).
 */
export const button = {
  height: 48,
  heightSm: 44,
  heightPair: 56,
  paddingHorizontal: 20,
  paddingHorizontalSm: 16,
  radius: radius.button,
  radiusSm: radius.buttonSm,
  gap: 8,
  outlineWidth: 1.5,
  primary: { backgroundColor: colors.primary, color: colors.white },
  secondary: { backgroundColor: colors.primarySoft, color: colors.primary },
  outline: { backgroundColor: colors.surface, color: colors.primary, borderColor: colors.primary },
  /** Nút tắt (bảng ghi "Cần duyệt") */
  disabled: { backgroundColor: colors.line, color: colors.muted },
  onHero: { backgroundColor: colors.white, color: colors.primary },
} as const;

/** Mẫu trạng thái dùng chung (GC-09): khung chờ tĩnh (không shimmer), trống, lỗi nội tuyến. */
export const st = {
  skel: { backgroundColor: colors.skeleton, radius: radius.skel },
  err: {
    backgroundColor: colors.badSoft,
    color: colors.errInk,
    radius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  /** `gapCard`: khối trống nhỏ trong thẻ `.e1` (V32-ThanhPhan, V32-DiemDon, V32-ThemDiaDiem, V32-TimKiem, `.kp-empty`: gap 6). */
  empty: { gap: 8, gapCard: 6, paddingVertical: space[7], paddingHorizontal: space[4], objectSize: 56 },
} as const;

/**
 * Vòng focus hai lớp (GC-03, chỉ có ý nghĩa trên web và bàn phím): viền 2 `primaryDeep` cách 2, lót trắng 4 (từ 9:1).
 * Trên thẻ tím đảo màu (`onHero`).
 */
export const focus = {
  width: 2,
  offset: 2,
  haloWidth: 4,
  ring: colors.primaryDeep,
  halo: colors.white,
  onHero: { ring: colors.white, halo: colors.primaryDeep },
} as const;

/** Thẻ vé `.tk` (cuống + 2 khuyết bán nguyệt 18×9 + thân). Cuống tím: Frego tặng; cam: quán, nhãn hàng tặng. */
export const ticket = {
  radius: radius.panel,
  stubWidth: 108,
  stubPaddingVertical: 12,
  stubPaddingHorizontal: 6,
  stubGap: 4,
  dashWidth: 2,
  notchWidth: 18,
  notchHeight: 9,
  bodyPadding: { top: 14, right: 14, bottom: 14, left: 16 },
  bodyGap: 6,
  /** Vật 3D trên cuống */
  objectSize: 56,
  deal: { color: colors.dealInk, dashColor: colors.stubDealDash },
  brand: { color: colors.primaryDeep, dashColor: colors.stubBrandDash },
} as const;

/** Ô xe "vtile": nền trắng nổi 58×56 lệch (6,6) trong khung 64×62, xe 44; logo hãng 24 đè góc trên trái. */
export const vtile = {
  width: 64,
  height: 62,
  inset: 6,
  radius: radius.row,
  vehicle: 44,
  logo: 24,
  logoRadius: radius.skel,
  logoBorder: 2,
} as const;

/** Chữ chỉ dành cho trình đọc màn hình trên web (lớp `.sr32` của canvas). Chỉ dùng khi `Platform.OS === 'web'`. */
export const srOnly = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  borderWidth: 0,
} as const satisfies TextStyle;

/** Màu dải đầu thẻ quán theo ngành: `categoryBand` nếu có, không thì nền chip theo tông nhóm (`placeTone`). */
export function categoryBandColor(category: string | null | undefined): string {
  if (category && category in categoryBand) return categoryBand[category as keyof typeof categoryBand];
  return chip.tone[placeTone(category as Parameters<typeof placeTone>[0])].backgroundColor;
}
