/**
 * Hàm đọc mới cho front-end v3.2 (đợt 0g, `docs/research/ra-soat-frontend-v32.md` §3.2): chỉ thêm trường, không đổi
 * nghĩa trường cũ, chỉ đọc (không RPC mới). Số liệu theo dữ liệu mẫu DEMO (DEMO_NOW 22/11/2026 17:45 giờ VN).
 */
import { describe, expect, it } from 'vitest';
import {
  CODE_ORIGIN_LABEL,
  codeSourceText,
  createMemoryDb,
  createSeed,
  createUserService,
  DEMO_USER_ID,
  fregoOrigin,
} from '../src';

const setup = () => {
  const db = createMemoryDb(createSeed(), { userId: DEMO_USER_ID });
  return { db, svc: createUserService(db) };
};

describe('nguồn mã', () => {
  it('mã Frego: tách quà chào mừng, đổi điểm theo câu ghi chú của lệnh phát mã', () => {
    expect(fregoOrigin('Quà chào mừng khi bạn tham gia Frego')).toBe('welcome');
    expect(fregoOrigin('Đổi từ 500 điểm thưởng')).toBe('reward');
    expect(fregoOrigin('Mã khuyến mãi')).toBe('frego');
    expect(CODE_ORIGIN_LABEL).toEqual({
      sponsor: 'Quán tài trợ',
      welcome: 'Frego',
      reward: 'Đổi điểm',
      frego: 'Frego',
      public: 'Công khai',
    });
    expect(codeSourceText('sponsor', 'Cà phê Mây')).toBe('Quà của Cà phê Mây');
    expect(codeSourceText('welcome', 'FREGO20')).toBe('Quà chào mừng');
    expect(codeSourceText('reward', 'FREGO10')).toBe('Đổi từ điểm thưởng');
    expect(codeSourceText('public', 'VPB')).toBe('Mã công khai');
    expect(codeSourceText('frego', 'X')).toBe('Mã Frego');
  });
});

describe('Trang chủ: banner có mã, HSD; thẻ ưu đãi có khoá 3D, hãng, loại xe', () => {
  it('BannerView', async () => {
    const { svc } = setup();
    const home = await svc.getHome();
    const b = home.banner!;
    // Trường cũ giữ nguyên.
    expect(b.chip).toBe('Quà chào mừng');
    expect(b.ticketAmount).toBe('−20K');
    expect(b).toMatchObject({
      voucherId: 'uv-welcome',
      code: 'FREGO20',
      amount: 20000,
      amountText: '−20.000đ',
      expiresText: 'HSD 30/11/2026',
      providerId: 'be',
      vehicleClass: 'bike',
      origin: 'welcome',
      obj3d: 'gift',
    });
  });

  it('DealView', async () => {
    const { svc } = setup();
    const { deals } = await svc.getHome();
    const may = deals.find((d) => d.brand === 'Cà phê Mây')!;
    expect(may).toMatchObject({ obj3d: 'cafe', providerId: 'grab', vehicleClass: 'car4', amount: 20000, amountText: '−20.000đ' });
    // Khoá 3D = ngành quán ở mọi thẻ.
    for (const d of deals) expect(d.obj3d).toBe(d.category);
  });
});

describe('Ví: vé có nguồn, hãng, loại xe, ngành quán, địa chỉ, HSD đủ năm', () => {
  it('voucher quán tài trợ và quà chào mừng', async () => {
    const { svc } = setup();
    const { gifts } = await svc.getWallet();
    const may = gifts.find((g) => g.id === 'uv-may7k2q')!;
    expect(may).toMatchObject({
      origin: 'sponsor',
      sourceLabel: 'Quán tài trợ',
      category: 'cafe',
      obj3d: 'cafe',
      providerId: 'grab',
      vehicleClass: 'car4',
      address: 'Đường Lê Thánh Tôn, gần Chợ Bến Thành',
      expiresText: 'HSD 30/11/2026',
      daysLeftText: 'Còn 8 ngày',
      amount: 20000,
      code: 'MAY7K2Q',
    });
    // Trường cũ giữ nghĩa cũ: xa hơn 7 ngày hiện "HSD dd/mm".
    expect(may.endsText).toBe('HSD 30/11');
    const welcome = gifts.find((g) => g.id === 'uv-welcome')!;
    expect(welcome).toMatchObject({
      origin: 'welcome',
      sourceLabel: 'Frego',
      category: null,
      obj3d: 'gift',
      address: null,
      providerId: 'be',
      vehicleClass: 'bike',
      code: 'FREGO20',
    });
  });

  it('mã đổi điểm có nguồn "Đổi điểm"', async () => {
    const { svc } = setup();
    await svc.redeemReward('rw-be');
    const { gifts } = await svc.getWallet();
    const reward = gifts.find((g) => g.origin === 'reward')!;
    expect(reward).toMatchObject({ sourceLabel: 'Đổi điểm', obj3d: 'gift', providerId: 'be', vehicleClass: 'bike', amount: 10000 });
    expect(reward.expiresText).toMatch(/^HSD \d{2}\/\d{2}\/\d{4}$/);
  });

  it('Chi tiết voucher có endsText', async () => {
    const { svc, db } = setup();
    expect((await svc.getVoucher('uv-may7k2q'))!.endsText).toBe('Còn 8 ngày');
    await db.update('user_vouchers', 'uv-may7k2q', { status: 'used', usedAt: db.now().toISOString() });
    expect((await svc.getVoucher('uv-may7k2q'))!.endsText).toBe('Đã dùng');
    await db.update('user_vouchers', 'uv-welcome', { expiresAt: '2026-11-01T00:00:00.000Z' });
    expect((await svc.getVoucher('uv-welcome'))!.endsText).toBe('Đã hết hạn');
  });
});

describe('Gắn voucher: trường v3.2 và nhóm có giá trước, sau mã', () => {
  it('attachItems thêm nguồn, khoá 3D, địa chỉ, HSD, dòng ngắn; trường cũ không đổi', async () => {
    const { svc } = setup();
    const plan = await svc.planTrip('ben-thanh');
    const items = svc.attachItems(plan, plan.selection);
    const may = items.find((i) => i.name === 'Cà phê Mây')!;
    expect(may.conditionLine).toBe('Tặng riêng cho bạn. Điểm đến cách quán 150 m, trong vùng 500 m.');
    expect(may).toMatchObject({
      providerId: 'grab',
      vehicleClass: 'car4',
      origin: 'sponsor',
      sourceLabel: 'Quán tài trợ',
      category: 'cafe',
      obj3d: 'cafe',
      address: 'Đường Lê Thánh Tôn, gần Chợ Bến Thành',
      expiresText: 'HSD 30/11/2026',
      amount: 20000,
      shortLine: 'Điểm đến cách quán 150 m · HSD 30/11/2026',
    });
    expect(items.find((i) => i.name === 'FREGO20')).toMatchObject({
      origin: 'welcome',
      sourceLabel: 'Frego',
      category: null,
      obj3d: 'gift',
      address: null,
      shortLine: 'Quà chào mừng · HSD 30/11/2026',
    });
    expect(items.find((i) => i.name === 'VPBTRANSPORT')).toMatchObject({
      origin: 'public',
      sourceLabel: 'Công khai',
      obj3d: 'coupon',
      address: null,
      amount: 15000,
      shortLine: 'Từ 50.000đ, trả bằng thẻ VPBank · nguồn grab.com',
    });
  });

  it('attachView: nhóm theo hãng + loại xe, giá "~" trước và sau mã, tóm tắt "giảm đến"', async () => {
    const { svc } = setup();
    const plan = await svc.planTrip('ben-thanh');
    const view = await svc.attachView(plan, plan.selection);
    expect(view.summaryText).toBe('Đã gắn 3 mã cho 3 lựa chọn xe · giảm đến 20.000đ');
    expect(view.attachedCount).toBe(3);
    expect(view.maxDiscount).toBe(20000);
    expect(view.groups.map((g) => [g.title, g.brand, g.obj3d, g.baseApproxText, g.approxText, g.hasCode])).toEqual([
      ['Grab ô tô 4 chỗ', 'Grab', 'car4', '~81.000đ', '~61.000đ', true],
      ['Be xe máy', 'Be', 'bike', '~34.000đ', '~14.000đ', true],
      ['Grab xe máy', 'Grab', 'bike', '~38.000đ', '~28.000đ', true],
    ]);
    const car = view.groups[0]!;
    expect(car.priceLabel).toBe('Giá cũ khoảng 81.000 đồng, sau giảm khoảng 61.000 đồng');
    expect(car.items.map((i) => [i.name, i.attached, i.afterApproxText])).toEqual([
      ['Cà phê Mây', true, '~61.000đ'],
      ['VPBTRANSPORT', false, '~66.000đ'],
    ]);
    // Khớp giá ở So giá (cùng bảng giá, cùng mã).
    const cmp = await svc.compare(plan, plan.selection, 'bike');
    expect(cmp.rows.find((r) => r.name === 'Be')!.approxText).toBe(view.groups[1]!.approxText);
  });

  it('attachView khi bỏ hết mã: giá trước mã, câu "Chưa gắn mã nào"', async () => {
    const { svc } = setup();
    const plan = await svc.planTrip('ben-thanh');
    const view = await svc.attachView(plan, {});
    expect(view.summaryText).toBe('Chưa gắn mã nào · vẫn so giá được');
    expect(view.attachedCount).toBe(0);
    const be = view.groups.find((g) => g.service === 'be-bike')!;
    expect(be.hasCode).toBe(false);
    expect(be.approxText).toBe('~34.000đ');
    expect(be.priceLabel).toBe('Giá khoảng 34.000 đồng, chưa trừ mã');
  });
});

describe('So giá, Mở app: giá "~" và nhãn nguồn mã', () => {
  it('PriceRow có approxText, nhãn đọc, giá trước mã; trường cũ giữ khoảng', async () => {
    const { svc } = setup();
    const plan = await svc.planTrip('ben-thanh');
    const bike = await svc.compare(plan, plan.selection, 'bike');
    expect(bike.rows.map((r) => [r.name, r.finalText, r.approxText, r.approxLabel, r.baseApproxText, r.finalApprox])).toEqual([
      ['Be', '11.000–16.000đ', '~14.000đ', 'khoảng 14.000 đồng', '~34.000đ', 14000],
      ['Grab', '25.000–30.000đ', '~28.000đ', 'khoảng 28.000 đồng', '~38.000đ', 28000],
      ['Green SM', '', '', '', '', null],
    ]);
  });

  it('OpenAppView: "Quà chào mừng" với FREGO20, "Quà của Cà phê Mây" với mã quán', async () => {
    const { svc } = setup();
    const plan = await svc.planTrip('ben-thanh');
    const bike = await svc.compare(plan, plan.selection, 'bike');
    const be = await svc.openProvider(plan, plan.selection, bike.rows.find((r) => r.name === 'Be')!);
    expect(be.estimateText).toBe('11.000–16.000đ');
    expect(be).toMatchObject({
      estimateApprox: 14000,
      estimateApproxText: '~14.000đ',
      estimateApproxLabel: 'khoảng 14.000 đồng',
      codeOrigin: 'welcome',
      codeSourceText: 'Quà chào mừng',
      codeAmount: 20000,
    });
    const car = await svc.compare(plan, plan.selection, 'car4');
    const grab = await svc.openProvider(plan, plan.selection, car.rows.find((r) => r.name === 'Grab')!);
    expect(grab).toMatchObject({ codeOrigin: 'sponsor', codeSourceText: 'Quà của Cà phê Mây', estimateApproxText: '~61.000đ' });
    // Gọi thẳng không kèm nguồn: suy từ source của mã.
    expect(svc.openAppView(be.trip, plan.dest).codeSourceText).toBe('Mã Frego');
  });

  it('getTrip có giá "~" cho màn Báo giá', async () => {
    const { svc } = setup();
    const t = await svc.getTrip('trip-today');
    expect(t!.estimateText).toBe('11.000–16.000đ');
    expect(t!.estimateApproxText).toBe('~14.000đ');
    expect(t!.estimateApproxLabel).toBe('khoảng 14.000 đồng');
  });
});

describe('Lịch sử so giá: hãng, loại xe, giá "~", số giảm, kết quả báo nhanh', () => {
  it('các trạng thái chuyến', async () => {
    const { svc } = setup();
    const trips = await svc.listTrips();
    const today = trips.find((t) => t.id === 'trip-today')!;
    expect(today.line).toBe('Be xe máy · mã FREGO20 · ước tính sau mã 11.000–16.000đ');
    expect(today).toMatchObject({
      providerId: 'be',
      vehicleClass: 'bike',
      obj3d: 'bike',
      lineShort: 'Be · mã FREGO20',
      lineFull: 'Be xe máy · mã FREGO20',
      priceLabel: 'Ước tính sau mã',
      price: 14000,
      approx: true,
      priceText: '~14.000đ',
      discount: 20000,
      discountText: '−20.000đ',
      quickReportText: null,
    });
    expect(today.a11yLabel).toBe(
      '17:40, Landmark 81 → Chợ Bến Thành, Chưa báo giá, Be xe máy · mã FREGO20, Ước tính sau mã khoảng 14.000 đồng, giảm 20.000 đồng',
    );
    const viewed = trips.find((t) => t.id === 'trip-yday-eve')!;
    expect(viewed).toMatchObject({ providerId: null, vehicleClass: null, obj3d: null, priceLabel: '', price: null, priceText: '', discount: null });
    expect(viewed.lineShort).toBe('Đã so 3 hãng, chưa mở app hãng nào.');
    const paid = trips.find((t) => t.id === 'trip-yday-am')!;
    expect(paid).toMatchObject({
      lineShort: 'Grab · ước tính ~81.000đ',
      lineFull: 'Grab ô tô 4 chỗ · ước tính ~81.000đ',
      priceLabel: 'Bạn trả',
      price: 78000,
      approx: false,
      priceText: '78.000đ',
      approxText: '~81.000đ',
      discountText: '',
    });
    expect(paid.a11yLabel).toBe('08:15, Nhà → Công ty, Đã báo giá, Grab ô tô 4 chỗ · ước tính khoảng 81.000 đồng, Bạn trả 78.000 đồng, +50 điểm');
    expect(trips.find((t) => t.id === 'trip-fri')).toMatchObject({ lineShort: 'Be · voucher Tiệm bánh Mộc', discountText: '−10.000đ' });
  });

  it('báo giá một chạm: giữ giá ước tính "~", ghi kết quả', async () => {
    const { svc } = setup();
    await svc.reportPrice('trip-today', { verdict: 'cheaper' });
    const t = (await svc.listTrips()).find((x) => x.id === 'trip-today')!;
    expect(t.chip).toBe('Đã báo giá');
    expect(t).toMatchObject({ priceLabel: 'Ước tính sau mã', priceText: '~14.000đ', approx: true, quickReportText: 'Rẻ hơn ước tính' });
    expect(t.pointsText).toMatch(/^\+\d+ điểm$/);
  });
});

describe('Thông báo: khoá 3D, hãng, loại xe', () => {
  it('theo loại tin và chuyến / mã mà tin trỏ tới', async () => {
    const { svc } = setup();
    const list = await svc.listNotifications();
    const byKind = Object.fromEntries(list.map((n) => [n.kind, [n.obj3d, n.providerId, n.vehicleClass]]));
    expect(byKind).toEqual({
      code_used: ['bike', 'be', 'bike'],
      gift: ['cafe', 'grab', 'car4'],
      card_match: ['coupon', 'grab', null],
      points: ['coins', null, null],
      promo: ['car4', 'gsm', null],
    });
  });
});

describe('Tài khoản: tách app đã cài khỏi liên kết', () => {
  it('getMe', async () => {
    const { svc } = setup();
    const me = await svc.getMe();
    // Trường cũ giữ nghĩa cũ.
    expect(me.linkedSummary).toBe('VPBank, MoMo, Be đã liên kết');
    expect(me).toMatchObject({
      linkedAccountsText: 'VPBank, MoMo đã liên kết',
      installedAppsText: 'đã cài Be',
      installedApps: ['be'],
      linkedLine: 'VPBank, MoMo đã liên kết · đã cài Be',
      exploreTracking: false,
    });
  });

  it('chỉ có app đã cài, rồi không còn gì; đồng ý ghi khám phá', async () => {
    const { svc } = setup();
    await svc.unlink('vpb');
    await svc.unlink('momo');
    expect((await svc.getMe()).linkedLine).toBe('Đã cài Be');
    await svc.unlink('be');
    const me = await svc.getMe();
    expect(me).toMatchObject({ linkedAccountsText: 'Chưa liên kết', installedAppsText: '', installedApps: [], linkedLine: 'Chưa liên kết' });
    await svc.updateConsents({ exploreTracking: true });
    expect((await svc.getMe()).exploreTracking).toBe(true);
  });
});
