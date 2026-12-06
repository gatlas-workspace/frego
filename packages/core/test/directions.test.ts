import { describe, expect, it } from 'vitest';
import { createMemoryDb, createSeed, createUserService, DEMO_USER_ID, distanceM, pointAlong, polylineLengthM, sliceAlong, type LatLng, type Router } from '../src';

/** Tuyến chữ L: đi bắc 1 đoạn rồi đi đông 1 đoạn dài gấp đôi (gần xích đạo để độ dài theo độ gần đều). */
const A: LatLng = { lat: 0, lng: 0 };
const B: LatLng = { lat: 0.001, lng: 0 };
const C: LatLng = { lat: 0.001, lng: 0.002 };
const L = [A, B, C];

const near = (p: LatLng, q: LatLng, m = 0.5) => expect(distanceM(p, q)).toBeLessThan(m);

describe('đi dọc tuyến (Chỉ đường: avatar ở đầu đường đang vẽ)', () => {
  it('độ dài tuyến là tổng các đoạn', () => {
    expect(polylineLengthM(L)).toBeCloseTo(distanceM(A, B) + distanceM(B, C), 6);
    expect(polylineLengthM([A])).toBe(0);
    expect(polylineLengthM([])).toBe(0);
  });

  it('pointAlong theo tỷ lệ quãng đường, kẹp trong 0..1', () => {
    near(pointAlong(L, 0), A);
    near(pointAlong(L, 1), C);
    near(pointAlong(L, -1), A);
    near(pointAlong(L, 2), C);
    // 1/3 quãng đường = hết đoạn đầu (đoạn đầu dài 1/3 tổng).
    near(pointAlong(L, 1 / 3), B, 1);
    // Nửa quãng đường nằm trên đoạn thứ hai, cách B 1/4 đoạn BC.
    const half = pointAlong(L, 0.5);
    expect(half.lat).toBeCloseTo(0.001, 6);
    expect(half.lng).toBeCloseTo(0.0005, 5);
  });

  it('sliceAlong: các đỉnh đã qua + điểm đầu đường, luôn ít nhất 2 điểm', () => {
    expect(sliceAlong(L, 0)).toEqual([A, A]);
    expect(sliceAlong(L, 1)).toEqual(L);
    const s = sliceAlong(L, 0.5);
    expect(s).toHaveLength(3);
    expect(s[0]).toEqual(A);
    expect(s[1]).toEqual(B);
    near(s[2]!, pointAlong(L, 0.5));
    // Đầu đường đang vẽ luôn trùng chỗ avatar.
    for (const t of [0.1, 0.25, 0.6, 0.9]) near(sliceAlong(L, t).at(-1)!, pointAlong(L, t));
  });

  it('tuyến một điểm hoặc rỗng không lỗi', () => {
    expect(pointAlong([A], 0.5)).toEqual(A);
    expect(sliceAlong([A], 0.5)).toEqual([A, A]);
    expect(() => pointAlong([], 0.5)).toThrow();
  });
});

describe('routeBetween: tuyến từ vị trí của bạn tới một nơi (Khám phá · Chỉ đường)', () => {
  const setup = (router: Router | null) => {
    const db = createMemoryDb(createSeed(), { userId: DEMO_USER_ID });
    return createUserService(db, { router });
  };
  const from: LatLng = { lat: 10.7769, lng: 106.7009 };
  const to: LatLng = { lat: 10.7697, lng: 106.6992 };

  it('có đường theo phố: dùng tuyến xe máy của bộ tìm đường, chữ "1,2 km · 5 phút" không có "khoảng"', async () => {
    const calls: string[] = [];
    const coords = [from, { lat: 10.774, lng: 106.698 }, to];
    const svc = setup({
      route: async (_a, _b, vehicle) => {
        calls.push(vehicle);
        return { coords, km: 1.24, minutes: 5 };
      },
    });
    const r = await svc.routeBetween(from, to);
    expect(calls).toEqual(['motorbike']);
    expect(r.source).toBe('road');
    expect(r.coords).toEqual(coords);
    expect(r.km).toBe(1.24);
    expect(r.minutes).toBe(5);
    expect(r.summaryText).toBe('1,2 km · 5 phút');
    expect(r.a11yText).toBe('Xe máy, 1,2 km, 5 phút');
    // Hỏi lại cùng cặp điểm: dùng tuyến đã nhớ, không gọi máy chủ thêm.
    await svc.routeBetween(from, to);
    expect(calls).toHaveLength(1);
  });

  it('không tìm được đường: đường thẳng ước tính, đọc thêm "đường ước tính"', async () => {
    const svc = setup({ route: async () => null });
    const r = await svc.routeBetween(from, to);
    expect(r.source).toBe('estimate');
    expect(r.coords).toEqual([from, to]);
    expect(r.summaryText).not.toContain('khoảng');
    expect(r.summaryText).toMatch(/^\d+(,\d)? km · \d+ phút$/);
    expect(r.a11yText).toBe(`Xe máy, ${r.summaryText.replace(' · ', ', ')}, đường ước tính`);
  });

  it('không có bộ tìm đường (tắt định tuyến): vẫn trả đường ước tính', async () => {
    const r = await setup(null).routeBetween(from, to);
    expect(r.source).toBe('estimate');
    expect(r.coords).toEqual([from, to]);
  });
});
