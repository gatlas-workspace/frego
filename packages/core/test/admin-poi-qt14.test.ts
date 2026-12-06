/**
 * QT 14 · Địa điểm trên bản đồ (bảng WebQtDiaDiem): đọc danh sách cho quản trị.
 * Chỉ đọc; thêm, sửa, ẩn chờ RPC (docs/plan.md, khối "QT 14 · Quản lý địa điểm").
 */
import { describe, expect, it } from 'vitest';
import {
  createAdminOpsService,
  createMemoryDb,
  createSeed,
  DEMO_ADMIN_ID,
  POI_ADMIN_PAGE_SIZE,
  POI_KIND_LABEL,
  POI_KIND_ORDER,
} from '../src';

const ops = () => {
  const db = createMemoryDb(createSeed(), { userId: DEMO_ADMIN_ID });
  return { db, svc: createAdminOpsService(db) };
};

describe('QT 14 · danh sách địa điểm', () => {
  it('mặc định: mọi địa điểm, xếp theo tên tiếng Việt, chia trang', async () => {
    const { db, svc } = ops();
    const total = (await db.list('pois')).length;
    const v = await svc.getPoisAdmin();
    expect(v.tab).toBe('tat-ca');
    expect(v.total).toBe(total);
    expect(v.rows).toHaveLength(Math.min(POI_ADMIN_PAGE_SIZE, total));
    expect(v.pageCount).toBe(Math.ceil(total / POI_ADMIN_PAGE_SIZE));
    expect(v.rangeText).toBe(`1–${Math.min(POI_ADMIN_PAGE_SIZE, total)} trong ${total}`);
    const names = v.rows.map((r) => r.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'vi')));
    expect(v.filtered).toBe(false);
    expect(v.capped).toBe(false);
    expect(v.selected).toBeNull();
  });

  it('chưa có cột ẩn: mọi dòng "Đang hiện", tab Đã ẩn trống với câu riêng', async () => {
    const { svc } = ops();
    const v = await svc.getPoisAdmin();
    expect(v.rows.every((r) => r.status.text === 'Đang hiện' && r.status.tone === 'green' && !r.edited)).toBe(true);
    expect(v.tabs.map((t) => [t.key, t.label])).toEqual([
      ['tat-ca', 'Tất cả'],
      ['dang-hien', 'Đang hiện'],
      ['da-an', 'Đã ẩn'],
    ]);
    expect(v.tabs[0]!.count).toBe(v.tabs[1]!.count);
    expect(v.tabs[2]!.count).toBe(0);
    const hidden = await svc.getPoisAdmin({ tab: 'da-an' });
    expect(hidden.rows).toEqual([]);
    expect(hidden.rangeText).toBe('');
    expect(hidden.emptyText).toBe('Chưa có nơi nào bị ẩn.');
  });

  it('tìm không dấu theo tên hoặc địa chỉ', async () => {
    const { svc } = ops();
    expect((await svc.getPoisAdmin({ q: 'tao dan' })).rows.map((r) => r.name)).toEqual(['Công viên Tao Đàn']);
    const byAddr = await svc.getPoisAdmin({ q: 'vo van tan' });
    expect(byAddr.rows.map((r) => r.name)).toEqual(['Bảo tàng Chứng tích Chiến tranh']);
    const none = await svc.getPoisAdmin({ q: 'không có nơi này' });
    expect(none.rows).toEqual([]);
    expect(none.filtered).toBe(true);
    expect(none.emptyText).toContain('Không có địa điểm nào khớp');
  });

  it('lọc loại, quận, nguồn; giá trị lạ bị bỏ qua', async () => {
    const { db, svc } = ops();
    const pois = await db.list('pois');
    const museums = await svc.getPoisAdmin({ kind: 'museum' });
    expect(museums.total).toBe(pois.filter((p) => p.kind === 'museum').length);
    expect(museums.rows.every((r) => r.kind === 'museum' && r.kindLabel === POI_KIND_LABEL.museum)).toBe(true);
    const q3 = await svc.getPoisAdmin({ district: 'Quận 3' });
    expect(q3.total).toBe(pois.filter((p) => p.district === 'Quận 3').length);
    expect((await svc.getPoisAdmin({ source: 'osm' })).total).toBe(pois.filter((p) => p.source === 'osm').length);
    const odd = await svc.getPoisAdmin({ kind: 'casino', district: 'Sao Hỏa', source: 'x', tab: 'lạ' });
    expect(odd.kind).toBe('');
    expect(odd.district).toBe('');
    expect(odd.source).toBe('');
    expect(odd.tab).toBe('tat-ca');
    expect(odd.total).toBe(pois.length);
    expect(odd.filtered).toBe(false);
  });

  it('danh sách loại đủ 8 theo thứ tự bảng; quận lấy từ dữ liệu, xếp số tự nhiên', async () => {
    const { svc } = ops();
    const v = await svc.getPoisAdmin();
    expect(v.kinds.map((k) => k.value)).toEqual(POI_KIND_ORDER);
    expect(POI_KIND_ORDER).toHaveLength(8);
    expect(v.districts).toEqual(['Bình Thạnh', 'Quận 1', 'Quận 3', 'Quận 4', 'Quận 10']);
    expect(v.sources).toEqual([
      { value: 'osm', label: 'OpenStreetMap' },
      { value: 'frego', label: 'Frego' },
    ]);
  });

  it('trang vượt quá thì kẹp về trang cuối', async () => {
    const { svc } = ops();
    const v = await svc.getPoisAdmin({ page: 99 });
    expect(v.page).toBe(v.pageCount);
    expect(v.rows.length).toBeGreaterThan(0);
    expect((await svc.getPoisAdmin({ page: -3 })).page).toBe(1);
  });

  it('số người đã lưu đếm từ nơi yêu thích (qua RPC, không lộ ai lưu)', async () => {
    const { db, svc } = ops();
    const favs = await db.list('favorite_places');
    const expected = favs.filter((f) => f.placeRef === 'poi:cv-23-9').length;
    expect(expected).toBeGreaterThan(1);
    const v = await svc.getPoisAdmin({ q: 'Công viên 23/9', id: 'cv-23-9' });
    expect(v.rows[0]!.likes).toBe(expected);
    expect(v.rows[0]!.likesText).toBe(String(expected));
    expect(v.selected!.likesSummary).toBe(`${expected} người đã lưu`);
    expect(v.selected!.hideNote).toContain(`${expected} người đã lưu vẫn thấy nơi này trong Yêu thích`);
  });

  it('chi tiết nơi đang chọn, kể cả khi không nằm trong trang đang xem', async () => {
    const { svc } = ops();
    const v = await svc.getPoisAdmin({ kind: 'museum', id: 'ga-ba-son' });
    expect(v.rows.some((r) => r.id === 'ga-ba-son')).toBe(false);
    const d = v.selected!;
    expect(d.name).toBe('Ga metro Ba Son');
    expect(d.kindLabel).toBe('Nhà ga');
    expect(d.sourceTag).toBe('Frego thêm');
    expect(d.coordText).toBe('Toạ độ 10.7862, 106.7067 · Mã ga-ba-son');
    expect(d.hidden).toBe(false);
    expect(d.likesSummary).toBe('Chưa ai lưu');
    expect(d.hideNote).toBe('Chưa ai lưu nơi này.');
    expect((await svc.getPoisAdmin({ id: 'khong-co' })).selected).toBeNull();
  });

  it('nguồn OSM ghi mã OSM', async () => {
    const { db, svc } = ops();
    await db.insert('pois', {
      id: 'osm-node-1',
      name: 'Hồ Con Rùa',
      kind: 'park',
      address: 'Công trường Quốc tế, Quận 3',
      district: 'Quận 3',
      lat: 10.7827,
      lng: 106.6958,
      openingHours: '',
      source: 'osm',
      osmId: 'node/123',
    });
    const v = await svc.getPoisAdmin({ id: 'osm-node-1', source: 'osm' });
    expect(v.rows.map((r) => [r.name, r.sourceLabel])).toEqual([['Hồ Con Rùa', 'OpenStreetMap']]);
    expect(v.selected!.sourceTag).toBe('OpenStreetMap · node/123');
    expect(v.selected!.coordText).toBe('Toạ độ 10.7827, 106.6958 · Mã node/123');
    expect((await svc.getPoisAdmin({ q: 'node/123' })).total).toBe(1);
  });

  it('toạ độ gọn cho cảnh báo trùng khi thêm', async () => {
    const { db, svc } = ops();
    const pts = await svc.getPoiPoints();
    expect(pts).toHaveLength((await db.list('pois')).length);
    expect(Object.keys(pts[0]!).sort()).toEqual(['id', 'lat', 'lng', 'name']);
  });

  it('lịch sử: chỉ dòng nhật ký có tiền tố "Địa điểm <id>: ", mới nhất trước', async () => {
    const { db, svc } = ops();
    expect(await svc.getPoiHistory('cv-tao-dan')).toEqual([]);
    const base = { actorName: 'Vận hành Frego', actorRole: 'ops' as const };
    await db.insert('audit_logs', { ...base, action: 'Địa điểm cv-tao-dan: đổi giờ mở cửa', createdAt: '2026-11-20T02:00:00.000Z' });
    await db.insert('audit_logs', { ...base, action: 'Địa điểm cv-tao-dan: đổi loại', createdAt: '2026-11-21T02:00:00.000Z' });
    await db.insert('audit_logs', { ...base, action: 'Địa điểm cv-tao-dan-2: ẩn', createdAt: '2026-11-21T03:00:00.000Z' });
    const h = await svc.getPoiHistory('cv-tao-dan');
    expect(h.map((x) => x.text)).toEqual(['đổi loại', 'đổi giờ mở cửa']);
    expect(h[0]!.meta).toBe('21/11/2026 09:00 · Vận hành Frego');
  });
});
