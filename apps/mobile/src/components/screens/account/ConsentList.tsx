import { brand, type Consents } from '@frego/core';
import { ListCard, ListRow } from '@/components/ui';

/** Các quyền có cột trong `Consents` hiện tại. "Kết nối danh bạ" của bảng chưa có cột `consents.contacts` (P6) nên chưa hiện. */
export type ConsentKey = 'location' | 'exploreTracking' | 'shareData' | 'personalized';

const ROWS: { key: ConsentKey; title: string; sub: string }[] = [
  { key: 'location', title: 'Vị trí khi đang dùng app', sub: 'Để điền điểm đón, tính quãng đường và hiện quán quanh bạn.' },
  {
    key: 'exploreTracking',
    title: 'Ghi khám phá khi mở app',
    sub: 'Mở dần các ô trên bản đồ Khám phá. Chỉ lưu mã ô khoảng 150 m trên máy bạn, không lưu đường đi. Cần bật vị trí.',
  },
  // V32-QuyenRiengTu / V32-QuyenDuLieu còn hàng "Kết nối danh bạ": ẩn tới khi có cột consents.contacts (P6, cần migration).
  {
    key: 'shareData',
    title: 'Góp dữ liệu tìm kiếm ẩn danh',
    sub: 'Gộp theo khu vực và khung giờ để giá ước tính sát hơn, không gắn với tên bạn.',
  },
  {
    key: 'personalized',
    title: 'Voucher tặng riêng',
    sub: `Nhãn hàng gần nơi bạn hay đến có thể tặng mã riêng. ${brand.name} không gửi lịch sử chuyến cho nhãn hàng.`,
  },
];

/**
 * Đổi một quyền kèm ràng buộc của bảng: bật "Ghi khám phá" thì bật luôn vị trí; tắt vị trí thì tắt luôn "Ghi khám phá".
 */
export function consentPatch(c: Consents, key: ConsentKey): Partial<Consents> {
  const next = !c[key];
  if (key === 'exploreTracking' && next) return { exploreTracking: true, location: true };
  if (key === 'location' && !next) return { location: false, exploreTracking: false };
  return { [key]: next };
}

/** Danh sách công tắc quyền dữ liệu (V32-QuyenRiengTu, V32-QuyenDuLieu): hàng cao ≥ 76, cả hàng là công tắc. */
export function ConsentList({ value, onToggle, children }: { value: Consents; onToggle: (key: ConsentKey) => void; children?: React.ReactNode }) {
  return (
    <ListCard divider="full" accessibilityLabel="Quyền dữ liệu" tone="e0">
      {ROWS.map((r) => (
        <ListRow
          key={r.key}
          lead="none"
          title={r.title}
          sub={r.sub}
          subWrap
          trail="toggle"
          checked={!!value[r.key]}
          onPress={() => onToggle(r.key)}
          style={{ minHeight: 76 }}
        />
      ))}
      {children}
    </ListCard>
  );
}
