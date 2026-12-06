/**
 * 4j "Tự thêm vào lịch": ghi hẹn rủ bạn vào lịch mặc định của điện thoại (expo-calendar, API `legacy` chạy được cả
 * trên Expo Go). Chỉ ghi nơi, giờ, người đi cùng (`meetupCalendarEvent`); không đọc sự kiện khác.
 *
 * Lưu trên máy (AsyncStorage, như cài đặt nhắc 4j): công tắc và id sự kiện theo id hẹn. Id `null` = người dùng đã tự
 * xoá sự kiện trong app Lịch, Frego không thêm lại.
 *
 * Quyền: xin quyền Lịch đầy đủ (không "chỉ ghi" của iOS 17) để xoá được sự kiện khi hẹn bị huỷ (câu P7 chờ chốt).
 * Huỷ hẹn, báo bận là lệnh tin cậy của M9 (chưa có): khi có, gọi `removeMeetupEvent`.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Calendar from 'expo-calendar/legacy';
import { Platform } from 'react-native';
import { meetupCalendarEvent, type MeetupView } from '@frego/core';
import { deviceSupported, readAccess, type DeviceAccess } from './access';

const KEY = 'frego.meetup.calendar.v1';

export interface MeetupCalendarState {
  /** Công tắc "Tự thêm vào lịch" (mặc định tắt: chỉ bật khi người dùng đồng ý và cho quyền). */
  auto: boolean;
  /** id hẹn → id sự kiện trong lịch máy; `null` = người dùng đã xoá trong app Lịch. */
  events: Record<string, string | null>;
}

export const EMPTY_CALENDAR_STATE: MeetupCalendarState = { auto: false, events: {} };

export function calendarAccess(): Promise<DeviceAccess> {
  return readAccess(() => Calendar.getCalendarPermissionsAsync());
}

/** Hộp thoại xin quyền Lịch của hệ điều hành. Chỉ gọi khi người dùng vừa bật công tắc. */
export function requestCalendarAccess(): Promise<DeviceAccess> {
  return readAccess(() => Calendar.requestCalendarPermissionsAsync());
}

export async function loadCalendarState(): Promise<MeetupCalendarState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return EMPTY_CALENDAR_STATE;
    const saved = JSON.parse(raw) as Partial<MeetupCalendarState>;
    return { auto: !!saved.auto, events: { ...(saved.events ?? {}) } };
  } catch {
    return EMPTY_CALENDAR_STATE;
  }
}

export function saveCalendarState(s: MeetupCalendarState): Promise<void> {
  return AsyncStorage.setItem(KEY, JSON.stringify(s));
}

/** Lịch sẽ ghi vào: iOS lấy lịch mặc định; Android không có lịch mặc định nên lấy lịch chính ghi được của tài khoản. */
async function targetCalendar(): Promise<{ id: string; title: string } | null> {
  if (Platform.OS === 'ios') {
    const c = await Calendar.getDefaultCalendarAsync();
    return c?.id ? { id: c.id, title: c.title } : null;
  }
  const all = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const writable = all.filter((c) => c.allowsModifications);
  const c = writable.find((x) => x.isPrimary) ?? writable[0];
  return c ? { id: c.id, title: c.title } : null;
}

/** Tên lịch đang ghi vào (hàng "Lưu vào" ở 4j); null khi chưa có quyền hoặc máy không có lịch ghi được. */
export async function targetCalendarName(): Promise<string | null> {
  if (!deviceSupported) return null;
  try {
    return (await targetCalendar())?.title || null;
  } catch {
    return null;
  }
}

async function eventExists(eventId: string): Promise<boolean> {
  try {
    const e = await Calendar.getEventAsync(eventId);
    return !!e?.id;
  } catch {
    return false;
  }
}

/** Ghi một hẹn vào lịch máy, trả id sự kiện. */
export async function addMeetupEvent(m: MeetupView): Promise<string> {
  const cal = await targetCalendar();
  if (!cal) throw new Error('no-writable-calendar');
  const e = meetupCalendarEvent(m);
  return Calendar.createEventAsync(cal.id, { ...e, alarms: [] });
}

/** Xoá sự kiện Frego đã ghi (dùng khi huỷ hẹn / báo bận, chờ lệnh M9). Sự kiện đã mất thì bỏ qua. */
export async function removeMeetupEvent(eventId: string): Promise<void> {
  try {
    await Calendar.deleteEventAsync(eventId);
  } catch {
    // Người dùng đã tự xoá trong app Lịch.
  }
}

// Một lượt đồng bộ một lúc (4j và màn hẹn có thể cùng gọi): tránh ghi trùng một hẹn hai lần.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const p = chain.then(fn, fn);
  chain = p.catch(() => undefined);
  return p;
}

export interface CalendarSyncResult {
  state: MeetupCalendarState;
  /** Có hẹn chưa ghi được (máy không có lịch ghi được, lỗi hệ điều hành). */
  failed: boolean;
}

/**
 * Bảo đảm mỗi hẹn trong danh sách đã có trong lịch máy (khi công tắc bật và đã có quyền).
 * Hẹn đã ghi mà sự kiện không còn → đánh dấu `null`, không ghi lại.
 */
export function syncMeetupEvents(meetups: readonly MeetupView[]): Promise<CalendarSyncResult> {
  return serial(async () => {
    const state = await loadCalendarState();
    if (!state.auto || meetups.length === 0) return { state, failed: false };
    if ((await calendarAccess()) !== 'granted') return { state, failed: false };
    const events = { ...state.events };
    let changed = false;
    let failed = false;
    for (const m of meetups) {
      const cur = events[m.id];
      if (cur === null) continue;
      if (typeof cur === 'string') {
        if (await eventExists(cur)) continue;
        events[m.id] = null;
        changed = true;
        continue;
      }
      try {
        events[m.id] = await addMeetupEvent(m);
        changed = true;
      } catch {
        failed = true;
      }
    }
    const next = { ...state, events };
    if (changed) await saveCalendarState(next);
    return { state: next, failed };
  });
}

/** Bật / tắt "Tự thêm vào lịch". Tắt không xoá sự kiện đã ghi (chỉ dừng ghi hẹn mới). */
export function setCalendarAuto(auto: boolean): Promise<MeetupCalendarState> {
  return serial(async () => {
    const next = { ...(await loadCalendarState()), auto };
    await saveCalendarState(next);
    return next;
  });
}
