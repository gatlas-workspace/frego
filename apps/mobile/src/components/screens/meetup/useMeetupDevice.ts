// Lịch, nhắc, danh bạ trên máy cho nhóm màn Rủ bạn (5j) và Lịch hẹn (4j). Chạy hoàn toàn trên máy (lib/device).
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { meetupReminderPlan, type MeetupReminderPrefs, type MeetupView } from '@frego/core';
import { useOnAppActive, type DeviceAccess } from '@/lib/device/access';
import {
  calendarAccess,
  EMPTY_CALENDAR_STATE,
  loadCalendarState,
  requestCalendarAccess,
  setCalendarAuto,
  syncMeetupEvents,
  targetCalendarName,
  type MeetupCalendarState,
} from '@/lib/device/calendar';
import { syncMeetupReminders } from '@/lib/device/reminders';
import { useNotificationAccess } from '@/lib/device/useDeviceAccess';
import { useMeetupService } from './useMeetup';
import { useReminderPrefs } from './useReminderPrefs';

const CAL_KEY = ['device', 'meetup-calendar'] as const;

interface CalendarInfo {
  access: DeviceAccess;
  state: MeetupCalendarState;
  /** Lịch đang ghi vào (hàng "Lưu vào"). */
  calendarName: string | null;
}

async function readCalendarInfo(): Promise<CalendarInfo> {
  const [access, state] = await Promise.all([calendarAccess(), loadCalendarState()]);
  return { access, state, calendarName: access === 'granted' ? await targetCalendarName() : null };
}

/** "Tự thêm vào lịch" (4j): trạng thái công tắc, quyền Lịch, hẹn nào đã có trong lịch máy. */
export function useMeetupCalendar() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: CAL_KEY, queryFn: readCalendarInfo, staleTime: 0 });
  useOnAppActive(() => {
    qc.invalidateQueries({ queryKey: CAL_KEY });
  });
  const info = q.data;
  const on = !!info && info.state.auto && info.access === 'granted';

  /** Bật: xin quyền Lịch (hộp thoại hệ điều hành). Không được quyền thì công tắc tắt lại. Trả quyền nhận được. */
  const enable = useCallback(async (): Promise<DeviceAccess> => {
    const access = await requestCalendarAccess();
    const state = await setCalendarAuto(access === 'granted');
    qc.setQueryData<CalendarInfo>(CAL_KEY, {
      access,
      state,
      calendarName: access === 'granted' ? await targetCalendarName() : null,
    });
    return access;
  }, [qc]);

  const disable = useCallback(async () => {
    const state = await setCalendarAuto(false);
    qc.setQueryData<CalendarInfo>(CAL_KEY, (prev) => ({ ...(prev ?? { access: 'undetermined', calendarName: null }), state }));
  }, [qc]);

  const inCalendar = useCallback((meetupId: string) => typeof info?.state.events[meetupId] === 'string', [info]);

  return {
    loading: q.isLoading,
    access: info?.access,
    state: info?.state ?? EMPTY_CALENDAR_STATE,
    calendarName: info?.calendarName ?? null,
    on,
    enable,
    disable,
    inCalendar,
  };
}

/**
 * Đồng bộ hẹn với máy: ghi vào lịch (khi "Tự thêm vào lịch" bật) và lên lịch tin nhắc theo mốc ở 4j.
 * Chỉ hẹn người dùng tạo hoặc đã đồng ý. `complete`: danh sách là toàn bộ hẹn sắp tới (4j), xem `syncMeetupReminders`.
 * Không tự hỏi quyền: chỉ chạy khi đã có quyền.
 */
export function useMeetupDeviceSync(
  meetups: readonly MeetupView[] | undefined,
  prefs: MeetupReminderPrefs,
  opts: {
    /** Dữ liệu hẹn và cài đặt nhắc đã tải xong. */
    ready: boolean;
    complete?: boolean;
    /** Quyền thông báo (`useNotificationAccess`). */
    notifications?: DeviceAccess;
    /** "Tự thêm vào lịch" đang bật và có quyền (`useMeetupCalendar().on`). */
    calendarOn: boolean;
  },
) {
  const qc = useQueryClient();
  const [calendarFailed, setCalendarFailed] = useState(false);
  const list = useMemo(
    () => (meetups ?? []).filter((m) => m.role === 'host' || m.myStatus === 'accepted'),
    [meetups],
  );
  const listKey = list.map((m) => `${m.id}@${m.startsAt}`).join('|');
  const prefsKey = `${prefs.marks.join(',')}|${prefs.quiet}|${prefs.ride}`;
  const { ready, complete, notifications, calendarOn } = opts;

  useEffect(() => {
    if (!ready || !meetups) return;
    let alive = true;
    if (calendarOn && list.length) {
      syncMeetupEvents(list).then((r) => {
        if (!alive) return;
        setCalendarFailed(r.failed);
        qc.setQueryData<CalendarInfo>(CAL_KEY, (prev) =>
          prev && JSON.stringify(prev.state) !== JSON.stringify(r.state) ? { ...prev, state: r.state } : prev,
        );
      });
    }
    if (notifications === 'granted') syncMeetupReminders(list, prefs, { complete }).catch(() => {});
    return () => {
      alive = false;
    };
    // listKey / prefsKey thay cho mảng và đối tượng (đổi tham chiếu mỗi lần vẽ).
  }, [ready, listKey, prefsKey, calendarOn, notifications, complete]);

  return { calendarFailed };
}

/**
 * Màn một hẹn (5j3 người tạo, 5j5 đã đồng ý): đồng bộ hẹn này với lịch và nhắc trên máy, trả câu cho hàng trạng thái
 * "Đã tự thêm vào lịch" (FLOW5J_LICH mục B, C). Giờ nhắc theo đồng hồ của service (DEMO: mốc của kịch bản mẫu).
 */
export function useMeetupOnDevice(m: MeetupView) {
  const svc = useMeetupService();
  const { prefs, loaded } = useReminderPrefs();
  const cal = useMeetupCalendar();
  const notif = useNotificationAccess();
  const mine = m.role === 'host' || m.myStatus === 'accepted';
  useMeetupDeviceSync(mine ? [m] : [], prefs, { ready: loaded, notifications: notif.access, calendarOn: cal.on });
  const plan = meetupReminderPlan(m.startsAt, prefs.marks, svc.now());
  const notifOn = notif.access === 'granted';
  const remindText =
    prefs.marks.length === 0
      ? 'Bạn chưa chọn mốc nhắc trước giờ hẹn'
      : plan.upcoming.length === 0
        ? 'Các mốc nhắc đã qua với hẹn này'
        : notifOn
          ? `Nhắc bạn lúc ${plan.timesText}`
          : 'Thông báo đang tắt nên Frego chưa nhắc được';
  return {
    inCalendar: mine && cal.inCalendar(m.id),
    remindText,
    /** "nhắc lúc 14:30" cho dòng ngắn ở 5j3; null khi không có lần nhắc nào sẽ gửi. */
    remindShort: notifOn && plan.upcoming.length ? `nhắc lúc ${plan.timesText}` : null,
  };
}
