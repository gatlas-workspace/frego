import { describe, expect, it } from 'vitest';
import { createMemoryDb, createSeed, DEMO_USER_ID, type AttachedCode, type RecordTripArgs } from '../src';

// Như SQL record_trip (20261127000900_user_fixes.sql) và record_ad_view (20261206001500_fix_record_ad_view.sql):
// mã "uv:" phải là voucher của chính người gọi (record_trip còn đòi voucher đang active).
const GIA_HUY = '00000000-0000-4000-8000-000000000002';

const mayCode: AttachedCode = {
  service: 'grab-car4',
  source: 'sponsor',
  refId: 'uv:uv-may7k2q',
  code: 'MAY7K2Q',
  label: 'Cà phê Mây',
  amount: 20000,
};

const tripArgs = (attached: AttachedCode[]): RecordTripArgs => ({
  originLabel: 'Vị trí hiện tại',
  originPlaceId: null,
  destPlaceId: 'ben-thanh',
  destLabel: 'Chợ Bến Thành',
  distanceKm: 3.2,
  durationMin: 12,
  attached,
  chosenService: 'grab-car4',
  estimateLow: 50000,
  estimateHigh: 60000,
  comparedCount: 3,
});

describe('mã ví (uv:) chỉ của chính người dùng', () => {
  it('record_trip: không gắn được voucher của người khác', async () => {
    const db = createMemoryDb(createSeed(), { userId: GIA_HUY });
    await expect(db.rpc('record_trip', tripArgs([mayCode]))).rejects.toThrow('Mã không còn dùng được');
    expect(db.data.trips.some((t) => t.userId === GIA_HUY && t.attached.some((c) => c.refId === mayCode.refId))).toBe(false);
  });

  it('record_trip: không gắn được voucher của mình đã dùng', async () => {
    const db = createMemoryDb(createSeed(), { userId: DEMO_USER_ID });
    db.data.user_vouchers.find((v) => v.id === 'uv-may7k2q')!.status = 'used';
    await expect(db.rpc('record_trip', tripArgs([mayCode]))).rejects.toThrow('Mã không còn dùng được');
  });

  it('record_trip: voucher của mình đang dùng được thì gắn bình thường', async () => {
    const db = createMemoryDb(createSeed(), { userId: DEMO_USER_ID });
    const trip = await db.rpc('record_trip', tripArgs([mayCode]));
    expect(trip.attached[0]!.refId).toBe('uv:uv-may7k2q');
  });

  it('record_ad_view: chuyến mang voucher của người khác thì không cộng lượt xem', async () => {
    const db = createMemoryDb(createSeed(), { userId: GIA_HUY });
    const base = db.data.trips.find((t) => t.id === 'trip-today')!;
    db.data.trips.push({ ...base, id: 'trip-gh-x', userId: GIA_HUY, attached: [mayCode], chosenService: 'grab-car4', adViewedAt: null });
    const before = db.data.campaigns.find((c) => c.id === 'cp-may-chieu')!.adViewCount;
    expect(await db.rpc('record_ad_view', { tripId: 'trip-gh-x' })).toEqual({ counted: false, campaignId: null });
    expect(db.data.campaigns.find((c) => c.id === 'cp-may-chieu')!.adViewCount).toBe(before);
  });
});
