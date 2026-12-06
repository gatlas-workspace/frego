// Cổng doanh nghiệp · Quảng cáo (kế hoạch "popup quảng cáo nhà tài trợ", 27/11/2026): banner hiện ở popup trong app
// sau khi khách chọn hãng có mã của quán ở màn So giá. Doanh nghiệp gửi, Frego duyệt; lượt xem chỉ là số tổng.
import type { Metadata } from 'next';
import { AD_IMAGE_MAX_BYTES, AD_TITLE_MAX, type BizAdBannerView, type BizStatView } from '@frego/core';
import { Callout, Hint, PageBody, PageHeader, Panel, Status, Topbar, type StatusTone } from '@/components/web';
import { bizService } from '@/lib/server/data';
import { OfferWorkspace } from './_components/OfferWorkspace';

export const metadata: Metadata = { title: 'Quảng cáo và ưu đãi tại quầy', robots: { index: false, follow: false } };

function BannerRow({
  banner,
  chip,
  tone,
  reason,
  views,
}: {
  banner: BizAdBannerView;
  chip: string;
  tone: StatusTone;
  reason?: string;
  /** Lượt xem banner (chỉ số tổng), hiện ở bản đang chạy. */
  views?: BizStatView;
}) {
  return (
    <li className="flex flex-wrap items-center gap-5 border-b border-line-soft py-3 last:border-b-0">
      {/* Bảng WebDnQuangCao: ô ảnh 272 × 104, bo 12; cột phải: tiêu đề, nhãn trạng thái, lượt xem. */}
      <span className="block h-[104px] w-[272px] flex-none overflow-hidden rounded-xl bg-grey max-[480px]:w-full">
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh banner (data URL ở DEMO, URL có hạn ở Supabase) */}
        <img src={banner.imageUrl} alt={`Ảnh banner: ${banner.title}`} className="block size-full object-cover" />
      </span>
      <span className="flex min-w-0 flex-1 basis-[220px] flex-col items-start gap-2">
        <span className="break-words text-[14px] font-semibold leading-[1.4]">{banner.title}</span>
        <span className="flex flex-wrap items-center gap-2">
          <Status text={chip} tone={tone} />
          <span className="text-[13px] text-ink-2">{banner.statusText}</span>
        </span>
        {banner.body ? <span className="break-words text-[14px] leading-normal text-ink-2">{banner.body}</span> : null}
        {views ? (
          <span className="text-[13px] text-ink-2">
            <b className="font-semibold tabular-nums text-ink">{views.value}</b> lượt xem · {views.sub}
          </span>
        ) : null}
        {reason ? <Callout tone="red" icon="x" className="mt-1" text={`Lý do: ${reason}`} /> : null}
      </span>
    </li>
  );
}

export default async function Page() {
  const { session, svc } = await bizService();
  const v = await svc.getAd();
  const bizName = session.businessName ?? v.preview.name;
  const hasAny = !!(v.running || v.pending || v.rejected);
  const current = v.pending ?? v.running;
  const banner = (
    <Panel title="Banner sau So giá" id="qc-banner" description="Hiện cho khách vừa so giá chuyến xe tới gần quán.">
      {hasAny ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {v.running ? <BannerRow banner={v.running} chip="Đang chạy" tone="green" views={v.adViews} /> : null}
          {v.pending ? <BannerRow banner={v.pending} chip="Chờ duyệt" tone="amber" /> : null}
          {v.rejected ? <BannerRow banner={v.rejected} chip="Bị từ chối" tone="red" reason={v.rejected.reason} /> : null}
        </ul>
      ) : (
        <Hint className="mt-0!">Quán chưa có banner. Khi chưa có banner được duyệt, popup chỉ hiện tên, địa chỉ quán và quà tặng.</Hint>
      )}
    </Panel>
  );
  return (
    <>
      <Topbar crumbs={`${bizName} / Quảng cáo`} />
      <PageBody>
        <PageHeader
          title="Quảng cáo và ưu đãi tại quầy"
          description="Banner hiện sau màn So giá. Khách đi xe tới quán với mã của quán nhận thêm một mã ưu đãi để dùng tại quầy."
        />
        <OfferWorkspace
          banner={banner}
          offer={v.offer}
          category={v.preview.category}
          currentTitle={current?.title ?? ''}
          status={v.pending ? { text: 'Chờ Frego duyệt', tone: 'amber' } : v.running ? { text: 'Đang áp dụng', tone: 'green' } : null}
          canSubmit={v.canSubmit}
          hasPending={!!v.pending}
          submitBlockedText={v.canSubmit ? null : v.submitBlockedText}
          titleMax={AD_TITLE_MAX}
          maxBytes={AD_IMAGE_MAX_BYTES}
        />
      </PageBody>
    </>
  );
}
