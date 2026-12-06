/**
 * Dịch vụ Quản trị Frego — nhóm "Tiền, dữ liệu, hệ thống": tiền và đối soát (QT 7), điểm và mã Frego (QT 8),
 * thông báo (QT 9), bảng giá ước tính (QT 10), đối tác (QT 11), hỗ trợ và nhật ký (QT 12).
 * Chạy trên Db bất kỳ (DEMO hoặc Supabase; RLS cho quản trị viên đọc toàn bộ, kế toán giữ bảng tiền).
 * Mọi chuỗi hiển thị (tiền, ngày, nhãn trạng thái) được tính ở đây; trang web chỉ dàn trang.
 *
 * Số liệu cả nền tảng theo tháng (đã trừ ví, đối soát hãng, điểm cộng, lượt gửi tin…) đọc từ bảng `stats`
 * (scope "platform", job hằng đêm gộp); số liệu có đủ dòng gốc (nạp tiền, trừ ví, hóa đơn, mã Frego, bảng giá,
 * yêu cầu hỗ trợ, nhật ký) tính trực tiếp nên đổi ngay khi quản trị viên thao tác.
 */
import { brand } from '../brand';
import { HOME_COVER_RULES, POINTS_RULES, PROVIDERS, PROVIDER_ORDER, SERVICES, VEHICLE_ORDER, serviceFullLabel, serviceKey, serviceShortLabel } from '../catalog';
import type { Db } from '../db/types';
import type { StatRow } from '../db/schema';
import { formatDate, formatDateTime, formatDayMonth, formatDiscount, formatKm, formatNumber, formatPercent, formatTime, formatVnd, formatVndRange, maskName, maskPhone, MINUS, parseVnd, vnParts } from '../format';
import { estimateRoute } from '../geo';
import { estimateFare, isPeak } from '../pricing';
import { POI_KIND_LABEL } from './explore';
import type {
  AdminRole,
  AppBanner,
  AuditLog,
  Broadcast,
  Business,
  FareTable,
  FregoCode,
  NotificationPrefs,
  Partner,
  PartnerKind,
  Poi,
  PoiKind,
  ProviderId,
  ReferralStatus,
  RegionId,
  ShopPhotoStatus,
  SupportTicket,
  VehicleClass,
  WalletTransaction,
} from '../types';

/* ───────────────────────── Cấu hình nghiệp vụ của nhóm (chưa có cột/bảng riêng) ───────────────────────── */

/** Tin ưu đãi chung soạn tay: tối đa mỗi tuần (thứ Hai – Chủ nhật, giờ VN). */
export const PROMO_BROADCASTS_PER_WEEK = 2;
/** Giới hạn điểm báo giá mỗi người mỗi ngày; vượt thì giữ lại để kiểm tra. */
export const POINTS_DAILY_CAP = 300;
/** Báo số tiền chỉ được điểm khi lệch không quá tỷ lệ này so với ước tính. */
export const AMOUNT_REPORT_MAX_DEVIATION = 0.3;
/** Yêu cầu xóa dữ liệu phải xong trong số ngày này (hạn ghi ở support_tickets.dueAt). */
export const DATA_DELETION_DAYS = 30;
/** Chuyến thử ở form bảng giá (QT 10): cùng tuyến mẫu của app. */
export const FARE_TEST_TRIP = { fromPlaceId: 'landmark81', toPlaceId: 'ben-thanh' } as const;

export const REGION_ORDER: RegionId[] = ['hcm', 'hn'];
export const REGION_LABEL: Record<RegionId, string> = { hcm: 'TP.HCM', hn: 'Hà Nội' };

export const ADMIN_ROLE_ORDER: AdminRole[] = ['ops', 'accounting', 'support'];
export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = { ops: 'Vận hành', accounting: 'Kế toán', support: 'Hỗ trợ' };
/** Phạm vi quyền theo RLS (is_admin): vận hành làm được mọi việc, kế toán giữ bảng tiền, hỗ trợ giữ yêu cầu và điểm. */
export const ADMIN_ROLE_SCOPE: Record<AdminRole, string> = {
  ops: 'Duyệt, khóa, xem người dùng',
  accounting: 'Tiền, hóa đơn',
  support: 'Yêu cầu, điểm',
};
/** Tên người thao tác ghi vào nhật ký (giống các RPC trong db/memory.ts và supabase/migrations). */
const ACTOR_NAME: Record<AdminRole, string> = { ops: 'Vận hành Frego', accounting: 'Kế toán', support: 'Hỗ trợ' };

/**
 * Quan hệ với từng hãng xe (QT 11). Chưa có cột trong bảng partners nên ghi ở đây:
 * hợp đồng, link mở màn đặt xe có chính thức không, hãng có gửi báo cáo đối soát hằng ngày không.
 */
export const PROVIDER_PARTNERSHIP: Record<ProviderId, { contract: 'signed' | 'negotiating' | 'none'; officialDeepLink: boolean; dailyRecon: boolean }> = {
  grab: { contract: 'negotiating', officialDeepLink: false, dailyRecon: true },
  be: { contract: 'none', officialDeepLink: false, dailyRecon: true },
  gsm: { contract: 'none', officialDeepLink: false, dailyRecon: false },
};

export type NotifPrefKey = keyof Omit<NotificationPrefs, 'userId' | 'quiet'>;

/** Loại tin khớp mục Cài đặt thông báo trong app (thứ tự như app). */
export const NOTIFICATION_TYPES: { key: NotifPrefKey; title: string; trigger: string; mode: 'auto' | 'manual' }[] = [
  { key: 'gift', title: 'Voucher tặng riêng', trigger: 'Doanh nghiệp tặng mã cho người hay đến gần quán', mode: 'auto' },
  { key: 'card', title: 'Mã mới hợp thẻ, ví', trigger: 'Kho mã có mã mới khớp thẻ, ví người dùng đã lưu', mode: 'auto' },
  { key: 'expire', title: 'Voucher sắp hết hạn', trigger: 'Còn 3 ngày, mã vẫn nằm trong Ví', mode: 'auto' },
  { key: 'report', title: 'Nhắc báo giá sau chuyến', trigger: 'Sau khi mở app hãng kèm mã', mode: 'auto' },
  { key: 'points', title: 'Điểm thưởng', trigger: 'Được cộng điểm hoặc đủ điểm đổi quà', mode: 'auto' },
  {
    key: 'promo',
    title: 'Ưu đãi chung của hãng',
    trigger: `Frego soạn tay, tối đa ${PROMO_BROADCASTS_PER_WEEK} tin mỗi tuần, mặc định tắt`,
    mode: 'manual',
  },
];

/** Nhóm nhận tin soạn tay: khóa = cột của notification_prefs. */
export const BROADCAST_AUDIENCES: Partial<Record<NotifPrefKey, string>> = { promo: 'Người bật tin ưu đãi chung' };

/* ───────────────────────── Kiểu dữ liệu màn hình ───────────────────────── */

/** Màu nhãn trạng thái (trùng tên tone của <Status> trên web). */
export type OpsTone = 'green' | 'amber' | 'grey' | 'red' | 'blue' | 'orange';

export interface OpsStat {
  label: string;
  value: string;
  sub: string;
  /** "+36%" so với tháng trước, rỗng nếu không có số tháng trước. */
  delta: string;
  deltaTone: 'good' | 'bad' | 'neutral';
}

export interface OpsLabel {
  text: string;
  tone: OpsTone;
}

/* QT 7 */

export interface TopupRowView {
  id: string;
  businessId: string;
  businessName: string;
  /** "21/11 16:20" */
  timeText: string;
  /** Nội dung chuyển khoản "FREGO CPM1024" */
  reference: string;
  amountText: string;
  status: WalletTransaction['status'];
  label: OpsLabel;
}

export interface DeductionRowView {
  id: string;
  businessName: string;
  codesText: string;
  discountText: string;
  feeText: string;
  totalText: string;
  label: OpsLabel;
}

export interface ReconRowView {
  providerId: ProviderId;
  name: string;
  recordedText: string;
  confirmedText: string;
  diffText: string;
  diffBad: boolean;
  payableText: string;
  label: OpsLabel;
}

export interface InvoiceRowView {
  id: string;
  businessName: string;
  /** "Tháng 11/2026" */
  periodText: string;
  amountText: string;
  sendTo: string;
  label: OpsLabel;
}

export interface MoneyView {
  stats: { walletHeld: OpsStat; deducted: OpsStat; serviceFee: OpsStat; pendingTopups: OpsStat };
  topups: TopupRowView[];
  /** Nạp tiền đang chờ khớp, theo thứ tự trong bảng (mỗi dòng có nút "Khớp …" riêng). */
  pendingTopups: { id: string; businessName: string; amountText: string; reference: string; timeText: string }[];
  deductions: {
    /** "22/11": ngày chạy trừ ví gần nhất */
    runDayText: string;
    /** "21/11": ngày mã được dùng */
    usedDayText: string;
    rows: DeductionRowView[];
    /** Dòng tóm tắt lần chạy (WebQtThanhToan "Lần chạy 22/11 00:05 · 5 doanh nghiệp · 957.000đ · 1 lỗi"); null khi chưa chạy. */
    summary: {
      runText: string;
      businessCountText: string;
      totalText: string;
      errorCount: number;
      /** "Tiệm nail Xinh · ví không đủ" cho mỗi dòng lỗi. */
      errorNotes: string[];
    } | null;
  };
  recon: { rows: ReconRowView[]; note: string };
  invoices: InvoiceRowView[];
}

/* QT 8 */

export interface PointsRuleView {
  key: 'tap' | 'amount' | 'receipt' | 'daily_cap';
  title: string;
  pointsText: string;
  condition: string;
  /** Dòng phụ dưới điều kiện (WebQtDiemThuong: "Biên nhận email" khi chưa bật). */
  conditionSub?: string;
  usesText: string;
  label: OpsLabel;
}

export interface RewardRowView {
  id: string;
  providerId: ProviderId;
  title: string;
  costText: string;
  redeemedText: string;
  spendText: string;
  label: OpsLabel;
  /** Quà đang cho đổi (công tắc WebQtDiemThuong). */
  active: boolean;
}

export interface FregoCodeRowView {
  id: string;
  code: string;
  kind: FregoCode['kind'];
  active: boolean;
  providerId: ProviderId;
  /** "Be xe máy · −10.000đ" */
  offerText: string;
  /** Mô tả ngắn: "Quà chào mừng" */
  title: string;
  /** "30 ngày từ lúc nhận" */
  validityText: string;
  usedText: string;
  costText: string;
  label: OpsLabel;
}

export interface PointsAdminView {
  stats: { awarded: OpsStat; redeemed: OpsStat; codesUsed: OpsStat; codesCost: OpsStat };
  rules: PointsRuleView[];
  /** "Điểm nhân 2 khi …" */
  multiplierNote: string;
  /** Cảnh báo báo giá trùng (kèm ví dụ người bị giữ điểm nếu có). */
  fraudNote: string;
  rewards: RewardRowView[];
  codes: FregoCodeRowView[];
  /** Khối "Quà chào mừng" (WebQtDiemThuong): suất đã phát của mã chào mừng đang chạy; null nếu không có hay không giới hạn suất. */
  welcome: {
    id: string;
    code: string;
    providerId: ProviderId;
    /** "Be xe máy · −20.000đ" */
    offerText: string;
    validDays: number;
    issued: number;
    quota: number;
    issuedText: string;
    quotaText: string;
    leftText: string;
    /** 0–100, làm tròn. */
    percent: number;
    /** Còn dưới WELCOME_LOW_LEFT suất. */
    low: boolean;
  } | null;
}

/** Quà chào mừng còn dưới số suất này thì báo "Sắp hết" (WebQtDiemThuong). */
export const WELCOME_LOW_LEFT = 10;

/* QT 8 · Giới thiệu bạn bè */

export interface ReferralRowView {
  id: string;
  /** "Minh Anh · 0909 ••• 123" */
  referrerText: string;
  refereeText: string;
  /** "Nhập mã 20/11/2026" */
  createdText: string;
  status: ReferralStatus;
  label: OpsLabel;
  note: string | null;
}

export interface ReferralAdminView {
  stats: { rewarded: OpsStat; points: OpsStat; pending: OpsStat; held: OpsStat };
  /** Lượt "giữ lại để kiểm tra" (Duyệt / Từ chối) */
  held: ReferralRowView[];
  /** 20 lượt mới nhất */
  recent: ReferralRowView[];
  rulesText: string;
}

/* QT 13 · Ảnh bìa app */

export interface HomeCoverRowView {
  id: string;
  title: string;
  imageUrl: string;
  storagePath: string | null;
  startsAt: string;
  endsAt: string;
  overlay: number;
  status: AppBanner['status'];
  /** "28/11 00:00 – 30/11/2026 23:59" */
  windowText: string;
  /** "Đức Thịnh · vận hành" */
  editorText: string;
  /** Đang hiện trong app lúc này */
  live: boolean;
  label: OpsLabel;
}

export interface HomeCoverInput {
  id?: string;
  title: string;
  /** ISO hoặc "dd/mm/yyyy hh:mm" (giờ VN) */
  startsAt: string;
  endsAt: string;
  overlay: number;
  status: AppBanner['status'];
  imageUrl?: string;
  storagePath?: string;
}

/* Ảnh tại quán (hàng chờ duyệt) */

export type ShopPhotoFilter = 'pending' | 'all';

export interface ShopPhotoRowView {
  id: string;
  /** URL ký (1 giờ); null nếu không lấy được */
  imageUrl: string | null;
  shopName: string;
  shopAddress: string;
  /** "Minh A. · 0909 ••• 123" (che bớt) */
  userText: string;
  /** "Cách quán 20 m" */
  distanceText: string;
  /** "22/11/2026 17:58" */
  takenText: string;
  /** "Landmark 81 → Chợ Bến Thành · 22/11 17:40" */
  tripText: string;
  submittedText: string;
  status: ShopPhotoStatus;
  label: OpsLabel;
  rejectReason: string | null;
  /** "Đức Thịnh · 22/11/2026 18:30" */
  reviewedText: string | null;
}

export interface ShopPhotoQueueView {
  pendingCount: number;
  rows: ShopPhotoRowView[];
}

export interface CreateFregoCodeInput {
  code: string;
  providerId: string;
  vehicleClass: string;
  amount: string | number;
  title: string;
  validDays: string | number;
  active: boolean;
}

/* QT 9 */

export interface NotificationTypeRowView {
  key: NotifPrefKey;
  title: string;
  trigger: string;
  sentText: string;
  openText: string;
  offText: string;
  label: OpsLabel;
}

export interface NotificationsAdminView {
  types: NotificationTypeRowView[];
  /** "Giờ yên lặng 22:00 – 7:00 …" */
  quietNote: string;
  weekly: { limit: number; used: number; remaining: number; label: OpsLabel };
  audience: { key: NotifPrefKey; label: string; count: number; countText: string };
  /** Bản nháp gần nhất (mở sẵn trong khung soạn tin). */
  draft: { id: string; title: string; body: string; sendAtText: string } | null;
  /** Tin đã hẹn, chưa gửi. */
  scheduled: { id: string; title: string; whenText: string; recipientsText: string }[];
  /** Giờ gửi (ISO) của tin ưu đãi chung đã hẹn hoặc đã gửi: ô "Gửi lúc" tính số tin còn lại của tuần (broadcastWeekHelp). */
  promoSendTimes: string[];
  /** Bảng "Tin đã soạn" (WebQtThongBao): tin ưu đãi chung đã hẹn hoặc đã gửi, theo giờ gửi. */
  composed: {
    id: string;
    title: string;
    label: OpsLabel;
    /** "22/11 09:00" */
    whenText: string;
    /** Đã gửi: "4.087"; hẹn gửi: "ước tính 4.100". */
    recipientsText: string;
    /** Hẹn gửi, chưa tới giờ → còn hủy hẹn được. */
    scheduled: boolean;
  }[];
}

export interface BroadcastInput {
  id?: string | null;
  title: string;
  body: string;
  /** "28/11 17:30" hoặc "28/11/2026 17:30" */
  sendAt: string;
}

/* QT 10 */

export interface FareRowView {
  id: string;
  providerId: ProviderId;
  label: string;
  openText: string;
  perKmText: string;
  perMinText: string;
  peakText: string;
  accuracyText: string;
  /** Chưa bật ước tính: "chưa có" xám ở cột Mở cửa, "—" ở các cột số. */
  muted: boolean;
  status: OpsLabel;
}

export interface FareTestTrip {
  /** "Landmark 81 → Chợ Bến Thành" */
  title: string;
  km: number;
  minutes: number;
  /** "5,8 km, 20 phút" */
  distanceText: string;
  /** Thời điểm tính (ISO): cùng giờ app đang tính lúc này. */
  at: string;
  peak: boolean;
}

export interface FareEditView {
  table: FareTable;
  label: string;
  /** "Be xe máy · TP.HCM" */
  title: string;
  /** "Cập nhật 18/11 từ 1.410 báo giá" */
  sub: string;
  /** Giá app đang hiện cho chuyến thử (trước khi trừ mã), null nếu chưa bật. */
  currentText: string | null;
  canEnable: boolean;
  enableHelp: string;
}

export interface FareAdminView {
  region: RegionId;
  regions: { key: RegionId; label: string; count: string }[];
  rows: FareRowView[];
  selectedIndex: number;
  selected: FareEditView | null;
  test: FareTestTrip | null;
  /** "Green SM bật ước tính khi đủ 30 báo giá …" */
  note: string | null;
  minReports: number;
}

export interface FareTableInput {
  openFare: string | number;
  perKm: string | number;
  perMin: string | number;
  peakFactor: string | number;
  enabled: boolean;
}

/* QT 11 */

export interface ProviderPartnerRowView {
  id: ProviderId;
  name: string;
  prefill: { text: string; sub: string };
  sponsor: OpsLabel;
  usage: { text: string; sub: string };
  contract: OpsLabel;
}

export interface PaymentPartnerRowView {
  id: string;
  name: string;
  kindText: string;
  purpose: string;
  /** Dòng phụ dưới "Dùng để", VD Gmail chưa bật: "Chưa bật, cần cấu hình Gmail". */
  purposeSub: string | null;
  linkedText: string;
  /** true khi chưa bật nên số người liên kết hiện "—" mờ. */
  linkedMuted: boolean;
  inApp: OpsLabel;
}

/** Ưu đãi chung của hãng (WebQtDoiTac): ai cũng được, không cần mã. Hiện đọc từ `PROVIDERS[p].autoPromo` (ghi cứng trong catalog, G12/M7). */
export interface ProviderPromoRowView {
  providerId: ProviderId;
  name: string;
  offerText: string;
  sub: string;
  untilText: string;
  sourceText: string;
  sourceUrl: string | null;
  status: OpsLabel;
}

export interface PartnersAdminView {
  providers: ProviderPartnerRowView[];
  promos: ProviderPromoRowView[];
  payments: PaymentPartnerRowView[];
}

export interface AddPartnerInput {
  kind: string;
  name: string;
  description: string;
}

/* QT 12 */

export type TicketFilter = 'all' | 'open' | 'done';

export interface TicketRowView {
  id: string;
  /** "#1042" */
  number: string;
  subject: string;
  /** "#1042 · hạn 21/12/2026" */
  sub: string;
  requester: string;
  requesterKindText: string;
  topic: OpsLabel;
  timeText: string;
  status: SupportTicket['status'];
  label: OpsLabel;
}

export interface TicketMessageView {
  id: string;
  author: string;
  /** "Người dùng", "Doanh nghiệp", "Frego" */
  kindText: string;
  fromFrego: boolean;
  timeText: string;
  body: string;
}

export interface TicketDetailView extends TicketRowView {
  createdText: string;
  dueText: string | null;
  /** Lời người gửi và các trả lời, cũ trước mới sau. */
  messages: TicketMessageView[];
}

export interface SupportView {
  filter: TicketFilter;
  counts: Record<TicketFilter, number>;
  rows: TicketRowView[];
  selected: TicketDetailView | null;
  log: { id: string; time: string; actor: string; action: string }[];
  roles: { role: AdminRole; label: string; countText: string; scope: string }[];
}

/* ───────────────────────── Hàm trợ giúp ───────────────────────── */

/**
 * Điểm cộng trong tháng từ số lượt áp dụng từng quy tắc (stats points_rule_uses): tap × 10 + amount × 50 + receipt × 50,
 * cộng "nodata_bonus" (phần điểm thêm khi nhân đôi ở nơi chưa có ước tính). null khi chưa có số lượt.
 */
export function pointsFromRuleUses(uses: Map<string, number>): number | null {
  if (!uses.has('tap') && !uses.has('amount') && !uses.has('receipt')) return null;
  return (
    (uses.get('tap') ?? 0) * POINTS_RULES.tap +
    (uses.get('amount') ?? 0) * POINTS_RULES.amount +
    (uses.get('receipt') ?? 0) * POINTS_RULES.receipt +
    (uses.get('nodata_bonus') ?? 0)
  );
}

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Chỉ số ngày theo giờ VN. */
const vnDay = (d: Date | string | number) => Math.floor((new Date(d).getTime() + VN_OFFSET_MS) / DAY_MS);
/** 00:00 giờ VN của một chỉ số ngày. */
const vnDayStart = (day: number) => new Date(day * DAY_MS - VN_OFFSET_MS);
/** Chỉ số ngày thứ Hai của tuần chứa d. */
const weekStartDay = (d: Date | string | number) => vnDay(d) - ((vnParts(d).weekday + 6) % 7);

const monthKey = (d: Date | string | number) => {
  const p = vnParts(d);
  return `${p.year}-${pad(p.month)}`;
};
const prevMonthKey = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`;
};
/** "2026-11" → "Tháng 11/2026" */
const monthText = (key: string) => {
  const [y, m] = key.split('-');
  return `Tháng ${m}/${y}`;
};
/** "2026-11" → "01/12" (ngày xuất hóa đơn: đầu tháng sau). */
const firstOfNextMonth = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return `01/${pad(m === 12 ? 1 : m + 1)}${m === 12 ? `/${y + 1}` : ''}`;
};

/** +36% / −5% so với kỳ trước. */
function deltaOf(cur: number | null, prev: number | null): Pick<OpsStat, 'delta' | 'deltaTone'> {
  if (cur === null || !prev) return { delta: '', deltaTone: 'neutral' };
  const pct = Math.round((cur / prev - 1) * 100);
  if (pct === 0) return { delta: '0%', deltaTone: 'neutral' };
  return { delta: `${pct > 0 ? '+' : MINUS}${Math.abs(pct)}%`, deltaTone: pct > 0 ? 'good' : 'bad' };
}

const stat = (label: string, value: string, sub: string, d: Pick<OpsStat, 'delta' | 'deltaTone'> = { delta: '', deltaTone: 'neutral' }): OpsStat => ({
  label,
  value,
  sub,
  ...d,
});

/** "10 phút trước", "1 giờ trước", "hôm qua", "2 ngày trước", rồi ngày. */
function ago(input: string, now: Date): string {
  const min = Math.floor((now.getTime() - new Date(input).getTime()) / 60_000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return `${min} phút trước`;
  const days = vnDay(now) - vnDay(input);
  if (days <= 0) return `${Math.floor(min / 60)} giờ trước`;
  if (days === 1) return 'hôm qua';
  if (days < 7) return `${days} ngày trước`;
  return formatDate(input);
}

/** "1.15" → "1,15" */
const decimalText = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
/** "07:00" → "7:00" */
const shortClock = (hhmm: string) => hhmm.replace(/^0(\d)/, '$1');
const clockMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Số mã trong ghi chú trừ ví do job tạo (bảng wallet_transactions chưa có cột số mã). */
const codesInNote = (note: string): number | null => {
  // Cổng doanh nghiệp ghi "Mã được dùng ngày 21/11 · 19 mã Grab ô tô"; job cũ ghi "Trừ 17 mã ngày 21/11".
  const m = /(\d+)\s*mã/.exec(note);
  return m ? Number(m[1]) : null;
};

const collator = (a: string, b: string) => a.localeCompare(b, 'vi');

function toInt(v: string | number, field: string): number {
  const n = typeof v === 'number' ? v : parseVnd(String(v));
  if (n === null || !Number.isFinite(n)) throw new Error(`${field}: nhập số.`);
  return Math.round(n);
}

function toDecimal(v: string | number, field: string): number {
  const n = typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.'));
  if (!Number.isFinite(n)) throw new Error(`${field}: nhập số, VD 1,15.`);
  return n;
}

/** Bỏ dấu: dùng để tạo id đối tác. */
function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Đọc "28/11 17:30" (năm mặc định theo hiện tại) hoặc "28/11/2026 17:30" → Date (giờ VN). */
export function parseSendAt(input: string, now: Date): Date | null {
  const m = /^\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s+(\d{1,2})[:hg](\d{2})\s*$/.exec(input);
  if (!m) return null;
  const [day, month, hour, minute] = [Number(m[1]), Number(m[2]), Number(m[4]), Number(m[5])];
  if (hour > 23 || minute > 59) return null;
  const build = (year: number) => new Date(Date.UTC(year, month - 1, day, hour, minute) - VN_OFFSET_MS);
  const thisYear = vnParts(now).year;
  let d = build(m[3] ? Number(m[3]) : thisYear);
  // Không ghi năm và ngày đã qua hơn một tháng → hiểu là năm sau (VD gõ 02/01 vào cuối tháng 12).
  if (!m[3] && d.getTime() < now.getTime() - 31 * DAY_MS) d = build(thisYear + 1);
  const p = vnParts(d);
  if (p.day !== day || p.month !== month) return null;
  return d;
}

/**
 * Dòng gợi ý dưới ô "Gửi lúc" (WebQtThongBao): "Tuần sau, còn 2 tin". Đếm tin ưu đãi chung đã hẹn hoặc đã gửi
 * (`sendTimes`) trong tuần (thứ Hai – Chủ nhật, giờ VN) của giờ gửi `at`, so với PROMO_BROADCASTS_PER_WEEK.
 */
export function broadcastWeekHelp(at: Date, now: Date, sendTimes: readonly string[]): string {
  const week = weekStartDay(at);
  const diff = Math.round((week - weekStartDay(now)) / 7);
  const name =
    diff === 0
      ? 'Tuần này'
      : diff === 1
        ? 'Tuần sau'
        : `Tuần ${formatDayMonth(vnDayStart(week))} – ${formatDayMonth(vnDayStart(week + 6))}`;
  const used = sendTimes.filter((t) => weekStartDay(t) === week).length;
  const left = Math.max(0, PROMO_BROADCASTS_PER_WEEK - used);
  return left > 0 ? `${name}, còn ${left} tin` : `${name} đã đủ ${PROMO_BROADCASTS_PER_WEEK} tin, chọn tuần khác`;
}

/** Giờ yên lặng: tin rơi vào khung này chuyển sang giờ kết thúc (7:00) — cùng ngày nếu sau nửa đêm, hôm sau nếu trước nửa đêm. */
export function shiftOutOfQuietHours(at: Date): { at: Date; shifted: boolean } {
  const from = clockMinutes(brand.quietHours.from);
  const to = clockMinutes(brand.quietHours.to);
  const p = vnParts(at);
  const m = p.hour * 60 + p.minute;
  const inQuiet = from > to ? m >= from || m < to : m >= from && m < to;
  if (!inQuiet) return { at, shifted: false };
  const day = vnDay(at) + (from > to && m >= from ? 1 : 0);
  return { at: new Date(vnDayStart(day).getTime() + to * 60_000), shifted: true };
}

/* ───────────────────────── Dịch vụ ───────────────────────── */

/** "28/11/2026 00:00" (giờ VN) hoặc ISO → Date; không đọc được → null. */
export function parseCoverDateTime(input: string): Date | null {
  const t = String(input ?? '').trim();
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2})[:hg](\d{2}))?$/.exec(t);
  if (m) {
    const [day, month, year, hour, minute] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4] ?? 0), Number(m[5] ?? 0)];
    const d = new Date(Date.UTC(year, month - 1, day, hour, minute) - VN_OFFSET_MS);
    const p = vnParts(d);
    if (p.day !== day || p.month !== month || hour > 23 || minute > 59) return null;
    return d;
  }
  if (!/^\d{4}-\d{2}-\d{2}T/.test(t)) return null;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Khoảng giờ hiện ảnh bìa: "28/11 00:00 – 30/11/2026 23:59" (khác năm: ghi đủ năm cả hai đầu). */
function coverWindowText(startsAt: string, endsAt: string): string {
  const sameYear = vnParts(startsAt).year === vnParts(endsAt).year;
  const start = sameYear ? `${formatDayMonth(startsAt)} ${formatTime(startsAt)}` : formatDateTime(startsAt);
  return `${start} – ${formatDateTime(endsAt)}`;
}

/** Tương phản chữ trắng trên nền có độ chói tương đối L (WCAG): (1 + 0,05) / (L + 0,05). */
export function whiteTextContrast(luminance: number): number {
  return 1.05 / (Math.max(0, Math.min(1, luminance)) + 0.05);
}

/** Độ chói tương đối (WCAG) của màu sRGB 0–255. */
export function relativeLuminance(r: number, g: number, b: number): number {
  const ch = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

/**
 * Tương phản chữ trắng trên ảnh bìa sau lớp phủ: màu trung bình nửa trái của ảnh (r, g, b) trộn với #14152B theo độ phủ.
 * Trang QT 13 lấy màu trung bình bằng canvas rồi gọi hàm này; dưới 4,5:1 thì không cho "Lưu và hẹn hiện".
 */
export function coverContrast(avg: { r: number; g: number; b: number }, overlay: number): number {
  const hex = HOME_COVER_RULES.overlayColor.replace('#', '');
  const o = { r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16) };
  const mix = (c: number, oc: number) => c * (1 - overlay) + oc * overlay;
  return whiteTextContrast(relativeLuminance(mix(avg.r, o.r), mix(avg.g, o.g), mix(avg.b, o.b)));
}

/**
 * Như coverContrast nhưng đo từng điểm ảnh (RGBA, VD từ canvas getImageData của nửa trái ảnh): trộn mỗi điểm với lớp
 * phủ rồi lấy độ chói trung bình. Không có điểm ảnh nào → null.
 */
export function coverContrastFromPixels(rgba: ArrayLike<number>, overlay: number): number | null {
  const hex = HOME_COVER_RULES.overlayColor.replace('#', '');
  const o = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  let sum = 0;
  let n = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const mix = (k: number) => (rgba[i + k] ?? 0) * (1 - overlay) + (o[k] ?? 0) * overlay;
    sum += relativeLuminance(mix(0), mix(1), mix(2));
    n++;
  }
  return n ? whiteTextContrast(sum / n) : null;
}

const REFERRAL_LABEL: Record<ReferralStatus, OpsLabel> = {
  pending: { text: 'Chờ chuyến đầu', tone: 'orange' },
  rewarded: { text: 'Đã thưởng', tone: 'green' },
  held: { text: 'Giữ để kiểm tra', tone: 'amber' },
  expired: { text: 'Hết hạn', tone: 'grey' },
  rejected: { text: 'Từ chối', tone: 'red' },
};

const SHOP_PHOTO_LABEL: Record<ShopPhotoStatus, OpsLabel> = {
  pending: { text: 'Chờ duyệt', tone: 'amber' },
  approved: { text: 'Đã duyệt', tone: 'green' },
  rejected: { text: 'Từ chối', tone: 'red' },
};

/* ───────────────────────── QT 14 · Địa điểm trên bản đồ (bảng pois) ───────────────────────── */
// Chỉ đọc. Thêm, sửa, ẩn chờ RPC ghi ở máy chủ (docs/plan.md, khối "QT 14 · Quản lý địa điểm", bước 1–4):
// bảng pois chưa có cột ẩn hay ngày sửa, nên mọi dòng đang hiện, tab "Đã ẩn" trống, không có nhãn "Sửa tay".

/** Số dòng mỗi trang của danh sách địa điểm. */
export const POI_ADMIN_PAGE_SIZE = 10;
/** Đọc tối đa ngần này dòng rồi lọc, tìm, chia trang trong JS (Supabase cắt mọi lần đọc ở 1000 dòng). */
export const POI_ADMIN_READ_CAP = 1000;
/** Thứ tự loại trong bộ lọc và ô chọn loại, cùng thứ tự bảng WebQtDiaDiem. */
export const POI_KIND_ORDER: PoiKind[] = ['food', 'cafe', 'shop', 'park', 'museum', 'culture', 'station', 'other'];
/** Tab trạng thái, theo giá trị trên URL (`?trang-thai=`). */
export type PoiAdminTab = 'tat-ca' | 'dang-hien' | 'da-an';
/** Ghim dời xa hơn chừng này thì cảnh báo: lượt "Đã đến" tính theo khoảng cách ≤ 80 m. */
export const POI_MOVE_WARN_M = 80;
/** Thêm nơi mới cách nơi có sẵn trong chừng này thì cảnh báo có thể trùng. */
export const POI_DUPLICATE_WARN_M = 100;

export interface PoiAdminRow {
  id: string;
  name: string;
  address: string;
  kind: PoiKind;
  kindLabel: string;
  district: string;
  /** "OpenStreetMap" | "Frego" */
  sourceLabel: string;
  likes: number;
  likesText: string;
  status: OpsLabel;
  /** Đã sửa tay (chưa có cột edited_at: luôn false). */
  edited: boolean;
}

export interface PoiAdminDetail extends PoiAdminRow {
  openingHours: string;
  lat: number;
  lng: number;
  source: Poi['source'];
  osmId: string | null;
  hidden: boolean;
  /** "OpenStreetMap · node/123" | "Frego thêm" */
  sourceTag: string;
  /** "Toạ độ 10.7663, 106.6812 · Mã node/123" */
  coordText: string;
  /** "12 người đã lưu" | "Chưa ai lưu" */
  likesSummary: string;
  /** Câu trong hộp xác nhận ẩn về người đã lưu. */
  hideNote: string;
}

export interface PoiAdminView {
  tab: PoiAdminTab;
  tabs: { key: PoiAdminTab; label: string; count: number }[];
  query: string;
  kind: PoiKind | '';
  district: string;
  source: Poi['source'] | '';
  kinds: { value: PoiKind; label: string }[];
  districts: string[];
  sources: { value: Poi['source']; label: string }[];
  /** Có lọc hoặc tìm (để hiện "Bỏ lọc"). */
  filtered: boolean;
  rows: PoiAdminRow[];
  page: number;
  pageCount: number;
  /** Số dòng khớp bộ lọc. */
  total: number;
  /** "1–10 trong 21" | "" khi trống */
  rangeText: string;
  emptyText: string;
  /** Đọc chạm trần POI_ADMIN_READ_CAP: danh sách có thể thiếu. */
  capped: boolean;
  selected: PoiAdminDetail | null;
}

export interface PoiPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const POI_SOURCE_LABEL: Record<Poi['source'], string> = { osm: 'OpenStreetMap', frego: 'Frego' };
const POI_TAB_LABEL: Record<PoiAdminTab, string> = { 'tat-ca': 'Tất cả', 'dang-hien': 'Đang hiện', 'da-an': 'Đã ẩn' };

/** Bỏ dấu, chữ thường: so khớp ô tìm địa điểm. */
function foldPoiText(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
}

const coord = (n: number) => n.toFixed(4);

export function createAdminOpsService(db: Db) {
  const nowIso = () => db.now().toISOString();

  /** Số liệu tổng hợp cả nền tảng của các kỳ cho trước. */
  async function platformStats(periods: string[]) {
    const rows: StatRow[] = await db.list('stats', { where: { scope: 'platform' }, in: { period: periods } });
    const one = (metric: string, period: string, key = 'total'): number | null =>
      rows.find((r) => r.metric === metric && r.period === period && r.key === key)?.value ?? null;
    const byKey = (metric: string, period: string): Map<string, number> =>
      new Map(rows.filter((r) => r.metric === metric && r.period === period).map((r) => [r.key, r.value]));
    return { one, byKey };
  }

  async function businessMap(): Promise<Map<string, Business>> {
    const list = await db.list('businesses');
    return new Map(list.map((b) => [b.id, b]));
  }

  async function actor(): Promise<Pick<AuditLog, 'actorName' | 'actorRole'>> {
    const id = db.currentUserId();
    const p = id ? await db.get('profiles', id) : null;
    const role: AdminRole = p?.adminRole ?? 'ops';
    return { actorName: ACTOR_NAME[role], actorRole: role };
  }

  async function log(action: string) {
    await db.insert('audit_logs', { ...(await actor()), action, createdAt: nowIso() });
  }

  /** Số người nhận tin soạn tay: số tổng hợp (RLS không cho quản trị đọc từng cài đặt), không có thì đếm các dòng đọc được. */
  async function audienceSize(key: NotifPrefKey): Promise<number> {
    const { one } = await platformStats([monthKey(db.now())]);
    const agg = one('notif_opt_in', monthKey(db.now()), key);
    if (agg !== null) return agg;
    const prefs = await db.list('notification_prefs');
    return prefs.filter((p) => p[key]).length;
  }

  function fareLabel(t: Pick<FareTable, 'providerId' | 'vehicleClass'>) {
    return serviceFullLabel(t.providerId, t.vehicleClass);
  }

  async function testTrip(): Promise<FareTestTrip | null> {
    const [from, to] = await Promise.all([
      db.get('places', FARE_TEST_TRIP.fromPlaceId),
      db.get('places', FARE_TEST_TRIP.toPlaceId),
    ]);
    if (!from || !to) return null;
    const route = estimateRoute(from, to);
    const at = db.now();
    return {
      title: `${from.name} → ${to.name}`,
      km: route.km,
      minutes: route.minutes,
      distanceText: `${formatKm(route.km)}, ${route.minutes} phút`,
      at: at.toISOString(),
      peak: isPeak(at),
    };
  }

  function ticketNumber(t: SupportTicket) {
    const m = /(\d+)$/.exec(t.id);
    return `#${m ? m[1] : t.id.slice(0, 6).toUpperCase()}`;
  }

  const TOPIC: Record<SupportTicket['topic'], OpsLabel> = {
    code: { text: 'Mã', tone: 'orange' },
    billing: { text: 'Thanh toán', tone: 'blue' },
    data_delete: { text: 'Quyền riêng tư', tone: 'grey' },
    points: { text: 'Điểm', tone: 'blue' },
    other: { text: 'Khác', tone: 'grey' },
  };

  function ticketRow(t: SupportTicket, now: Date): TicketRowView {
    const number = ticketNumber(t);
    const label: OpsLabel =
      t.status === 'open'
        ? { text: 'Mới', tone: 'red' }
        : t.status === 'pending'
          ? { text: 'Đang xử lý', tone: 'amber' }
          : { text: t.topic === 'other' ? 'Đã trả lời' : 'Đã xong', tone: 'green' };
    return {
      id: t.id,
      number,
      subject: t.subject,
      sub: t.dueAt && t.status !== 'done' ? `${number} · hạn ${formatDate(t.dueAt)}` : number,
      requester: t.requesterName,
      requesterKindText: t.requesterKind === 'business' ? 'Doanh nghiệp' : 'Người dùng',
      topic: TOPIC[t.topic],
      timeText: ago(t.createdAt, now),
      status: t.status,
      label,
    };
  }

  const service = {
    db,

    /* ───────────── QT 7 · Tiền và đối soát ───────────── */

    async getMoney(): Promise<MoneyView> {
      const now = db.now();
      const cur = monthKey(now);
      const prev = prevMonthKey(cur);
      const [bizById, txs, invoices, partners, st] = await Promise.all([
        businessMap(),
        db.list('wallet_transactions', { order: { column: 'createdAt', ascending: false } }),
        db.list('invoices'),
        db.list('partners'),
        platformStats([cur, prev]),
      ]);
      const nameOf = (id: string) => bizById.get(id)?.name ?? 'Doanh nghiệp đã xóa';
      const fee = brand.serviceFeePerCode;

      // Ví đang giữ: số dư thật của doanh nghiệp đang hoạt động hoặc tạm khóa.
      const holding = [...bizById.values()].filter((b) => b.status === 'active' || b.status === 'locked');
      const held = holding.reduce((s, b) => s + b.walletBalance, 0);

      const deductedAgg = st.one('wallet_deducted', cur);
      const deductedLive = txs
        .filter((t) => t.kind === 'deduction' && t.status === 'done' && monthKey(t.createdAt) === cur)
        .reduce((s, t) => s + Math.abs(t.amount), 0);

      const recorded = st.byKey('recon_recorded', cur);
      const recordedPrev = st.byKey('recon_recorded', prev);
      const sum = (m: Map<string, number>) => [...m.values()].reduce((s, v) => s + v, 0);
      const codesUsed = sum(recorded);
      const codesUsedPrev = recordedPrev.size ? sum(recordedPrev) : null;

      const topupRows = txs.filter((t) => t.kind === 'topup');
      const pending = topupRows.filter((t) => t.status === 'pending');
      const pendingSum = pending.reduce((s, t) => s + t.amount, 0);

      const TOPUP_LABEL: Record<WalletTransaction['status'], OpsLabel> = {
        pending: { text: 'Chờ khớp', tone: 'amber' },
        done: { text: 'Đã cộng vào ví', tone: 'green' },
        failed: { text: 'Không khớp', tone: 'red' },
      };
      const topups: TopupRowView[] = topupRows.slice(0, 50).map((t) => ({
        id: t.id,
        businessId: t.businessId,
        businessName: nameOf(t.businessId),
        timeText: `${formatDayMonth(t.createdAt)} ${formatTime(t.createdAt)}`,
        reference: t.reference ?? '—',
        amountText: formatVnd(t.amount),
        status: t.status,
        label: TOPUP_LABEL[t.status],
      }));

      // Trừ ví: lần chạy gần nhất (00:05 mỗi ngày cho mã dùng hôm trước).
      const deductions = txs.filter((t) => t.kind === 'deduction');
      const runDay = deductions.length ? Math.max(...deductions.map((t) => vnDay(t.createdAt))) : vnDay(now);
      const runRows = deductions
        .filter((t) => vnDay(t.createdAt) === runDay)
        .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
      const deductionRows: DeductionRowView[] = runRows.map((t) => {
        const total = Math.abs(t.amount);
        const codes = codesInNote(t.note);
        const feeTotal = codes !== null ? codes * fee : null;
        const balance = bizById.get(t.businessId)?.walletBalance ?? 0;
        const label: OpsLabel =
          t.status === 'done'
            ? { text: `Đã trừ ${formatTime(t.createdAt)}`, tone: 'green' }
            : t.status === 'failed'
              ? { text: balance < total ? 'Ví không đủ, đã dừng' : 'Chưa trừ được', tone: 'red' }
              : { text: 'Chờ trừ', tone: 'amber' };
        return {
          id: t.id,
          businessName: nameOf(t.businessId),
          codesText: codes !== null ? formatNumber(codes) : '—',
          discountText: feeTotal !== null ? formatVnd(total - feeTotal) : '—',
          feeText: feeTotal !== null ? formatVnd(feeTotal) : '—',
          totalText: formatVnd(total),
          label,
        };
      });

      const failedRows = runRows.filter((t) => t.status === 'failed');
      const runAt = (runRows.find((t) => t.status === 'done') ?? runRows[0])?.createdAt;
      const deductionSummary: MoneyView['deductions']['summary'] = runRows.length
        ? {
            runText: `Lần chạy ${formatDayMonth(vnDayStart(runDay))}${runAt ? ` ${formatTime(runAt)}` : ''}`,
            businessCountText: `${formatNumber(new Set(runRows.map((t) => t.businessId)).size)} doanh nghiệp`,
            totalText: formatVnd(runRows.reduce((acc, t) => acc + Math.abs(t.amount), 0)),
            errorCount: failedRows.length,
            errorNotes: failedRows.map((t) => {
              const balance = bizById.get(t.businessId)?.walletBalance ?? 0;
              return `${nameOf(t.businessId)} · ${balance < Math.abs(t.amount) ? 'ví không đủ' : 'chưa trừ được'}`;
            }),
          }
        : null;

      // Đối soát hãng xe (số tổng hợp theo tháng).
      const confirmed = st.byKey('recon_confirmed', cur);
      const payable = st.byKey('recon_payable', cur);
      const reconRows: ReconRowView[] = PROVIDER_ORDER.filter((p) => recorded.has(p)).map((p) => {
        const rec = recorded.get(p) ?? 0;
        const conf = confirmed.get(p);
        const diff = conf === undefined ? null : rec - conf;
        const label: OpsLabel =
          diff === null
            ? { text: 'Chưa có số của hãng', tone: 'grey' }
            : diff === 0
              ? { text: 'Khớp', tone: 'green' }
              : { text: diff > 0 ? 'Chờ hãng kiểm tra' : 'Hãng ghi nhiều hơn', tone: 'amber' };
        return {
          providerId: p,
          name: PROVIDERS[p].name,
          recordedText: formatNumber(rec),
          confirmedText: conf === undefined ? '—' : formatNumber(conf),
          diffText: diff === null ? '—' : formatNumber(Math.abs(diff)),
          diffBad: diff !== null && diff !== 0,
          payableText: payable.has(p) ? formatVnd(payable.get(p)!) : '—',
          label,
        };
      });
      const monthNo = Number(cur.split('-')[1]);
      const anySigned = PROVIDER_ORDER.some(
        (p) => PROVIDER_PARTNERSHIP[p].contract === 'signed' || partners.some((x) => x.id === p && x.integration === 'live'),
      );
      const reconNote =
        `Tổng tiền giảm phải trả hãng tháng ${monthNo}: ${formatVnd(sum(payable))}.` +
        (anySigned ? '' : ' Hoa hồng từ hãng xe chưa có vì chưa ký hợp đồng.');

      const invoiceRows: InvoiceRowView[] = invoices
        .slice()
        .sort((a, b) => (a.month === b.month ? collator(nameOf(a.businessId), nameOf(b.businessId)) : a.month < b.month ? 1 : -1))
        .map((inv) => {
          const b = bizById.get(inv.businessId);
          return {
            id: inv.id,
            businessName: nameOf(inv.businessId),
            periodText: monthText(inv.month),
            amountText: formatVnd(inv.amount),
            sendTo: b?.invoiceEmail || b?.contactEmail || '—',
            label:
              inv.status === 'issued'
                ? { text: 'Đã gửi', tone: 'green' }
                : { text: `Xuất ngày ${firstOfNextMonth(inv.month)}`, tone: 'amber' },
          };
        });

      return {
        stats: {
          walletHeld: stat('Ví doanh nghiệp đang giữ', formatVnd(held), `tổng số dư của ${formatNumber(holding.length)} doanh nghiệp`),
          deducted: stat('Đã trừ ví tháng này', formatVnd(deductedAgg ?? deductedLive), 'giá trị giảm cộng phí dịch vụ'),
          serviceFee: stat(
            'Phí dịch vụ Frego',
            formatVnd(codesUsed * fee),
            `${formatNumber(codesUsed)} mã × ${formatVnd(fee)}`,
            deltaOf(codesUsed, codesUsedPrev),
          ),
          pendingTopups: stat('Nạp tiền chờ khớp', formatVnd(pendingSum), 'chuyển khoản chưa vào ví'),
        },
        topups,
        pendingTopups: pending.map((t) => ({
          id: t.id,
          businessName: nameOf(t.businessId),
          amountText: formatVnd(t.amount),
          // Nạp qua PayOS: webhook tự khớp; chỉ khớp tay khi PayOS đã báo có tiền mà webhook lỗi.
          reference: t.orderCode ? `PayOS · đơn ${t.orderCode}` : (t.reference ?? '—'),
          timeText: `${formatDayMonth(t.createdAt)} ${formatTime(t.createdAt)}`,
        })),
        deductions: {
          runDayText: formatDayMonth(vnDayStart(runDay)),
          usedDayText: formatDayMonth(vnDayStart(runDay - 1)),
          rows: deductionRows,
          summary: deductionSummary,
        },
        recon: { rows: reconRows, note: reconNote },
        invoices: invoiceRows,
      };
    },

    /** Khớp tiền nạp (RPC confirm_topup: đánh dấu xong + cộng vào ví doanh nghiệp). */
    async confirmTopup(transactionId: string): Promise<{ message: string; balanceText: string }> {
      const tx = await db.get('wallet_transactions', transactionId);
      if (!tx || tx.kind !== 'topup') throw new Error('Không tìm thấy giao dịch nạp tiền.');
      const b = await db.get('businesses', tx.businessId);
      const name = b?.name ?? 'doanh nghiệp';
      if (tx.status === 'done') throw new Error(`Giao dịch này đã được cộng vào ví ${name}.`);
      const { balance } = await db.rpc('confirm_topup', { transactionId });
      return { message: `Đã cộng ${formatVnd(tx.amount)} vào ví ${name}`, balanceText: formatVnd(balance) };
    },

    /* ───────────── QT 8 · Điểm và mã Frego ───────────── */

    async getPointsAdmin(): Promise<PointsAdminView> {
      const now = db.now();
      const cur = monthKey(now);
      const prev = prevMonthKey(cur);
      const [codes, rewards, fares, partners, profiles, st] = await Promise.all([
        db.list('frego_codes'),
        db.list('rewards', { order: { column: 'cost' } }),
        db.list('fare_tables'),
        db.list('partners'),
        db.list('profiles', { where: { status: 'locked' } }),
        platformStats([cur, prev]),
      ]);

      // Điểm cộng tháng này: tính từ CÙNG số liệu với bảng quy tắc (lượt áp dụng × điểm, cộng phần nhân đôi), để hai nơi
      // luôn khớp. Chưa có số lượt theo quy tắc thì dùng số tổng hợp, rồi tới sổ điểm (đọc được với quyền quản trị).
      const uses = st.byKey('points_rule_uses', cur);
      const usesPrev = st.byKey('points_rule_uses', prev);
      let awarded = pointsFromRuleUses(uses) ?? st.one('points_awarded', cur);
      if (awarded === null) {
        const ledger = await db.list('points_ledger');
        awarded = ledger.filter((e) => e.delta > 0 && monthKey(e.createdAt) === cur).reduce((s, e) => s + e.delta, 0);
      }
      const awardedPrev = pointsFromRuleUses(usesPrev) ?? st.one('points_awarded', prev);
      const reports = st.one('price_reports', cur);
      const redeemedByReward = st.byKey('reward_redeemed', cur);
      const redeemedCount = rewards.reduce((s, r) => s + (redeemedByReward.get(r.id) ?? 0), 0);
      const redeemedPoints = rewards.reduce((s, r) => s + (redeemedByReward.get(r.id) ?? 0) * r.cost, 0);
      // Lượt dùng mã Frego trong tháng (số tổng hợp theo mã); mã chưa có số tổng hợp thì lấy bộ đếm của mã.
      const usedByCode = st.byKey('frego_code_used', cur);
      const usedOf = (c: FregoCode) => usedByCode.get(c.id) ?? c.usedCount;
      const used = codes.reduce((s, c) => s + usedOf(c), 0);
      const cost = codes.reduce((s, c) => s + usedOf(c) * c.amount, 0);
      const budget = st.one('frego_code_budget', cur);
      const welcome = codes.find((c) => c.kind === 'welcome' && c.active);

      const usesText = (k: string, unit = '') => (uses.has(k) ? `${formatNumber(uses.get(k)!)}${unit}` : '—');
      const on: OpsLabel = { text: 'Đang bật', tone: 'green' };
      const emailPartner = partners.find((p) => p.kind === 'email');
      const gmail = emailPartner?.name ?? 'Gmail';
      // G21: biên nhận email chỉ chạy khi đã nối Gmail thật (đối tác email ở trạng thái 'live').
      const receiptOn = emailPartner?.integration === 'live';
      const rules: PointsRuleView[] = [
        {
          key: 'tap',
          title: 'Báo giá một chạm',
          pointsText: `+${POINTS_RULES.tap}`,
          condition: 'Chọn Rẻ hơn, Đúng khoảng hoặc Đắt hơn. Một lần mỗi chuyến đã dùng mã',
          usesText: usesText('tap'),
          label: on,
        },
        {
          key: 'amount',
          title: 'Nhập số tiền đã trả',
          pointsText: `+${POINTS_RULES.amount}`,
          condition: `Số tiền lệch không quá ${formatPercent(AMOUNT_REPORT_MAX_DEVIATION)} so với ước tính`,
          usesText: usesText('amount'),
          label: on,
        },
        {
          key: 'receipt',
          title: 'Biên nhận email',
          pointsText: `+${POINTS_RULES.receipt}`,
          condition: receiptOn ? `Tự đọc từ email của hãng, cần liên kết ${gmail}` : `Cần cấu hình ${gmail}`,
          conditionSub: receiptOn ? undefined : 'Tự đọc biên nhận từ email của hãng khi đã liên kết',
          usesText: usesText('receipt'),
          label: receiptOn ? on : { text: 'Chưa bật', tone: 'grey' },
        },
        {
          key: 'daily_cap',
          title: 'Giới hạn mỗi người',
          pointsText: formatNumber(POINTS_DAILY_CAP),
          condition: 'Tối đa mỗi ngày, vượt thì giữ lại để kiểm tra',
          usesText: usesText('daily_cap', ' người'),
          label: on,
        },
      ];

      const noData = PROVIDER_ORDER.filter((p) => !fares.some((f) => f.providerId === p && f.enabled)).map((p) => PROVIDERS[p].name);
      const multiplierNote =
        `Điểm nhân ${POINTS_RULES.noDataMultiplier} khi báo giá cho hãng, loại xe chưa có ước tính giá` +
        (noData.length ? ` (hiện là ${noData.join(', ')}).` : '.');
      const flagged = profiles.find((p) => p.role === 'user' && /trùng/i.test(p.lockReason ?? ''));
      const fraudNote =
        'Báo giá trùng nhau nhiều lần trong thời gian ngắn sẽ bị giữ điểm và báo cho mục Hỗ trợ' +
        (flagged ? `, như trường hợp ${flagged.displayName}.` : '.');

      const rewardRows: RewardRowView[] = rewards.map((r) => {
        const n = redeemedByReward.get(r.id) ?? 0;
        return {
          id: r.id,
          providerId: r.providerId,
          title: `${serviceShortLabel(r.providerId, r.vehicleClass)} · ${formatDiscount(r.amount)}`,
          costText: formatNumber(r.cost),
          redeemedText: formatNumber(n),
          spendText: formatVnd(n * r.amount),
          label: r.active ? on : { text: 'Đã tắt', tone: 'grey' },
          active: r.active,
        };
      });

      const codeRows: FregoCodeRowView[] = codes
        .filter((c) => c.kind !== 'reward')
        .sort((a, b) => Number(b.active) - Number(a.active) || usedOf(b) - usedOf(a) || collator(a.code, b.code))
        .map((c) => ({
          id: c.id,
          code: c.code,
          kind: c.kind,
          active: c.active,
          providerId: c.providerId,
          offerText: `${serviceShortLabel(c.providerId, c.vehicleClass)} · ${formatDiscount(c.amount)}`,
          title: c.title,
          validityText: `${c.validDays} ngày từ lúc nhận`,
          usedText: formatNumber(usedOf(c)),
          costText: formatVnd(usedOf(c) * c.amount),
          label: c.active
            ? { text: 'Đang chạy', tone: 'green' }
            : c.issuedCount === 0
              ? { text: 'Bản nháp', tone: 'grey' }
              : { text: 'Đã dừng', tone: 'grey' },
        }));

      return {
        stats: {
          awarded: stat(
            'Điểm cộng tháng này',
            formatNumber(awarded),
            reports !== null ? `từ ${formatNumber(reports)} báo giá, theo bảng quy tắc bên dưới` : 'từ báo giá của người dùng',
            deltaOf(awarded, awardedPrev),
          ),
          redeemed: stat('Điểm đã đổi', formatNumber(redeemedPoints), `${formatNumber(redeemedCount)} voucher đổi điểm`),
          codesUsed: stat('Mã Frego đã dùng', formatNumber(used), welcome ? `${welcome.code} và voucher đổi điểm` : 'voucher đổi điểm'),
          codesCost: stat('Chi phí mã Frego', formatVnd(cost), budget !== null ? `trong ngân sách ${formatVnd(budget)}` : 'Frego tự trả, không trừ ví doanh nghiệp'),
        },
        rules,
        multiplierNote,
        fraudNote,
        rewards: rewardRows,
        codes: codeRows,
        welcome:
          welcome && welcome.quota !== null && welcome.quota > 0
            ? {
                id: welcome.id,
                code: welcome.code,
                providerId: welcome.providerId,
                offerText: `${serviceShortLabel(welcome.providerId, welcome.vehicleClass)} · ${formatDiscount(welcome.amount)}`,
                validDays: welcome.validDays,
                issued: Math.min(welcome.issuedCount, welcome.quota),
                quota: welcome.quota,
                issuedText: formatNumber(Math.min(welcome.issuedCount, welcome.quota)),
                quotaText: formatNumber(welcome.quota),
                leftText: formatNumber(Math.max(0, welcome.quota - welcome.issuedCount)),
                percent: Math.round((Math.min(welcome.issuedCount, welcome.quota) / welcome.quota) * 100),
                low: welcome.quota - welcome.issuedCount < WELCOME_LOW_LEFT,
              }
            : null,
      };
    },

    /** Tạo mã Frego tự tài trợ (kind "promo"). Mã nháp chưa phát cho ai. */
    async createFregoCode(input: CreateFregoCodeInput): Promise<{ code: FregoCode; message: string }> {
      const code = input.code.trim().toUpperCase().replace(/\s+/g, '');
      if (!/^[A-Z0-9]{4,16}$/.test(code)) throw new Error('Mã gồm 4–16 chữ in hoa hoặc số, không dấu, không khoảng trắng.');
      if (!PROVIDER_ORDER.includes(input.providerId as ProviderId)) throw new Error('Chọn hãng xe.');
      if (!VEHICLE_ORDER.includes(input.vehicleClass as VehicleClass)) throw new Error('Chọn loại xe.');
      const amount = toInt(input.amount, 'Mức giảm');
      if (amount < 1000 || amount > 200000 || amount % 1000 !== 0) throw new Error('Mức giảm từ 1.000đ đến 200.000đ, tròn nghìn.');
      const validDays = toInt(input.validDays, 'Hiệu lực');
      if (validDays < 1 || validDays > 365) throw new Error('Hiệu lực từ 1 đến 365 ngày.');
      const title = input.title.trim();
      if (!title) throw new Error('Nhập mô tả ngắn, VD "Chuyến đầu".');
      if (title.length > 60) throw new Error('Mô tả ngắn tối đa 60 ký tự.');
      const existing = await db.list('frego_codes', { where: { code } });
      if (existing.length) throw new Error(`Mã ${code} đã có.`);
      const row = await db.insert('frego_codes', {
        code,
        kind: 'promo',
        providerId: input.providerId as ProviderId,
        vehicleClass: input.vehicleClass as VehicleClass,
        amount,
        title,
        validDays,
        quota: null,
        issuedCount: 0,
        usedCount: 0,
        active: input.active,
      });
      await log(`Tạo mã Frego ${code}, ${serviceShortLabel(row.providerId, row.vehicleClass)} ${formatDiscount(amount)}${input.active ? '' : ' (nháp)'}`);
      return {
        code: row,
        message: input.active ? `Đã tạo mã ${code}, đang chạy.` : `Đã tạo mã ${code} ở dạng bản nháp.`,
      };
    },

    /** Chạy hoặc tạm dừng mã Frego (mã chào mừng, mã khuyến mãi; mã đổi điểm đi theo quà). */
    async setFregoCodeActive(id: string, active: boolean): Promise<{ message: string }> {
      const c = await db.get('frego_codes', id);
      if (!c) throw new Error('Không tìm thấy mã.');
      if (c.kind === 'reward') throw new Error('Mã đổi điểm bật, tắt theo quà ở tab Quà đổi điểm.');
      if (c.active !== active) {
        await db.update('frego_codes', id, { active });
        await log(`${active ? 'Chạy' : 'Tạm dừng'} mã Frego ${c.code}`);
      }
      return { message: active ? `Mã ${c.code} đang chạy.` : `Đã tạm dừng mã ${c.code}.` };
    },

    /* ───────────── QT 8 · Giới thiệu bạn bè ───────────── */

    async getReferralAdmin(): Promise<ReferralAdminView> {
      const now = db.now();
      const cur = monthKey(now);
      const R = POINTS_RULES.referral;
      const [refs, profiles] = await Promise.all([
        db.list('referrals', { order: { column: 'createdAt', ascending: false } }),
        db.list('profiles'),
      ]);
      const byId = new Map(profiles.map((p) => [p.id, p]));
      const who = (id: string) => {
        const p = byId.get(id);
        if (!p) return 'Tài khoản đã xóa';
        return p.phone ? `${p.displayName || 'Chưa đặt tên'} · ${maskPhone(p.phone)}` : p.displayName || 'Khách';
      };
      // Hết hạn tính lúc đọc (như my_referrals): lượt chờ quá 30 ngày hiện "Hết hạn".
      const statusOf = (r: (typeof refs)[number]): ReferralStatus =>
        r.status === 'pending' && now.getTime() - new Date(r.createdAt).getTime() > R.qualifyDays * DAY_MS ? 'expired' : r.status;
      const row = (r: (typeof refs)[number]): ReferralRowView => {
        const st = statusOf(r);
        return {
          id: r.id,
          referrerText: who(r.referrerId),
          refereeText: who(r.refereeId),
          createdText: `Nhập mã ${formatDate(r.createdAt)}`,
          status: st,
          label: REFERRAL_LABEL[st],
          note: r.note,
        };
      };
      const rewardedMonth = refs.filter((r) => r.status === 'rewarded' && r.rewardedAt && monthKey(r.rewardedAt) === cur).length;
      const pending = refs.filter((r) => statusOf(r) === 'pending').length;
      const held = refs.filter((r) => r.status === 'held');
      return {
        stats: {
          rewarded: stat('Lượt giới thiệu được thưởng', formatNumber(rewardedMonth), 'tháng này, giờ Việt Nam'),
          points: stat('Điểm giới thiệu đã phát', formatNumber(rewardedMonth * (R.referrer + R.referee)), `${R.referrer} người giới thiệu + ${R.referee} người mới mỗi lượt`),
          pending: stat('Đang chờ chuyến đầu', formatNumber(pending), `trong ${R.qualifyDays} ngày kể từ lúc nhập mã`),
          held: stat('Giữ để kiểm tra', formatNumber(held.length), held.length ? 'cần Duyệt hoặc Từ chối' : 'không có lượt nào'),
        },
        held: held.map(row),
        recent: refs.slice(0, 20).map(row),
        rulesText:
          `Người giới thiệu +${R.referrer}, người mới +${R.referee} điểm khi người mới báo giá được cộng điểm lần đầu trong ${R.qualifyDays} ngày. ` +
          `Nhập mã trong ${R.enterDays} ngày đầu. Tối đa ${R.monthlyCap} lượt thưởng mỗi người mỗi tháng; vượt mức hoặc tài khoản bị khóa thì giữ lại để kiểm tra.`,
      };
    },

    /** Duyệt (cộng điểm cho cả hai bên) hoặc từ chối một lượt giới thiệu đang giữ. */
    async setReferralStatus(id: string, status: 'rewarded' | 'rejected', note?: string | null): Promise<{ message: string }> {
      if (status === 'rejected' && !note?.trim()) throw new Error('Nhập lý do từ chối.');
      await db.rpc('admin_set_referral_status', { id, status, note: note?.trim() || null });
      return {
        message:
          status === 'rewarded'
            ? `Đã duyệt: cộng ${POINTS_RULES.referral.referrer} điểm cho người giới thiệu và ${POINTS_RULES.referral.referee} điểm cho người mới.`
            : 'Đã từ chối lượt giới thiệu.',
      };
    },

    /* ───────────── QT 13 · Ảnh bìa app ───────────── */

    async listHomeCovers(): Promise<HomeCoverRowView[]> {
      const now = db.now().getTime();
      const [rows, profiles] = await Promise.all([
        db.list('app_banners', { order: { column: 'startsAt', ascending: false } }),
        db.list('profiles', { where: { role: 'admin' } }),
      ]);
      const byId = new Map(profiles.map((p) => [p.id, p]));
      const liveId =
        rows
          .filter((b) => b.status === 'scheduled' && new Date(b.startsAt).getTime() <= now && new Date(b.endsAt).getTime() > now)
          .sort((a, b) => (a.startsAt < b.startsAt ? 1 : -1))[0]?.id ?? null;
      return rows.map((b) => {
        const p = b.createdBy ? byId.get(b.createdBy) : null;
        const ended = new Date(b.endsAt).getTime() <= now;
        const label: OpsLabel =
          b.status === 'draft'
            ? { text: 'Nháp', tone: 'grey' }
            : b.id === liveId
              ? { text: 'Đang hiện', tone: 'green' }
              : ended
                ? { text: 'Hết hạn', tone: 'grey' }
                : { text: 'Đã hẹn', tone: 'blue' };
        return {
          id: b.id,
          title: b.title,
          imageUrl: b.imageUrl,
          storagePath: b.storagePath,
          startsAt: b.startsAt,
          endsAt: b.endsAt,
          overlay: b.overlay,
          status: b.status,
          windowText: coverWindowText(b.startsAt, b.endsAt),
          editorText: p
            ? `${p.displayName} · ${p.adminRole ? ADMIN_ROLE_LABEL[p.adminRole].toLowerCase() : 'quản trị'} · ${formatDayMonth(b.updatedAt)}`
            : `Frego · ${formatDate(b.updatedAt)}`,
          live: b.id === liveId,
          label,
        };
      });
    },

    /** Tạo / sửa ảnh bìa. "scheduled" không được trùng khung giờ với ảnh đã hẹn khác. Ghi nhật ký (QT 12). */
    async saveHomeCover(input: HomeCoverInput): Promise<{ cover: AppBanner; message: string }> {
      const title = String(input.title ?? '').trim().replace(/\s+/g, ' ');
      if (!title) throw new Error('Nhập tên ảnh.');
      if (title.length > 60) throw new Error('Tên ảnh tối đa 60 ký tự.');
      const start = parseCoverDateTime(input.startsAt);
      const end = parseCoverDateTime(input.endsAt);
      if (!start) throw new Error('Thời gian bắt đầu chưa đúng, VD 28/11/2026 00:00.');
      if (!end) throw new Error('Thời gian kết thúc chưa đúng, VD 30/11/2026 23:59.');
      if (end.getTime() <= start.getTime()) throw new Error('Thời gian kết thúc phải sau thời gian bắt đầu.');
      if (!HOME_COVER_RULES.overlays.includes(Number(input.overlay))) throw new Error('Lớp phủ chỉ chọn Không, 20%, 40% hoặc 60%.');
      if (input.status !== 'draft' && input.status !== 'scheduled') throw new Error('Trạng thái không hợp lệ.');
      const existing = input.id ? await db.get('app_banners', input.id) : null;
      if (input.id && !existing) throw new Error('Không tìm thấy ảnh bìa.');
      const imageUrl = input.imageUrl ?? existing?.imageUrl ?? '';
      if (!imageUrl) throw new Error('Tải ảnh lên trước khi lưu.');
      if (input.status === 'scheduled') {
        if (end.getTime() <= db.now().getTime()) throw new Error('Thời gian kết thúc đã qua, chọn khung giờ khác.');
        const others = await db.list('app_banners', { where: { status: 'scheduled' } });
        const clash = others.find(
          (b) => b.id !== input.id && new Date(b.startsAt).getTime() < end.getTime() && start.getTime() < new Date(b.endsAt).getTime(),
        );
        if (clash) throw new Error(`Trùng thời gian với ảnh "${clash.title}" (${coverWindowText(clash.startsAt, clash.endsAt)}).`);
      }
      const patch = {
        title,
        imageUrl,
        storagePath: input.storagePath ?? existing?.storagePath ?? null,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        overlay: Number(input.overlay),
        status: input.status,
        createdBy: db.currentUserId(),
        updatedAt: db.now().toISOString(),
      };
      const cover = existing ? await db.update('app_banners', existing.id, patch) : await db.insert('app_banners', patch);
      const windowText = coverWindowText(cover.startsAt, cover.endsAt);
      await log(
        input.status === 'scheduled'
          ? `Hẹn hiện ảnh bìa app "${title}", ${windowText}, lớp phủ ${Math.round(cover.overlay * 100)}%`
          : `Lưu nháp ảnh bìa app "${title}"`,
      );
      return {
        cover,
        message:
          input.status === 'scheduled'
            ? `Đã hẹn hiện từ ${formatTime(cover.startsAt)} ${formatDayMonth(cover.startsAt)} đến ${formatTime(cover.endsAt)} ${formatDate(cover.endsAt)}. Hết hạn app tự quay về ảnh mặc định.`
            : `Đã lưu nháp "${title}".`,
      };
    },

    /** Tải ảnh bìa (JPG/PNG/WebP ≤ 500 KB; kích thước 1170×630 do trang web kiểm trước vì cần trình duyệt đọc ảnh). */
    async uploadHomeCover(file: Blob, fileName: string): Promise<{ imageUrl: string; storagePath: string }> {
      const byName: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
      const contentType = file.type || byName[(fileName.split('.').pop() ?? '').toLowerCase()] || '';
      if (!HOME_COVER_RULES.types.includes(contentType)) throw new Error('Ảnh phải là JPG, PNG hoặc WebP.');
      if (!file.size) throw new Error('Chọn ảnh bìa.');
      if (file.size > HOME_COVER_RULES.maxBytes) {
        throw new Error(`Ảnh ${formatNumber(Math.ceil(file.size / 1024))} KB, tối đa ${formatNumber(HOME_COVER_RULES.maxBytes / 1024)} KB.`);
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
      return db.files.uploadHomeCover({ bytes, contentType, ext });
    },

    async deleteHomeCover(id: string): Promise<{ message: string }> {
      const b = await db.get('app_banners', id);
      if (!b) throw new Error('Không tìm thấy ảnh bìa.');
      await db.remove('app_banners', id);
      if (b.storagePath) {
        try {
          await db.files.removeHomeCover(b.storagePath);
        } catch {
          /* tệp còn lại trong kho không ảnh hưởng app */
        }
      }
      await log(`Gỡ ảnh bìa app "${b.title}"`);
      return { message: `Đã gỡ ảnh "${b.title}".` };
    },

    /* ───────────── Ảnh tại quán (hàng chờ duyệt) ───────────── */

    async listShopPhotos(filter: ShopPhotoFilter = 'pending'): Promise<ShopPhotoQueueView> {
      const all = await db.list('shop_photos', { order: { column: 'createdAt', ascending: false } });
      const list = filter === 'pending' ? all.filter((p) => p.status === 'pending') : all;
      const rows = await Promise.all(
        list.slice(0, 100).map(async (p): Promise<ShopPhotoRowView> => {
          const [biz, user, trip, imageUrl] = await Promise.all([
            db.get('businesses', p.businessId),
            db.get('profiles', p.userId),
            db.get('trips', p.tripId),
            db.files.checkinPhotoUrl(p.storagePath).catch(() => null),
          ]);
          return {
            id: p.id,
            imageUrl,
            shopName: biz?.name ?? 'Quán đã xóa',
            shopAddress: biz?.address ?? '',
            userText: user ? [maskName(user.displayName), user.phone ? maskPhone(user.phone) : ''].filter(Boolean).join(' · ') : 'Tài khoản đã xóa',
            distanceText: `Cách quán ${formatNumber(p.distanceM)} m`,
            takenText: formatDateTime(p.takenAt),
            tripText: trip ? `${trip.originLabel} → ${trip.destLabel} · ${formatDayMonth(trip.createdAt)} ${formatTime(trip.createdAt)}` : '',
            submittedText: `Gửi ${formatDateTime(p.createdAt)}`,
            status: p.status,
            label: SHOP_PHOTO_LABEL[p.status],
            rejectReason: p.rejectReason,
            reviewedText: p.reviewedAt ? `${p.reviewedBy ?? 'Frego'} · ${formatDateTime(p.reviewedAt)}` : null,
          };
        }),
      );
      return { pendingCount: all.filter((p) => p.status === 'pending').length, rows };
    },

    /** Duyệt (+50 điểm, báo người dùng) hoặc từ chối (cần lý do) ảnh tại quán. */
    async reviewShopPhoto(id: string, approve: boolean, reason?: string | null): Promise<{ message: string }> {
      if (!approve && !reason?.trim()) throw new Error('Nhập lý do từ chối để gửi người dùng.');
      await db.rpc('review_shop_photo', { id, approve, reason: reason?.trim() || null });
      return { message: approve ? `Đã duyệt, cộng ${POINTS_RULES.shopPhoto} điểm cho người dùng.` : 'Đã từ chối ảnh, người dùng nhận được lý do.' };
    },

    /* ───────────── QT 9 · Thông báo ───────────── */

    async getNotificationsAdmin(): Promise<NotificationsAdminView> {
      const now = db.now();
      const cur = monthKey(now);
      const [broadcasts, st, audience] = await Promise.all([
        db.list('broadcasts', { order: { column: 'createdAt', ascending: false } }),
        platformStats([cur]),
        audienceSize('promo'),
      ]);
      const sent = st.byKey('notif_sent', cur);
      const open = st.byKey('notif_open_rate', cur);
      const off = st.byKey('notif_off_rate', cur);
      const promoSent = broadcasts
        .filter((b) => b.status === 'sent' && monthKey(b.scheduledAt) === cur)
        .reduce((s, b) => s + b.recipients, 0);

      const types: NotificationTypeRowView[] = NOTIFICATION_TYPES.map((t) => {
        const manual = t.mode === 'manual';
        const sentN = manual ? promoSent : sent.get(t.key);
        return {
          key: t.key,
          title: t.title,
          trigger: t.trigger,
          sentText: sentN === undefined ? '—' : formatNumber(sentN),
          openText: open.has(t.key) ? formatPercent(open.get(t.key)!) : '—',
          // Tin soạn tay mặc định tắt nên không tính tỷ lệ tắt.
          offText: !manual && off.has(t.key) ? formatPercent(off.get(t.key)!) : '—',
          label: manual ? { text: 'Soạn tay', tone: 'blue' } : { text: 'Tự động', tone: 'green' },
        };
      });

      const week = weekStartDay(now);
      const used = broadcasts.filter(
        (b) => b.audience === 'promo' && (b.status === 'scheduled' || b.status === 'sent') && weekStartDay(b.scheduledAt) === week,
      ).length;
      const remaining = Math.max(0, PROMO_BROADCASTS_PER_WEEK - used);
      const draft = broadcasts.find((b) => b.status === 'draft') ?? null;
      const { from, to } = brand.quietHours;

      return {
        types,
        quietNote: `Giờ yên lặng ${shortClock(from)} – ${shortClock(to)} áp dụng cho mọi loại tin. Tin rơi vào giờ này chuyển sang ${shortClock(to)} sáng hôm sau.`,
        weekly: {
          limit: PROMO_BROADCASTS_PER_WEEK,
          used,
          remaining,
          label: remaining === 0
            ? { text: 'Tuần này đã đủ tin', tone: 'red' }
            : { text: `Còn ${remaining} tin tuần này`, tone: remaining < PROMO_BROADCASTS_PER_WEEK ? 'amber' : 'green' },
        },
        audience: { key: 'promo', label: BROADCAST_AUDIENCES.promo!, count: audience, countText: `${formatNumber(audience)} người đang bật` },
        draft: draft
          ? { id: draft.id, title: draft.title, body: draft.body, sendAtText: `${formatDayMonth(draft.scheduledAt)} ${formatTime(draft.scheduledAt)}` }
          : null,
        scheduled: broadcasts
          .filter((b) => b.status === 'scheduled')
          .sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : 1))
          .map((b) => ({
            id: b.id,
            title: b.title,
            whenText: `${formatTime(b.scheduledAt)} ngày ${formatDayMonth(b.scheduledAt)}`,
            recipientsText: `${formatNumber(b.recipients)} người`,
          })),
        promoSendTimes: broadcasts
          .filter((b) => b.audience === 'promo' && (b.status === 'scheduled' || b.status === 'sent'))
          .map((b) => b.scheduledAt),
        composed: broadcasts
          .filter((b) => b.audience === 'promo' && (b.status === 'scheduled' || b.status === 'sent'))
          .sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : a.scheduledAt > b.scheduledAt ? 1 : 0))
          .map((b): NotificationsAdminView['composed'][number] => ({
            id: b.id,
            title: b.title,
            label: b.status === 'sent' ? { text: 'Đã gửi', tone: 'green' } : { text: 'Hẹn gửi', tone: 'amber' },
            whenText: `${formatDayMonth(b.scheduledAt)} ${formatTime(b.scheduledAt)}`,
            recipientsText: b.status === 'sent' ? formatNumber(b.recipients) : `ước tính ${formatNumber(b.recipients)}`,
            scheduled: b.status === 'scheduled',
          })),
      };
    },

    /** Lưu nháp tin ưu đãi chung (tạo mới hoặc sửa bản nháp đang mở). */
    async saveBroadcastDraft(input: BroadcastInput): Promise<{ broadcast: Broadcast; message: string }> {
      const now = db.now();
      const title = input.title.trim();
      if (!title) throw new Error('Nhập tiêu đề tin.');
      const at = input.sendAt.trim() ? parseSendAt(input.sendAt, now) : now;
      if (!at) throw new Error('Nhập giờ gửi dạng 28/11 17:30.');
      const patch = { title, body: input.body.trim(), audience: 'promo', scheduledAt: at.toISOString(), status: 'draft' as const };
      const existing = input.id ? await db.get('broadcasts', input.id) : null;
      const broadcast =
        existing && existing.status === 'draft'
          ? await db.update('broadcasts', existing.id, patch)
          : await db.insert('broadcasts', { ...patch, recipients: 0, createdAt: now.toISOString() });
      return { broadcast, message: 'Đã lưu nháp. Tin chưa được gửi.' };
    },

    /**
     * Hẹn gửi tin ưu đãi chung cho người bật tin này. Kiểm tra: tiêu đề, nội dung, giờ trong tương lai,
     * giờ yên lặng (dời sang 7:00), tối đa PROMO_BROADCASTS_PER_WEEK tin trong tuần của giờ gửi.
     */
    async scheduleBroadcast(input: BroadcastInput): Promise<{ broadcast: Broadcast; message: string }> {
      const now = db.now();
      const title = input.title.trim();
      const body = input.body.trim();
      if (!title) throw new Error('Nhập tiêu đề tin.');
      if (title.length > 65) throw new Error('Tiêu đề tối đa 65 ký tự để không bị cắt trên điện thoại.');
      if (!body) throw new Error('Nhập nội dung tin.');
      if (body.length > 180) throw new Error('Nội dung tối đa 180 ký tự.');
      const picked = parseSendAt(input.sendAt, now);
      if (!picked) throw new Error('Nhập giờ gửi dạng 28/11 17:30.');
      if (picked.getTime() <= now.getTime()) throw new Error('Giờ gửi đã qua. Chọn giờ sau thời điểm hiện tại.');
      const { at, shifted } = shiftOutOfQuietHours(picked);

      const all = await db.list('broadcasts');
      const week = weekStartDay(at);
      const sameWeek = all.filter(
        (b) =>
          b.id !== input.id &&
          b.audience === 'promo' &&
          (b.status === 'scheduled' || b.status === 'sent') &&
          weekStartDay(b.scheduledAt) === week,
      );
      if (sameWeek.length >= PROMO_BROADCASTS_PER_WEEK) {
        const startText = formatDayMonth(vnDayStart(week));
        const endText = formatDayMonth(vnDayStart(week + 6));
        throw new Error(`Tuần ${startText} – ${endText} đã có ${PROMO_BROADCASTS_PER_WEEK} tin ưu đãi chung. Chọn tuần khác.`);
      }

      const recipients = await audienceSize('promo');
      const patch = { title, body, audience: 'promo', scheduledAt: at.toISOString(), status: 'scheduled' as const, recipients };
      const existing = input.id ? await db.get('broadcasts', input.id) : null;
      const broadcast =
        existing && existing.status === 'draft'
          ? await db.update('broadcasts', existing.id, patch)
          : await db.insert('broadcasts', { ...patch, createdAt: now.toISOString() });
      const when = `${formatTime(at)} ngày ${formatDayMonth(at)}`;
      await log(`Hẹn gửi tin ưu đãi chung "${title}" lúc ${when} cho ${formatNumber(recipients)} người`);
      return {
        broadcast,
        message:
          (shifted ? `Giờ đã chọn rơi vào giờ yên lặng nên dời sang ${shortClock(brand.quietHours.to)}. ` : '') +
          `Đã hẹn gửi lúc ${when} cho khoảng ${formatNumber(recipients)} người. Tin đã vào bảng Tin đã soạn.`,
      };
    },

    /* ───────────── QT 10 · Bảng giá ước tính ───────────── */

    async getFareTables(region: RegionId = 'hcm', selectedId?: string | null): Promise<FareAdminView> {
      const [all, test] = await Promise.all([db.list('fare_tables'), testTrip()]);
      const pOrder = (p: ProviderId) => PROVIDER_ORDER.indexOf(p);
      const vOrder = (v: VehicleClass) => VEHICLE_ORDER.indexOf(v);
      const tables = all
        .filter((t) => t.region === region)
        .sort((a, b) => pOrder(a.providerId) - pOrder(b.providerId) || vOrder(a.vehicleClass) - vOrder(b.vehicleClass));
      const min = brand.minReportsToEnableEstimate;

      const rows: FareRowView[] = tables.map((t) => {
        const acc = t.accuracy;
        const status: OpsLabel = !t.enabled
          ? { text: 'Chưa bật', tone: 'grey' }
          : acc !== null && acc < 0.75
            ? { text: 'Cần thêm dữ liệu', tone: 'amber' }
            : { text: 'Đang dùng', tone: 'green' };
        // WebQtBangGia: bảng chưa bật ghi "chưa có" ở Mở cửa và "—" ở các cột số; số nháp chỉ hiện trong khung sửa.
        const notOn = !t.enabled;
        return {
          id: t.id,
          providerId: t.providerId,
          label: fareLabel(t),
          openText: notOn ? 'chưa có' : formatVnd(t.openFare),
          perKmText: notOn ? '—' : formatVnd(t.perKm),
          perMinText: notOn ? '—' : formatVnd(t.perMin),
          peakText: notOn ? '—' : `×${decimalText(t.peakFactor)}`,
          accuracyText: t.enabled && acc !== null ? formatPercent(acc) : '—',
          muted: !t.enabled,
          status,
        };
      });

      // Mặc định mở bảng có nhiều báo giá nhất (bảng app dùng nhiều nhất).
      const byReports = tables.slice().sort((a, b) => b.reportCount - a.reportCount)[0];
      const sel = tables.find((t) => t.id === selectedId) ?? byReports ?? null;
      let selected: FareEditView | null = null;
      if (sel) {
        const label = fareLabel(sel);
        const current = sel.enabled && test ? estimateFare(sel, { km: test.km, minutes: test.minutes, at: test.at }) : null;
        selected = {
          table: sel,
          label,
          title: `${label} · ${REGION_LABEL[sel.region]}`,
          sub: `Cập nhật ${formatDayMonth(sel.updatedAt)} từ ${formatNumber(sel.reportCount)} báo giá`,
          currentText: current ? formatVndRange(current.low, current.high) : null,
          canEnable: sel.reportCount >= min,
          enableHelp:
            sel.reportCount >= min
              ? `Đủ ${formatNumber(min)} báo giá để bật (có ${formatNumber(sel.reportCount)}).`
              : `Cần ${formatNumber(min)} báo giá để bật, hiện có ${formatNumber(sel.reportCount)}.`,
        };
      }

      // Hãng chưa bật ước tính ở khu vực này.
      const off = PROVIDER_ORDER.filter((p) => tables.some((t) => t.providerId === p) && !tables.some((t) => t.providerId === p && t.enabled));
      const note = off.length
        ? `${off.map((p) => PROVIDERS[p].name).join(', ')} bật ước tính khi đủ ${formatNumber(min)} báo giá ở mỗi khu vực. Hiện có ${formatNumber(
            tables.filter((t) => off.includes(t.providerId)).reduce((s, t) => s + t.reportCount, 0),
          )} báo giá.`
        : null;

      return {
        region,
        regions: REGION_ORDER.map((r) => {
          const n = all.filter((t) => t.region === r).length;
          return { key: r, label: REGION_LABEL[r], count: n ? String(n) : 'sắp có' };
        }),
        rows,
        selectedIndex: sel ? tables.indexOf(sel) : -1,
        selected,
        test,
        note,
        minReports: min,
      };
    },

    /** Lưu bảng giá. Ước tính mới dùng bảng này ngay; báo giá cũ không đổi. Ghi nhật ký các thay đổi. */
    async updateFareTable(id: string, input: FareTableInput): Promise<{ table: FareTable; message: string }> {
      const t = await db.get('fare_tables', id);
      if (!t) throw new Error('Không tìm thấy bảng giá.');
      const openFare = toInt(input.openFare, 'Giá mở cửa');
      const perKm = toInt(input.perKm, 'Mỗi km');
      const perMin = toInt(input.perMin, 'Mỗi phút');
      const peakFactor = Math.round(toDecimal(input.peakFactor, 'Hệ số giờ cao điểm') * 100) / 100;
      if (openFare < 1000 || openFare > 500000) throw new Error('Giá mở cửa từ 1.000đ đến 500.000đ.');
      if (perKm < 0 || perKm > 100000) throw new Error('Mỗi km từ 0đ đến 100.000đ.');
      if (perMin < 0 || perMin > 10000) throw new Error('Mỗi phút từ 0đ đến 10.000đ.');
      if (peakFactor < 1 || peakFactor > 2) throw new Error('Hệ số giờ cao điểm từ 1 đến 2 lần.');
      const min = brand.minReportsToEnableEstimate;
      if (input.enabled && !t.enabled && t.reportCount < min) {
        throw new Error(`Cần ${formatNumber(min)} báo giá để bật ước tính, hiện có ${formatNumber(t.reportCount)}.`);
      }
      const patch: Partial<FareTable> = {
        openFare,
        perKm,
        perMin,
        peakFactor,
        enabled: input.enabled,
        // Giá tối thiểu đi theo giá mở cửa khi hai số đang bằng nhau (quy ước của bảng mẫu).
        minFare: t.minFare === t.openFare ? openFare : t.minFare,
        updatedAt: nowIso(),
      };
      const changes: string[] = [];
      const money = (label: string, a: number, b: number) => a !== b && changes.push(`${label} ${formatVnd(a)} → ${formatVnd(b)}`);
      money('mở cửa', t.openFare, openFare);
      money('mỗi km', t.perKm, perKm);
      money('mỗi phút', t.perMin, perMin);
      if (t.peakFactor !== peakFactor) changes.push(`cao điểm ×${decimalText(t.peakFactor)} → ×${decimalText(peakFactor)}`);
      if (t.enabled !== input.enabled) changes.push(input.enabled ? 'bật ước tính' : 'tắt ước tính');
      const table = await db.update('fare_tables', id, patch);
      await log(`Sửa bảng giá ${fareLabel(t)} ${REGION_LABEL[t.region]}: ${changes.length ? changes.join(', ') : 'lưu lại, không đổi số'}`);
      return { table, message: 'Đã lưu. Ước tính mới dùng bảng giá này, giá đã báo trước đó không đổi.' };
    },

    /** Lịch sử sửa một bảng giá (từ nhật ký quản trị). */
    async getFareHistory(id: string): Promise<{ title: string; items: { id: string; time: string; text: string }[] }> {
      const t = await db.get('fare_tables', id);
      if (!t) return { title: 'Lịch sử bảng giá', items: [] };
      const prefix = `Sửa bảng giá ${fareLabel(t)} ${REGION_LABEL[t.region]}: `;
      const logs = await db.list('audit_logs', { order: { column: 'createdAt', ascending: false }, limit: 500 });
      const items = logs
        .filter((l) => l.action.startsWith(prefix))
        .map((l) => ({ id: l.id, time: formatDateTime(l.createdAt), text: `${l.actorName} · ${l.action.slice(prefix.length)}` }));
      return { title: `Lịch sử ${fareLabel(t)} · ${REGION_LABEL[t.region]}`, items };
    },

    /* ───────────── QT 11 · Đối tác và liên kết ───────────── */

    async getPartnersAdmin(): Promise<PartnersAdminView> {
      const cur = monthKey(db.now());
      const [partners, campaigns, fares, codes, links, st] = await Promise.all([
        db.list('partners', { order: { column: 'sortOrder' } }),
        db.list('campaigns', { where: { status: 'active' } }),
        db.list('fare_tables'),
        db.list('public_codes'),
        db.list('linked_accounts'),
        platformStats([cur]),
      ]);

      const providers: ProviderPartnerRowView[] = PROVIDER_ORDER.map((p) => {
        const info = PROVIDERS[p];
        const deal = PROVIDER_PARTNERSHIP[p];
        const running = campaigns.some((c) => c.providerId === p);
        const estimated = fares.some((f) => f.providerId === p && f.enabled);
        const linkable = partners.some((x) => x.id === p && x.kind === 'app');
        return {
          id: p,
          name: info.name,
          prefill: info.prefillsDestination
            ? { text: 'Có, qua link mở màn đặt xe', sub: deal.officialDeepLink ? 'Link chính thức của hãng' : 'Link không chính thức, cần theo dõi' }
            : { text: 'Chỉ mở trang chủ', sub: 'Người dùng dán địa chỉ đã chép' },
          sponsor: !running
            ? { text: 'Chưa có', tone: 'grey' }
            : estimated
              ? { text: 'Đang dùng', tone: 'green' }
              : { text: 'Thử nghiệm', tone: 'amber' },
          usage: {
            text: linkable ? 'Từ tài khoản người dùng liên kết' : 'Người dùng tự báo',
            sub: deal.dailyRecon ? 'và báo cáo đối soát hằng ngày' : 'chưa có báo cáo đối soát',
          },
          contract:
            deal.contract === 'signed'
              ? { text: 'Đã ký', tone: 'green' }
              : deal.contract === 'negotiating'
                ? { text: 'Đang đàm phán', tone: 'amber' }
                : { text: 'Chưa có', tone: 'grey' },
        };
      });

      const linkedAgg = st.byKey('partner_linked', cur);
      const KIND_TEXT: Record<PartnerKind, string> = { bank: 'Thẻ', wallet: 'Ví điện tử', app: 'App đặt xe', email: 'Email' };
      const payments: PaymentPartnerRowView[] = partners
        .filter((x) => x.kind !== 'app')
        .map((x) => {
          const mine = links.filter((l) => l.partnerId === x.id);
          const credit = mine.length > 0 && mine.every((l) => l.cardType === 'credit');
          const related = codes.filter((c) => c.requiresPartnerId === x.id && c.status !== 'expired');
          const products = [...new Set(related.flatMap((c) => c.vehicleClasses.map((v) => SERVICES[serviceKey(c.providerId, v)].productName)))];
          const purpose = related.length
            ? `Lọc mã ${related.map((c) => c.code).join(', ')}${related.length === 1 && products.length === 1 ? ` cho ${products[0]}` : ''}`
            : x.kind === 'wallet'
              ? `Lọc mã trả bằng ${x.name}`
              : x.kind === 'email'
                ? 'Đọc biên nhận chuyến để tự báo giá, chỉ email từ hãng xe'
                : x.description;
          const linked = linkedAgg.get(x.id) ?? mine.length;
          // Email (Gmail) chỉ chạy khi tích hợp đã bật thật; chưa bật thì không nói là "Đang hiện" (WebQtDoiTac).
          const emailOff = x.kind === 'email' && x.integration !== 'live';
          return {
            id: x.id,
            name: x.name,
            kindText: x.kind === 'bank' && credit ? 'Thẻ tín dụng' : KIND_TEXT[x.kind],
            purpose: emailOff ? 'Đọc biên nhận chuyến để tự báo giá' : purpose,
            purposeSub: emailOff ? `Chưa bật, cần cấu hình ${x.name}` : null,
            linkedText: emailOff ? '—' : formatNumber(linked),
            linkedMuted: emailOff,
            // Đối tác khác đều hiện ở màn Liên kết của app.
            inApp: emailOff ? { text: 'Chưa bật', tone: 'grey' } : { text: 'Đang hiện', tone: 'green' },
          };
        });

      const nowMs = db.now().getTime();
      const promos: ProviderPromoRowView[] = PROVIDER_ORDER.flatMap((p) => {
        const info = PROVIDERS[p];
        const promo = info.autoPromo;
        if (!promo || new Date(promo.until).getTime() < nowMs) return [];
        const source = promo.source.trim();
        return [
          {
            providerId: p,
            name: info.name,
            offerText: `Giảm ${formatPercent(promo.percent)}`,
            sub: `Mọi chuyến ${info.name}`,
            untilText: `đến ${formatDate(promo.until)}`,
            sourceText: source,
            sourceUrl: /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(source) ? `https://${source}` : /^https?:\/\//i.test(source) ? source : null,
            status: { text: 'Đang hiện', tone: 'green' },
          },
        ];
      });

      return { providers, promos, payments };
    },

    /** Thêm ngân hàng, ví hoặc email cho người dùng liên kết (chỉ ghi nhận, chưa tích hợp). */
    async addPartner(input: AddPartnerInput): Promise<{ partner: Partner; message: string }> {
      const kind = input.kind as PartnerKind;
      if (!['bank', 'wallet', 'email'].includes(kind)) throw new Error('Chọn loại đối tác.');
      const name = input.name.trim();
      if (name.length < 2 || name.length > 40) throw new Error('Tên đối tác từ 2 đến 40 ký tự.');
      const description = input.description.trim();
      if (!description) throw new Error('Nhập mô tả hiện trong app, VD "Hợp mã đặt xe trả bằng ví".');
      const all = await db.list('partners');
      if (all.some((p) => p.name.toLowerCase() === name.toLowerCase())) throw new Error(`${name} đã có trong danh sách.`);
      let id = slug(name) || 'doi-tac';
      while (all.some((p) => p.id === id)) id += '-1';
      const words = name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean);
      const mono = (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
      const partner = await db.insert('partners', {
        id,
        kind,
        name,
        mono: mono.charAt(0) + mono.slice(1).toLowerCase(),
        description,
        integration: 'record_only',
        sortOrder: Math.max(0, ...all.map((p) => p.sortOrder)) + 1,
      });
      await log(`Thêm đối tác ${name}`);
      return { partner, message: `Đã thêm ${name} vào màn Liên kết của app` };
    },

    /* ───────────── QT 12 · Hỗ trợ và nhật ký ───────────── */

    async getSupport(filter: TicketFilter = 'all', selectedId?: string | null): Promise<SupportView> {
      const now = db.now();
      const [tickets, logs, admins] = await Promise.all([
        db.list('support_tickets', { order: { column: 'createdAt', ascending: false } }),
        db.list('audit_logs', { order: { column: 'createdAt', ascending: false }, limit: 500 }),
        db.list('profiles', { where: { role: 'admin' } }),
      ]);
      const isDone = (t: SupportTicket) => t.status === 'done';
      const counts = { all: tickets.length, open: tickets.filter((t) => !isDone(t)).length, done: tickets.filter(isDone).length };
      const shown = tickets.filter((t) => filter === 'all' || (filter === 'done' ? isDone(t) : !isDone(t)));

      const sel = selectedId ? tickets.find((t) => t.id === selectedId) : undefined;
      let selected: TicketDetailView | null = null;
      if (sel) {
        const msgs = (await db.list('ticket_messages', { where: { ticketId: sel.id } })).sort((a, b) =>
          a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
        );
        const requesterKind = sel.requesterKind === 'business' ? 'Doanh nghiệp' : 'Người dùng';
        const messages: TicketMessageView[] = msgs.map((m) => ({
          id: m.id,
          author: m.authorName,
          kindText: m.authorKind === 'admin' ? 'Frego' : requesterKind,
          fromFrego: m.authorKind === 'admin',
          timeText: formatDateTime(m.createdAt),
          body: m.body,
        }));
        // Yêu cầu cũ chưa có tin nhắn: hiện tiêu đề làm lời người gửi.
        if (!messages.some((m) => !m.fromFrego)) {
          messages.unshift({
            id: `${sel.id}-subject`,
            author: sel.requesterName,
            kindText: requesterKind,
            fromFrego: false,
            timeText: formatDateTime(sel.createdAt),
            body: sel.subject,
          });
        }
        selected = {
          ...ticketRow(sel, now),
          createdText: formatDateTime(sel.createdAt),
          dueText: sel.dueAt ? formatDate(sel.dueAt) : null,
          messages,
        };
      }

      // Nhật ký hôm nay (giờ VN), bỏ dòng trùng hệt nhau.
      const today = vnDay(now);
      const seen = new Set<string>();
      const log = logs
        .filter((l) => vnDay(l.createdAt) === today)
        .filter((l) => {
          const k = `${l.createdAt}|${l.actorName}|${l.action}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        })
        .map((l) => ({ id: l.id, time: formatTime(l.createdAt), actor: l.actorName, action: l.action }));

      const active = admins.filter((p) => p.status === 'active' && p.adminRole);
      const roles = ADMIN_ROLE_ORDER.map((r) => ({
        role: r,
        label: ADMIN_ROLE_LABEL[r],
        countText: `${formatNumber(active.filter((p) => p.adminRole === r).length)} người`,
        scope: ADMIN_ROLE_SCOPE[r],
      }));

      return { filter, counts, rows: shown.map((t) => ticketRow(t, now)), selected, log, roles };
    },

    /**
     * Trả lời yêu cầu hỗ trợ: lưu tin nhắn (bảng ticket_messages, người gửi đọc được trong app), yêu cầu mới chuyển
     * sang "Đang xử lý". Ghi nhật ký.
     */
    async replyTicket(id: string, body: string): Promise<{ message: string }> {
      const text = body.trim();
      if (!text) throw new Error('Nhập nội dung trả lời.');
      if (text.length > 2000) throw new Error('Trả lời tối đa 2.000 ký tự.');
      const t = await db.get('support_tickets', id);
      if (!t) throw new Error('Không tìm thấy yêu cầu.');
      const a = await actor();
      await db.insert('ticket_messages', {
        ticketId: id,
        authorKind: 'admin',
        authorName: /Frego$/.test(a.actorName) ? a.actorName : `${a.actorName} Frego`,
        body: text,
        createdAt: nowIso(),
      });
      if (t.status === 'open') await db.update('support_tickets', id, { status: 'pending' });
      await log(`Trả lời yêu cầu ${ticketNumber(t)} của ${t.requesterName}`);
      return { message: `Đã gửi trả lời cho ${t.requesterName}.` };
    },

    /** Hủy tin ưu đãi đã hẹn (chưa gửi): chuyển về bản nháp, trả lại suất trong tuần. */
    async cancelBroadcast(id: string): Promise<{ message: string }> {
      const b = await db.get('broadcasts', id);
      if (!b) throw new Error('Không tìm thấy tin.');
      if (b.status !== 'scheduled') throw new Error('Chỉ hủy được tin đang hẹn gửi.');
      if (new Date(b.scheduledAt).getTime() <= db.now().getTime()) throw new Error('Tin đã tới giờ gửi, không hủy được.');
      await db.update('broadcasts', id, { status: 'draft', recipients: 0 });
      await log(`Hủy hẹn gửi tin ưu đãi chung "${b.title}"`);
      return { message: `Đã hủy hẹn gửi "${b.title}". Tin chuyển về bản nháp.` };
    },

    /** Đổi trạng thái yêu cầu hỗ trợ (nhận xử lý, xong, mở lại). Ghi nhật ký. */
    async setTicketStatus(id: string, status: SupportTicket['status']): Promise<{ message: string }> {
      if (!['open', 'pending', 'done'].includes(status)) throw new Error('Trạng thái không hợp lệ.');
      const t = await db.get('support_tickets', id);
      if (!t) throw new Error('Không tìm thấy yêu cầu.');
      if (t.status === status) return { message: 'Yêu cầu đã ở trạng thái này.' };
      await db.update('support_tickets', id, { status });
      const verb = status === 'done' ? 'Đóng' : status === 'pending' ? 'Nhận xử lý' : 'Mở lại';
      await log(`${verb} yêu cầu ${ticketNumber(t)} của ${t.requesterName}`);
      const msg = status === 'done' ? 'Đã đánh dấu xong.' : status === 'pending' ? 'Đã nhận xử lý.' : 'Đã mở lại yêu cầu.';
      return { message: msg };
    },

    /* ───────────── QT 14 · Địa điểm trên bản đồ (chỉ đọc) ───────────── */

    /**
     * Danh sách địa điểm cho `/quan-tri/dia-diem`: tab trạng thái, tìm theo tên hoặc địa chỉ (bỏ dấu), lọc loại,
     * quận, nguồn; chia trang POI_ADMIN_PAGE_SIZE; số người đã lưu qua RPC `place_like_counts` (không lộ ai lưu).
     * Đọc tối đa POI_ADMIN_READ_CAP dòng rồi lọc trong JS, như các trang QT khác; chạm trần thì `capped`.
     */
    async getPoisAdmin(
      opts: { tab?: string; q?: string; kind?: string; district?: string; source?: string; page?: number; id?: string } = {},
    ): Promise<PoiAdminView> {
      const tab: PoiAdminTab = opts.tab === 'dang-hien' || opts.tab === 'da-an' ? opts.tab : 'tat-ca';
      const query = (opts.q ?? '').trim().slice(0, 100);
      const kind: PoiKind | '' = POI_KIND_ORDER.includes(opts.kind as PoiKind) ? (opts.kind as PoiKind) : '';
      const source: Poi['source'] | '' = opts.source === 'osm' || opts.source === 'frego' ? opts.source : '';
      const loaded = await db.list('pois', { limit: POI_ADMIN_READ_CAP });
      const all = loaded.slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      const districts = [...new Set(all.map((p) => p.district.trim()).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'vi', { numeric: true }),
      );
      const district = opts.district && districts.includes(opts.district) ? opts.district : '';
      const fq = foldPoiText(query);
      const matched = all.filter(
        (p) =>
          (!kind || p.kind === kind) &&
          (!district || p.district.trim() === district) &&
          (!source || p.source === source) &&
          (!fq || foldPoiText(`${p.name} ${p.address} ${p.osmId ?? ''}`).includes(fq)),
      );
      // Chưa có cột ẩn: mọi dòng đang hiện.
      const isHidden = (_p: Poi) => false;
      const counts: Record<PoiAdminTab, number> = {
        'tat-ca': matched.length,
        'dang-hien': matched.filter((p) => !isHidden(p)).length,
        'da-an': matched.filter(isHidden).length,
      };
      const inTab = tab === 'tat-ca' ? matched : matched.filter((p) => (tab === 'da-an') === isHidden(p));
      const pageCount = Math.max(1, Math.ceil(inTab.length / POI_ADMIN_PAGE_SIZE));
      const page = Math.min(Math.max(1, Math.floor(Number(opts.page) || 1)), pageCount);
      const shown = inTab.slice((page - 1) * POI_ADMIN_PAGE_SIZE, page * POI_ADMIN_PAGE_SIZE);
      const picked = opts.id ? all.find((p) => p.id === opts.id) ?? null : null;
      const refs = [...new Set([...shown, ...(picked ? [picked] : [])].map((p) => `poi:${p.id}`))];
      const likeRows = refs.length ? await db.rpc('place_like_counts', { placeRefs: refs }) : [];
      const likeOf = new Map(likeRows.map((r) => [r.placeRef, r.count]));
      const toRow = (p: Poi): PoiAdminRow => {
        const likes = likeOf.get(`poi:${p.id}`) ?? 0;
        return {
          id: p.id,
          name: p.name,
          address: p.address,
          kind: p.kind,
          kindLabel: POI_KIND_LABEL[p.kind],
          district: p.district,
          sourceLabel: POI_SOURCE_LABEL[p.source],
          likes,
          likesText: formatNumber(likes),
          status: isHidden(p) ? { text: 'Đã ẩn', tone: 'grey' } : { text: 'Đang hiện', tone: 'green' },
          edited: false,
        };
      };
      let selected: PoiAdminDetail | null = null;
      if (picked) {
        const row = toRow(picked);
        selected = {
          ...row,
          openingHours: picked.openingHours,
          lat: picked.lat,
          lng: picked.lng,
          source: picked.source,
          osmId: picked.osmId,
          hidden: isHidden(picked),
          sourceTag: picked.source === 'osm' && picked.osmId ? `OpenStreetMap · ${picked.osmId}` : 'Frego thêm',
          coordText: `Toạ độ ${coord(picked.lat)}, ${coord(picked.lng)} · Mã ${picked.osmId ?? picked.id}`,
          likesSummary: row.likes > 0 ? `${row.likesText} người đã lưu` : 'Chưa ai lưu',
          hideNote:
            row.likes > 0
              ? `${row.likesText} người đã lưu vẫn thấy nơi này trong Yêu thích của họ, mở được tấm chi tiết và bỏ lưu được.`
              : 'Chưa ai lưu nơi này.',
        };
      }
      const filtered = !!(query || kind || district || source);
      const from = (page - 1) * POI_ADMIN_PAGE_SIZE + 1;
      return {
        tab,
        tabs: (['tat-ca', 'dang-hien', 'da-an'] as PoiAdminTab[]).map((k) => ({ key: k, label: POI_TAB_LABEL[k], count: counts[k] })),
        query,
        kind,
        district,
        source,
        kinds: POI_KIND_ORDER.map((k) => ({ value: k, label: POI_KIND_LABEL[k] })),
        districts,
        sources: (['osm', 'frego'] as Poi['source'][]).map((k) => ({ value: k, label: POI_SOURCE_LABEL[k] })),
        filtered,
        rows: shown.map(toRow),
        page,
        pageCount,
        total: inTab.length,
        rangeText: inTab.length
          ? `${formatNumber(from)}–${formatNumber(from + shown.length - 1)} trong ${formatNumber(inTab.length)}`
          : '',
        emptyText:
          tab === 'da-an' && !filtered
            ? 'Chưa có nơi nào bị ẩn.'
            : filtered
              ? 'Không có địa điểm nào khớp. Thử bỏ bớt bộ lọc hoặc tìm bằng tên khác.'
              : 'Chưa có địa điểm nào.',
        capped: loaded.length >= POI_ADMIN_READ_CAP,
        selected,
      };
    },

    /** Toạ độ mọi địa điểm (gọn) để khung Thêm cảnh báo nơi có sẵn trong POI_DUPLICATE_WARN_M. */
    async getPoiPoints(): Promise<PoiPoint[]> {
      const list = await db.list('pois', { limit: POI_ADMIN_READ_CAP });
      return list.map((p) => ({ id: p.id, name: p.name, lat: p.lat, lng: p.lng }));
    },

    /**
     * Lịch sử một địa điểm: dòng nhật ký có tiền tố "Địa điểm <id>: " (id bất biến nên đổi tên không mất lịch sử;
     * khuôn mà RPC ghi ở máy chủ của khối QT 14 sẽ dùng). Chưa có lệnh ghi nên thường trống.
     */
    async getPoiHistory(id: string): Promise<{ id: string; text: string; meta: string }[]> {
      const prefix = `Địa điểm ${id}: `;
      const logs = await db.list('audit_logs', { order: { column: 'createdAt', ascending: false }, limit: 500 });
      return logs
        .filter((l) => l.action.startsWith(prefix))
        .map((l) => ({ id: l.id, text: l.action.slice(prefix.length), meta: `${formatDateTime(l.createdAt)} · ${l.actorName}` }));
    },
  };
  return service;
}

export type AdminOpsService = ReturnType<typeof createAdminOpsService>;
