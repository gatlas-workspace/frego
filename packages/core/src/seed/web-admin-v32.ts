/**
 * Dữ liệu mẫu bổ sung cho web Quản trị theo bảng V32 cập nhật 06/12/2026 (WebQtThongBao).
 * Mỗi bảng là danh sách dòng NỐI THÊM vào seed chung (cần thêm `add(adminV32Seed)` trong seed/index.ts).
 *
 * Quy ước để không ảnh hưởng app người dùng và test đã có:
 * - Tin ưu đãi chung chỉ hiện ở trang Thông báo của quản trị.
 * - KHÔNG thêm mã công khai "Chờ kiểm tra" (GRABXMAS trên WebQtKhoMa): test QT 1/QT 3 (admin-dot6) tự thêm GRABXMAS
 *   qua "Thêm mã" và cần kho mã ban đầu không có mã chờ kiểm tra.
 */
import type { Seed } from '../db/schema';
import type { Broadcast } from '../types';
import { vn } from './base';

/**
 * WebQtThongBao "Tin đã soạn": tin Be hẹn 22/11 09:00 (đã qua giờ, chờ "Gửi tin đến hạn").
 * Cùng tin Green SM đã gửi 20/11 (seed/web-admin-ops.ts), tuần 16/11–22/11 dùng đủ 2 tin → nhãn "Tuần này đủ 2 tin".
 * Số người nhận ước tính = số người đang bật tin ưu đãi chung trong seed (1.880).
 */
const beWeekend: Broadcast = {
  id: 'bc-v32-be-cuoi-tuan',
  title: 'Cuối tuần đi Be −10.000đ',
  body: 'Be giảm 10.000đ chuyến xe máy thứ Bảy và Chủ nhật.',
  audience: 'promo',
  scheduledAt: vn('2026-11-22 09:00'),
  status: 'scheduled',
  recipients: 1880,
  createdAt: vn('2026-11-21 15:00'),
};

export const adminV32Seed: Partial<Seed> = {
  broadcasts: [beWeekend],
};
