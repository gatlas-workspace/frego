/**
 * QT 2 · Duyệt: số mục chờ duyệt dùng chung cho thanh bên (số đỏ cạnh "Duyệt") và Tổng quan ("N mục chờ duyệt").
 * Dữ liệu mẫu theo WebQtDuyet: 4 chiến dịch chờ duyệt (1 quay lại chờ duyệt vì đổi địa chỉ), 1 doanh nghiệp mới, 1 banner.
 */
import { describe, expect, it } from 'vitest';
import { createAdminService, createMemoryDb, createSeed, DEMO_ADMIN_ID } from '../src';

function admin() {
  const db = createMemoryDb(createSeed(), { userId: DEMO_ADMIN_ID });
  return { db, svc: createAdminService(db) };
}

describe('QT 2 · số mục chờ duyệt', () => {
  it('đếm theo từng tab và khớp số trên các tab của mục Duyệt', async () => {
    const { db, svc } = admin();
    const n = await svc.getReviewPendingCounts();
    const page = await svc.getReviewPage();
    const tab = (k: string) => Number(page.tabs.find((t) => t.key === k)!.count);
    expect(n.campaigns).toBe(tab('chien-dich'));
    expect(n.businesses).toBe(tab('doanh-nghiep'));
    expect(n.banners).toBe(tab('banner'));
    expect(n.shopPhotos).toBe((await db.list('shop_photos', { where: { status: 'pending' } })).length);
    expect(n.total).toBe(n.campaigns + n.businesses + n.banners + n.shopPhotos);
    expect(n.campaigns).toBe(4);
    expect(n.moved).toBe(1);
    expect(n.summary.startsWith('4 chiến dịch, 1 doanh nghiệp mới, 1 banner')).toBe(true);
    expect(n.href).toBe('/quan-tri/duyet?tab=chien-dich');
  });

  it('chiến dịch quay lại chờ duyệt vì đổi địa chỉ hiện trong hàng chờ với khối vị trí mới', async () => {
    const { svc } = admin();
    const page = await svc.getReviewPage({ tab: 'chien-dich', id: 'cp-qt-thaomoc-sang' });
    expect(page.items.find((i) => i.id === 'cp-qt-thaomoc-sang')!.moved).toBe(true);
    expect(page.selected!.move!.campaignName).toBe('Bữa sáng gần trường');
    expect(page.selected!.move!.reasonText).toBe('Chiến dịch quay lại chờ duyệt ngày 21/11 vì quán đổi địa chỉ');
  });

  it('duyệt hết chiến dịch thì số giảm và đường dẫn chuyển sang tab còn mục chờ', async () => {
    const { db, svc } = admin();
    for (const c of await db.list('campaigns', { where: { status: 'pending' } })) await svc.approveCampaign(c.id);
    const n = await svc.getReviewPendingCounts();
    expect(n.campaigns).toBe(0);
    expect(n.moved).toBe(0);
    expect(n.summary.startsWith('1 doanh nghiệp mới')).toBe(true);
    expect(n.href).toBe('/quan-tri/duyet?tab=doanh-nghiep');
  });
});
