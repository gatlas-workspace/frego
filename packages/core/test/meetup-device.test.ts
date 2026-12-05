/**
 * Nhắc cục bộ và sự kiện lịch của hẹn (4j, P5): hàm thuần dùng cho apps/mobile/src/lib/device.
 * Kịch bản theo bảng V32-LichHen: hẹn Cà phê Mây 15:00 Thứ Bảy 05/12/2026, đi cùng Lan N. và Hà P.
 */
import { describe, expect, it } from 'vitest';
import {
  createMemoryDb,
  createMeetupService,
  createSeed,
  DEMO_USER_ID,
  formatDateTime,
  meetupCalendarEvent,
  meetupCompanionNames,
  meetupReminderContent,
  meetupReminderSchedule,
  vn,
  type MeetupReminderPrefs,
} from '../src';

const at = (s: { at: Date }) => formatDateTime(s.at);

async function hostMeetup() {
  const db = createMemoryDb(createSeed());
  db.setUser(DEMO_USER_ID);
  const m = await createMeetupService(db).byCode('7KQ2M');
  if (!m) throw new Error('thiếu hẹn mẫu 7KQ2M');
  return m;
}

describe('meetupReminderSchedule', () => {
  const start = vn('2026-12-05 15:00');
  const base: Pick<MeetupReminderPrefs, 'marks' | 'quiet' | 'ride'> = { marks: [], quiet: true, ride: false };

  it('mốc mặc định 30 phút + 1 ngày, đặt từ hôm trước: hai lần nhắc theo thời gian', () => {
    const slots = meetupReminderSchedule(start, { ...base, marks: ['m30', 'd1'] }, new Date(vn('2026-12-03 09:00')));
    expect(slots.map(at)).toEqual(['04/12/2026 15:00', '05/12/2026 14:30']);
    expect(slots.map((s) => s.marks)).toEqual([['d1'], ['m30']]);
  });

  it('bỏ mốc đã qua (hẹn tạo trong ngày như bảng)', () => {
    const slots = meetupReminderSchedule(start, { ...base, marks: ['m30', 'd1'] }, new Date(vn('2026-12-05 10:45')));
    expect(slots.map(at)).toEqual(['05/12/2026 14:30']);
  });

  it('nhắc đặt xe gộp với mốc 30 phút', () => {
    const slots = meetupReminderSchedule(start, { ...base, marks: ['m30'], ride: true }, new Date(vn('2026-12-05 10:45')));
    expect(slots).toHaveLength(1);
    expect(slots[0]).toMatchObject({ marks: ['m30'], ride: true, shifted: false });
  });

  it('giờ yên lặng: tin lúc 23:00 dời sang 07:00 hôm sau; các mốc trùng 07:00 gộp lại', () => {
    const early = vn('2026-12-06 08:00');
    const now = new Date(vn('2026-12-04 12:00'));
    const slots = meetupReminderSchedule(early, { ...base, marks: ['h2', 'd1'] }, now);
    // 1 ngày trước = 08:00 05/12 (không trong giờ yên lặng); 2 giờ trước = 06:00 06/12 → 07:00 06/12.
    expect(slots.map(at)).toEqual(['05/12/2026 08:00', '06/12/2026 07:00']);
    expect(slots[1].shifted).toBe(true);

    const late = vn('2026-12-06 09:30');
    const merged = meetupReminderSchedule(late, { ...base, marks: ['h2', 'm15'] }, now);
    // 2 giờ trước = 07:30 (ngoài giờ yên lặng), 15 phút = 09:15.
    expect(merged.map(at)).toEqual(['06/12/2026 07:30', '06/12/2026 09:15']);

    const dawn = vn('2026-12-06 07:30');
    const both = meetupReminderSchedule(dawn, { ...base, marks: ['h1', 'h2'] }, now);
    // 06:30 và 05:30 đều dời về 07:00 → một lần nhắc.
    expect(both.map(at)).toEqual(['06/12/2026 07:00']);
    expect(both[0].marks.sort()).toEqual(['h1', 'h2']);
  });

  it('dời xong mà không còn trước giờ hẹn thì bỏ; tắt giờ yên lặng thì giữ nguyên giờ', () => {
    const start6 = vn('2026-12-06 06:30');
    const now = new Date(vn('2026-12-05 12:00'));
    expect(meetupReminderSchedule(start6, { ...base, marks: ['m30'] }, now)).toEqual([]);
    const off = meetupReminderSchedule(start6, { ...base, marks: ['m30'], quiet: false }, now);
    expect(off.map(at)).toEqual(['06/12/2026 06:00']);
  });

  it('không chọn mốc nào và tắt nhắc đặt xe: không nhắc', () => {
    expect(meetupReminderSchedule(start, base, new Date(vn('2026-12-01 09:00')))).toEqual([]);
  });
});

describe('nội dung nhắc và sự kiện lịch', () => {
  it('tin nhắc: tiêu đề nơi · giờ, thân có ngày và người đi cùng (không lặp dấu chấm sau "Hà P.")', async () => {
    const m = await hostMeetup();
    expect(meetupCompanionNames(m)).toEqual(['Lan N.', 'Hà P.']);
    const c = meetupReminderContent(m, { at: new Date(vn('2026-12-05 14:30')), ride: false });
    expect(c.title).toBe('Cà phê Mây · 15:00');
    expect(c.body).toBe('Hẹn 15:00 hôm nay (Thứ Bảy) với Lan N. và Hà P.');
    const day = meetupReminderContent(m, { at: new Date(vn('2026-12-04 15:00')), ride: true });
    expect(day.body.startsWith('Hẹn 15:00 ngày mai (Thứ Bảy) với Lan N. và Hà P. Đặt xe tới quán')).toBe(true);
  });

  it('sự kiện lịch chỉ gồm nơi, giờ, người đi cùng; dài 1 giờ, giờ Việt Nam', async () => {
    const m = await hostMeetup();
    const e = meetupCalendarEvent(m);
    expect(e.title).toBe('Cà phê Mây với Lan N. và Hà P.');
    expect(e.location).toBe('Cà phê Mây, 46 Lê Thánh Tôn, Bến Thành, Quận 1');
    expect(e.notes).toBe('Đi cùng: Lan N., Hà P.');
    expect(formatDateTime(e.startDate)).toBe('05/12/2026 15:00');
    expect(formatDateTime(e.endDate)).toBe('05/12/2026 16:00');
    expect(e.timeZone).toBe('Asia/Ho_Chi_Minh');
  });
});
