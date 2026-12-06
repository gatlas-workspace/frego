// QT 8 · Điểm và mã Frego (WebQtDiemThuong): quy tắc cộng điểm, quà đổi điểm, mã do Frego tự tài trợ (tab mặc định,
// kèm khối "Quà chào mừng" có thanh suất đã phát), "Tạo mã Frego".
// Công tắc quà đổi điểm (setRewardActive) và "Thêm suất" (setWelcomeQuota) cần lệnh mới (G11, G21): khoá, không đổi dữ liệu.
// Tab Giới thiệu (UI v3) canvas không vẽ: ẩn khỏi thanh tab, vẫn mở được bằng ?tab=referrals (hàng "giữ để kiểm tra" cần xử lý).
import type { Metadata } from 'next';
import { POINTS_RULES, brand, type AdminRole } from '@frego/core';
import {
  Button,
  Callout,
  Drawer,
  Hint,
  KeyValue,
  KeyValueList,
  PENDING_ACTION_NOTE,
  PageBody,
  PageHeader,
  PendingAction,
  RoleGate,
  StatCard,
  StatGroup,
  Status,
  Table,
  Tabs,
  Toggle,
  Topbar,
  type TableColumn,
  type TableRow,
} from '@/components/web';
import { adminOpsService } from '@/lib/server/data';
import { currentAdminRole } from '../_lib/role';
import { setFregoCodeActiveAction } from './actions';
import { CreateCodeDrawer } from './_components/CreateCodeDrawer';
import { ReferralDecision } from './_components/ReferralDecision';

export const metadata: Metadata = { title: 'Điểm và mã Frego' };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const TABS = ['rules', 'gifts', 'codes', 'referrals'] as const;
type Tab = (typeof TABS)[number];
/** Vai được bật/tắt quà, thêm suất quà chào mừng (WebQtDiemThuong "Chỉ Vận hành"). */
const OPS: readonly AdminRole[] = ['ops'];

const ruleCols: TableColumn[] = [
  { label: 'Cách nhận điểm', w: 'minmax(0,1.2fr)' },
  { label: 'Điểm', align: 'right', w: '80px' },
  { label: 'Điều kiện', w: 'minmax(0,1.4fr)', type: 'text' },
  { label: 'Lượt tháng này', align: 'right', w: '150px' },
  { label: 'Trạng thái', w: '130px' },
];
const giftCols: TableColumn[] = [
  { label: 'Quà đổi điểm', w: 'minmax(0,1fr)' },
  { label: 'Giá điểm', align: 'right', w: '110px', type: 'number' },
  { label: 'Đã đổi tháng này', align: 'right', w: '150px' },
  { label: 'Chi phí', align: 'right', w: '130px', type: 'money' },
  { label: 'Trạng thái', w: '150px' },
];
const referralCols: TableColumn[] = [
  { label: 'Người giới thiệu', w: 'minmax(0,1fr)', type: 'text' },
  { label: 'Người mới', w: 'minmax(0,1fr)', type: 'text' },
  { label: 'Nhập mã', w: '150px', type: 'date' },
  { label: 'Trạng thái', w: '150px' },
];
const heldCols: TableColumn[] = [
  { label: 'Lượt giới thiệu', w: 'minmax(0,1fr)', type: 'text' },
  { label: 'Lý do giữ', w: 'minmax(0,0.8fr)', type: 'text' },
  { label: 'Quyết định', w: 'minmax(0,1.3fr)', type: 'none' },
];
const codeCols: TableColumn[] = [
  { label: 'Mã', w: '150px' },
  { label: 'Ưu đãi', w: 'minmax(0,1fr)', type: 'text' },
  { label: 'Hạn dùng', w: '170px', type: 'date' },
  { label: 'Đã dùng', align: 'right', w: '100px' },
  { label: 'Chi phí', align: 'right', w: '130px', type: 'money' },
  { label: 'Trạng thái', w: '130px' },
];

export default async function PointsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const tabParam = first(params.tab);
  // WebQtDiemThuong mở sẵn tab "Mã Frego".
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : 'codes';
  const created = first(params['da-tao']);
  const openCodeId = first(params.ma);

  const { svc } = await adminOpsService();
  const [v, ref, role] = await Promise.all([svc.getPointsAdmin(), svc.getReferralAdmin(), currentAdminRole()]);
  const w = v.welcome;
  const { awarded, redeemed, codesUsed, codesCost } = v.stats;

  const ruleRows: TableRow[] = v.rules.map((r) => ({
    key: r.key,
    cells: [
      { text: r.title, strong: true },
      r.pointsText,
      r.conditionSub ? { text: r.condition, sub: r.conditionSub } : r.condition,
      r.usesText,
      { text: r.label.text, status: r.label.tone },
    ],
  }));
  const giftRows: TableRow[] = v.rewards.map((g) => ({
    key: g.id,
    cells: [
      { text: g.title, logo: g.providerId, strong: true },
      g.costText,
      g.redeemedText,
      g.spendText,
      // Công tắc khoá: bật/tắt quà cần lệnh mới (setRewardActive), chưa đổi được.
      <span key="tt" className="inline-flex items-center gap-2 text-[14px]">
        <Toggle
          disabled
          defaultChecked={g.active}
          label={`${g.active ? 'Tạm dừng' : 'Chạy lại'} quà ${g.title} (chưa bật)`}
          id={`qua-${g.id}`}
        />
        <span className={g.active ? 'text-ink' : 'text-ink-2'}>{g.active ? 'Đang chạy' : 'Tạm dừng'}</span>
      </span>,
    ],
  }));
  const createdIndex = created ? v.codes.findIndex((c) => c.code === created) : -1;
  const createdRow = createdIndex >= 0 ? v.codes[createdIndex] : null;
  const openIndex = openCodeId ? v.codes.findIndex((c) => c.id === openCodeId) : -1;
  const openCode = openIndex >= 0 && tab === 'codes' ? v.codes[openIndex] : null;
  const codeHref = (id: string) => `/quan-tri/diem?tab=codes&ma=${encodeURIComponent(id)}`;
  // WebQtDiemThuong: ô Ưu đãi ghi "Be xe máy · −20.000đ quà chào mừng"; riêng quà chào mừng có dòng phụ số suất đã phát.
  // Tên mã do người quản trị gõ tự do nên giữ nguyên chữ hoa/thường; chỉ cụm "quà chào mừng" là chữ cố định.
  const offerCell = (c: (typeof v.codes)[number]) =>
    c.kind === 'welcome' ? `${c.offerText} quà chào mừng` : c.title ? `${c.offerText} ${c.title}` : c.offerText;
  const codeRows: TableRow[] = v.codes.map((c) => ({
    key: c.id,
    cells: [
      { text: c.code, code: true },
      {
        text: offerCell(c),
        logo: c.providerId,
        sub: w && c.id === w.id ? `Đã phát ${w.issuedText} / ${w.quotaText} suất` : undefined,
        href: codeHref(c.id),
      },
      c.validityText,
      c.usedText,
      c.costText,
      { text: c.label.text, status: c.label.tone },
    ],
  }));

  const referralRows: TableRow[] = ref.recent.map((r) => ({
    key: r.id,
    cells: [r.referrerText, r.refereeText, r.createdText.replace('Nhập mã ', ''), { text: r.label.text, status: r.label.tone }],
  }));
  const heldRows: TableRow[] = ref.held.map((r) => ({
    key: r.id,
    cells: [
      { text: `${r.referrerText} → ${r.refereeText}`, sub: r.createdText },
      r.note ?? 'Giữ để kiểm tra',
      <ReferralDecision key={r.id} id={r.id} label={`Quyết định lượt ${r.referrerText} giới thiệu ${r.refereeText}`} />,
    ],
  }));

  return (
    <>
      <Topbar crumbs="Frego / Điểm và mã Frego" />
      <PageBody>
        <PageHeader
          title="Điểm và mã Frego"
          description={`Quy tắc cộng điểm, quà đổi điểm và mã do ${brand.name} tự tài trợ như ${brand.welcomeCode}. Chi phí phần này do ${brand.name} trả, không trừ ví doanh nghiệp.`}
          actions={<CreateCodeDrawer />}
        />
        <StatGroup label="Số liệu điểm và mã tháng này">
          <StatCard label={awarded.label} value={awarded.value} sub={awarded.sub} delta={awarded.delta} tone={awarded.deltaTone} />
          <StatCard label={redeemed.label} value={redeemed.value} sub={redeemed.sub} />
          <StatCard label={codesUsed.label} value={codesUsed.value} sub={codesUsed.sub} />
          <StatCard label={codesCost.label} value={codesCost.value} sub={codesCost.sub} />
        </StatGroup>

        <section aria-label="Cấu hình điểm" className="flex min-w-0 flex-col">
          <Tabs
            label="Cấu hình điểm"
            toolbar
            active={tab}
            pathname="/quan-tri/diem"
            items={[
              { key: 'rules', label: 'Quy tắc cộng điểm', count: v.rules.length, icon: 'table' },
              { key: 'gifts', label: 'Quà đổi điểm', count: v.rewards.length },
              { key: 'codes', label: 'Mã Frego', count: v.codes.length },
              // Giới thiệu: canvas không có tab này, chỉ hiện khi đang mở bằng ?tab=referrals.
              ...(tab === 'referrals' ? [{ key: 'referrals', label: 'Giới thiệu', count: ref.held.length || undefined }] : []),
            ]}
          />
          {tab === 'rules' ? (
            <>
              <Table cols={ruleCols} rows={ruleRows} caption="Quy tắc cộng điểm" flush />
              {/* WebQtDiemThuong: thay dòng "Điểm nhân …" (v.multiplierNote, canvas không vẽ) bằng ghi chú điểm khớp app. */}
              <Callout
                tone="grey"
                icon="info"
                className="mt-3"
                text={`Điểm khớp app: báo giá một chạm +${POINTS_RULES.tap}, nhập số tiền đã trả +${POINTS_RULES.amount}. Biên nhận email chỉ bật khi đã cấu hình Gmail.`}
              />
              <Callout text={v.fraudNote} tone="amber" icon="info" className="mt-3" />
            </>
          ) : null}
          {tab === 'referrals' ? (
            <div className="flex min-w-0 flex-col gap-4 pt-3">
              <StatGroup label="Giới thiệu bạn bè tháng này">
                <StatCard label={ref.stats.rewarded.label} value={ref.stats.rewarded.value} sub={ref.stats.rewarded.sub} />
                <StatCard label={ref.stats.points.label} value={ref.stats.points.value} sub={ref.stats.points.sub} />
                <StatCard label={ref.stats.pending.label} value={ref.stats.pending.value} sub={ref.stats.pending.sub} />
                <StatCard label={ref.stats.held.label} value={ref.stats.held.value} sub={ref.stats.held.sub} />
              </StatGroup>
              <Callout text={ref.rulesText} tone="grey" icon="info" />
              <section aria-labelledby="gt-giu" className="flex min-w-0 flex-col gap-1.5">
                <h2 id="gt-giu" className="m-0 text-[15px] font-semibold leading-[1.35]">
                  Giữ lại để kiểm tra
                </h2>
                <Table cols={heldCols} rows={heldRows} caption="Giữ lại để kiểm tra" emptyText="Không có lượt nào đang giữ." />
              </section>
              <section aria-labelledby="gt-moi" className="flex min-w-0 flex-col gap-1.5">
                <h2 id="gt-moi" className="m-0 text-[15px] font-semibold leading-[1.35]">
                  Lượt giới thiệu mới nhất
                </h2>
                <Table cols={referralCols} rows={referralRows} caption="Lượt giới thiệu mới nhất" emptyText="Chưa có lượt giới thiệu." />
              </section>
            </div>
          ) : null}
          {tab === 'gifts' ? (
            <>
              <Table cols={giftCols} rows={giftRows} caption="Quà đổi điểm" flush emptyText="Chưa có quà đổi điểm." />
              <Hint>
                Quà tạm dừng thì người dùng không đổi được, mã đã đổi vẫn dùng bình thường. Chỉ Vận hành được đổi, mỗi lần đổi ghi vào nhật ký.{' '}
                {PENDING_ACTION_NOTE}.
              </Hint>
            </>
          ) : null}
          {tab === 'codes' ? (
            <>
              {w ? (
                <section aria-labelledby="qcm-tieude" className="mt-4 mb-4 flex flex-col gap-3 rounded-frame px-5 py-4 shadow-frame">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <h2 id="qcm-tieude" className="m-0 text-[15px] font-semibold leading-[1.35]">
                          Quà chào mừng
                        </h2>
                        <code className="rounded-tag bg-code-bg px-1 font-mono text-[13px] text-code">{w.code}</code>
                        <Status text={w.low ? 'Sắp hết' : 'Đang chạy'} tone={w.low ? 'amber' : 'green'} />
                      </span>
                      <p className="m-0 text-[14px] leading-normal text-ink-2">
                        {w.offerText} cho người đăng nhập lần đầu. Mỗi người một lần, hạn {w.validDays} ngày từ lúc nhận. Hết suất thì người mới
                        không nhận quà.
                      </p>
                    </div>
                    <RoleGate role={role} allow={OPS} id="qcm-vai" showNote="locked" notePlacement="below" lockedLabel="Thêm suất">
                      <PendingAction label="Thêm suất" id="qcm-them-suat" notePlacement="below" note="Chờ nối hệ thống" />
                    </RoleGate>
                  </div>
                  {/* WebQtDiemThuong: thanh suất cao 8px bo 4, chữ phần trăm xám; cảnh báo sắp hết là dòng chữ xám 13px. */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-4 text-[14px] leading-[1.45]">
                      <span>
                        <strong className="font-semibold">
                          Đã phát {w.issuedText} / {w.quotaText} suất
                        </strong>{' '}
                        · còn {w.leftText}
                      </span>
                      <span className="flex-none text-ink-2 tabular-nums">{w.percent}% đã phát</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Suất quà chào mừng đã phát"
                      aria-valuemin={0}
                      aria-valuemax={w.quota}
                      aria-valuenow={w.issued}
                      aria-valuetext={`Đã phát ${w.issuedText} trên ${w.quotaText} suất, còn ${w.leftText}`}
                      className="h-2 overflow-hidden rounded-[4px] bg-grey"
                    >
                      <div
                        className={`h-full rounded-[4px] ${w.low ? 'bg-warn' : 'bg-blue'}`}
                        style={{ width: `${Math.max(0, Math.min(100, w.percent))}%` }}
                      />
                    </div>
                    {w.low ? <p className="m-0 text-[13px] leading-normal text-ink-2">Còn dưới 10 suất. Thêm suất để người mới vẫn nhận quà.</p> : null}
                  </div>
                </section>
              ) : null}
              {createdRow ? (
                <Callout
                  tone="green"
                  icon="check"
                  role="status"
                  className="mb-3"
                  text={`Đã tạo mã ${createdRow.code} (${createdRow.offerText}), trạng thái: ${createdRow.label.text.toLowerCase()}.`}
                />
              ) : null}
              <Table
                cols={codeCols}
                rows={codeRows}
                caption="Mã Frego"
                highlight={openIndex >= 0 ? openIndex : createdIndex >= 0 ? createdIndex : undefined}
                emptyText="Chưa có mã Frego."
              />
            </>
          ) : null}
        </section>
      </PageBody>
      {openCode ? (
        <Drawer
          open
          title={`Mã ${openCode.code}`}
          closeHref="/quan-tri/diem?tab=codes"
          footer={
            <form action={setFregoCodeActiveAction}>
              <input type="hidden" name="id" value={openCode.id} />
              <input type="hidden" name="active" value={String(!openCode.active)} />
              <Button type="submit" variant={openCode.active ? 'danger' : 'primary'} icon={openCode.active ? 'none' : 'check'}>
                {openCode.active ? 'Tạm dừng mã' : 'Chạy mã'}
              </Button>
            </form>
          }
        >
          <KeyValueList>
            <KeyValue label="Ưu đãi">{openCode.offerText}</KeyValue>
            <KeyValue label="Mô tả">{openCode.title}</KeyValue>
            <KeyValue label="Hạn dùng">{openCode.validityText}</KeyValue>
            <KeyValue label="Đã dùng tháng này" numeric>
              {openCode.usedText}
            </KeyValue>
            <KeyValue label="Chi phí" numeric>
              {openCode.costText}
            </KeyValue>
            <KeyValue label="Trạng thái">
              <Status text={openCode.label.text} tone={openCode.label.tone} />
            </KeyValue>
          </KeyValueList>
          {openCode.kind === 'welcome' && openCode.active ? (
            <Callout tone="amber" text="Đây là quà chào mừng. Tạm dừng thì người dùng mới không nhận mã khi đăng nhập lần đầu." />
          ) : null}
        </Drawer>
      ) : null}
    </>
  );
}
