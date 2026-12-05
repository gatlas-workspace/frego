/**
 * DN 1 · Tổng quan: vế "Frego đã nhắc nạp lúc …" sau thanh cảnh báo ví (WebDnTongQuan, G19 phần đọc).
 * Chỉ đọc `campaign_events`; không đổi chữ `lowBalance` của getOverview.
 */
import { describe, expect, it } from 'vitest';
import { createBusinessService, createMemoryDb, createSeed, DEMO_OWNER_ID } from '../src';

const BIZ = 'biz-cafe-may';

function owner() {
  const db = createMemoryDb(createSeed(), { userId: DEMO_OWNER_ID });
  return { db, svc: createBusinessService(db, BIZ) };
}

describe('DN 1 · lần Frego nhắc nạp ví', () => {
  it('đọc sự kiện nhắc nạp mới nhất của quán trong dữ liệu mẫu', async () => {
    const { svc } = owner();
    const r = await svc.getTopupReminder();
    expect(r?.text).toBe('Frego đã nhắc nạp lúc 22/11 09:00.');
  });

  it('không có sự kiện nhắc nạp trong 7 ngày qua → null', async () => {
    const { db, svc } = owner();
    const events = await db.list('campaign_events', {});
    for (const e of events.filter((x) => /nhắc nạp/i.test(x.text))) {
      await db.update('campaign_events', e.id, { at: '2026-11-01T01:00:00.000Z' });
    }
    expect(await svc.getTopupReminder()).toBeNull();
  });

  it('quán khác không thấy lần nhắc của Cà phê Mây', async () => {
    const db = createMemoryDb(createSeed(), { userId: DEMO_OWNER_ID });
    const other = createBusinessService(db, 'biz-tra-sen');
    expect(await other.getTopupReminder()).toBeNull();
  });
});
