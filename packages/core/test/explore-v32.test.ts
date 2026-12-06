/**
 * Khám phá v3.2 (đợt 4): hàng danh sách tấm "Quanh đây" / "Địa điểm của bạn", tấm chi tiết quán và địa điểm,
 * giờ mở cửa, vật 3D theo loại, thẻ "Trong vòng 1 km". Không truyền `local` → "Đã đến" chỉ tính từ chuyến (DECISIONS #24).
 */
import { describe, expect, it } from 'vitest';
import {
  createExploreService,
  createMemoryDb,
  createSeed,
  DEMO_USER_ID,
  exploreObject3D,
  exploreTileTone,
  isZoomedOut,
  nearSummary,
  NEARBY_RADIUS_M,
  openNowText,
  type Bounds,
} from '../src';

const BEN_THANH = { lat: 10.7725, lng: 106.698 };

const setup = (userId: string | null = DEMO_USER_ID) => {
  const db = createMemoryDb(createSeed(), { userId });
  return { db, ex: createExploreService(db) };
};

/** 10:00 giờ VN, ngày trong tuần của `iso`. */
const vnAt = (iso: string) => new Date(iso);

describe('giờ mở cửa', () => {
  it('giờ OSM theo thứ', () => {
    // 05/12/2026 là thứ Bảy; 10:00 VN = 03:00Z
    const sat10 = vnAt('2026-12-05T03:00:00Z');
    expect(openNowText('Mo-Su 07:00-18:30', sat10)).toBe('Đang mở · đến 18:30');
    expect(openNowText('Tu-Su 08:00-17:00', sat10)).toBe('Đang mở · đến 17:00');
    expect(openNowText('Mo-Fr 08:00-17:00', sat10)).toBe('Hôm nay đóng cửa');
    expect(openNowText('Mo-Fr 08:00-17:00; Sa 09:00-12:00', sat10)).toBe('Đang mở · đến 12:00');
    expect(openNowText('Mo-Su 11:00-22:00', sat10)).toBe('Đã đóng cửa · mở lúc 11:00');
    expect(openNowText('Mo-Su 07:00-09:00', sat10)).toBe('Đã đóng cửa');
    expect(openNowText('24/7', sat10)).toBe('Đang mở cả ngày');
    expect(openNowText('', sat10)).toBe('');
    expect(openNowText('theo mùa', sat10)).toBe('');
  });

  it('giờ quán theo thứ (khung qua nửa đêm)', () => {
    const sun23 = vnAt('2026-12-06T16:00:00Z'); // Chủ nhật 23:00 VN
    const h = { weekdays: '07:00 – 22:00', saturday: '07:00 – 22:00', sunday: '18:00 – 02:00' };
    expect(openNowText(h, sun23)).toBe('Đang mở · đến 02:00');
    expect(openNowText(null, sun23)).toBe('');
  });
});

describe('vật 3D, thẻ 1 km, phóng xa', () => {
  it('vật 3D theo loại; quán tặng mã dùng ô cam', () => {
    expect(exploreObject3D({ category: 'cafe' })).toBe('cafe');
    expect(exploreObject3D({ poiKind: 'park' })).toBe('park');
    expect(exploreObject3D({ poiKind: 'station' })).toBe('metro');
    expect(exploreObject3D({ poiKind: 'other' })).toBe('pin');
    expect(exploreTileTone({ category: 'cafe' }, true)).toBe('deal');
    expect(exploreTileTone({ poiKind: 'park' })).toBe('brand');
  });

  it('chỉ đếm ghim trong vòng 1 km', () => {
    const near = BEN_THANH;
    const pins = [
      { type: 'deal' as const, liked: true, lat: near.lat + 0.001, lng: near.lng },
      { type: 'deal' as const, liked: false, lat: near.lat + 0.05, lng: near.lng },
      { type: 'place' as const, liked: true, lat: near.lat, lng: near.lng + 0.002 },
    ];
    expect(nearSummary(pins, near)).toEqual({ deals: 1, liked: 2, text: '1 quán đang tặng mã · 2 nơi bạn thích' });
    expect(nearSummary(pins, null).deals).toBe(2);
  });

  it('khung nhìn nhiều quận → phóng xa', () => {
    expect(isZoomedOut({ north: 10.785, south: 10.77, east: 106.71, west: 106.69 })).toBe(false);
    expect(isZoomedOut({ north: 10.9, south: 10.7, east: 106.8, west: 106.6 })).toBe(true);
  });
});

describe('hàng danh sách', () => {
  it('Đề xuất: trong 1 km, chưa thích, gần nhất trước, có khoảng cách', async () => {
    const { ex } = setup();
    const rows = await ex.rows('suggest', { near: BEN_THANH });
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.liked).toBe(false);
      expect(r.distanceM!).toBeLessThanOrEqual(NEARBY_RADIUS_M);
      expect(r.distanceText).not.toBe('');
    }
    for (let i = 1; i < rows.length; i++) expect(rows[i]!.distanceM!).toBeGreaterThanOrEqual(rows[i - 1]!.distanceM!);
    const deal = rows.find((r) => r.isDeal);
    if (deal) {
      expect(deal.dealText).toMatch(/^−[\d.]+đ /);
      expect(deal.tileTone).toBe('deal');
      expect(deal.a11yLabel).toContain('giảm ');
    }
  });

  it('Gần đây: nơi đã thích, mới nhất trước; khách không có', async () => {
    const { ex } = setup();
    const rows = await ex.rows('recent');
    expect(rows.map((r) => r.ref)).toEqual(['biz:biz-cafe-may', 'poi:bt-my-thuat', 'poi:cv-23-9']);
    expect(rows.every((r) => r.liked)).toBe(true);
    const guest = setup(null);
    expect(await guest.ex.rows('recent')).toEqual([]);
  });

  it('thả tim thì rời Đề xuất và lên đầu Gần đây', async () => {
    const { ex } = setup();
    const [first] = await ex.rows('suggest', { near: BEN_THANH });
    await ex.like(first!.ref);
    const after = await ex.rows('suggest', { near: BEN_THANH });
    expect(after.some((r) => r.ref === first!.ref)).toBe(false);
    expect((await ex.rows('recent'))[0]!.ref).toBe(first!.ref);
  });

  it('Hay đến / Đã đến: chỉ nơi có lượt đến, nhiều nhất trước, "N lần"', async () => {
    const { ex } = setup();
    const rows = await ex.rows('frequent', { near: BEN_THANH });
    for (const r of rows) {
      expect(r.visits).toBeGreaterThan(0);
      expect(r.countText).toBe(`${r.visits} lần`);
    }
    for (let i = 1; i < rows.length; i++) expect(rows[i]!.visits).toBeLessThanOrEqual(rows[i - 1]!.visits);
    expect((await ex.rows('visited', { near: BEN_THANH })).map((r) => r.ref)).toEqual(rows.map((r) => r.ref));
  });

  it('Quanh đây (màn Địa điểm của bạn) theo khung nhìn; dòng phụ có khoảng cách và lượt đến', async () => {
    const { ex } = setup();
    const box: Bounds = { north: 10.772, south: 10.766, east: 106.696, west: 106.69 };
    const rows = await ex.rows('area', { near: BEN_THANH, bounds: box });
    expect(rows.some((r) => r.ref === 'poi:cv-23-9')).toBe(true);
    expect(rows.some((r) => r.ref === 'poi:thao-cam-vien')).toBe(false);
    const cv = rows.find((r) => r.ref === 'poi:cv-23-9')!;
    expect(cv.metaText).toMatch(/^[\d,]+ (m|km) · (đã đến \d+ lần|chưa đến)$/);
    const noLoc = await ex.rows('liked');
    expect(noLoc[0]!.metaText).toMatch(/^(Đã đến \d+ lần|Chưa đến)$/);
  });
});

describe('tấm chi tiết', () => {
  it('quán đang tặng mã: vé theo chiến dịch, HSD, dòng giờ', async () => {
    const { ex } = setup();
    const d = (await ex.detail('biz:biz-cafe-may', BEN_THANH))!;
    expect(d.isDeal).toBe(true);
    expect(d.obj3d).toBe('cafe');
    expect(d.dealTickets.length).toBeGreaterThan(0);
    const t = d.dealTickets[0]!;
    expect(t.ruleText).toMatch(/^Khi điểm đến trong .+ quanh quán$/);
    expect(t.expiryText).toMatch(/^HSD \d{2}\/\d{2}\/\d{4}$/);
    expect(t.statusText).toMatch(/^(Đang tặng, đến|Tặng) /);
    if (t.offeringNow) expect(t.warnText).toBeNull();
    else expect(t.warnText).toMatch(/^Bây giờ đặt xe tới đây chưa nhận được mã này\. Quay lại sau \d{2}:\d{2}\.$/);
    expect(d.infoText).toContain(' · ');
    expect(d.distanceShort).not.toBe('');
    expect(d.nearbyTicket).toBeNull();
    expect(d.dealHeading).toMatch(/^(Quán đang tặng|Quán tặng mã từ \d{2}:\d{2})$/);
  });

  it('địa điểm: chip lượt đến, giờ mở cửa, nhãn người thích', async () => {
    const { ex } = setup();
    const d = (await ex.detail('poi:bt-my-thuat', null))!;
    expect(d.isDeal).toBe(false);
    expect(d.obj3d).toBe('museum');
    expect(d.dealTickets).toEqual([]);
    expect(d.visitChip).toMatch(/^(Bạn đã đến \d+ lần|Chưa đến)$/);
    expect(d.distanceShort).toBe('');
    expect(d.likersA11y).toMatch(/^Xem bạn và \d+ người khác thích /);
    expect(d.openText === '' || /^(Đang mở|Đã đóng cửa|Hôm nay đóng cửa)/.test(d.openText)).toBe(true);
    if (d.nearbyTicket) expect(d.nearbyTicket.note).toMatch(/^Nơi này nằm trong vùng tặng mã của quán, cách /);
    expect(await ex.detail('poi:khong-co')).toBeNull();
  });
});

