/**
 * Trường đọc thêm cho màn v3.2 (đợt Lấp): chỉ thêm trường, không đổi nghĩa trường cũ, không RPC mới.
 * Số liệu theo dữ liệu mẫu DEMO.
 */
import { describe, expect, it } from 'vitest';
import { createMemoryDb, createSeed, createUserService, DEMO_USER_ID, formatDiscount, publicCodeTrust, shortAddress } from '../src';

const setup = () => {
  const db = createMemoryDb(createSeed(), { userId: DEMO_USER_ID });
  return { db, svc: createUserService(db) };
};

describe('số tiền dạng số cho <Price>', () => {
  it('UsedVoucherView.amount khớp amountText', async () => {
    const { svc } = setup();
    const { used } = await svc.getWallet();
    for (const u of used) {
      expect(typeof u.amount).toBe('number');
      expect(u.amount).toBeGreaterThan(0);
      expect(u.amountText).toBe(formatDiscount(u.amount));
    }
  });

  it('RewardView.amount khớp amountText', async () => {
    const { svc } = setup();
    const { rewards } = await svc.getPoints();
    expect(rewards.length).toBeGreaterThan(0);
    for (const r of rewards) {
      expect(r.amount).toBeGreaterThan(0);
      expect(r.amountText).toBe(formatDiscount(r.amount));
    }
  });
});

describe('Ảnh tại quán: ngành quán cho vật 3D', () => {
  it('getShopPhotoCard trả ngành quán theo mã; getShopPhotoState giữ hình dạng cũ', async () => {
    const { svc } = setup();
    expect(await svc.getShopPhotoCard('trip-fri')).toEqual({ shopName: 'Tiệm bánh Mộc', category: 'cake', status: 'pending', points: 50, rejectReason: null });
    expect(await svc.getShopPhotoState('trip-fri')).not.toHaveProperty('category');
    expect(await svc.getShopPhotoCard('trip-today')).toBeNull();
  });
});

describe('địa chỉ ngắn', () => {
  it('giữ hai phần đầu', () => {
    expect(shortAddress('Đường Lê Thánh Tôn, gần Chợ Bến Thành, Quận 1, TP.HCM')).toBe('Đường Lê Thánh Tôn, gần Chợ Bến Thành');
    expect(shortAddress('12 Nguyễn Huệ')).toBe('12 Nguyễn Huệ');
  });
});

describe('chip tin cậy mã công khai', () => {
  it('chỉ hiện khi lượt báo dùng được hôm nay nhiều hơn lượt báo lỗi', () => {
    expect(publicCodeTrust({ okReports24h: 12, badReports24h: 1 })).toEqual({ text: '12 người báo dùng được hôm nay', tone: 'good' });
    expect(publicCodeTrust({ okReports24h: 2, badReports24h: 2 })).toEqual({ text: '', tone: null });
    expect(publicCodeTrust({ okReports24h: 0, badReports24h: 0 })).toEqual({ text: '', tone: null });
  });

  it('ví: mỗi mã công khai có trustText/trustTone nhất quán', async () => {
    const { svc } = setup();
    const { publicCodes } = await svc.getWallet();
    for (const c of publicCodes) {
      expect(c.trustTone === 'good').toBe(c.trustText !== '');
    }
  });
});
