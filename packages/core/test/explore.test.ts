/**
 * Khám phá (docs/plan.md › Khám phá, duyệt 04/12/2026): lưới lục giác, ghim theo khung nhìn, thả tim, danh sách người thích
 * (quyền riêng tư), lượt đã đến. Cùng quy tắc với SQL trong supabase/migrations/20261204001400_explore.sql.
 */
import { describe, expect, it } from 'vitest';
import {
  cellAreaKm2,
  cellCenter,
  cellIdOf,
  cellOf,
  cellPolygon,
  cellsAlong,
  cellsInBounds,
  createExploreService,
  createMemoryDb,
  createSeed,
  DEMO_USER_ID,
  distanceM,
  durationText,
  HEX_MAX_LEVEL,
  HEX_SIZE_M,
  hexGridFor,
  hexLevelSize,
  inHours,
  likeText,
  NEARBY_RADIUS_M,
  neighbors,
  openedAtSize,
  parseCellId,
  type Bounds,
} from '../src';

const Q1: Bounds = { north: 10.8, south: 10.76, east: 106.73, west: 106.685 };
const VY_ID = '00000000-0000-4000-8000-0000000000c3';

const setup = (userId: string | null = DEMO_USER_ID, local: Record<string, number> = {}) => {
  const db = createMemoryDb(createSeed(), { userId });
  return { db, ex: createExploreService(db, { local: { visits: async () => local } }) };
};

describe('lưới lục giác', () => {
  it('điểm thuộc đúng ô, tâm ô nằm trong chính ô đó', () => {
    const p = { lat: 10.7769, lng: 106.7009 };
    const c = cellOf(p);
    expect(cellOf(cellCenter(c))).toEqual(c);
    expect(distanceM(p, cellCenter(c))).toBeLessThanOrEqual(HEX_SIZE_M + 1);
    expect(parseCellId(cellIdOf(p))).toEqual(c);
    expect(parseCellId('abc')).toBeNull();
  });

  it('6 đỉnh cách tâm đúng một cạnh, ô kề cách tâm √3 cạnh', () => {
    const c = cellOf({ lat: 10.78, lng: 106.69 });
    const center = cellCenter(c);
    for (const v of cellPolygon(c)) expect(distanceM(center, v)).toBeGreaterThan(HEX_SIZE_M * 0.97);
    for (const n of neighbors(c)) {
      expect(distanceM(center, cellCenter(n)) / (HEX_SIZE_M * Math.sqrt(3))).toBeCloseTo(1, 1);
    }
    expect(cellAreaKm2()).toBeCloseTo(0.0585, 3);
  });

  it('ô phủ khung nhìn; phóng quá xa → null', () => {
    const cells = cellsInBounds({ north: 10.785, south: 10.77, east: 106.71, west: 106.69 })!;
    expect(cells.length).toBeGreaterThan(50);
    const ids = new Set(cells.map((c) => `${c.q}:${c.r}`));
    expect(ids.has(cellIdOf({ lat: 10.7775, lng: 106.7 }))).toBe(true);
    expect(cellsInBounds({ north: 11, south: 10.5, east: 107, west: 106.4 })).toBeNull();
  });

  it('đi xe qua nhiều ô thì không đứt vệt; nhảy quá xa chỉ tính hai đầu', () => {
    const a = { lat: 10.7725, lng: 106.698 };
    const b = { lat: 10.7826, lng: 106.6959 };
    const along = cellsAlong(a, b);
    expect(along.length).toBeGreaterThanOrEqual(5);
    expect(cellsAlong(a, { lat: 10.9, lng: 106.8 })).toHaveLength(2);
  });
});

describe('lớp ô gộp theo mức phóng (chủ sản phẩm 06/12/2026)', () => {
  const MAX = 900;
  const around = (span: number): Bounds => ({ north: 10.78 + span, south: 10.78 - span, east: 106.7 + span / 2, west: 106.7 - span / 2 });

  it('phóng gần dùng ô 150 m như cũ', () => {
    const b = { north: 10.785, south: 10.77, east: 106.71, west: 106.69 };
    expect(hexGridFor(b, MAX)).toEqual({ size: HEX_SIZE_M, cells: cellsInBounds(b, MAX) });
  });

  it('phóng xa dần: lớp không tắt, số ô trên màn luôn trong khoảng cân đối (cỡ ô trên màn gần nhau)', () => {
    let lastSize = 0;
    for (let span = 0.01; span <= 1.2; span *= 1.5) {
      const g = hexGridFor(around(span), MAX);
      expect(g, `span ${span}`).not.toBeNull();
      expect(g!.cells.length).toBeLessThanOrEqual(MAX);
      // Gấp đôi cạnh ô thì số ô giảm ~4 lần: không bao giờ rơi xuống quá thưa sau khi đã qua bậc 150 m.
      if (g!.size > HEX_SIZE_M) expect(g!.cells.length).toBeGreaterThan(MAX / 6);
      expect(g!.size).toBeGreaterThanOrEqual(lastSize);
      lastSize = g!.size;
    }
    expect(lastSize).toBeGreaterThan(HEX_SIZE_M);
  });

  it('khung rộng quá bậc cuối (cả châu Á) → null', () => {
    expect(hexGridFor({ north: 23, south: 8, east: 110, west: 102 }, MAX)).not.toBeNull(); // cả nước vẫn vẽ (ô 38,4 km)
    expect(hexGridFor({ north: 55, south: -10, east: 150, west: 60 }, MAX)).toBeNull();
    expect(hexLevelSize(HEX_MAX_LEVEL)).toBe(HEX_SIZE_M * 256);
  });

  it('ô lớn tính là đã mở khi chứa tâm một ô 150 m đã mở; bậc 150 m giữ nguyên tập', () => {
    const here = { lat: 10.7769, lng: 106.7009 };
    const opened = new Set([cellIdOf(here), 'abc']);
    expect(openedAtSize(opened, HEX_SIZE_M)).toBe(opened);
    for (const size of [hexLevelSize(1), hexLevelSize(4)]) {
      const big = openedAtSize(opened, size);
      expect([...big]).toEqual([cellIdOf(cellCenter(cellOf(here)), size)]);
    }
  });
});

describe('chữ hiển thị', () => {
  it('giờ tặng mã theo giờ VN, kể cả khung qua nửa đêm', () => {
    const at = (h: string) => new Date(`2026-11-22T${h}:00+07:00`);
    expect(inHours('07:00', '22:00', at('17:45'))).toBe(true);
    expect(inHours('13:00', '22:00', at('09:00'))).toBe(false);
    expect(inHours('18:00', '02:00', at('01:30'))).toBe(true);
    expect(inHours('18:00', '02:00', at('03:00'))).toBe(false);
  });
  it('lượt thích, thời gian dừng', () => {
    expect(likeText(0, false)).toBe('Chưa ai thích');
    expect(likeText(5, true)).toBe('Bạn và 4 người khác thích');
    expect(likeText(1, true)).toBe('Bạn thích nơi này');
    expect(likeText(1200, false)).toBe('1.200 người thích');
    expect(durationText(220 * 60_000)).toBe('3 giờ 40 phút');
    expect(durationText(12 * 60_000)).toBe('12 phút');
    expect(durationText(120 * 60_000)).toBe('2 giờ');
  });
});

describe('bản đồ Khám phá', () => {
  it('ghim quán đang tặng mã + địa điểm trong khung nhìn, có lượt thích và nơi đã thích', async () => {
    const { ex } = setup();
    const pins = await ex.pins(Q1);
    const may = pins.find((p) => p.ref === 'biz:biz-cafe-may')!;
    expect(may.type).toBe('deal');
    expect(may.amountText).toMatch(/^−[\d.]+đ$/);
    expect(may.liked).toBe(true);
    const park = pins.find((p) => p.ref === 'poi:cv-23-9')!;
    expect(park).toMatchObject({ type: 'place', liked: true, likeCount: 5, icon: 'tree' });
    // Ngoài khung nhìn thì không có
    expect(pins.some((p) => p.ref === 'poi:ho-thi-ky')).toBe(false);
  });

  it('lọc: đang tặng mã / yêu thích / cà phê', async () => {
    const { ex } = setup();
    expect((await ex.pins(Q1, 'deals')).every((p) => p.type === 'deal')).toBe(true);
    const liked = await ex.pins(Q1, 'liked');
    expect(liked.map((p) => p.ref).sort()).toEqual(['biz:biz-cafe-may', 'poi:bt-my-thuat', 'poi:cv-23-9']);
    const cafe = await ex.pins(Q1, 'cafe');
    expect(cafe.some((p) => p.ref === 'poi:cc-42-nguyen-hue')).toBe(true);
    expect(cafe.some((p) => p.ref === 'poi:cv-23-9')).toBe(false);
  });

  it('khách xem được bản đồ, chưa thích gì; thả tim cần đăng nhập', async () => {
    const { ex } = setup(null);
    const pins = await ex.pins(Q1);
    expect(pins.length).toBeGreaterThan(10);
    expect(pins.every((p) => !p.liked)).toBe(true);
    await expect(ex.like('poi:nha-hat')).rejects.toThrow('Cần đăng nhập');
  });
});

describe('thả tim', () => {
  it('thích → có trong yêu thích, tổng lượt thích tăng; bỏ thích → mất', async () => {
    const { ex } = setup();
    const before = await ex.place('poi:nha-hat');
    expect(before).toMatchObject({ liked: false, likeCount: 0, likeText: 'Chưa ai thích', kindLabel: 'Điểm tham quan' });
    await ex.like('poi:nha-hat');
    await ex.like('poi:nha-hat'); // bấm hai lần không thêm dòng
    const after = await ex.place('poi:nha-hat');
    expect(after).toMatchObject({ liked: true, likeCount: 1, likeText: 'Bạn thích nơi này' });
    expect((await ex.myPlaces('liked', null)).some((x) => x.ref === 'poi:nha-hat')).toBe(true);
    await ex.unlike('poi:nha-hat');
    expect(await ex.place('poi:nha-hat')).toMatchObject({ liked: false, likeCount: 0 });
  });

  it('địa chỉ bất kỳ lưu bằng toạ độ, hiện lại trên bản đồ', async () => {
    const { ex } = setup();
    const ref = await ex.like(null, { name: 'Nhà bà ngoại', address: 'Hẻm 28/9 Lương Văn Can', lat: 10.7801, lng: 106.6911 });
    expect(ref).toBe('geo:10.780100,106.691100');
    const pin = (await ex.pins(Q1, 'liked')).find((p) => p.ref === ref)!;
    expect(pin).toMatchObject({ name: 'Nhà bà ngoại', liked: true });
    const view = await ex.place(ref);
    expect(view?.bookId.startsWith('geo:10.780100,106.691100|')).toBe(true);
  });

  it('danh sách người thích chỉ hiện tên đã che của người tự bật, không có id', async () => {
    const { ex } = setup();
    const v = await ex.likers('poi:cv-23-9');
    // 5 người thích: Minh Anh (tôi), Lan + Hùng (bật hiện tên), Vy + Khoa (không)
    expect(v.title).toBe('Bạn và 4 người khác thích');
    expect(v.likedByMe).toBe(true);
    expect(v.names.sort()).toEqual(['Hùng T.', 'Lan N.']);
    expect(v.othersText).toBe('và 2 người khác');
    expect(JSON.stringify(v)).not.toContain('0000');
  });

  it('bật "Hiện tên tôi khi thích" thì người khác thấy tên mình', async () => {
    const { db, ex } = setup();
    await ex.updateSettings({ publicLikes: true });
    expect(await ex.settings()).toEqual({ tracking: false, publicLikes: true });
    db.setUser(VY_ID);
    const v = await ex.likers('poi:cv-23-9');
    expect(v.names).toContain('Minh A.');
    expect(v.likedByMe).toBe(true);
  });
});

describe('lượt đã đến', () => {
  it('từ chuyến đã mở app hãng tới đúng quán / trong 80 m, cộng lượt dừng trên máy', async () => {
    const { db, ex } = setup(DEMO_USER_ID, { 'poi:cv-23-9': 3 });
    const base = { userId: DEMO_USER_ID, originLabel: 'Vị trí hiện tại', originPlaceId: null, distanceKm: 2, durationMin: 10, attached: [], chosenService: null, estimateLow: null, estimateHigh: null, comparedCount: 3, status: 'opened' as const, verdict: null, paidAmount: null, reportSource: null, pointsAwarded: 0, createdAt: db.now().toISOString(), codeUsedAt: null, reportedAt: null, adViewedAt: null };
    await db.insert('trips', { ...base, id: 't-sen', destPlaceId: 'biz:biz-tra-sen', destLabel: 'Tiệm trà Sen', openedAt: db.now().toISOString() });
    await db.insert('trips', { ...base, id: 't-park', destPlaceId: 'geo:10.768750,106.693050|Cổng|', destLabel: 'Cổng công viên', openedAt: db.now().toISOString() });
    // Chuyến chỉ so giá, chưa mở app hãng: không tính
    await db.insert('trips', { ...base, id: 't-x', destPlaceId: 'biz:biz-tra-sen', destLabel: 'Tiệm trà Sen', openedAt: null, status: 'compared' as never });
    expect((await ex.place('biz:biz-tra-sen'))?.visitsText).toBe('Bạn đã đến 1 lần');
    expect((await ex.place('poi:cv-23-9'))?.visits).toBe(4);
    const visited = await ex.myPlaces('visited', null);
    expect(visited[0]?.ref).toBe('poi:cv-23-9');
    expect(visited[0]?.metaText).toContain('Đã đến 4 lần');
  });
});

describe('quanh đây', () => {
  it('chỉ nơi trong vòng 1 km, gần nhất trước — khớp vòng vẽ trên bản đồ', async () => {
    const { db, ex } = setup();
    const me = { lat: 10.7725, lng: 106.698 }; // gần Chợ Bến Thành
    const list = await ex.myPlaces('nearby', me);
    expect(NEARBY_RADIUS_M).toBe(1000);
    expect(list.length).toBeGreaterThan(0);
    const ds = list.map((x) => distanceM(me, x));
    expect(ds.every((d) => d <= NEARBY_RADIUS_M)).toBe(true);
    expect([...ds].sort((a, b) => a - b)).toEqual(ds);
    // Có nơi nằm ngoài 1 km trong dữ liệu mẫu (vd. Thảo Cầm Viên) nhưng không lọt vào danh sách
    const far = (await db.list('pois')).filter((p) => distanceM(me, p) > NEARBY_RADIUS_M);
    expect(far.length).toBeGreaterThan(0);
    expect(list.some((x) => far.some((p) => x.ref === `poi:${p.id}`))).toBe(false);
  });
});

describe('xác nhận nơi vừa ghé', () => {
  it('địa điểm gần lượt dừng, gần nhất trước, tìm theo tên không dấu', async () => {
    const { ex } = setup();
    const near = await ex.nearby({ lat: 10.7737, lng: 106.6987 });
    expect(near[0]?.ref).toBe('biz:biz-tra-sen');
    expect(near.some((x) => x.ref === 'biz:biz-cafe-may')).toBe(true);
    const q = await ex.nearby({ lat: 10.7737, lng: 106.6987 }, 'ca phe may');
    expect(q.map((x) => x.ref)).toEqual(['biz:biz-cafe-may']);
    const v = await ex.describeStay({ id: 's1', lat: 10.7688, lng: 106.6931, startedAt: '2026-11-20T04:02:00.000Z', endedAt: '2026-11-20T07:42:00.000Z' });
    expect(v).toEqual({ title: 'Thứ Sáu, 11:02', sub: 'quanh Công viên 23/9 trong 3 giờ 40 phút' });
  });

  it('địa điểm nằm trong vùng tặng mã của quán gần → báo mã, đặt xe ưu tiên chiến dịch đó', async () => {
    const { ex } = setup();
    const v = (await ex.place('poi:cc-42-nguyen-hue'))!;
    if (v.nearbyDeal) {
      expect(v.preferredCampaignId).toBe(v.nearbyDeal.campaignId);
      expect(v.nearbyDeal.amountText).toMatch(/^−/);
    }
    const shop = (await ex.place('biz:biz-cafe-may'))!;
    expect(shop.deal?.campaignId).toBeTruthy();
    expect(shop.bookId).toBe('biz:biz-cafe-may');
  });
});
