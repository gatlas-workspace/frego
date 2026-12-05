/**
 * Vai quản trị của người đang đăng nhập (ops | accounting | support), cho RoleGate trên các trang /quan-tri.
 * Fail-closed: không có phiên quản trị, không có hồ sơ hay hồ sơ chưa có admin_role → null (RoleGate khoá mọi nút theo vai).
 * Chỉ để ẩn/khoá nút trên giao diện; server action và RPC vẫn tự kiểm quyền.
 * Khi M1 thêm `adminRole` vào WebSession (`lib/server/data.ts`), đổi hàm này sang đọc phiên.
 */
import 'server-only';
import type { AdminRole } from '@frego/core';
import { getDb, requireRole } from '@/lib/server/data';

export async function currentAdminRole(): Promise<AdminRole | null> {
  const session = await requireRole('admin');
  const db = await getDb();
  const profile = await db.get('profiles', session.userId);
  return profile?.adminRole ?? null;
}
