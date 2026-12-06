/**
 * Chữ màn quản trị khớp bảng V32 (06/12/2026): WebQtKhoMa (dòng chờ kiểm tra), WebQtDoanhNghiep (cột Chiến dịch một dòng),
 * WebQtDuyet (thẻ xem trước banner "Tài trợ · {quán} · gần {địa danh}"). Chỉ kiểm phần đọc.
 */
import { describe, expect, it } from 'vitest';
import { createAdminService, createMemoryDb, createSeed, DEMO_ADMIN_ID } from '../src';

function admin() {
  const db = createMemoryDb(createSeed(), { userId: DEMO_ADMIN_ID });
  return { db, svc: createAdminService(db) };
}

const future = (db: { now(): Date }) => {
  const d = new Date(db.now().getTime() + 30 * 86_400_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};

describe('QT 3 · Kho mã: dòng chờ kiểm tra (WebQtKhoMa)', () => {
  it('mã mới chưa nhập điều kiện → "Điều kiện: chưa nhập", cột Kiểm tra "chưa kiểm tra"', async () => {
    const { db, svc } = admin();
    const r = await svc.addPublicCode({
      brand: 'grab',
      code: 'GRABXMAS',
      title: 'Giảm 25.000đ GrabCar từ 120.000đ',
      condition: '',
      source: 'grab.com',
      expires: future(db),
    });
    expect(r.ok).toBe(true);
    const row = (await svc.getPublicCodes({ tab: 'cho-kiem-tra' })).rows.find((x) => x.code === 'GRABXMAS')!;
    expect(row.conditionText).toBe('Điều kiện: chưa nhập');
    expect(row.checkedText).toBe('chưa kiểm tra');
  });
});

describe('QT 5 · Doanh nghiệp: cột Chiến dịch một dòng (WebQtDoanhNghiep)', () => {
  it('nối các trạng thái bằng " · ", không có dòng phụ; chưa có chiến dịch thì "chưa có" (xám)', async () => {
    const { svc } = admin();
    const page = await svc.getBusinessesPage({ all: true });
    for (const r of page.rows) {
      expect(r).not.toHaveProperty('campaignsSub');
      if (r.campaignsMuted) expect(r.campaignsText).toBe('chưa có');
      else expect(r.campaignsText).toMatch(/^\d+ (chạy|sắp chạy|chờ duyệt|tạm dừng|đã dừng)( · \d+ (sắp chạy|chờ duyệt|tạm dừng|đã dừng))*$/);
    }
  });
});

describe('QT 2 · Duyệt banner: thẻ xem trước có địa danh gần quán (WebQtDuyet)', () => {
  it('banner.landmark lấy từ hồ sơ quán', async () => {
    const { db, svc } = admin();
    const page = await svc.getReviewPage({ tab: 'banner' });
    const d = page.selected!;
    expect(d.kind).toBe('banner');
    const biz = db.data.businesses.find((b) => b.name === d.banner!.businessName)!;
    expect(d.banner!.landmark).toBe(biz.landmark);
  });
});
