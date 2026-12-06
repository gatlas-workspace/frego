/**
 * 4j "Nhắc tôi trước giờ hẹn": lên lịch thông báo CỤC BỘ trên máy theo các mốc đã chọn (P5, không cần máy chủ).
 * Giờ nhắc tính ở `meetupReminderSchedule` (packages/core): bỏ mốc đã qua, dời tin trong giờ yên lặng 22:00–07:00 sang
 * 07:00, gộp mốc trùng giờ. Bỏ hết mốc (hoặc hẹn không còn trong danh sách) thì huỷ tin đã lên lịch.
 *
 * Mỗi tin có id `frego-hen-<id hẹn>-<giờ>[-xe]` để tìm lại và huỷ; bấm tin mở `/ru-ban/<mã>` (xem `lib/push.tsx`).
 * Đồng hồ là giờ thật của máy: hẹn DEMO (05/12/2026) đã qua thì không có tin nào được lên lịch.
 */
import { meetupReminderContent, meetupReminderSchedule, type MeetupReminderPrefs, type MeetupView } from '@frego/core';
import { ensureMeetupChannel, MEETUP_CHANNEL_ID, notificationAccess, Notifications } from './notifications';

const PREFIX = 'frego-hen-';
// Có "-xe" khi tin kèm nhắc đặt xe: bật/tắt "Nhắc đặt xe" đổi id nên tin cũ bị huỷ, tin mới đúng nội dung.
const idFor = (meetupId: string, at: Date, ride: boolean) => `${PREFIX}${meetupId}-${at.getTime()}${ride ? '-xe' : ''}`;
/** id hẹn trong id tin; so khớp đúng id (không theo tiền tố: hẹn "mt-a" không được đụng tin của hẹn "mt-a-2"). */
const meetupIdOf = (identifier: string) => /^frego-hen-(.+)-\d+(?:-xe)?$/.exec(identifier)?.[1] ?? null;

let chain: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const p = chain.then(fn, fn);
  chain = p.catch(() => undefined);
  return p;
}

export interface ReminderSyncOptions {
  /**
   * `true` khi `meetups` là TOÀN BỘ hẹn sắp tới (màn 4j): tin của hẹn không còn trong danh sách (đã huỷ, đã báo bận)
   * cũng bị huỷ. `false` (màn một hẹn): chỉ đụng tin của các hẹn được truyền vào.
   */
  complete?: boolean;
  now?: Date;
}

/**
 * Đồng bộ tin nhắc với lựa chọn ở 4j. Chưa có quyền thông báo thì không làm gì (không tự hỏi quyền).
 * Trả số tin đang chờ gửi của các hẹn được truyền vào; null khi không lên lịch được (web, chưa có quyền, lỗi máy).
 */
export function syncMeetupReminders(
  meetups: readonly MeetupView[],
  prefs: Pick<MeetupReminderPrefs, 'marks' | 'quiet' | 'ride'>,
  opts: ReminderSyncOptions = {},
): Promise<number | null> {
  return serial(async () => {
    const N = Notifications;
    if (!N || (await notificationAccess()) !== 'granted') return null;
    try {
      await ensureMeetupChannel();
      const now = opts.now ?? new Date();
      const mine = (await N.getAllScheduledNotificationsAsync()).filter((r) => r.identifier.startsWith(PREFIX));
      const ids = new Set(meetups.map((m) => m.id));
      const want = new Map<string, { m: MeetupView; at: Date; ride: boolean }>();
      for (const m of meetups) {
        for (const s of meetupReminderSchedule(m.startsAt, prefs, now)) want.set(idFor(m.id, s.at, s.ride), { m, at: s.at, ride: s.ride });
      }
      // Huỷ tin không còn cần: của hẹn đang xét mà mốc đã đổi, hoặc (khi danh sách đủ) của hẹn không còn.
      for (const r of mine) {
        const owner = meetupIdOf(r.identifier);
        const ofListed = owner !== null && ids.has(owner);
        if ((ofListed || opts.complete) && !want.has(r.identifier)) await N.cancelScheduledNotificationAsync(r.identifier);
      }
      const have = new Set(mine.map((r) => r.identifier));
      for (const [identifier, w] of want) {
        if (have.has(identifier)) continue;
        await N.scheduleNotificationAsync({
          identifier,
          content: { ...meetupReminderContent(w.m, w), data: { link: `/ru-ban/${w.m.code}` }, sound: 'default' },
          trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: w.at, channelId: MEETUP_CHANNEL_ID },
        });
      }
      return want.size;
    } catch {
      return null;
    }
  });
}
