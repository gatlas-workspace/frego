// Bảng ngành → loại → vật 3D (V31-ThanhPhanDiaDiem: 41 loại, 6 nhóm) và ảnh xe 3D (GUIDE v3.2).
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CATEGORY_PLACE_TYPE,
  PLACE_GROUPS,
  PLACE_TYPES,
  POI_KIND_PLACE_TYPE,
  VEHICLE_ART_FIT,
  VEHICLE_ART_KIND,
  placeObject3D,
  placeTone,
  type CategoryKey,
} from '../src';

const ASSETS = join(__dirname, '..', '..', '..', 'apps', 'mobile', 'assets', '3d');

describe('bảng loại địa điểm', () => {
  it('đủ 41 loại, mỗi loại thuộc đúng một nhóm theo thứ tự bảng', () => {
    expect(PLACE_GROUPS.map((g) => [g.key, g.types.length])).toEqual([
      ['food', 9],
      ['shop', 9],
      ['health', 6],
      ['fun', 6],
      ['transit', 5],
      ['service', 6],
    ]);
    const all = PLACE_GROUPS.flatMap((g) => g.types);
    expect(new Set(all).size).toBe(41);
    expect(Object.keys(PLACE_TYPES).sort()).toEqual([...all].sort());
    for (const g of PLACE_GROUPS) for (const t of g.types) expect(PLACE_TYPES[t].group).toBe(g.key);
  });

  it('tông ô nền theo nhóm như bảng', () => {
    expect(Object.fromEntries(PLACE_GROUPS.map((g) => [g.key, g.tone]))).toEqual({
      food: 'deal',
      shop: 'brand',
      health: 'good',
      fun: 'brand',
      transit: 'neu',
      service: 'neu',
    });
  });

  it('mọi vật của loại địa điểm đều có ảnh trong apps/mobile/assets/3d', () => {
    const files = new Set(readdirSync(ASSETS));
    for (const t of Object.values(PLACE_TYPES)) {
      expect(files.has(`o-${t.object3d}.webp`) || files.has(`p-${t.object3d}.webp`), t.key).toBe(true);
    }
  });
});

describe('placeObject3D, placeTone', () => {
  it('ngành quán cũ đổi ra vật theo GUIDE (bún, phở → Pho; sách → sách)', () => {
    const want: Record<CategoryKey, string> = { cafe: 'cafe', book: 'book', gym: 'gym', cake: 'cake', bowl: 'bowl', tea: 'tea' };
    for (const c of Object.keys(CATEGORY_PLACE_TYPE) as CategoryKey[]) expect(placeObject3D(c)).toBe(want[c]);
    expect(placeTone('cake')).toBe('deal');
    expect(placeTone('book')).toBe('brand');
    expect(placeTone('gym')).toBe('good');
  });

  it('không rõ loại thì dùng ghim 3D, ô nền xám', () => {
    expect(placeObject3D(null)).toBe('pin');
    expect(placeObject3D(undefined)).toBe('pin');
    expect(placeTone(null)).toBe('neu');
    expect(POI_KIND_PLACE_TYPE.other).toBeNull();
  });

  it('loại mới trên bảng', () => {
    expect(placeObject3D('metro')).toBe('metro');
    expect(placeObject3D('event')).toBe('coupon');
    expect(placeObject3D('salon')).toBe('hair');
    expect(placeTone('metro')).toBe('neu');
  });
});

describe('xe 3D', () => {
  it('đủ 12 ảnh xe (3 loại × Grab, Be, Green SM, Frego)', () => {
    const files = new Set(readdirSync(ASSETS));
    for (const kind of Object.values(VEHICLE_ART_KIND)) {
      for (const b of ['grab', 'be', 'gsm', 'other']) expect(files.has(`veh-${kind}-${b}.png`)).toBe(true);
    }
  });

  it('bảng cân tỷ lệ đúng GUIDE', () => {
    expect(VEHICLE_ART_FIT).toEqual({
      bike: { shiftY: 0.004, scale: 0.87 },
      car: { shiftY: 0.049, scale: 1.12 },
      suv: { shiftY: 0.016, scale: 1 },
    });
  });
});
