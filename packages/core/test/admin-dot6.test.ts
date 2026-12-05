/**
 * ĐỢT 6 (front-end v3.2, quản trị QT 1–13): các hàm đọc mới cho màn quản trị khớp canvas.
 * Chỉ kiểm phần đọc; các nút cần lệnh tin cậy mới đang khoá ở web (PendingAction), không có lệnh nào ở đây.
 */
import { describe, expect, it } from 'vitest';
import {
  createAdminOpsService,
  createAdminService,
  createBusinessService,
  createMemoryDb,
  createSeed,
  DEMO_ADMIN_ID,
  DEMO_OWNER_ID,
} from '../src';

const BIZ = 'biz-cafe-may';

function world() {
  const db = createMemoryDb(createSeed(), { userId: DEMO_OWNER_ID });
  const as = (id: string) => {
    db.setUser(id);
    return db;
  };
  return {
    db,
    owner: () => createBusinessService(as(DEMO_OWNER_ID), BIZ),
    admin: () => createAdminService(as(DEMO_ADMIN_ID)),
    ops: () => createAdminOpsService(as(DEMO_ADMIN_ID)),
  };
}

const future = (db: { now(): Date }) => {
  const d = new Date(db.now().getTime() + 30 * 86_400_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};

describe('QT 1 · Tổng quan: việc cần xử lý', () => {
  it('thêm mã công khai → có việc "mã công khai chờ kiểm tra" kèm mã và nguồn', async () => {
    const w = world();
    const before = await w.admin().getOverview();
    expect(before.todo.some((t) => t.key === 'codes-checking')).toBe(false);

    const r = await w.admin().addPublicCode({
      brand: 'grab',
      code: 'GRABXMAS',
      title: 'Giảm 25.000đ GrabCar từ 120.000đ',
      condition: 'Đơn từ 120.000đ',
      source: 'grab.com',
      expires: future(w.db),
    });
    expect(r.ok).toBe(true);

    const todo = (await w.admin().getOverview()).todo.find((t) => t.key === 'codes-checking')!;
    expect(todo.title).toBe('1 mã công khai chờ kiểm tra');
    expect(todo.sub).toBe('GRABXMAS, nguồn grab.com');
    expect(todo.href).toBe('/quan-tri/kho-ma?tab=cho-kiem-tra');
  });

  it('quà chào mừng còn dưới ngưỡng → có việc "Quà chào mừng còn x/y suất"', async () => {
    const w = world();
    const todo = (await w.admin().getOverview()).todo.find((t) => t.key === 'welcome-fc-welcome')!;
    expect(todo.title).toBe('Quà chào mừng còn 4/50 suất');
    expect(todo.sub).toBe('FREGO20 đã phát 46/50 suất');
    expect(todo.icon).toBe('gift');
  });
});

describe('QT 2 · Duyệt: chiến dịch quay lại vì đổi địa chỉ', () => {
  it('hàng chờ đánh dấu moved, chi tiết có khối "move"', async () => {
    const w = world();
    const plain = await w.admin().getReviewPage({ id: 'cp-may-chieu' });
    expect(plain.selected?.move ?? null).toBeNull();

    await w.owner().updateProfile({ address: '12 Đường Nguyễn Thị Minh Khai, Quận 3, TP.HCM' });
    const page = await w.admin().getReviewPage({ id: 'cp-may-chieu' });
    expect(page.items.find((q) => q.id === 'cp-may-chieu')!.moved).toBe(true);
    const move = page.selected!.move!;
    expect(move.reasonText).toMatch(/vì quán đổi địa chỉ$/);
    expect(move.newAddress).toMatch(/Nguyễn Thị Minh Khai/);
    expect(move.radiusText).toMatch(/tính lại từ ghim mới$/);
  });
});

describe('QT 3 · Kho mã: trường cho khung "Kiểm tra mã"', () => {
  it('mã mới thêm có trạng thái, hãng, điều kiện, hạn, nguồn (chỉ http/https)', async () => {
    const w = world();
    const r = await w.admin().addPublicCode({
      brand: 'grab',
      code: 'GRABXMAS',
      title: 'Giảm 25.000đ GrabCar từ 120.000đ',
      condition: 'Đơn từ 120.000đ',
      source: 'grab.com',
      expires: future(w.db),
    });
    expect(r.ok).toBe(true);
    const view = await w.admin().getPublicCodes({ tab: 'cho-kiem-tra' });
    const row = view.rows.find((x) => x.code === 'GRABXMAS')!;
    expect(row.status).toBe('checking');
    expect(row.providerName).toBe('Grab');
    expect(row.conditionFull).toMatch(/120\.000đ/);
    expect(row.expiresText).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    expect(row.sourceName).toBe('grab.com');
    expect(row.sourceUrl).toBe('https://grab.com');
  });
});

describe('QT 5 · Doanh nghiệp: loại trên bản đồ', () => {
  it('chi tiết có categoryText tiếng Việt', async () => {
    const w = world();
    const page = await w.admin().getBusinessesPage({ id: BIZ, all: true });
    expect(page.selected!.categoryText).toBe('Cà phê');
  });
});

describe('QT 7 · Tiền: tóm tắt lần trừ ví', () => {
  it('summary khớp số dòng và tổng tiền, lỗi có ghi chú', async () => {
    const w = world();
    const m = await w.ops().getMoney();
    const s = m.deductions.summary;
    if (!m.deductions.rows.length) {
      expect(s).toBeNull();
      return;
    }
    expect(s).not.toBeNull();
    expect(s!.runText).toMatch(/^Lần chạy \d{2}\/\d{2}/);
    expect(s!.businessCountText).toMatch(/^\d+ doanh nghiệp$/);
    expect(s!.totalText).toMatch(/đ$/);
    expect(s!.errorNotes).toHaveLength(s!.errorCount);
  });
});

describe('QT 8 · Điểm: quà chào mừng và biên nhận email', () => {
  it('welcome có số suất, phần trăm, cờ sắp hết', async () => {
    const w = world();
    const v = await w.ops().getPointsAdmin();
    expect(v.welcome).not.toBeNull();
    expect(v.welcome!.code).toBe('FREGO20');
    expect(v.welcome!.issuedText).toBe('46');
    expect(v.welcome!.quotaText).toBe('50');
    expect(v.welcome!.leftText).toBe('4');
    expect(v.welcome!.percent).toBe(92);
    expect(v.welcome!.low).toBe(true);
  });

  it('Gmail chưa bật thật → quy tắc biên nhận "Chưa bật"', async () => {
    const w = world();
    const v = await w.ops().getPointsAdmin();
    const receipt = v.rules.find((r) => r.key === 'receipt')!;
    expect(receipt.label.text).toBe('Chưa bật');
    expect(receipt.condition).toBe('Cần cấu hình Gmail');
  });
});

describe('QT 9 · Thông báo: bảng "Tin đã soạn"', () => {
  it('chỉ gồm tin ưu đãi đã gửi hoặc hẹn gửi, xếp theo giờ gửi', async () => {
    const w = world();
    const v = await w.ops().getNotificationsAdmin();
    for (const c of v.composed) {
      expect(['Đã gửi', 'Hẹn gửi']).toContain(c.label.text);
      expect(c.scheduled).toBe(c.label.text === 'Hẹn gửi');
      expect(c.whenText).toMatch(/^\d{2}\/\d{2} \d{2}:\d{2}$/);
    }
    const ids = new Set(w.db.data.broadcasts.filter((b) => b.audience === 'promo' && (b.status === 'sent' || b.status === 'scheduled')).map((b) => b.id));
    expect(new Set(v.composed.map((c) => c.id))).toEqual(ids);
  });
});

describe('QT 11 · Đối tác: ưu đãi chung và Gmail chưa bật', () => {
  it('ưu đãi chung Green SM đọc từ catalog, Gmail hiện "Chưa bật"', async () => {
    const w = world();
    const v = await w.ops().getPartnersAdmin();
    const gsm = v.promos.find((p) => p.providerId === 'gsm')!;
    expect(gsm.offerText).toBe('Giảm 25%');
    expect(gsm.sub).toBe('Mọi chuyến Green SM');
    expect(gsm.untilText).toBe('đến 28/02/2027');
    expect(gsm.sourceUrl).toBe('https://greensm.com');
    expect(v.promos.some((p) => p.providerId === 'grab')).toBe(false);

    const gmail = v.payments.find((p) => p.id === 'gmail')!;
    expect(gmail.inApp).toEqual({ text: 'Chưa bật', tone: 'grey' });
    expect(gmail.purposeSub).toBe('Chưa bật, cần cấu hình Gmail');
    expect(gmail.linkedText).toBe('—');
    expect(gmail.linkedMuted).toBe(true);
    expect(v.payments.find((p) => p.id !== 'gmail')!.inApp.text).toBe('Đang hiện');
  });
});
