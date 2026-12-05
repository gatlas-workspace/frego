// QT 11 · Đối tác và liên kết (WebQtDoiTac): hãng xe; ưu đãi chung của hãng; ngân hàng, ví và email người dùng liên kết được trong app.
import type { Metadata } from 'next';
import type { AdminRole } from '@frego/core';
import { PageBody, PageHeader, PendingAction, RoleGate, Section, Table, Topbar, WebIcon, type TableColumn, type TableRow } from '@/components/web';
import { adminOpsService } from '@/lib/server/data';
import { currentAdminRole } from '../_lib/role';
import { AddPartner } from './_components/AddPartner';

export const metadata: Metadata = { title: 'Đối tác và liên kết' };

const rideCols: TableColumn[] = [
  { label: 'Hãng xe', w: 'minmax(0,0.9fr)' },
  { label: 'Mở app kèm điểm đến', w: 'minmax(0,1.2fr)', type: 'text' },
  { label: 'Mã tài trợ', w: '150px', type: 'status' },
  { label: 'Biết khi mã được dùng', w: 'minmax(0,1.2fr)', type: 'text' },
  { label: 'Hợp đồng', w: '160px', type: 'status' },
];
const promoCols: TableColumn[] = [
  { label: 'Hãng', w: 'minmax(0,0.8fr)' },
  { label: 'Ưu đãi', w: 'minmax(0,1.2fr)', type: 'text' },
  { label: 'Hạn', w: '150px', type: 'date' },
  { label: 'Nguồn', w: 'minmax(0,0.8fr)', type: 'text' },
  { label: 'Trạng thái', w: '130px', type: 'status' },
  { label: 'Thao tác', w: '220px', type: 'none' },
];
/** Vai được thêm đối tác, thêm hay kết thúc ưu đãi chung (vận hành). */
const OPS: readonly AdminRole[] = ['ops'];

const payCols: TableColumn[] = [
  { label: 'Đối tác', w: 'minmax(0,1fr)' },
  { label: 'Loại', w: '130px', type: 'text' },
  { label: 'Dùng để', w: 'minmax(0,1.5fr)', type: 'text' },
  { label: 'Người đã liên kết', align: 'right', w: '150px' },
  { label: 'Trong app', w: '130px' },
];

export default async function PartnersPage() {
  const { svc } = await adminOpsService();
  const [v, role] = await Promise.all([svc.getPartnersAdmin(), currentAdminRole()]);

  const rideRows: TableRow[] = v.providers.map((p) => ({
    key: p.id,
    cells: [
      { text: p.name, logo: p.id, strong: true },
      { text: p.prefill.text, sub: p.prefill.sub },
      { text: p.sponsor.text, status: p.sponsor.tone },
      { text: p.usage.text, sub: p.usage.sub },
      { text: p.contract.text, status: p.contract.tone },
    ],
  }));
  // Ưu đãi chung hiện đọc từ catalog (ghi cứng). Thêm / Kết thúc cần bảng và lệnh mới (G12/M7) nên đang khoá.
  const promoRows: TableRow[] = v.promos.map((p) => ({
    key: p.providerId,
    cells: [
      { text: p.name, logo: p.providerId, strong: true },
      { text: p.offerText, sub: p.sub },
      p.untilText,
      p.sourceUrl ? (
        <a
          key="nguon"
          href={p.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 text-[14px] text-blue-deep no-underline hover:underline"
        >
          {p.sourceText}
          <WebIcon name="external" size={14} strokeWidth={2} />
        </a>
      ) : (
        p.sourceText
      ),
      { text: p.status.text, status: p.status.tone },
      <RoleGate key="tt" role={role} allow={OPS} id={`dt-ud-vai-${p.providerId}`} showNote="locked" lockedLabel="Kết thúc" lockedSize="sm">
        <PendingAction label="Kết thúc" id={`dt-ud-ket-thuc-${p.providerId}`} size="sm" />
      </RoleGate>,
    ],
  }));
  const payRows: TableRow[] = v.payments.map((p) => ({
    key: p.id,
    cells: [
      { text: p.name, strong: true },
      p.kindText,
      p.purposeSub ? { text: p.purpose, sub: p.purposeSub } : p.purpose,
      p.linkedMuted ? { text: p.linkedText, muted: true } : p.linkedText,
      { text: p.inApp.text, status: p.inApp.tone },
    ],
  }));

  return (
    <>
      <Topbar crumbs="Frego / Đối tác, liên kết" />
      <PageBody>
        <PageHeader
          title="Đối tác và liên kết"
          description="Hãng xe, ngân hàng, ví và email mà app cho người dùng liên kết. Frego chỉ lưu tên ngân hàng, loại thẻ và tên ví, không lưu số thẻ hay mật khẩu."
        />
        <Section title="Hãng xe" id="dt-hang">
          <Table cols={rideCols} rows={rideRows} caption="Hãng xe" />
        </Section>
        <Section
          title="Ưu đãi chung của hãng"
          id="dt-ud"
          description="Ưu đãi ai cũng được, không cần nhập mã. App hiện dòng này ở So giá và gửi tin nếu bạn chọn."
          action={
            <RoleGate role={role} allow={OPS} id="dt-ud-them-vai" showNote="locked" lockedLabel="Thêm ưu đãi" lockedSize="sm">
              <PendingAction label="Thêm ưu đãi" id="dt-ud-them" size="sm" />
            </RoleGate>
          }
        >
          <Table cols={promoCols} rows={promoRows} caption="Ưu đãi chung của hãng" emptyText="Chưa có ưu đãi chung nào đang chạy." />
        </Section>
        <Section
          title="Ngân hàng, ví và email"
          id="dt-tt"
          action={
            <RoleGate role={role} allow={OPS} id="dt-tt-vai" showNote="locked" lockedLabel="Thêm đối tác" lockedSize="sm">
              <AddPartner />
            </RoleGate>
          }
        >
          <Table cols={payCols} rows={payRows} caption="Ngân hàng, ví và email" emptyText="Chưa có đối tác nào." />
        </Section>
      </PageBody>
    </>
  );
}
