// QT 3 · Kho mã công khai (WebQtKhoMa): bảng mã lọc theo trạng thái (?tab=), khung "Thêm mã" (?them=1),
// mã vừa thêm được tô xám (?moi=<id>) ở trạng thái "Chờ kiểm tra". Cột Thao tác: "Kiểm tra" mở khung kiểm (?kiem=<id>),
// "Mở lại" mã tự ẩn. Cho hiện / Cho hết hạn / Mở lại cần lệnh tin cậy mới (G03): nút khoá (PendingAction).
import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@frego/core';
import {
  Button,
  Callout,
  InfoTile,
  PageBody,
  PageHeader,
  PendingAction,
  Section,
  Table,
  Tabs,
  Topbar,
  type TableColumn,
  type TableRow,
} from '@/components/web';
import { adminService } from '@/lib/server/data';
import { currentAdminRole } from '../_lib/role';
import { AddCodeDrawer } from './_components/AddCodeDrawer';
import { CheckCodeDrawer } from './_components/CheckCodeDrawer';

export const metadata: Metadata = { title: 'Kho mã công khai' };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const cols: TableColumn[] = [
  { label: 'Mã', w: '150px' },
  { label: 'Ưu đãi, điều kiện', w: 'minmax(0,1fr)' },
  { label: 'Kiểm tra', w: '112px' },
  { label: 'Lượt dùng', align: 'right', w: '104px' },
  { label: 'Báo lỗi 24h', align: 'right', w: '118px' },
  { label: 'Trạng thái', w: '146px' },
  { label: 'Thao tác', w: '116px' },
];

export default async function PublicCodesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const { svc } = await adminService();
  const [v, role] = await Promise.all([svc.getPublicCodes({ tab: first(params.tab) }), currentAdminRole()]);
  const fresh = first(params.moi);
  const base = v.tab === 'tat-ca' ? '/quan-tri/kho-ma' : `/quan-tri/kho-ma?tab=${v.tab}`;
  const addHref = `/quan-tri/kho-ma?${v.tab === 'tat-ca' ? '' : `tab=${v.tab}&`}them=1`;
  const checkHref = (id: string) => `/quan-tri/kho-ma?${v.tab === 'tat-ca' ? '' : `tab=${v.tab}&`}kiem=${encodeURIComponent(id)}`;
  const checking = v.rows.find((r) => r.id === first(params.kiem) && r.status === 'checking') ?? null;

  const rows: TableRow[] = v.rows.map((r) => ({
    key: r.id,
    // WebQtKhoMa: dòng đang mở khung kiểm (?kiem=) tô xám như mã vừa thêm.
    highlight: r.id === fresh || r.id === checking?.id,
    cells: [
      // Dòng chờ kiểm tra bấm được (WebQtKhoMa rowClick): ô Mã là liên kết mở khung kiểm.
      r.status === 'checking' ? (
        <Link key="ma" href={checkHref(r.id)} className="flex min-h-11 min-w-0 flex-col justify-center text-inherit no-underline">
          <code className="self-start rounded-tag bg-code-bg px-1 font-mono text-[13px] leading-[1.6] text-code">{r.code}</code>
          <span className="text-[12px] leading-[1.4] text-ink-2">{r.sourceText}</span>
        </Link>
      ) : (
        { text: r.code, sub: r.sourceText, code: true }
      ),
      { text: r.offerText, logo: r.providerId, sub: r.conditionText },
      { text: r.checkedText, muted: true },
      r.usedText,
      { text: r.badText, tone: r.badHigh ? 'bad' : '', strong: r.badHigh },
      { text: r.chip.text, status: r.chip.tone },
      r.status === 'checking' ? (
        <Button key="kt" size="sm" href={checkHref(r.id)} aria-label={`Kiểm tra mã ${r.code}`}>
          Kiểm tra
        </Button>
      ) : r.status === 'hidden' ? (
        <PendingAction key="mo" label="Mở lại" id={`km-mo-lai-${r.id}`} size="sm" notePlacement="below" note="Chờ nối hệ thống" />
      ) : (
        ''
      ),
    ],
  }));

  return (
    <>
      <Topbar crumbs="Frego / Kho mã công khai" />
      <PageBody>
        <PageHeader
          title="Kho mã công khai"
          description="Mã của hãng xe và ngân hàng mà ai cũng nhập được. Frego tự kiểm tra định kỳ, mã bị nhiều người báo lỗi sẽ tự ẩn khỏi app."
          actions={
            <Button icon="plus" href={addHref}>
              Thêm mã
            </Button>
          }
        />
        <Section label="Mã công khai" gap={0}>
          <Tabs
            label="Lọc mã"
            toolbar
            active={v.tab}
            items={v.tabs.map((t) => ({
              key: t.key,
              label: t.label,
              count: t.count,
              href: t.key === 'tat-ca' ? '/quan-tri/kho-ma' : `/quan-tri/kho-ma?tab=${t.key}`,
            }))}
          />
          <Table cols={cols} rows={rows} caption="Mã công khai" emptyText={v.emptyText} addLabel="Thêm mã" addHref={addHref} flush />
        </Section>
        {fresh && v.rows.some((r) => r.id === fresh) ? (
          <Callout tone="green" icon="check" role="status">
            Đã thêm mã <strong>{v.rows.find((r) => r.id === fresh)!.code}</strong> vào mục Chờ kiểm tra. Mã chỉ hiện trên app khi người vận
            hành bấm Cho hiện.
          </Callout>
        ) : null}
        <Callout
          tone="blue"
          text="Be chưa đăng mã công khai, ưu đãi của Be nằm trong mục Khuyến mãi của app Be. Green SM bán gói hội viên, không có mã nhập tay."
        />
        <div className="grid flex-none grid-cols-1 gap-3 @min-[760px]:grid-cols-3">
          <InfoTile icon="clock" title="Tự kiểm tra">
            Frego tự kiểm tra định kỳ. Mã mới chỉ hiện trên app khi người vận hành bấm Cho hiện.
          </InfoTile>
          <InfoTile icon="shield" title="Tự ẩn khi bị báo lỗi">
            Từ {brand.autoHideReportThreshold} lượt báo &quot;không dùng được&quot; trong 24 giờ, mã ẩn khỏi app. Người vận hành kiểm tra rồi
            bấm Mở lại, lượt báo đếm lại từ đầu.
          </InfoTile>
          <InfoTile icon="link" title="Luôn ghi nguồn">
            Mỗi mã trên app đều kèm nguồn và thời điểm kiểm tra, như người dùng thấy ở Ví voucher.
          </InfoTile>
        </div>
      </PageBody>
      <AddCodeDrawer key={first(params.them) === '1' ? 'mo' : 'dong'} open={first(params.them) === '1'} closeHref={base} banks={v.banks} />
      <CheckCodeDrawer row={checking} closeHref={base} role={role} />
    </>
  );
}
