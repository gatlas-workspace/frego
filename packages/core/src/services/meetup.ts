/**
 * Rủ bạn (5j1–5j6) và Lịch hẹn (4j): hàm ĐỌC cho màn hình (bảng V32-RuBan*, V32-LichHen; docs/design/v32/FLOW5J.md, FLOW5J_LICH.md).
 *
 * CHỜ MIGRATION M9 (G24): chưa có bảng `meetups`, `meetup_members`, RPC `meetup_public`.
 * - DEMO (`db.mode === 'demo'`): đọc dữ liệu mẫu `seed/meetup.ts`.
 * - Supabase: mọi hàm trả rỗng / null. Không có lệnh ghi nào ở đây (tạo hẹn, trả lời, hủy, nhắc lại): các lệnh đó là lệnh
 *   tin cậy của M9, phải làm cùng lúc ở `db/memory.ts` và SQL.
 */
import { serviceShortLabel } from '../catalog';
import type { Object3DKey } from '../catalog';
import type { Db } from '../db/types';
import { formatDate, formatDiscount, formatMeters, formatTime, vnParts, weekdayName } from '../format';
import {
  MEETUP_DEMO_NOW,
  meetupFriends,
  meetupPlaceOptions,
  meetups as demoMeetups,
  type MeetupMemberStatus,
  type MeetupSeed,
  type MeetupSeedDeal,
  type MeetupSeedPlace,
} from '../seed/meetup';
import { brand } from '../brand';
import type { ProviderId, VehicleClass } from '../types';
import { shiftOutOfQuietHours } from './admin-ops';

export type { MeetupMemberStatus } from '../seed/meetup';

/* ───────────────────────── Kiểu dữ liệu cho màn hình ───────────────────────── */

export interface MeetupPlaceView {
  /** Điểm đến cho luồng đặt xe (`useStartTrip().go`): "biz:<quán>" hoặc id địa điểm. */
  ref: string;
  name: string;
  /** "Cà phê" */
  kind: string;
  /** "46 Lê Thánh Tôn, Bến Thành, Quận 1" */
  address: string;
  /** "46 Lê Thánh Tôn, Bến Thành" */
  addressShort: string;
  object3d: Object3DKey;
  lat: number;
  lng: number;
  /** Link Google Maps chỉ đường (https, mở được trong trình duyệt của Zalo/Facebook). */
  mapsUrl: string;
}

export interface MeetupDealView {
  campaignId: string;
  providerId: ProviderId;
  vehicleClass: VehicleClass;
  amount: number;
  /** "Đặt xe tới quán" */
  title: string;
  /** "Khi điểm đến trong 500 m quanh quán" */
  conditionText: string;
  /** "Đang tặng, đến 19:00" */
  offerText: string;
  /** "HSD 31/12/2026" */
  expiresText: string;
  /** Chip ở hàng nơi 5j1: "Grab ô tô −20.000đ" */
  chipText: string;
}

export interface MeetupMemberView {
  id: string;
  name: string;
  status: MeetupMemberStatus;
  /** "Đồng ý" · "Chưa trả lời" · "Từ chối" (bảng V32-RuBanDaGui) */
  statusText: string;
  isHost: boolean;
}

export interface MeetupView {
  id: string;
  code: string;
  /** host: người dùng tạo hẹn (5j3); guest: người được mời (5j4, 5j5). */
  role: 'host' | 'guest';
  hostName: string;
  /** "Minh Anh rủ bạn đi cà phê" (5j4, /r) */
  inviteTitle: string;
  place: MeetupPlaceView;
  deal: MeetupDealView | null;
  startsAt: string;
  /** "Thứ Bảy, 05/12/2026" */
  dateText: string;
  /** "15:00" */
  timeText: string;
  /** "Thứ Bảy, 05/12/2026 · 15:00" */
  whenText: string;
  note: string | null;
  /** "Gửi lúc 10:12" */
  sentText: string;
  /** Người được mời (không gồm người tạo), cho 5j3. */
  invitees: MeetupMemberView[];
  /** Mọi người trong hẹn trừ người đang xem, người tạo đứng đầu (5j4 "Ai sẽ đi"). */
  others: MeetupMemberView[];
  /** Tên người trong hẹn trừ người đang xem và người từ chối (người đi trước), cho hàng avatar 5j4. */
  goingNames: string[];
  /** "Minh Anh · Hà P. chưa trả lời" (5j4). */
  goingText: string;
  /** Trả lời của người đang xem (guest); null với người tạo. */
  myStatus: MeetupMemberStatus | null;
  /** Số người đã rủ (5j3 "Đã rủ 2 bạn"). */
  invitedCount: number;
  /** "https://frego.vn/r/7KQ2M" */
  inviteUrl: string;
  /** "frego.vn/r/7KQ2M" */
  inviteLabel: string;
}

/** Bản công khai cho trang /r/[mã] (người chưa có Frego): không có id, không có danh sách thành viên. */
export interface MeetupPublicView {
  code: string;
  hostName: string;
  hostInitial: string;
  inviteTitle: string;
  note: string | null;
  sentText: string;
  placeName: string;
  /** "Cà phê · Đang mở · đến 22:00" */
  placeMeta: string;
  address: string;
  object3d: Object3DKey;
  mapsUrl: string;
  whenText: string;
}

export interface MeetupPlaceOption {
  key: string;
  group: 'deal' | 'fav';
  place: MeetupPlaceView;
  /** "Cà phê · 350 m" */
  sub: string;
  deal: MeetupDealView | null;
}

export interface MeetupFriend {
  id: string;
  name: string;
}

/* ───────────────────────── Nhắc trước giờ hẹn (4j) ───────────────────────── */

export type MeetupRemindMark = 'm15' | 'm30' | 'h1' | 'h2' | 'd1';

export const MEETUP_REMIND_MARKS: { key: MeetupRemindMark; label: string; minutes: number }[] = [
  { key: 'm15', label: '15 phút', minutes: 15 },
  { key: 'm30', label: '30 phút', minutes: 30 },
  { key: 'h1', label: '1 giờ', minutes: 60 },
  { key: 'h2', label: '2 giờ', minutes: 120 },
  { key: 'd1', label: '1 ngày', minutes: 1440 },
];

/** Cài đặt nhắc hẹn (4j). Lưu trên máy (nhắc cục bộ, P5); chưa có bảng trên máy chủ. */
export interface MeetupReminderPrefs {
  marks: MeetupRemindMark[];
  /** Khi bạn bè trả lời */
  reply: boolean;
  /** Khi hẹn đổi giờ hoặc bị hủy */
  change: boolean;
  /** Nhắc đặt xe trước giờ đi */
  ride: boolean;
  /** Không nhắc từ 22:00 đến 07:00 */
  quiet: boolean;
}

export const DEFAULT_MEETUP_REMINDER_PREFS: MeetupReminderPrefs = {
  marks: ['m30', 'd1'],
  reply: true,
  change: true,
  ride: true,
  quiet: true,
};

export interface MeetupReminderPlan {
  /** Mốc còn tới, theo thứ tự thời gian. */
  upcoming: { key: MeetupRemindMark; at: Date; text: string }[];
  /** Mốc đã qua với hẹn này. */
  passed: MeetupRemindMark[];
  /** Câu dưới hàng chip (bảng V32-LichHen). */
  text: string;
  /** "14:30" hoặc "15:00 Thứ Sáu và 14:30" (dòng "Nhắc bạn lúc …" ở 5j5). */
  timesText: string;
}

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;
const vnDay = (d: Date | string | number) => Math.floor((new Date(d).getTime() + VN_OFFSET_MS) / DAY_MS);

/** "a", "a và b", "a, b và c" */
export function joinVi(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} và ${items[items.length - 1]}`;
}

/** Cụm ngày của hẹn so với hôm nay: "hôm nay (Thứ Bảy)" · "ngày mai (Chủ nhật)" · "Thứ Hai, 07/12/2026". */
export function meetupDayPhrase(startsAt: Date | string, now: Date): string {
  const diff = vnDay(startsAt) - vnDay(now);
  const wd = weekdayName(startsAt);
  if (diff === 0) return `hôm nay (${wd})`;
  if (diff === 1) return `ngày mai (${wd})`;
  return `${wd}, ${formatDate(startsAt)}`;
}

/**
 * Các mốc nhắc của một hẹn và câu mô tả (bảng V32-LichHen, mục "Nhắc tôi trước giờ hẹn").
 * Mốc đã qua (VD hẹn tạo trong ngày với mốc 1 ngày) không liệt kê, chỉ nói rõ.
 */
export function meetupReminderPlan(startsAt: Date | string, marks: readonly MeetupRemindMark[], now: Date): MeetupReminderPlan {
  const start = new Date(startsAt);
  const picked = MEETUP_REMIND_MARKS.filter((m) => marks.includes(m.key));
  const times = picked
    .map((m) => ({ key: m.key, label: m.label, at: new Date(start.getTime() - m.minutes * 60_000) }))
    .sort((a, b) => a.at.getTime() - b.at.getTime());
  const future = times.filter((t) => t.at.getTime() > now.getTime());
  const passed = times.filter((t) => t.at.getTime() <= now.getTime());
  const upcoming = future.map((t) => ({
    key: t.key,
    at: t.at,
    text: vnDay(t.at) === vnDay(start) ? formatTime(t.at) : `${formatTime(t.at)} ${weekdayName(t.at)}`,
  }));
  const head = `Với hẹn ${formatTime(start)} ${meetupDayPhrase(start, now)}`;
  const timesText = joinVi(upcoming.map((u) => u.text));
  // Thứ tự nhãn mốc đã qua: như hàng chip (15 phút → 1 ngày).
  const passedLabels = MEETUP_REMIND_MARKS.filter((m) => passed.some((p) => p.key === m.key)).map((m) => m.label);
  let text = 'Bạn sẽ không được nhắc trước giờ hẹn.';
  if (upcoming.length) {
    text = `${head}: nhắc lúc ${timesText}.` + (passedLabels.length ? ` Mốc ${joinVi(passedLabels)} đã qua với hẹn này.` : '');
  } else if (passedLabels.length) {
    text = `${head}, mốc ${joinVi(passedLabels)} đã qua nên Frego không nhắc thêm.`;
  }
  return { upcoming, passed: passed.map((p) => p.key), text, timesText };
}

/* ───────────────── Nhắc và lịch trên máy người dùng (4j, P5 "nhắc cục bộ") ─────────────────
 * Hàm thuần cho apps/mobile/src/lib/device: app tự lên lịch thông báo cục bộ và tự ghi sự kiện vào lịch điện thoại,
 * không cần máy chủ. Giờ tính theo giờ Việt Nam (format.ts).
 */

/** "Nhắc đặt xe trước giờ đi": trước giờ hẹn 30 phút (bảng V32-LichHen). */
export const MEETUP_RIDE_REMIND_MINUTES = 30;
/** Hẹn chưa có giờ kết thúc: sự kiện trong lịch dài 1 giờ. */
export const MEETUP_CALENDAR_EVENT_MINUTES = 60;

export interface MeetupReminderSlot {
  /** Lúc gửi (đã dời khỏi giờ yên lặng nếu bật). */
  at: Date;
  /** Các mốc gộp vào lần nhắc này (VD hai mốc cùng dời về 07:00 thì chỉ nhắc một lần). */
  marks: MeetupRemindMark[];
  /** Lần nhắc có kèm "đặt xe tới quán" (pref `ride`). */
  ride: boolean;
  /** Đã dời khỏi giờ yên lặng 22:00–07:00. */
  shifted: boolean;
}

/** Tên người đi cùng (bỏ người từ chối), theo góc nhìn của người đang xem. */
export function meetupCompanionNames(m: Pick<MeetupView, 'role' | 'invitees' | 'others'>): string[] {
  return (m.role === 'host' ? m.invitees : m.others).filter((x) => x.status !== 'declined').map((x) => x.name);
}

/**
 * Các lần nhắc cục bộ cho một hẹn: mỗi mốc đã chọn (và mốc đặt xe 30 phút nếu bật), bỏ mốc đã qua.
 * Giờ yên lặng bật thì tin rơi vào 22:00–07:00 dời sang 07:00 (`shiftOutOfQuietHours`); dời xong mà không còn trước
 * giờ hẹn thì bỏ (nhắc sau giờ hẹn vô ích). Các mốc trùng giờ gộp lại. Kết quả xếp theo thời gian.
 */
export function meetupReminderSchedule(
  startsAt: Date | string,
  prefs: Pick<MeetupReminderPrefs, 'marks' | 'quiet' | 'ride'>,
  now: Date,
): MeetupReminderSlot[] {
  const start = new Date(startsAt).getTime();
  const raw: { mark: MeetupRemindMark | null; minutes: number }[] = [
    ...MEETUP_REMIND_MARKS.filter((m) => prefs.marks.includes(m.key)).map((m) => ({ mark: m.key, minutes: m.minutes })),
    ...(prefs.ride ? [{ mark: null, minutes: MEETUP_RIDE_REMIND_MINUTES }] : []),
  ];
  const byTime = new Map<number, MeetupReminderSlot>();
  for (const r of raw) {
    const original = new Date(start - r.minutes * 60_000);
    if (original.getTime() <= now.getTime()) continue;
    const s = prefs.quiet ? shiftOutOfQuietHours(original) : { at: original, shifted: false };
    if (s.at.getTime() >= start) continue;
    const key = s.at.getTime();
    const slot = byTime.get(key) ?? { at: s.at, marks: [], ride: false, shifted: false };
    if (r.mark) slot.marks.push(r.mark);
    else slot.ride = true;
    slot.shifted = slot.shifted || s.shifted;
    byTime.set(key, slot);
  }
  return [...byTime.values()].sort((a, b) => a.at.getTime() - b.at.getTime());
}

const endSentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

/** Nội dung một tin nhắc cục bộ: "Cà phê Mây · 15:00" / "Hẹn 15:00 hôm nay (Thứ Bảy) với Lan N. và Hà P." */
export function meetupReminderContent(
  m: Pick<MeetupView, 'role' | 'invitees' | 'others' | 'place' | 'deal' | 'startsAt' | 'timeText'>,
  slot: Pick<MeetupReminderSlot, 'at' | 'ride'>,
): { title: string; body: string } {
  const names = meetupCompanionNames(m);
  let body = endSentence(`Hẹn ${m.timeText} ${meetupDayPhrase(m.startsAt, slot.at)}${names.length ? ` với ${joinVi(names)}` : ''}`);
  if (slot.ride) {
    body += m.deal ? ` Đặt xe tới quán, quán đang tặng ${m.deal.chipText}.` : ' Đặt xe tới quán để đến đúng giờ.';
  }
  return { title: `${m.place.name} · ${m.timeText}`, body };
}

/**
 * Sự kiện ghi vào lịch điện thoại. Chỉ gồm nơi, giờ và người đi cùng (câu riêng tư của bảng V32-LichHen).
 * Không đặt báo thức của lịch: nhắc do Frego gửi theo các mốc ở 4j, tránh nhắc hai lần.
 */
export function meetupCalendarEvent(
  m: Pick<MeetupView, 'role' | 'invitees' | 'others' | 'place' | 'startsAt'>,
): { title: string; location: string; notes: string; startDate: Date; endDate: Date; timeZone: string } {
  const names = meetupCompanionNames(m);
  const start = new Date(m.startsAt);
  return {
    title: names.length ? `${m.place.name} với ${joinVi(names)}` : m.place.name,
    location: `${m.place.name}, ${m.place.address}`,
    notes: names.length ? `Đi cùng: ${names.join(', ')}` : '',
    startDate: start,
    endDate: new Date(start.getTime() + MEETUP_CALENDAR_EVENT_MINUTES * 60_000),
    timeZone: 'Asia/Ho_Chi_Minh',
  };
}

/* ───────────────────────── Hàm định dạng ───────────────────────── */

const STATUS_TEXT: Record<MeetupMemberStatus, string> = {
  accepted: 'Đồng ý',
  pending: 'Chưa trả lời',
  declined: 'Từ chối',
};

export function meetupMapsUrl(p: { name: string; address: string }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.name}, ${p.address}, TP.HCM`)}`;
}

/** Liên kết mời: { url: "https://frego.vn/r/7KQ2M", label: "frego.vn/r/7KQ2M" }. */
export function meetupInviteLink(code: string): { url: string; label: string } {
  const label = `${brand.web.domain}/r/${code}`;
  return { url: `https://${label}`, label };
}

/** Chuẩn hoá mã trong liên kết /r: chữ in hoa, số; bỏ ký tự khác. */
export function normalizeMeetupCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
}

/** "Đang mở · đến 22:00" · "Đã đóng · mở lúc 07:00" theo giờ Việt Nam; null nếu không rõ giờ. */
export function openStatusText(openHours: string | null, now: Date): string | null {
  const m = openHours?.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const from = Number(m[1]) * 60 + Number(m[2]);
  const to = Number(m[3]) * 60 + Number(m[4]);
  const p = vnParts(now);
  const cur = p.hour * 60 + p.minute;
  const open = from <= to ? cur >= from && cur < to : cur >= from || cur < to;
  const hhmm = (x: number) => `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
  return open ? `Đang mở · đến ${hhmm(to)}` : `Đã đóng · mở lúc ${hhmm(from)}`;
}

function sentText(createdAt: string, now: Date): string {
  return vnDay(createdAt) === vnDay(now)
    ? `Gửi lúc ${formatTime(createdAt)}`
    : `Gửi lúc ${formatTime(createdAt)} ngày ${formatDate(createdAt)}`;
}

function placeView(p: MeetupSeedPlace): MeetupPlaceView {
  return {
    ref: p.ref,
    name: p.name,
    kind: p.kind,
    address: p.address,
    addressShort: p.addressShort,
    object3d: p.object3d,
    lat: p.lat,
    lng: p.lng,
    mapsUrl: meetupMapsUrl(p),
  };
}

function dealView(d: MeetupSeedDeal | null): MeetupDealView | null {
  if (!d) return null;
  return {
    campaignId: d.campaignId,
    providerId: d.providerId,
    vehicleClass: d.vehicleClass,
    amount: d.amount,
    title: 'Đặt xe tới quán',
    conditionText: `Khi điểm đến trong ${formatMeters(d.radiusM)} quanh quán`,
    offerText: `Đang tặng, đến ${d.hoursTo}`,
    expiresText: `HSD ${formatDate(d.expiresAt)}`,
    chipText: `${serviceShortLabel(d.providerId, d.vehicleClass)} ${formatDiscount(d.amount)}`,
  };
}

function toView(m: MeetupSeed, viewerId: string, now: Date): MeetupView | null {
  const isHost = m.hostUserId === viewerId;
  const mine = m.members.find((x) => x.userId === viewerId) ?? null;
  if (!isHost && !mine) return null; // chỉ thành viên thấy hẹn
  const member = (x: MeetupSeed['members'][number]): MeetupMemberView => ({
    id: x.id,
    name: x.name,
    status: x.status,
    statusText: STATUS_TEXT[x.status],
    isHost: false,
  });
  const host: MeetupMemberView = { id: `${m.id}-host`, name: m.hostName, status: 'accepted', statusText: STATUS_TEXT.accepted, isHost: true };
  const invitees = m.members.map(member);
  const others = [...(isHost ? [] : [host]), ...invitees.filter((x) => x.id !== mine?.id)];
  const going = others.filter((x) => x.status === 'accepted');
  const pending = others.filter((x) => x.status === 'pending');
  const goingText = [
    ...going.map((x) => x.name),
    ...(pending.length ? [`${joinVi(pending.map((x) => x.name))} chưa trả lời`] : []),
  ].join(' · ');
  const link = meetupInviteLink(m.code);
  return {
    id: m.id,
    code: m.code,
    role: isHost ? 'host' : 'guest',
    hostName: m.hostName,
    inviteTitle: `${m.hostName} rủ bạn ${m.place.activity}`,
    place: placeView(m.place),
    deal: dealView(m.deal),
    startsAt: m.startsAt,
    dateText: `${weekdayName(m.startsAt)}, ${formatDate(m.startsAt)}`,
    timeText: formatTime(m.startsAt),
    whenText: `${weekdayName(m.startsAt)}, ${formatDate(m.startsAt)} · ${formatTime(m.startsAt)}`,
    note: m.note,
    sentText: sentText(m.createdAt, now),
    invitees,
    others,
    goingNames: [...going, ...pending].map((x) => x.name),
    goingText,
    myStatus: isHost ? null : (mine?.status ?? null),
    invitedCount: m.members.length,
    inviteUrl: link.url,
    inviteLabel: link.label,
  };
}

/* ───────────────────────── Service ───────────────────────── */

export interface MeetupServiceOptions {
  /** Đồng hồ (mặc định: DEMO dùng mốc của kịch bản mẫu 05/12/2026; Supabase dùng `db.now()`). */
  now?: () => Date;
}

export function createMeetupService(db: Db, opts: MeetupServiceOptions = {}) {
  const demo = db.mode === 'demo';
  const now = opts.now ?? (demo ? () => new Date(MEETUP_DEMO_NOW) : () => db.now());
  // Chờ migration M9: bản Supabase chưa có bảng hẹn nên trả rỗng.
  const rows = (): MeetupSeed[] => (demo ? demoMeetups.filter((m) => m.status === 'active') : []);

  return {
    /** Đồng hồ dùng cho màn hẹn (ngày "Giờ hẹn" ở 5j2, câu nhắc ở 4j). */
    now,

    /** 5j1: nơi gần bạn đang tặng mã + nơi bạn thích. */
    async placeOptions(): Promise<MeetupPlaceOption[]> {
      if (!demo) return [];
      return meetupPlaceOptions.map((o) => ({
        key: o.key,
        group: o.group,
        place: placeView(o.place),
        sub: `${o.place.kind} · ${formatMeters(o.distanceM)}`,
        deal: dealView(o.deal),
      }));
    },

    /** 5j2: bạn trên Frego (DEMO). Bản thật chờ P6 (danh bạ) và M9. */
    async friends(): Promise<MeetupFriend[]> {
      return demo ? meetupFriends.map((f) => ({ ...f })) : [];
    },

    /** 4j "Hẹn sắp tới": hẹn mình tạo hoặc đã đồng ý, chưa tới giờ, gần nhất trước. */
    async upcoming(): Promise<MeetupView[]> {
      const uid = db.currentUserId();
      if (!uid) return [];
      const t = now();
      return rows()
        .map((m) => toView(m, uid, t))
        .filter((v): v is MeetupView => !!v && (v.role === 'host' || v.myStatus === 'accepted'))
        .filter((v) => new Date(v.startsAt).getTime() > t.getTime())
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    },

    /** 5j3, 5j4, 5j5: một hẹn theo mã, chỉ khi người đang xem là người tạo hoặc người được mời. */
    async byCode(code: string): Promise<MeetupView | null> {
      const uid = db.currentUserId();
      const c = normalizeMeetupCode(code);
      if (!uid || !c) return null;
      const m = rows().find((x) => x.code === c);
      return m ? toView(m, uid, now()) : null;
    },

    /** /r/[mã]: bản công khai (chờ RPC `meetup_public` của M9). */
    async publicByCode(code: string): Promise<MeetupPublicView | null> {
      const c = normalizeMeetupCode(code);
      const m = c ? rows().find((x) => x.code === c) : undefined;
      if (!m) return null;
      const t = now();
      const open = openStatusText(m.place.openHours, t);
      return {
        code: m.code,
        hostName: m.hostName,
        hostInitial: m.hostName.trim().charAt(0).toUpperCase(),
        inviteTitle: `${m.hostName} rủ bạn ${m.place.activity}`,
        note: m.note,
        sentText: sentText(m.createdAt, t),
        placeName: m.place.name,
        placeMeta: [m.place.kind, open].filter(Boolean).join(' · '),
        address: m.place.address,
        object3d: m.place.object3d,
        mapsUrl: meetupMapsUrl(m.place),
        whenText: `${weekdayName(m.startsAt)}, ${formatDate(m.startsAt)} · ${formatTime(m.startsAt)}`,
      };
    },
  };
}

export type MeetupService = ReturnType<typeof createMeetupService>;
