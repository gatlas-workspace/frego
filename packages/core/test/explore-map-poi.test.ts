/**
 * Khám phá: chạm một địa điểm có sẵn trên nền bản đồ (lớp `poi` của OpenStreetMap trong tile OpenFreeMap) để xem và lưu
 * vào Yêu thích (yêu cầu chủ sản phẩm 06/12/2026). Nơi lưu dùng mã ngắn "geo:lat,lng" như cột place_ref trong SQL;
 * tên và loại nằm ở cột riêng.
 */
import { describe, expect, it } from 'vitest';
import {
  createExploreService,
  createMemoryDb,
  createSeed,
  DEMO_USER_ID,
  explorePoiKind,
  mapPoiRef,
  POI_KIND_ICON,
  POI_KIND_LABEL,
  POI_OSM_CLASS_KIND,
  poiKindOfOsm,
  type Bounds,
} from '../src';

const Q1: Bounds = { north: 10.8, south: 10.76, east: 106.73, west: 106.685 };
const setup = () => {
  const db = createMemoryDb(createSeed(), { userId: DEMO_USER_ID });
  return createExploreService(db, { local: { visits: async () => ({}) } });
};

describe('loại địa điểm từ lớp poi của OpenStreetMap', () => {
  it('đổi class/subclass ra loại của Frego', () => {
    expect(poiKindOfOsm('cafe')).toBe('cafe');
    expect(poiKindOfOsm('restaurant')).toBe('food');
    expect(poiKindOfOsm('fast_food')).toBe('food');
    expect(poiKindOfOsm('park')).toBe('park');
    expect(poiKindOfOsm('museum')).toBe('museum');
    expect(poiKindOfOsm('shop', 'supermarket')).toBe('shop');
    expect(poiKindOfOsm('grocery')).toBe('shop');
    expect(poiKindOfOsm('marketplace')).toBe('shop'); // chợ: Bến Thành, Bình Tây
    expect(poiKindOfOsm('railway')).toBe('station');
    expect(poiKindOfOsm('place_of_worship')).toBe('culture');
    expect(poiKindOfOsm('attraction')).toBe('culture');
    expect(poiKindOfOsm('something_new')).toBe('other');
    expect(poiKindOfOsm(undefined)).toBe('other');
  });
});

describe('icon loại của ghim chưa thích (giống điểm nền bản đồ, chủ sản phẩm 06/12/2026)', () => {
  it('địa điểm giữ loại; quán đổi ngành ra cà phê / ăn uống / mua sắm', () => {
    expect(explorePoiKind({ poiKind: 'museum' })).toBe('museum');
    expect(explorePoiKind({ category: 'cafe' })).toBe('cafe');
    expect(explorePoiKind({ category: 'tea' })).toBe('cafe');
    expect(explorePoiKind({ category: 'bowl' })).toBe('food');
    expect(explorePoiKind({ category: 'book' })).toBe('shop');
  });

  it('bảng class → loại (lớp nền bản web dựng icon, màu từ đây) chỉ trỏ tới loại có icon và nhãn', () => {
    const kinds = Object.values(POI_OSM_CLASS_KIND);
    expect(kinds.length).toBeGreaterThan(0);
    for (const kind of kinds) {
      expect(POI_KIND_ICON[kind]).toBeTruthy();
      expect(POI_KIND_LABEL[kind]).toBeTruthy();
    }
  });
});

describe('chạm địa điểm của nền bản đồ', () => {
  const poi = { lat: 10.7673, lng: 106.6935, name: 'Bánh Mì Huỳnh Hoa', kind: 'food' as const };

  it('mã mở tấm chi tiết mang tên và loại; chưa lưu thì chưa thích', async () => {
    const ex = setup();
    const ref = mapPoiRef(poi);
    expect(ref.startsWith('geo:10.767300,106.693500|')).toBe(true);
    const d = await ex.detail(ref);
    expect(d).toMatchObject({ ref, name: 'Bánh Mì Huỳnh Hoa', liked: false, kindLabel: 'Ăn uống' });
  });

  it('thả tim lưu mã ngắn kèm tên, loại; tấm chi tiết thấy đã thích; hiện thành ghim yêu thích', async () => {
    const ex = setup();
    const ref = mapPoiRef(poi);
    const saved = await ex.like(ref);
    expect(saved).toBe('geo:10.767300,106.693500');
    expect(await ex.detail(ref)).toMatchObject({ liked: true, likeCount: 1 });
    const pin = (await ex.pins(Q1, 'liked')).find((p) => p.ref === saved);
    expect(pin).toMatchObject({ name: 'Bánh Mì Huỳnh Hoa', liked: true, tone: { poiKind: 'food' } });
    expect((await ex.myPlaces('liked', null)).some((x) => x.ref === saved && x.name === 'Bánh Mì Huỳnh Hoa')).toBe(true);
  });

  it('bỏ thích từ tấm chi tiết (mã dài) xoá đúng dòng đã lưu (mã ngắn)', async () => {
    const ex = setup();
    const ref = mapPoiRef(poi);
    await ex.like(ref);
    await ex.unlike(ref);
    expect(await ex.detail(ref)).toMatchObject({ liked: false, likeCount: 0 });
    expect((await ex.pins(Q1, 'liked')).some((p) => p.ref === 'geo:10.767300,106.693500')).toBe(false);
  });

  it('tên quá dài vẫn lưu được (mã ngắn không chứa tên, cột place_ref ≤ 200 ký tự)', async () => {
    const ex = setup();
    const name = 'Nhà thờ Giáo xứ Tân Định – Thánh đường Thánh Tâm Chúa Giêsu, quận 3, Thành phố Hồ Chí Minh';
    const saved = await ex.like(mapPoiRef({ lat: 10.7889, lng: 106.6905, name, kind: 'culture' }));
    expect(saved.length).toBeLessThanOrEqual(200);
    expect(saved).toBe('geo:10.788900,106.690500');
  });
});
