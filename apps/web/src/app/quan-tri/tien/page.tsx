// QT 7 · Tiền và đối soát (WebQtThanhToan): nạp tiền chờ khớp, trừ ví hằng ngày (tab mặc định), đối soát hãng xe, hóa đơn.
// "Chạy trừ ví" (Chỉ Kế toán) và "Chạy lại dòng lỗi" cần lệnh tin cậy mới (G01, M3): nút khoá (PendingAction), không đổi số tiền.
// Khớp nạp tiền theo vai Kế toán (RoleGate, fail-closed; ma trận quyền chờ P15).
import type { Metadata } from 'next';
import type { AdminRole } from '@frego/core';
import {
  Callout,
  Hint,
  PendingAction,
  RoleGate,
  PageBody,
  PageHeader,
  StatCard,
  StatGroup,
  Status,
  Table,
  Tabs,
  Topbar,
  type TableColumn,
  type TableRow,
} from '@/components/web';
import { adminOpsService } from '@/lib/server/data';
import { currentAdminRole } from '../_lib/role';
import { TopupMatch } from './_components/TopupMatch';

export const metadata: Metadata = { title: 'Tiền và đối soát' };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const TABS = ['topup', 'deduct', 'recon', 'invoice'] as const;
/** Vai được chạy trừ ví, khớp nạp tiền (WebQtThanhToan "Chỉ Kế toán"). */
const ACCOUNTING: readonly AdminRole[] = ['accounting'];
type Tab = (typeof TABS)[number];

const topCols: TableColumn[] = [
  { label: 'Thời gian', w: '120px' },
  { label: 'Doanh nghiệp', w: 'minmax(0,1fr)' },
  { label: 'Nội dung chuyển khoản', w: '200px', type: 'text' },
  { label: 'Số tiền', align: 'right', w: '140px' },
  { label: 'Trạng thái', w: '170px' },
];
const recCols: TableColumn[] = [
  { label: 'Hãng xe', w: 'minmax(0,1fr)' },
  { label: 'Frego ghi nhận', align: 'right', w: '140px' },
  { label: 'Hãng xác nhận', align: 'right', w: '140px' },
  { label: 'Chênh lệch', align: 'right', w: '120px' },
  { label: 'Tiền giảm phải trả hãng', align: 'right', w: '210px', type: 'money' },
  { label: 'Trạng thái', w: '170px' },
];
const invCols: TableColumn[] = [
  { label: 'Doanh nghiệp', w: 'minmax(0,1fr)' },
  { label: 'Kỳ', w: '120px', type: 'date' },
  { label: 'Số tiền', align: 'right', w: '140px' },
  { label: 'Gửi tới', w: '220px', type: 'text' },
  { label: 'Trạng thái', w: '150px' },
];

export default async function MoneyPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const tabParam = first(params.tab);
  // WebQtThanhToan mở sẵn tab "Trừ ví ngày …".
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : 'deduct';

  const { svc } = await adminOpsService();
  const [v, role] = await Promise.all([svc.getMoney(), currentAdminRole()]);
  const run = v.deductions.summary;
  const { walletHeld, deducted, serviceFee, pendingTopups } = v.stats;

  const topRows: TableRow[] = v.topups.map((t) => ({
    key: t.id,
    cells: [
      t.timeText,
      { text: t.businessName, strong: true },
      // Nội dung chuyển khoản riêng mỗi lần nạp ("FREGO CPM1024-2") hiện như mã.
      { text: t.reference, code: /^[A-Z0-9 -]+$/.test(t.reference) },
      { text: t.amountText, strong: true },
      { text: t.label.text, status: t.label.tone },
    ],
  }));

  const dedCols: TableColumn[] = [
    { label: 'Doanh nghiệp', w: 'minmax(0,1fr)' },
    { label: `Mã dùng ${v.deductions.usedDayText}`, align: 'right', w: '140px' },
    { label: 'Giá trị giảm', align: 'right', w: '130px', type: 'money' },
    { label: 'Phí dịch vụ', align: 'right', w: '120px' },
    { label: 'Tổng trừ', align: 'right', w: '120px', type: 'money' },
    { label: 'Trạng thái', w: '200px' },
  ];
  const dedRows: TableRow[] = v.deductions.rows.map((d) => ({
    key: d.id,
    cells: [
      { text: d.businessName, strong: true },
      d.codesText,
      d.discountText,
      d.feeText,
      { text: d.totalText, strong: true },
      { text: d.label.text, status: d.label.tone },
    ],
  }));

  const recRows: TableRow[] = v.recon.rows.map((r) => ({
    key: r.providerId,
    cells: [
      { text: r.name, logo: r.providerId, strong: true },
      r.recordedText,
      r.confirmedText,
      { text: r.diffText, tone: r.diffBad ? 'bad' : '', strong: r.diffBad },
      r.payableText,
      { text: r.label.text, status: r.label.tone },
    ],
  }));

  const invRows: TableRow[] = v.invoices.map((i) => ({
    key: i.id,
    cells: [
      { text: i.businessName, strong: true },
      i.periodText,
      i.amountText,
      i.sendTo,
      { text: i.label.text, status: i.label.tone },
    ],
  }));

  return (
    <>
      <Topbar crumbs="Frego / Tiền và đối soát" />
      <PageBody>
        <PageHeader
          title="Tiền và đối soát"
          description="Tiền doanh nghiệp nạp vào ví, tiền trừ cho mã đã dùng, số tiền giảm phải trả hãng xe và hóa đơn hằng tháng."
        />
        <StatGroup label="Số liệu tiền tháng này">
          <StatCard label={walletHeld.label} value={walletHeld.value} sub={walletHeld.sub} />
          <StatCard label={deducted.label} value={deducted.value} sub={deducted.sub} />
          <StatCard label={serviceFee.label} value={serviceFee.value} sub={serviceFee.sub} delta={serviceFee.delta} tone={serviceFee.deltaTone} />
          <StatCard label={pendingTopups.label} value={pendingTopups.value} sub={pendingTopups.sub} />
        </StatGroup>

        <section aria-label="Sổ tiền" className="flex min-w-0 flex-col">
          <Tabs
            label="Sổ tiền"
            toolbar
            active={tab}
            pathname="/quan-tri/tien"
            items={[
              { key: 'topup', label: 'Nạp tiền', icon: 'table' },
              { key: 'deduct', label: `Trừ ví ngày ${v.deductions.runDayText}` },
              { key: 'recon', label: 'Đối soát hãng xe' },
              { key: 'invoice', label: 'Hóa đơn' },
            ]}
          />
          {tab === 'topup' ? (
            <>
              <Table cols={topCols} rows={topRows} caption="Nạp tiền" flush emptyText="Chưa có lần nạp tiền nào." />
              <RoleGate role={role} allow={ACCOUNTING} id="qt7-khop-vai" showNote="locked" lockedLabel="Khớp giao dịch" className="mt-3 w-full [&>div]:w-full">
                <TopupMatch
                  rows={v.pendingTopups}
                  note="Khớp theo nội dung chuyển khoản. Mỗi lần nạp có nội dung riêng; nạp qua PayOS tự khớp, không cần bấm."
                />
              </RoleGate>
            </>
          ) : null}
          {tab === 'deduct' ? (
            <>
              <div aria-label="Lần chạy trừ ví" role="group" className="mt-3 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="m-0 flex flex-wrap items-center gap-1.5 text-[14px]" role="status">
                    {run ? (
                      <>
                        <Status text={run.errorCount ? `${run.errorCount} lỗi` : 'Không lỗi'} tone={run.errorCount ? 'red' : 'green'} />
                        <b className="font-semibold">{run.runText}</b>
                        <span className="text-ink-2">
                          · {run.businessCountText} · {run.totalText}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-2">Chưa có lần chạy trừ ví nào.</span>
                    )}
                  </p>
                  <span className="flex flex-wrap items-start gap-2">
                    {run?.errorCount ? <PendingAction label="Chạy lại dòng lỗi" id="qt7-chay-lai" notePlacement="below" note="Chờ nối hệ thống" /> : null}
                    <RoleGate role={role} allow={ACCOUNTING} id="qt7-ketoan" lockedLabel="Chạy trừ ví">
                      <PendingAction label="Chạy trừ ví" id="qt7-chay-tru-vi" variant="primary" notePlacement="below" note="Chờ nối hệ thống" />
                    </RoleGate>
                  </span>
                </div>
                {run?.errorNotes.length ? (
                  <Callout tone="red" icon="wallet" text={`${run.errorNotes.join('; ')}. Quán nạp thêm rồi chạy lại dòng lỗi.`} />
                ) : null}
              </div>
              <Table cols={dedCols} rows={dedRows} caption="Trừ ví" flush emptyText="Chưa có lần trừ ví nào." />
              <Hint>
                Trừ lúc 00:05 mỗi ngày, một lần cho cả ngày hôm trước. Mã được dùng = người dùng mở app hãng kèm mã. Hãng báo không có chuyến thì hoàn
                lại.
              </Hint>
            </>
          ) : null}
          {tab === 'recon' ? (
            <>
              <Table cols={recCols} rows={recRows} caption="Đối soát hãng xe" flush emptyText="Chưa có số đối soát tháng này." />
              <Callout text={v.recon.note} tone="grey" icon="info" className="mt-3" />
            </>
          ) : null}
          {tab === 'invoice' ? <Table cols={invCols} rows={invRows} caption="Hóa đơn" flush emptyText="Chưa có hóa đơn." /> : null}
        </section>
      </PageBody>
    </>
  );
}
