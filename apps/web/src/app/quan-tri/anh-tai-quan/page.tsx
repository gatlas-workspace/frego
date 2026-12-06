// Ảnh tại quán (UI v3 · GĐ 5b): hàng chờ duyệt ảnh người dùng chụp tại quán tài trợ sau chuyến dùng mã của quán.
// Duyệt thì cộng 50 điểm (sổ điểm) và báo người dùng; từ chối cần lý do. Ảnh nằm ở kho riêng, xem bằng URL ký 1 giờ.
// Canvas không có mục riêng này: hàng chờ đã dời vào tab "Ảnh tại quán" của Duyệt (T5). Giữ route (có thể có liên kết cũ), thêm tab "Tất cả".
import type { Metadata } from 'next';
import { POINTS_RULES, SHOP_PHOTO_RULES } from '@frego/core';
import { PageBody, PageHeader, Tabs, Topbar } from '@/components/web';
import { adminOpsService } from '@/lib/server/data';
import { ShopPhotoGrid } from '../_components/ShopPhotoGrid';
import { currentAdminRole } from '../_lib/role';

export const metadata: Metadata = { title: 'Ảnh tại quán' };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ShopPhotoQueuePage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const filter = first(params.tab) === 'all' ? 'all' : 'pending';
  const { svc } = await adminOpsService();
  const [v, role] = await Promise.all([svc.listShopPhotos(filter), currentAdminRole()]);

  return (
    <>
      <Topbar crumbs="Frego / Ảnh tại quán" />
      <PageBody>
        <PageHeader
          title="Ảnh tại quán"
          description={`Người dùng chụp ảnh tại quán tài trợ trong ${SHOP_PHOTO_RULES.windowHours} giờ sau chuyến dùng mã của quán, cách quán tối đa ${SHOP_PHOTO_RULES.maxDistanceM} m. Duyệt thì cộng ${POINTS_RULES.shopPhoto} điểm. Quán không thấy ảnh hay người chụp.`}
        />
        <section aria-label="Ảnh tại quán" className="flex min-w-0 flex-col gap-3">
          <Tabs
            label="Lọc ảnh"
            toolbar
            active={filter}
            pathname="/quan-tri/anh-tai-quan"
            items={[
              { key: 'pending', label: 'Chờ duyệt', count: v.pendingCount },
              { key: 'all', label: 'Tất cả' },
            ]}
          />
          <ShopPhotoGrid
            rows={v.rows}
            emptyText={filter === 'pending' ? 'Không có ảnh nào chờ duyệt.' : 'Chưa có ảnh tại quán.'}
            role={role}
            allow={['ops']}
          />
        </section>
      </PageBody>
    </>
  );
}
