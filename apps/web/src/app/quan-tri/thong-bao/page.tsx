// QT 9 · Thông báo (WebQtThongBao): "Tin đã soạn" (tin ưu đãi chung đã hẹn / đã gửi), loại tin khớp Cài đặt thông báo của app,
// soạn tin ưu đãi chung có xem trước, "Hẹn gửi". "Gửi tin đến hạn" cần lệnh mới (G05): nút khoá (PendingAction).
import type { Metadata } from 'next';
import {
  Button,
  Columns,
  PageBody,
  PageHeader,
  Panel,
  PendingAction,
  Section,
  Status,
  Table,
  Topbar,
  type TableColumn,
  type TableRow,
} from '@/components/web';
import { PROMO_BROADCASTS_PER_WEEK, brand, formatNumber } from '@frego/core';
import { adminOpsService } from '@/lib/server/data';
import { Composer } from './_components/Composer';
import { cancelBroadcastAction } from './actions';

export const metadata: Metadata = { title: 'Thông báo' };

const composedCols: TableColumn[] = [
  { label: 'Tiêu đề', w: 'minmax(0,1fr)', type: 'text' },
  { label: 'Trạng thái', w: '180px' },
  { label: 'Thời gian', w: '128px', type: 'date' },
  { label: 'Người nhận', align: 'right', w: '150px', type: 'number' },
];

const cols: TableColumn[] = [
  { label: 'Loại tin', w: 'minmax(0,1fr)' },
  { label: 'Gửi khi', w: 'minmax(0,1.5fr)', type: 'text' },
  { label: 'Đã gửi', align: 'right', w: '84px' },
  { label: 'Mở', align: 'right', w: '64px' },
  { label: 'Tắt', align: 'right', w: '64px' },
  { label: 'Trạng thái', w: '112px' },
];

export default async function NotificationsPage() {
  const { svc } = await adminOpsService();
  const v = await svc.getNotificationsAdmin();
  const now = svc.db.now().toISOString();

  const quiet = `${brand.quietHours.from}–${brand.quietHours.to}`;
  // WebQtThongBao: tuần đã dùng hết lượt thì nhãn ghi "Tuần này đủ 2 tin" (vàng), còn lượt thì giữ nhãn của service.
  const weekly = v.weekly.remaining === 0 ? { text: `Tuần này đủ ${v.weekly.limit} tin`, tone: 'amber' as const } : v.weekly.label;
  // WebQtThongBao: ô "Gửi cho" ghi "Ước tính khoảng N người" (N = số người đang bật tin ưu đãi chung).
  const audience = { ...v.audience, countText: `Ước tính khoảng ${formatNumber(v.audience.count)} người` };
  const composedRows: TableRow[] = v.composed.map((b) => ({
    key: b.id,
    cells: [
      { text: b.title, strong: true },
      // "Hủy hẹn" (lệnh có sẵn) giữ lại cạnh nhãn: canvas không vẽ nhưng là cách duy nhất hủy tin đã hẹn.
      b.scheduled ? (
        <span key="st" className="flex flex-wrap items-center gap-1">
          <Status text={b.label.text} tone={b.label.tone} />
          <form action={cancelBroadcastAction}>
            <input type="hidden" name="id" value={b.id} />
            <Button type="submit" variant="ghost" size="sm" aria-label={`Hủy hẹn gửi tin ${b.title}`}>
              Hủy hẹn
            </Button>
          </form>
        </span>
      ) : (
        { text: b.label.text, status: b.label.tone }
      ),
      b.whenText,
      { text: b.recipientsText, muted: b.scheduled },
    ],
  }));
  const rows: TableRow[] = v.types.map((t) => ({
    key: t.key,
    cells: [{ text: t.title, strong: true }, t.trigger, t.sentText, t.openText, t.offText, { text: t.label.text, status: t.label.tone }],
  }));

  return (
    <>
      <Topbar crumbs="Frego / Thông báo" />
      <PageBody>
        <PageHeader
          title="Thông báo"
          description={`Các loại tin khớp với mục Cài đặt thông báo trong app. Tin tự động gửi theo sự kiện. Giờ yên lặng ${quiet} áp dụng cho mọi loại tin, tin rơi vào giờ này dời sang ${brand.quietHours.to} sáng hôm sau.`}
        />
        <Columns template="minmax(0,1fr) 340px" gap={24}>
          <div className="flex min-w-0 flex-col gap-6">
            <Section
              title="Tin đã soạn"
              id="tb-da-soan"
              description={`Chỉ gửi cho người bật Tin ưu đãi chung. Giờ yên lặng ${quiet} tự dời. Tối đa ${PROMO_BROADCASTS_PER_WEEK} tin mỗi tuần.`}
              action={<PendingAction label="Gửi tin đến hạn" id="tb-gui-den-han" notePlacement="below" note="Chờ nối hệ thống" />}
            >
              <Table cols={composedCols} rows={composedRows} caption="Tin đã soạn" emptyText="Chưa có tin ưu đãi chung nào được hẹn hay gửi." />
            </Section>
            <Section title="Loại tin" id="tb-loai">
              <Table cols={cols} rows={rows} caption="Loại thông báo" />
            </Section>
          </div>
          <Panel
            as="aside"
            title="Soạn tin ưu đãi chung"
            id="tb-soan"
            action={<Status text={weekly.text} tone={weekly.tone} />}
          >
            <Composer draft={v.draft} audience={audience} now={now} sendTimes={v.promoSendTimes} />
          </Panel>
        </Columns>
      </PageBody>
    </>
  );
}
