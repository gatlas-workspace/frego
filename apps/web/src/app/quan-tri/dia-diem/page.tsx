// QT 14 · Địa điểm trên bản đồ (WebQtDiaDiem): các điểm Frego hiện thành chấm màu trên bản đồ Khám phá.
// Tab trạng thái (?trang-thai=), tìm (?q=), lọc loại (?loai=), quận (?quan=), nguồn (?nguon=), trang (?trang=),
// khung chi tiết (?chon=<id>), khung thêm (?them=1).
// Chỉ đọc: thêm, sửa, ẩn cần RPC ghi ở máy chủ (docs/plan.md, khối "QT 14 · Quản lý địa điểm", chờ duyệt) nên nút khoá
// (PendingAction). Bảng pois chưa có cột ẩn: mọi dòng đang hiện, tab "Đã ẩn" trống.
import type { Metadata } from 'next';
import Link from 'next/link';
import { formatNumber, type PoiKind } from '@frego/core';
import {
  Button,
  Callout,
  FilterMenu,
  InfoTile,
  PageBody,
  PageHeader,
  SearchField,
  Section,
  Status,
  Table,
  Tabs,
  Topbar,
  WebIcon,
  type FilterMenuItem,
  type TableColumn,
  type TableRow,
} from '@/components/web';
import { adminOpsService } from '@/lib/server/data';
import { currentAdminRole } from '../_lib/role';
import { PoiDrawer } from './_components/PoiDrawer';
import { KindDot } from './_components/KindDot';

export const metadata: Metadata = { title: 'Địa điểm trên bản đồ' };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const BASE = '/quan-tri/dia-diem';

const cols: TableColumn[] = [
  { label: 'Tên, địa chỉ', w: 'minmax(0,1fr)' },
  { label: 'Loại', w: '168px', type: 'none' },
  { label: 'Quận', w: '112px', type: 'none' },
  { label: 'Nguồn', w: '136px', type: 'none' },
  { label: 'Người lưu', align: 'right', w: '112px', type: 'number' },
  { label: 'Trạng thái', w: '132px' },
];

/** Trạng thái bộ lọc trên URL; mặc định thì bỏ khỏi đường dẫn. */
type ListState = { tab: string; q: string; loai: string; quan: string; nguon: string; trang: number };

function hrefOf(st: ListState, extra: Record<string, string> = {}): string {
  const sp = new URLSearchParams();
  if (st.tab !== 'tat-ca') sp.set('trang-thai', st.tab);
  if (st.q) sp.set('q', st.q);
  if (st.loai) sp.set('loai', st.loai);
  if (st.quan) sp.set('quan', st.quan);
  if (st.nguon) sp.set('nguon', st.nguon);
  if (st.trang > 1) sp.set('trang', String(st.trang));
  for (const [k, val] of Object.entries(extra)) sp.set(k, val);
  const qs = sp.toString();
  return qs ? `${BASE}?${qs}` : BASE;
}

export default async function PlacesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const { svc } = await adminOpsService();
  const adding = first(params.them) === '1';
  const [v, role, points] = await Promise.all([
    svc.getPoisAdmin({
      tab: first(params['trang-thai']),
      q: first(params.q),
      kind: first(params.loai),
      district: first(params.quan),
      source: first(params.nguon),
      page: Number(first(params.trang) ?? 1) || 1,
      id: first(params.chon),
    }),
    currentAdminRole(),
    adding ? svc.getPoiPoints() : Promise.resolve([]),
  ]);
  const history = v.selected ? await svc.getPoiHistory(v.selected.id) : [];

  const cur: ListState = { tab: v.tab, q: v.query, loai: v.kind, quan: v.district, nguon: v.source, trang: v.page };
  const filterHref = (over: Partial<ListState>) => hrefOf({ ...cur, ...over, trang: 1 });
  const base = hrefOf(cur);
  const addHref = hrefOf(cur, { them: '1' });

  const kindItems: FilterMenuItem[] = [
    { key: 'all', label: 'Tất cả loại', href: filterHref({ loai: '' }), active: !v.kind },
    ...v.kinds.map((k) => ({
      key: k.value,
      label: k.label,
      href: filterHref({ loai: k.value }),
      active: v.kind === k.value,
      leading: <KindDot kind={k.value} />,
    })),
  ];
  const districtItems: FilterMenuItem[] = [
    { key: 'all', label: 'Tất cả quận', href: filterHref({ quan: '' }), active: !v.district },
    ...v.districts.map((d) => ({ key: d, label: d, href: filterHref({ quan: d }), active: v.district === d })),
  ];
  const sourceItems: FilterMenuItem[] = [
    { key: 'all', label: 'Tất cả nguồn', href: filterHref({ nguon: '' }), active: !v.source },
    ...v.sources.map((s) => ({ key: s.value, label: s.label, href: filterHref({ nguon: s.value }), active: v.source === s.value })),
  ];
  const kindLabel = (k: PoiKind | '') => v.kinds.find((x) => x.value === k)?.label ?? 'Tất cả';
  const sourceLabel = v.sources.find((s) => s.value === v.source)?.label ?? 'Tất cả';

  const rows: TableRow[] = v.rows.map((r) => ({
    key: r.id,
    highlight: r.id === v.selected?.id,
    cells: [
      {
        text: r.edited ? (
          <span className="inline-flex items-center gap-1.5">
            {r.name}
            <Status text="Sửa tay" tone="grey" shape="tag" />
          </span>
        ) : (
          r.name
        ),
        sub: r.address,
        strong: true,
        href: hrefOf(cur, { chon: r.id }),
      },
      <span key="loai" className="flex min-w-0 items-center gap-2">
        <KindDot kind={r.kind} />
        <span className="truncate">{r.kindLabel}</span>
      </span>,
      r.district,
      { text: r.sourceLabel, muted: true },
      r.likesText,
      { text: r.status.text, status: r.status.tone },
    ],
  }));

  const prevHref = v.page > 1 ? hrefOf({ ...cur, trang: v.page - 1 }) : null;
  const nextHref = v.page < v.pageCount ? hrefOf({ ...cur, trang: v.page + 1 }) : null;
  const pagerCls = 'flex size-8 items-center justify-center rounded-frame pointer-coarse:size-11';

  return (
    <>
      <Topbar crumbs="Frego / Địa điểm trên bản đồ" />
      <PageBody>
        <PageHeader
          title="Địa điểm trên bản đồ"
          description="Các điểm Frego hiện thành chấm màu trên bản đồ Khám phá của app. Phần lớn lấy từ OpenStreetMap; vận hành thêm, sửa hoặc ẩn ở đây."
          actions={
            <Button icon="plus" href={addHref}>
              Thêm địa điểm
            </Button>
          }
        />
        <Section label="Danh sách địa điểm" gap={0}>
          <Tabs
            label="Lọc theo trạng thái"
            active={v.tab}
            items={v.tabs.map((t) => ({ key: t.key, label: t.label, count: t.count, href: hrefOf({ ...cur, tab: t.key, trang: 1 }) }))}
          />
          <div className="flex flex-wrap items-center gap-2 py-2.5">
            <form method="get" action={BASE} role="search" className="flex min-w-[200px] flex-[0_1_320px]">
              {v.tab !== 'tat-ca' ? <input type="hidden" name="trang-thai" value={v.tab} /> : null}
              {v.kind ? <input type="hidden" name="loai" value={v.kind} /> : null}
              {v.district ? <input type="hidden" name="quan" value={v.district} /> : null}
              {v.source ? <input type="hidden" name="nguon" value={v.source} /> : null}
              <SearchField label="Tìm theo tên hoặc địa chỉ" placeholder="Tìm theo tên hoặc địa chỉ" defaultValue={v.query} width="full" />
            </form>
            <FilterMenu label="Loại" value={kindLabel(v.kind)} active={!!v.kind} items={kindItems} />
            <FilterMenu label="Quận" value={v.district || 'Tất cả'} active={!!v.district} items={districtItems} />
            <FilterMenu label="Nguồn" value={sourceLabel} active={!!v.source} items={sourceItems} />
            {v.filtered ? (
              <Link href={hrefOf({ tab: v.tab, q: '', loai: '', quan: '', nguon: '', trang: 1 })} scroll={false} className="relative flex h-8 items-center rounded-frame px-2 text-[14px] text-blue-deep no-underline hover:bg-hover pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-1.5 pointer-coarse:before:content-['']">
                Bỏ lọc
              </Link>
            ) : null}
            {v.filtered ? (
              <span role="status" className="ml-auto text-[13px] text-ink-2 tabular-nums">
                {formatNumber(v.total)} kết quả
              </span>
            ) : null}
          </div>
          <Table cols={cols} rows={rows} caption="Địa điểm" emptyText={v.emptyText} flush />
          {v.rangeText ? (
            <nav aria-label="Phân trang" className="flex items-center justify-end gap-1 pt-2">
              <span className="mr-2 text-[13px] text-ink-2 tabular-nums">{v.rangeText}</span>
              {prevHref ? (
                <Link href={prevHref} scroll={false} aria-label="Trang trước" className={`${pagerCls} text-ink hover:bg-hover`}>
                  <WebIcon name="back" size={16} strokeWidth={2} />
                </Link>
              ) : (
                <span aria-hidden className={`${pagerCls} text-faint`}>
                  <WebIcon name="back" size={16} strokeWidth={2} />
                </span>
              )}
              {nextHref ? (
                <Link href={nextHref} scroll={false} aria-label={`Trang sau (${v.page + 1}/${v.pageCount})`} className={`${pagerCls} text-ink hover:bg-hover`}>
                  <WebIcon name="chev" size={16} strokeWidth={2} />
                </Link>
              ) : (
                <span aria-hidden className={`${pagerCls} text-faint`}>
                  <WebIcon name="chev" size={16} strokeWidth={2} />
                </span>
              )}
            </nav>
          ) : null}
        </Section>
        {v.capped ? (
          <Callout tone="amber">
            Danh sách chỉ đọc 1.000 địa điểm đầu. Tìm và lọc trên toàn bảng cần lệnh đọc ở máy chủ (khối QT 14, bước 1).
          </Callout>
        ) : null}
        <div className="grid flex-none grid-cols-1 gap-3 @min-[760px]:grid-cols-3">
          <InfoTile icon="pinOff" title="Ẩn, không xoá">
            Nơi bị ẩn không còn ghim trên Khám phá. Bấm Hiện lại để đưa về. Không có nút xoá.
          </InfoTile>
          <InfoTile icon="pencil" title="Bản sửa tay được giữ">
            Dòng có nhãn Sửa tay không bị lần nhập OpenStreetMap sau ghi đè.
          </InfoTile>
          <InfoTile icon="heart" title="Người đã lưu không mất">
            Ai đã lưu nơi bị ẩn vẫn thấy nó trong Yêu thích và bỏ lưu được. Người khác không lưu mới được.
          </InfoTile>
        </div>
        <p className="m-0 flex-none text-[13px] leading-normal text-ink-2">
          Dữ liệu nền ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="text-blue-deep">
            OpenStreetMap contributors
          </a>
          , giấy phép ODbL.
        </p>
      </PageBody>
      <PoiDrawer
        key={v.selected ? `sua-${v.selected.id}` : adding ? 'them' : 'dong'}
        mode={v.selected ? 'edit' : adding ? 'add' : null}
        detail={v.selected}
        kinds={v.kinds}
        history={history}
        points={points}
        closeHref={base}
        role={role}
      />
    </>
  );
}
