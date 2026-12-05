// Khung quản trị: thanh bên (WebSidebar role="admin", số chờ duyệt ở mục Duyệt) + cột nội dung. Topbar nằm trong từng trang.
import { PortalShell } from '@/components/web';
import { adminService } from '@/lib/server/data';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session, svc } = await adminService();
  // Số chờ duyệt: chiến dịch, hồ sơ doanh nghiệp mới, banner quảng cáo, ảnh tại quán (một nguồn với Tổng quan và các tab ở mục Duyệt).
  const { total } = await svc.getReviewPendingCounts();
  return (
    <PortalShell role="admin" badge={total} account={{ displayName: session.displayName, email: session.email }}>
      {children}
    </PortalShell>
  );
}
