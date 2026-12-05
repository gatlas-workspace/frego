/**
 * Đợt 5 front-end v3.2 (cổng doanh nghiệp, 05/12/2026): hàm đọc mới và mở rộng form không phải lệnh tiền.
 * - DN 1/DN 4: check-in có ảnh, người thích quán (RPC business_checkin_count, place_like_counts), cảnh báo ví thấp.
 * - DN 3: "Giờ tặng mã" giờ mở cửa / khung giờ riêng; giờ mở cửa theo Hồ sơ.
 * - DN 6: khung giờ + ngày tặng trong Cài đặt.
 * - DN 0: địa danh gần quán. DN 7: bộ sửa giờ mở cửa, ngành gọn. DN 8: xem trước ưu đãi tại quầy.
 */
import { describe, expect, it } from 'vitest';
import {
  BIZ_CLOSED_TEXT,
  bizCodePrefix,
  bizOpenHoursRows,
  createBusinessService,
  createMemoryDb,
  createSeed,
  DEMO_OWNER_ID,
  parseBizCampaignForm,
  parseBizOpenHours,
  parseBizRegistration,
} from '../src';

const BIZ = 'biz-cafe-may';

function owner() {
  const db = createMemoryDb(createSeed(), { userId: DEMO_OWNER_ID });
  return { db, svc: createBusinessService(db, BIZ) };
}

const baseForm = {
  name: 'Khách chiều tháng 12',
  providerId: 'grab',
  vehicleClass: 'car4',
  amount: '20000',
  radiusM: '500',
  budget: '5.000.000',
  dailyCap: '30',
  startDate: '01/01/2027',
  endDate: '31/01/2027',
};

describe('DN 1 · Tổng quan', () => {
  it('có ô check-in có ảnh và người thích quán, đọc qua RPC chỉ số tổng', async () => {
    const { db, svc } = owner();
    const v = await svc.getOverview();
    const checkins = (await db.rpc('business_checkin_count', { businessId: BIZ })).count;
    const likes = (await db.rpc('place_like_counts', { placeRefs: [`biz:${BIZ}`] }))[0]?.count ?? 0;
    expect(v.stats.map((s) => s.label)).toEqual([
      'Mã đã tặng',
      'Mã đã dùng',
      'Đã chi',
      'Chi phí mỗi chuyến',
      'Check-in có ảnh',
      'Người thích quán',
    ]);
    expect(v.stats[4].value).toBe(String(checkins));
    expect(v.stats[5].value).toBe(String(likes));
    expect(v.stats[1].sub).toMatch(/^= mở app hãng kèm mã, /);
  });

  it('cảnh báo ví thấp nêu số ngày, không nói Frego đã nhắc nạp (chưa ghi nhận G19)', async () => {
    const { db, svc } = owner();
    await db.update('businesses', BIZ, { walletBalance: 100000 });
    const v = await svc.getOverview();
    expect(v.lowBalance?.text).toMatch(/^Ví còn 100\.000đ, (đủ khoảng \d+ ngày|không đủ cho 1 ngày)\.$/);
    expect(v.lowBalance?.text).not.toMatch(/nhắc/);
    expect(v.wallet.tone).toBe('grey');
    await db.update('businesses', BIZ, { walletBalance: 500_000_000 });
    expect((await svc.getOverview()).lowBalance).toBeNull();
  });
});

describe('DN 4 · Báo cáo', () => {
  it('khối Tương tác trong app và thêm cột CSV', async () => {
    const { svc } = owner();
    const r = await svc.getReport();
    expect(r.interactions.map((s) => s.label)).toEqual(['Check-in có ảnh', 'Người thích quán', 'Lượt xem banner']);
    expect(r.interactions[2].value).toBe(r.adViews.value);
    const { csv } = await svc.getReportCsv();
    expect(csv).toMatch(/\r\nCheck-in có ảnh,Đến \d{2}\/\d{2}\/\d{4},\d+\r\n/);
    expect(csv).toMatch(/\r\nNgười thích quán,/);
    expect(csv).toMatch(/\r\nLượt xem banner,/);
  });
});

describe('DN 3 · Giờ tặng mã', () => {
  it('khung giờ riêng: lưu đúng giờ, không dùng giờ mở cửa', async () => {
    const { db, svc } = owner();
    const { input, errors } = parseBizCampaignForm({ ...baseForm, hoursMode: 'custom', hoursFrom: '13:00', hoursTo: '19:00' }, db.now());
    expect(errors).toEqual({});
    expect(input).toMatchObject({ onlyOpenHours: false, hoursFrom: '13:00', hoursTo: '19:00' });
    const { campaign } = await svc.createCampaign(input!);
    expect(campaign).toMatchObject({ onlyOpenHours: false, hoursFrom: '13:00', hoursTo: '19:00', status: 'pending' });
  });

  it('khung giờ riêng sai thì báo lỗi theo ô', () => {
    const now = new Date('2026-12-05T03:00:00Z');
    expect(parseBizCampaignForm({ ...baseForm, hoursMode: 'custom', hoursFrom: '19:00', hoursTo: '13:00' }, now).errors).toEqual({
      hoursTo: 'Phải sau giờ bắt đầu.',
    });
    expect(parseBizCampaignForm({ ...baseForm, hoursMode: 'custom', hoursFrom: 'abc', hoursTo: '' }, now).errors).toMatchObject({
      hoursFrom: 'Giờ dạng 13:00.',
      hoursTo: 'Giờ dạng 19:00.',
    });
  });

  it('giờ mở cửa: lấy giờ trong Hồ sơ; form cũ (onlyOpenHours) vẫn chạy', async () => {
    const { db, svc } = owner();
    const open = parseBizCampaignForm({ ...baseForm, hoursMode: 'open', hoursFrom: '13:00', hoursTo: '19:00' }, db.now()).input!;
    expect(open.onlyOpenHours).toBe(true);
    expect(open.hoursFrom).toBeUndefined();
    const { campaign } = await svc.createCampaign(open);
    expect(campaign).toMatchObject({ onlyOpenHours: true, hoursFrom: '07:00', hoursTo: '22:00' });
    expect(parseBizCampaignForm({ ...baseForm, onlyOpenHours: 'on' }, db.now()).input!.onlyOpenHours).toBe(true);
  });

  it('form mới mặc định khung giờ riêng 13:00–19:00 và có giờ mở cửa theo Hồ sơ', async () => {
    const { svc } = owner();
    const f = await svc.getCampaignForm();
    expect(f.values).toMatchObject({ hoursMode: 'custom', hoursFrom: '13:00', hoursTo: '19:00' });
    expect(f.business.openHoursRows).toEqual([
      { label: 'T2–T6', value: '07:00–22:00' },
      { label: 'T7', value: '07:00–22:00' },
      { label: 'CN', value: '07:00–22:00' },
    ]);
  });
});

describe('DN 6 · Chi tiết chiến dịch', () => {
  it('mô tả và Cài đặt có khung giờ, ngày tặng', async () => {
    const { svc } = owner();
    const list = await svc.listCampaigns();
    const id = list.running!.id;
    const d = (await svc.getCampaignDetail(id))!;
    expect(d.subtitle).toMatch(/ · \d{2}:\d{2}–\d{2}:\d{2}, mọi ngày · /);
    const hours = d.settings.find((s) => s.label === 'Khung giờ')!;
    expect(hours.value).toMatch(/^\d{2}:\d{2}–\d{2}:\d{2}$/);
    // Dữ liệu mẫu: cờ onlyOpenHours bật nhưng khung 13:00–19:00 khác giờ mở cửa → "giờ riêng", đúng như chữ.
    expect(hours).toEqual({ label: 'Khung giờ', value: '13:00–19:00', note: 'giờ riêng' });
    expect((await svc.getCampaignForm(id)).values).toMatchObject({ hoursMode: 'custom', hoursFrom: '13:00', hoursTo: '19:00' });
    expect(d.settings.find((s) => s.label === 'Ngày tặng')).toEqual({ label: 'Ngày tặng', value: 'Mọi ngày', note: 'T2–CN' });
  });
});

describe('DN 0 · Đăng ký', () => {
  it('đọc địa danh gần quán (không bắt buộc, tối đa 60 ký tự)', () => {
    const raw = {
      legalName: 'Công ty TNHH Nhà sách Gió',
      taxCode: '0318456789',
      representative: 'Trần Minh Khoa',
      name: 'Nhà sách Gió',
      industry: 'Bán lẻ · Sách',
      address: 'Đường Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
      contactEmail: 'lienhe@nhasachgio.vn',
      contactPhone: '0283 123 456',
    };
    expect(parseBizRegistration({ ...raw, landmark: '  Hồ  Con Rùa ' }, { draft: false, needPassword: false }).input!.landmark).toBe('Hồ Con Rùa');
    expect(parseBizRegistration(raw, { draft: false, needPassword: false }).input!.landmark).toBe('');
    expect(parseBizRegistration({ ...raw, landmark: 'x'.repeat(61) }, { draft: false, needPassword: false }).errors.landmark).toBe(
      'Địa danh tối đa 60 ký tự.',
    );
  });
});

describe('DN 7 · Hồ sơ cửa hàng', () => {
  it('giờ mở cửa: dòng sửa ↔ dữ liệu lưu, có ngày nghỉ', () => {
    const rows = bizOpenHoursRows({ weekdays: '07:00 – 22:00', saturday: '08:00 – 23:00', sunday: BIZ_CLOSED_TEXT });
    expect(rows.map((r) => [r.key, r.open, r.close, r.closed])).toEqual([
      ['weekdays', '07:00', '22:00', false],
      ['saturday', '08:00', '23:00', false],
      ['sunday', '', '', true],
    ]);
    const ok = parseBizOpenHours({
      'gio.weekdays.open': '7:00',
      'gio.weekdays.close': '2200',
      'gio.saturday.open': '08:00',
      'gio.saturday.close': '23:00',
      'gio.sunday.open': '',
      'gio.sunday.close': '',
      'gio.sunday.closed': 'on',
    });
    expect(ok).toEqual({ openHours: { weekdays: '07:00 – 22:00', saturday: '08:00 – 23:00', sunday: 'Nghỉ' }, errors: {} });
    const bad = parseBizOpenHours({ 'gio.weekdays.open': '22:00', 'gio.weekdays.close': '07:00', 'gio.saturday.open': 'x' });
    expect(bad.openHours).toBeNull();
    expect(bad.errors).toMatchObject({ weekdays: 'Giờ đóng phải sau giờ mở.', saturday: 'Giờ dạng 07:00.' });
    expect(parseBizOpenHours({ name: 'Cà phê Mây' })).toEqual({ openHours: null, errors: {} });
  });

  it('hồ sơ trả loại trên bản đồ, ngành gọn, toạ độ ghim, dòng sửa giờ', async () => {
    const { svc } = owner();
    const p = await svc.getProfile();
    expect(p).toMatchObject({ categoryLabel: 'Cà phê', industryChoice: 'Cà phê', landmark: 'Chợ Bến Thành' });
    expect(typeof p.lat).toBe('number');
    expect(p.openHoursEdit).toHaveLength(3);
  });

  it('lưu giờ mở cửa và địa danh qua updateProfile', async () => {
    const { db, svc } = owner();
    await svc.updateProfile({ openHours: { weekdays: '07:00 – 21:00', saturday: '07:00 – 21:00', sunday: 'Nghỉ' }, landmark: 'Nhà thờ Đức Bà' });
    const b = (await db.get('businesses', BIZ))!;
    expect(b.openHours.sunday).toBe('Nghỉ');
    expect(b.landmark).toBe('Nhà thờ Đức Bà');
  });
});

describe('DN 8 · Ưu đãi tại quầy (xem trước)', () => {
  it('tiền tố mã gợi ý từ tên quán', () => {
    expect(bizCodePrefix('Cà phê Mây')).toBe('MAY');
    expect(bizCodePrefix('Bún Ngô Nhỏ')).toBe('NHO');
    expect(bizCodePrefix('Phở 24')).toBe('PHO');
    expect(bizCodePrefix('Đ')).toBe('DXX');
  });

  it('getAd trả dữ liệu xem trước, không có mã quầy thật', async () => {
    const { svc } = owner();
    const ad = await svc.getAd();
    expect(ad.offer.codePrefix).toBe('MAY');
    expect(ad.offer.sampleCode).toBe('MAY-2T1');
    expect(ad.offer.placeLine).toMatch(/^Cà phê Mây · .*gần Chợ Bến Thành$/);
    expect(ad.offer.hoursFrom).toMatch(/^\d{2}:\d{2}$/);
  });
});
