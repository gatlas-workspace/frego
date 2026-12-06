/**
 * Rủ bạn (5j) và Lịch hẹn (4j): hàm đọc chỉ chạy trên DEMO (chờ migration M9). Kịch bản theo bảng V32-RuBan*, V32-LichHen.
 */
import { describe, expect, it } from 'vitest';
import {
  createMemoryDb,
  createMeetupService,
  createSeed,
  DEFAULT_MEETUP_REMINDER_PREFS,
  DEMO_USER_ID,
  joinVi,
  meetupInviteLink,
  meetupReminderPlan,
  normalizeMeetupCode,
  openStatusText,
  vn,
  type Db,
} from '../src';

function demo(userId: string | null = DEMO_USER_ID) {
  const db = createMemoryDb(createSeed());
  db.setUser(userId);
  return createMeetupService(db);
}

describe('meetup: đọc trên DEMO', () => {
  it('5j3: người tạo thấy hẹn Cà phê Mây đúng như bảng', async () => {
    const m = await demo().byCode('7kq2m');
    expect(m).not.toBeNull();
    expect(m!.role).toBe('host');
    expect(m!.whenText).toBe('Thứ Bảy, 05/12/2026 · 15:00');
    expect(m!.place.address).toBe('46 Lê Thánh Tôn, Bến Thành, Quận 1');
    expect(m!.invitedCount).toBe(2);
    expect(m!.invitees.map((x) => `${x.name}:${x.statusText}`)).toEqual(['Lan N.:Đồng ý', 'Hà P.:Chưa trả lời']);
    expect(m!.inviteLabel).toBe('frego.vn/r/7KQ2M');
    expect(m!.inviteUrl).toBe('https://frego.vn/r/7KQ2M');
    expect(m!.sentText).toBe('Gửi lúc 10:12');
    expect(m!.deal).toMatchObject({
      title: 'Đặt xe tới quán',
      conditionText: 'Khi điểm đến trong 500 m quanh quán',
      offerText: 'Đang tặng, đến 19:00',
      expiresText: 'HSD 31/12/2026',
      amount: 20000,
      providerId: 'grab',
      vehicleClass: 'car4',
    });
    expect(m!.place.mapsUrl.startsWith('https://www.google.com/maps/dir/?api=1&destination=')).toBe(true);
  });

  it('5j4: người được mời thấy ai sẽ đi; 5j5: hẹn đã đồng ý', async () => {
    const svc = demo();
    const inv = await svc.byCode('4HN8W');
    expect(inv!.role).toBe('guest');
    expect(inv!.myStatus).toBe('pending');
    expect(inv!.inviteTitle).toBe('Lan N. rủ bạn đi uống trà');
    expect(inv!.goingNames).toEqual(['Lan N.', 'Hà P.']);
    expect(inv!.goingText).toBe('Lan N. · Hà P. chưa trả lời');
    const ok = await svc.byCode('9QT5B');
    expect(ok!.myStatus).toBe('accepted');
  });

  it('chỉ thành viên thấy hẹn; khách và mã sai trả null', async () => {
    expect(await demo(null).byCode('7KQ2M')).toBeNull();
    expect(await demo('00000000-0000-4000-8000-0000000000ff').byCode('7KQ2M')).toBeNull();
    expect(await demo().byCode('KHONGCO')).toBeNull();
  });

  it('4j: hẹn sắp tới gồm hẹn mình tạo và hẹn đã đồng ý, gần nhất trước', async () => {
    const list = await demo().upcoming();
    expect(list.map((m) => m.code)).toEqual(['7KQ2M', '9QT5B']);
  });

  it('5j1, 5j2: nơi gợi ý và bạn bè mẫu', async () => {
    const svc = demo();
    const places = await svc.placeOptions();
    expect(places.map((p) => p.place.name)).toEqual(['Cà phê Mây', 'Tiệm trà Sen', 'Quán bún Ngõ Nhỏ', 'Công viên 23/9']);
    expect(places[0].sub).toBe('Cà phê · 350 m');
    expect(places[0].deal!.chipText).toBe('Grab ô tô −20.000đ');
    expect(places[3].deal).toBeNull();
    expect((await svc.friends()).map((f) => f.name)).toEqual(['Lan N.', 'Hà P.', 'Quốc V.', 'Thảo D.', 'Tuấn K.']);
  });

  it('/r: bản công khai không lộ id hay danh sách thành viên', async () => {
    const p = await demo(null).publicByCode('7KQ2M');
    expect(p).toMatchObject({
      hostName: 'Minh Anh',
      hostInitial: 'M',
      inviteTitle: 'Minh Anh rủ bạn đi cà phê',
      placeMeta: 'Cà phê · Đang mở · đến 22:00',
      whenText: 'Thứ Bảy, 05/12/2026 · 15:00',
    });
    const json = JSON.stringify(p);
    expect(json).not.toContain('mt-may');
    expect(json).not.toContain('Lan N.');
    expect(json).not.toContain(DEMO_USER_ID);
  });

  it('Supabase (chờ M9): mọi hàm trả rỗng', async () => {
    const db = createMemoryDb(createSeed());
    db.setUser(DEMO_USER_ID);
    const supa = { ...db, mode: 'supabase' as const, currentUserId: () => DEMO_USER_ID, now: () => db.now() } as unknown as Db;
    const svc = createMeetupService(supa);
    expect(await svc.upcoming()).toEqual([]);
    expect(await svc.byCode('7KQ2M')).toBeNull();
    expect(await svc.publicByCode('7KQ2M')).toBeNull();
    expect(await svc.placeOptions()).toEqual([]);
    expect(await svc.friends()).toEqual([]);
  });
});

describe('meetup: câu nhắc trước giờ hẹn (4j)', () => {
  const start = vn('2026-12-05 15:00');
  const now = new Date(vn('2026-12-05 10:45'));

  it('mặc định 30 phút + 1 ngày, hẹn tạo trong ngày: mốc 1 ngày đã qua (như bảng)', () => {
    const p = meetupReminderPlan(start, DEFAULT_MEETUP_REMINDER_PREFS.marks, now);
    expect(p.text).toBe('Với hẹn 15:00 hôm nay (Thứ Bảy): nhắc lúc 14:30. Mốc 1 ngày đã qua với hẹn này.');
    expect(p.timesText).toBe('14:30');
    expect(p.passed).toEqual(['d1']);
  });

  it('hẹn còn xa: liệt kê mốc theo thời gian, mốc khác ngày ghi thứ', () => {
    const early = new Date(vn('2026-12-03 09:00'));
    const p = meetupReminderPlan(start, ['m30', 'd1', 'm15'], early);
    expect(p.text).toBe('Với hẹn 15:00 Thứ Bảy, 05/12/2026: nhắc lúc 15:00 Thứ Sáu, 14:30 và 14:45.');
  });

  it('chỉ còn mốc đã qua, hoặc không chọn mốc nào', () => {
    expect(meetupReminderPlan(start, ['d1'], now).text).toBe(
      'Với hẹn 15:00 hôm nay (Thứ Bảy), mốc 1 ngày đã qua nên Frego không nhắc thêm.',
    );
    expect(meetupReminderPlan(start, [], now).text).toBe('Bạn sẽ không được nhắc trước giờ hẹn.');
  });

  it('hàm phụ', () => {
    expect(joinVi(['a'])).toBe('a');
    expect(joinVi(['a', 'b', 'c'])).toBe('a, b và c');
    expect(normalizeMeetupCode(' 7kq-2m ')).toBe('7KQ2M');
    expect(meetupInviteLink('7KQ2M').label).toBe('frego.vn/r/7KQ2M');
    expect(openStatusText('07:00 – 22:00', new Date(vn('2026-12-05 23:10')))).toBe('Đã đóng · mở lúc 07:00');
    expect(openStatusText(null, now)).toBeNull();
  });
});
