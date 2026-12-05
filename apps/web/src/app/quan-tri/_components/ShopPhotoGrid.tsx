// Lưới ảnh tại quán chờ duyệt (dùng ở tab "Ảnh tại quán" của Duyệt và trang cũ /quan-tri/anh-tai-quan).
// Duyệt thì cộng điểm cho người chụp (lệnh có sẵn reviewShopPhoto); quán không thấy ảnh hay người chụp.
import type { AdminRole, ShopPhotoRowView } from '@frego/core';
import { Callout, KeyValue, KeyValueList, Panel, RoleGate, Status } from '@/components/web';
import { PhotoDecision } from '../anh-tai-quan/_components/PhotoDecision';

export function ShopPhotoGrid({
  rows,
  emptyText,
  role,
  allow,
}: {
  rows: ShopPhotoRowView[];
  emptyText: string;
  /** Vai trong phiên; rỗng hay lạ = khoá nút duyệt (fail-closed). */
  role: AdminRole | null;
  allow: readonly AdminRole[];
}) {
  if (rows.length === 0) return <Callout tone="grey" icon="check" text={emptyText} />;
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-4 p-0">
      {rows.map((p) => (
        <li key={p.id} className="min-w-0">
          <Panel label={`Ảnh tại ${p.shopName}`} gap={12}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col">
                <span className="text-[15px] font-semibold">{p.shopName}</span>
                <span className="text-[13px] text-ink-2">{p.shopAddress}</span>
              </div>
              <Status text={p.label.text} tone={p.label.tone} />
            </div>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-frame bg-grey shadow-frame">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- URL ký có hạn của kho riêng (DEMO: data URL)
                <img src={p.imageUrl} alt={`Ảnh người dùng chụp tại ${p.shopName}`} className="block size-full object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center p-4 text-center text-[13px] text-ink-2">
                  Không tải được ảnh (ảnh mẫu hoặc tệp đã bị xóa khỏi kho).
                </div>
              )}
            </div>
            <KeyValueList>
              <KeyValue label="Người chụp">{p.userText}</KeyValue>
              <KeyValue label="Vị trí">{p.distanceText}</KeyValue>
              <KeyValue label="Giờ chụp">{p.takenText}</KeyValue>
              {p.tripText ? <KeyValue label="Chuyến">{p.tripText}</KeyValue> : null}
              <KeyValue label="Gửi lúc">{p.submittedText.replace('Gửi ', '')}</KeyValue>
              {p.reviewedText ? <KeyValue label="Người duyệt">{p.reviewedText}</KeyValue> : null}
              {p.rejectReason ? <KeyValue label="Lý do từ chối">{p.rejectReason}</KeyValue> : null}
            </KeyValueList>
            {p.status === 'pending' ? (
              <RoleGate role={role} allow={allow} id={`qt2-anh-vai-${p.id}`} showNote="locked" lockedLabel="Duyệt ảnh" className="w-full [&>form]:w-full">
                <PhotoDecision id={p.id} label={`Duyệt ảnh tại ${p.shopName}`} />
              </RoleGate>
            ) : null}
          </Panel>
        </li>
      ))}
    </ul>
  );
}
