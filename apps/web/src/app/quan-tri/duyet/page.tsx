// QT 2 · Duyệt doanh nghiệp, chiến dịch và banner quảng cáo (WebQtDuyet): hàng chờ bên trái (?tab=, ?id=), chi tiết + kiểm tra tự động
// bên phải, Duyệt / Từ chối kèm lý do. Mục vừa xử lý vẫn hiện trong hàng chờ với nhãn "Đã duyệt" / "Đã từ chối".
// Chiến dịch quay lại chờ duyệt vì đổi địa chỉ hiện "Đổi địa chỉ" + khối Vị trí cũ / Vị trí mới.
// Tab "Ảnh tại quán" (T5: dời từ mục riêng trên thanh bên vào Duyệt) dùng chung lưới với /quan-tri/anh-tai-quan.
// Nút Duyệt / Từ chối theo vai (RoleGate, fail-closed). Banner kèm ưu đãi tại quầy (M6) chưa có dữ liệu: chỉ duyệt banner.
import type { Metadata } from 'next';
import type { CategoryKey } from '@frego/core';
import { VoucherTicket, type MerchantLogoKind } from '@/components/app';
import {
  BizMark,
  Check,
  Columns,
  Hint,
  KeyValue,
  KeyValueList,
  PageBody,
  PageHeader,
  Panel,
  PinMap,
  PreviewBox,
  ProviderMark,
  QueueItem,
  QueueList,
  Status,
  SubHeading,
  Tabs,
  Topbar,
  WebIcon,
} from '@/components/web';
import { adminOpsService, adminService } from '@/lib/server/data';
import type { AdminRole } from '@frego/core';
import { POINTS_RULES, SHOP_PHOTO_RULES } from '@frego/core';
import { ShopPhotoGrid } from '../_components/ShopPhotoGrid';
import { currentAdminRole } from '../_lib/role';
import { ReviewPanel } from './_components/ReviewPanel';

export const metadata: Metadata = { title: 'Duyệt doanh nghiệp, chiến dịch và banner' };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const LOGO: Record<CategoryKey, MerchantLogoKind> = { cafe: 'cup', bowl: 'bowl', tea: 'lotus', gym: 'gym', book: 'book', cake: 'cake' };

/** Vai được duyệt / từ chối hồ sơ và ảnh. Ma trận quyền chờ chốt (P15/G18): tạm chỉ Vận hành. */
const REVIEW_ROLES: readonly AdminRole[] = ['ops'];
const PHOTO_TAB = 'anh-tai-quan';

/** Dòng thông số WebQtDuyet không vẽ (ẩn khỏi màn, dữ liệu vẫn trả về). */
const HIDDEN_FACTS: Record<'campaign' | 'business' | 'banner', readonly string[]> = {
  campaign: ['Địa chỉ cửa hàng', 'Lý do chờ duyệt'],
  business: ['Email liên hệ', 'Số điện thoại'],
  banner: ['Tiêu đề', 'Nội dung', 'Hiện ở'],
};

export default async function ReviewPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const { svc } = await adminService();
  const { svc: ops } = await adminOpsService();
  const photoTab = first(params.tab) === PHOTO_TAB;
  const [v, photos, role] = await Promise.all([
    svc.getReviewPage({ tab: photoTab ? undefined : first(params.tab), id: first(params.id) }),
    ops.listShopPhotos('pending'),
    currentAdminRole(),
  ]);
  const d = photoTab ? null : v.selected;
  const facts = d ? d.facts.filter((f) => !HIDDEN_FACTS[d.kind].includes(f.label)) : [];
  const factList = (
    <KeyValueList>
      {facts.map((f) => (
        <KeyValue key={f.label} label={f.label}>
          {f.value}
        </KeyValue>
      ))}
    </KeyValueList>
  );
  const tabItems = [
    ...v.tabs.map((t) => ({ key: t.key, label: t.label, count: t.count, href: `/quan-tri/duyet?tab=${t.key}` })),
    { key: PHOTO_TAB, label: 'Ảnh tại quán', count: photos.pendingCount, href: `/quan-tri/duyet?tab=${PHOTO_TAB}` },
  ];

  return (
    <>
      <Topbar crumbs="Frego / Duyệt" />
      <PageBody>
        <PageHeader
          title="Duyệt doanh nghiệp, chiến dịch và banner"
          description="Kiểm tra trước khi mã hiện trên app. Mục tiêu: xử lý trong 1 ngày làm việc."
        />
        <Tabs label="Loại hồ sơ" toolbar active={photoTab ? PHOTO_TAB : v.tab} items={tabItems} />
        {photoTab ? (
          <section aria-label="Ảnh tại quán chờ duyệt" className="flex min-w-0 flex-col gap-3">
            <Hint className="mt-0!">
              {`Người dùng chụp ảnh tại quán tài trợ trong ${SHOP_PHOTO_RULES.windowHours} giờ sau chuyến dùng mã của quán, cách quán tối đa ${SHOP_PHOTO_RULES.maxDistanceM} m. Duyệt thì cộng ${POINTS_RULES.shopPhoto} điểm. Quán không thấy ảnh hay người chụp.`}
            </Hint>
            <ShopPhotoGrid rows={photos.rows} emptyText="Không có ảnh nào chờ duyệt." role={role} allow={REVIEW_ROLES} />
          </section>
        ) : (
        <Columns template="340px minmax(0,1fr)" stackBelow="lg">
          <Panel padding="sm" gap={0} label="Hàng chờ duyệt">
            {v.items.length ? (
              <QueueList label="Hàng chờ duyệt">
                {v.items.map((it) => (
                  <QueueItem
                    key={it.id}
                    selected={d?.id === it.id}
                    href={`/quan-tri/duyet?tab=${v.tab}&id=${encodeURIComponent(it.id)}`}
                    leading={<BizMark category={it.category} size={32} />}
                    title={it.moved ? 'Đổi địa chỉ' : it.kind === 'banner' ? 'Banner quảng cáo' : it.title}
                    subtitle={it.subtitle}
                    meta={
                      <>
                        {it.providerId ? (
                          <ProviderMark provider={it.providerId} size={16} />
                        ) : it.kind === 'banner' ? null : (
                          <WebIcon name="brief" size={16} className="text-nav-icon" />
                        )}
                            {it.kind === 'banner' ? 'Hiện sau màn So giá' : it.meta}
                      </>
                    }
                    time={it.timeText}
                    status={<Status text={it.chip.text} tone={it.chip.tone} />}
                  />
                ))}
              </QueueList>
            ) : (
              <p className="m-0 px-3 py-6 text-center text-[14px] text-ink-2">{v.emptyText}</p>
            )}
          </Panel>

          {d ? (
            <ReviewPanel
              key={d.id}
              kind={d.kind}
              id={d.id}
              title={d.move ? `${d.title.split(' · ')[0]} · Đổi địa chỉ` : d.title}
              sub={d.move ? d.move.reasonText : d.kind === 'banner' ? `${d.sub} · hiện sau màn So giá` : d.sub}
              leading={<BizMark category={d.category} size={40} />}
              decision={d.decision ? d.decision.chip : null}
              approveConfirm={d.approveConfirm ?? null}
              approveLabel={d.move ? 'Duyệt vị trí mới' : 'Duyệt'}
              reasonPlaceholder={
                d.move ? 'VD: Cần ảnh mặt tiền ở địa chỉ mới' : d.kind === 'banner' ? 'VD: Ưu đãi chưa ghi rõ món' : undefined
              }
              role={role}
              allow={REVIEW_ROLES}
              left={
                d.move ? (
                  <>
                    <SubHeading>Vị trí cũ / Vị trí mới</SubHeading>
                    <div className="grid grid-cols-2 gap-2">
                      <figure className="m-0 flex min-h-[84px] flex-col justify-center gap-1 rounded-frame border border-dashed border-line-strong px-3 py-2">
                        <figcaption className="text-[12px] text-ink-2">Vị trí cũ</figcaption>
                        <span className="text-[13px] text-ink-2">Chưa lưu địa chỉ cũ (chờ nối hệ thống)</span>
                      </figure>
                      <figure className="m-0 flex min-h-[84px] flex-col justify-center gap-1 rounded-frame px-3 py-2 shadow-frame">
                        <figcaption className="text-[12px] text-ink-2">Vị trí mới</figcaption>
                        <PinMap readOnly height={120} initial={{ lat: d.move.lat, lng: d.move.lng }} ariaLabel={`Bản đồ vị trí mới: ${d.move.newAddress}`} />
                        <span className="text-[13px] font-medium">{d.move.newAddress}</span>
                      </figure>
                    </div>
                    <KeyValueList>
                      <KeyValue label="Chiến dịch">{d.move.campaignName}</KeyValue>
                      <KeyValue label="Hãng và loại xe">{d.move.offerText}</KeyValue>
                      <KeyValue label="Vùng áp dụng">{d.move.radiusText}</KeyValue>
                      {facts
                        .filter((f) => f.label === 'Thời gian')
                        .map((f) => (
                          <KeyValue key={f.label} label={f.label}>
                            {f.value}
                          </KeyValue>
                        ))}
                    </KeyValueList>
                  </>
                ) : d.banner ? (
                  <>
                    <SubHeading>Người dùng sẽ thấy</SubHeading>
                    {/* Thẻ xem trước gọn của WebQtDuyet: dải ảnh 104px, dòng "Tài trợ · quán · gần địa danh", tiêu đề 15px, nội dung 13px. */}
                    <div className="overflow-hidden rounded-tile bg-white shadow-[var(--shadow-frame),var(--shadow-btn)]">
                      <div className="relative h-[104px] bg-grey">
                        {d.banner.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element -- URL ký có hạn của kho riêng (DEMO: data URL)
                          <img src={d.banner.imageUrl} alt={`Ảnh banner: ${d.banner.title}`} className="block size-full object-cover" />
                        ) : null}
                        <span className="absolute bottom-2 left-2 rounded-ctl bg-ink/80 px-1.5 py-0.5 text-[12px] text-white">
                          Ảnh do doanh nghiệp tải lên
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5 px-3 pt-2.5 pb-3">
                        <span className="text-[12px] text-ink-2">
                          {['Tài trợ', d.banner.businessName, d.banner.landmark ? `gần ${d.banner.landmark}` : ''].filter(Boolean).join(' · ')}
                        </span>
                        <span className="text-[15px] leading-[1.35] font-semibold">{d.banner.title}</span>
                        {d.banner.body ? <span className="text-[13px] leading-[1.45] text-ink-2">{d.banner.body}</span> : null}
                      </div>
                    </div>
                    {facts.length ? factList : null}
                    <SubHeading>Ưu đãi tại quầy</SubHeading>
                    <Hint className="mt-0!">Banner này chưa kèm ưu đãi tại quầy. Duyệt ưu đãi và mã quầy chờ nối hệ thống.</Hint>
                  </>
                ) : d.preview ? (
                  <>
                    <SubHeading>Người dùng sẽ thấy</SubHeading>
                    <PreviewBox>
                      <VoucherTicket
                        mode="static"
                        logo={LOGO[d.preview.category]}
                        tag="sponsor"
                        title={d.preview.title}
                        amount={d.preview.amountText}
                        service={d.preview.serviceText}
                        line={d.preview.line}
                        meta={d.preview.meta}
                      />
                    </PreviewBox>
                    {factList}
                  </>
                ) : (
                  <>
                    <SubHeading>Hồ sơ</SubHeading>
                    {factList}
                    <ul aria-label="Giấy tờ đã gửi" className="m-0 grid list-none grid-cols-2 gap-2 p-0">
                      {d.files.map((f) => (
                        <li
                          key={f.text}
                          className="flex h-[84px] flex-col items-center justify-center gap-1.5 rounded-frame border border-dashed border-line-strong px-2 text-center text-[12px] text-ink-2"
                        >
                          <WebIcon name={f.icon} size={20} className={f.ok ? 'text-ink-2' : 'text-hint'} />
                          {f.text}
                        </li>
                      ))}
                    </ul>
                  </>
                )
              }
              checks={d.checks.map((c) => (
                <Check key={c.title} tone={c.tone} title={c.title} text={c.text} />
              ))}
            />
          ) : (
            <Panel padding="xl" label="Chi tiết">
              <p className="m-0 text-[14px] text-ink-2">Chọn một mục trong hàng chờ để xem chi tiết.</p>
            </Panel>
          )}
        </Columns>
        )}
      </PageBody>
    </>
  );
}
