/**
 * Quản trị QT 8, 9, 10 khớp bảng V32 (WebQtDiemThuong, WebQtThongBao, WebQtBangGia):
 * chữ điều kiện quy tắc điểm, hạn dùng mã Frego, gợi ý số tin còn lại của tuần, câu báo đã hẹn gửi,
 * bảng giá chưa bật ghi "chưa có" và "—".
 */
import { describe, expect, it } from 'vitest';
import { broadcastWeekHelp, createAdminOpsService, createMemoryDb, createSeed, DEMO_ADMIN_ID, PROMO_BROADCASTS_PER_WEEK } from '../src';

const ops = () => {
  const db = createMemoryDb(createSeed(), { userId: DEMO_ADMIN_ID });
  return { db, svc: createAdminOpsService(db) };
};

/** Giờ VN "yyyy-mm-dd hh:mm" → Date. */
const vn = (s: string) => new Date(`${s.replace(' ', 'T')}:00+07:00`);

describe('broadcastWeekHelp (ô "Gửi lúc")', () => {
  // Thứ Tư 26/11/2026: tuần này 23/11 – 29/11, tuần sau 30/11 – 06/12.
  const now = vn('2026-11-26 10:00');

  it('tuần sau chưa có tin → "Tuần sau, còn 2 tin"', () => {
    expect(broadcastWeekHelp(vn('2026-12-01 17:30'), now, [])).toBe(`Tuần sau, còn ${PROMO_BROADCASTS_PER_WEEK} tin`);
  });

  it('chỉ đếm tin trong cùng tuần (thứ Hai – Chủ nhật, giờ VN)', () => {
    const times = [vn('2026-11-23 00:30').toISOString(), vn('2026-11-30 09:00').toISOString()];
    expect(broadcastWeekHelp(vn('2026-11-29 20:00'), now, times)).toBe(`Tuần này, còn ${PROMO_BROADCASTS_PER_WEEK - 1} tin`);
    expect(broadcastWeekHelp(vn('2026-12-06 08:00'), now, times)).toBe(`Tuần sau, còn ${PROMO_BROADCASTS_PER_WEEK - 1} tin`);
  });

  it('tuần xa hơn ghi khoảng ngày; tuần đủ tin thì báo chọn tuần khác', () => {
    expect(broadcastWeekHelp(vn('2026-12-09 17:30'), now, [])).toBe(`Tuần 07/12 – 13/12, còn ${PROMO_BROADCASTS_PER_WEEK} tin`);
    const full = Array.from({ length: PROMO_BROADCASTS_PER_WEEK }, (_, i) => vn(`2026-11-2${4 + i} 09:00`).toISOString());
    expect(broadcastWeekHelp(vn('2026-11-27 17:30'), now, full)).toBe(`Tuần này đã đủ ${PROMO_BROADCASTS_PER_WEEK} tin, chọn tuần khác`);
  });
});

describe('QT 9 · Thông báo', () => {
  it('promoSendTimes gồm giờ gửi của tin ưu đãi chung đã hẹn hoặc đã gửi', async () => {
    const { svc } = ops();
    const v = await svc.getNotificationsAdmin();
    expect(v.promoSendTimes.length).toBe(v.composed.length);
  });

  it('hẹn gửi xong báo "cho khoảng N người" và tin đã vào bảng Tin đã soạn', async () => {
    const { db, svc } = ops();
    // Chọn một tuần còn trống lượt, giờ 10:00 (ngoài giờ yên lặng).
    const all = (await svc.getNotificationsAdmin()).promoSendTimes;
    let at = new Date(db.now().getTime() + 7 * 86_400_000);
    while (broadcastWeekHelp(at, db.now(), all).includes('đã đủ')) at = new Date(at.getTime() + 7 * 86_400_000);
    const p = (n: number) => String(n).padStart(2, '0');
    const local = new Date(at.getTime() + 7 * 3_600_000);
    const sendAt = `${p(local.getUTCDate())}/${p(local.getUTCMonth() + 1)}/${local.getUTCFullYear()} 10:00`;
    const r = await svc.scheduleBroadcast({ title: 'Thử tin', body: 'Nội dung thử', sendAt });
    expect(r.message).toMatch(/^Đã hẹn gửi lúc 10:00 ngày \d{2}\/\d{2} cho khoảng [\d.]+ người\. Tin đã vào bảng Tin đã soạn\.$/);
  });
});

describe('QT 8 · Điểm và mã Frego', () => {
  it('điều kiện báo giá một chạm, dòng phụ biên nhận email, hạn dùng "từ lúc nhận"', async () => {
    const { svc } = ops();
    const v = await svc.getPointsAdmin();
    const tap = v.rules.find((r) => r.key === 'tap')!;
    expect(tap.condition).toBe('Chọn Rẻ hơn, Đúng khoảng hoặc Đắt hơn. Một lần mỗi chuyến đã dùng mã');
    const receipt = v.rules.find((r) => r.key === 'receipt')!;
    expect(receipt.conditionSub).toBe('Tự đọc biên nhận từ email của hãng khi đã liên kết');
    expect(v.codes.length).toBeGreaterThan(0);
    for (const c of v.codes) expect(c.validityText).toMatch(/^\d+ ngày từ lúc nhận$/);
  });
});

describe('QT 10 · Bảng giá: bảng chưa bật', () => {
  it('ghi "chưa có" ở Mở cửa và "—" ở các cột số', async () => {
    const { svc } = ops();
    const v = await svc.getFareTables('hcm');
    const off = v.rows.filter((r) => r.muted);
    expect(off.length).toBeGreaterThan(0);
    for (const r of off) {
      expect([r.openText, r.perKmText, r.perMinText, r.peakText, r.accuracyText]).toEqual(['chưa có', '—', '—', '—', '—']);
    }
    const on = v.rows.find((r) => !r.muted)!;
    expect(on.openText).toMatch(/đ$/);
  });
});
