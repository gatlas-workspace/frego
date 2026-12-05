/**
 * Dữ liệu mẫu bổ sung theo bảng V32 cập nhật 06/12/2026 (seed/web-admin-v32.ts):
 * Thông báo có tin Be đã hẹn nên tuần này dùng đủ 2 tin. Test nối seed bổ sung nếu seed/index.ts chưa nối
 * (dòng đã có thì không nối lần hai), nên chạy được cả trước và sau khi thêm `add(adminV32Seed)`.
 */
import { describe, expect, it } from 'vitest';
import { createAdminOpsService, createMemoryDb, createSeed, DEMO_ADMIN_ID, PROMO_BROADCASTS_PER_WEEK } from '../src';
import type { Seed } from '../src/db/schema';
import { adminV32Seed } from '../src/seed/web-admin-v32';

function seedWithV32(): Seed {
  const s = createSeed();
  for (const [k, rows] of Object.entries(adminV32Seed) as [keyof Seed, { id: string }[]][]) {
    const table = s[k] as unknown as { id: string }[];
    for (const row of rows) if (!table.some((x) => x.id === row.id)) table.push(JSON.parse(JSON.stringify(row)));
  }
  return s;
}

describe('seed web-admin-v32', () => {
  it('Thông báo: tin Be đã hẹn vào bảng Tin đã soạn, tuần này dùng đủ lượt', async () => {
    const db = createMemoryDb(seedWithV32(), { userId: DEMO_ADMIN_ID });
    const v = await createAdminOpsService(db).getNotificationsAdmin();
    expect(v.composed.map((b) => [b.title, b.label.text, b.whenText])).toEqual([
      ['Green SM giảm 25% cả tuần', 'Đã gửi', '20/11 17:30'],
      ['Cuối tuần đi Be −10.000đ', 'Hẹn gửi', '22/11 09:00'],
    ]);
    expect(v.composed[1].recipientsText).toBe('ước tính 1.880');
    expect(v.weekly.used).toBe(PROMO_BROADCASTS_PER_WEEK);
    expect(v.weekly.remaining).toBe(0);
    // Bản nháp 28/11 (tuần sau) vẫn mở sẵn trong khung soạn.
    expect(v.draft?.sendAtText).toBe('28/11 17:30');
  });

  it('Tuần đã đủ tin vẫn hẹn được bản nháp sang tuần sau', async () => {
    const db = createMemoryDb(seedWithV32(), { userId: DEMO_ADMIN_ID });
    const svc = createAdminOpsService(db);
    const d = (await svc.getNotificationsAdmin()).draft!;
    const r = await svc.scheduleBroadcast({ id: d.id, title: d.title, body: d.body, sendAt: d.sendAtText });
    expect(r.broadcast.status).toBe('scheduled');
    const after = await svc.getNotificationsAdmin();
    expect(after.composed.map((b) => b.title)).toContain('Grab giảm 20% cuối tuần');
  });
});
