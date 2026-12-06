// /r/<mã> · V32-RuBanWeb (5j6): người chưa có Frego mở liên kết rủ bạn trong trình duyệt của Zalo, Facebook.
// Bản công khai: không có id, không có danh sách thành viên, không vị trí. Dữ liệu DEMO; Supabase trả "không tìm thấy"
// tới khi có migration M9 (RPC `meetup_public`). Trang không có lệnh ghi nào.
import type { Metadata } from 'next';
import Link from 'next/link';
import { brand, createMeetupService, normalizeMeetupCode, type IconName, type MeetupPublicView, type Object3DKey } from '@frego/core';
import { AppButton, AppCard, CopyText, Object3DImg, WebIcon, hasObject3DImg } from '@/components/web';
import { getDb } from '@/lib/server/data';

type Params = Promise<{ ma: string }>;

async function inviteOf(raw: string): Promise<{ code: string; invite: MeetupPublicView | null }> {
  const code = normalizeMeetupCode(decodeURIComponent(raw));
  if (!code) return { code, invite: null };
  try {
    const svc = createMeetupService(await getDb());
    return { code, invite: await svc.publicByCode(code) };
  } catch {
    return { code, invite: null };
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { invite } = await inviteOf((await params).ma);
  const title = invite ? invite.inviteTitle : 'Không tìm thấy lời mời';
  const description = invite ? `${invite.placeName} · ${invite.whenText}` : brand.shortPitch;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, siteName: brand.name, locale: 'vi_VN', type: 'website' },
  };
}

/** Link tải app: brand.web còn "#…" (chưa có link thật) thì về khối tải app ở trang chủ (như /moi). */
function storeHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `/${url.startsWith('#') ? url : '#tai-app'}`;
}

/** Vật chưa có ảnh trên web (`hasObject3DImg` sai): dùng icon nét trong ô màu. */
const PLACE_ICON: Partial<Record<Object3DKey, IconName>> = { cafe: 'cup', tea: 'lotus', bowl: 'bowl', book: 'book', cake: 'cake', park: 'tree' };

export default async function MeetupInvitePage({ params }: { params: Params }) {
  const { code, invite } = await inviteOf((await params).ma);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-3 bg-app-bg px-4 pt-4 pb-8 font-sans text-app-ink">
      <header className="flex items-baseline justify-between gap-3 px-1">
        <p className="m-0 text-[24px] font-extrabold leading-[30px] tracking-[-0.03em] text-app-primary">
          <Link href="/" className="text-app-primary no-underline">
            {brand.name}
          </Link>
        </p>
        <p className="m-0 text-[12px] font-semibold leading-4 text-app-muted">Lời mời từ bạn bè</p>
      </header>

      {invite ? (
        <>
          <AppCard as="article" aria-labelledby="loi-moi" className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex size-12 flex-none items-center justify-center rounded-full bg-app-primary-soft text-[18px] font-bold leading-6 text-app-primary">
                {invite.hostInitial}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h1 id="loi-moi" className="m-0 text-[15px] font-bold leading-[22px]">
                  {invite.inviteTitle}
                </h1>
                <p className="m-0 text-[13px] leading-5 text-app-ink-2">{invite.sentText}</p>
              </div>
            </div>
            {invite.note ? (
              <p className="m-0 max-w-full self-start rounded-app-block rounded-tl-[4px] bg-app-bg px-3.5 py-2.5 text-[15px] leading-[22px]">
                <span className="sr-only">Lời nhắn: </span>
                {invite.note}
              </p>
            ) : null}
            <div aria-hidden="true" className="h-px bg-app-line" />
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex size-16 flex-none items-center justify-center rounded-[18px] bg-app-deal text-app-deal-ink">
                {hasObject3DImg(invite.object3d) ? (
                  <Object3DImg name={invite.object3d} size={56} />
                ) : (
                  <WebIcon name={PLACE_ICON[invite.object3d] ?? 'pin'} size={32} strokeWidth={2} />
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 className="m-0 text-[18px] font-bold leading-6">{invite.placeName}</h2>
                <p className="m-0 text-[13px] leading-5 text-app-ink-2">{invite.placeMeta}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-app-block bg-app-bg py-2 pr-2 pl-3">
              <p className="m-0 flex min-w-0 flex-1 basis-40 items-start gap-2 text-[15px] leading-[22px]">
                <span aria-hidden="true" className="mt-0.5 flex-none text-app-ink-2">
                  <WebIcon name="pin" size={20} strokeWidth={2} />
                </span>
                <span>
                  <span className="sr-only">Địa chỉ: </span>
                  {invite.address}
                </span>
              </p>
              <CopyText
                variant="inline"
                appearance="app"
                value={invite.address}
                buttonLabel="Chép địa chỉ"
                buttonAriaLabel={`Chép địa chỉ ${invite.placeName}`}
              />
            </div>
            <p className="m-0 flex items-center gap-2 text-[15px] font-bold leading-[22px]">
              <span aria-hidden="true" className="flex-none text-app-ink-2">
                <WebIcon name="clock" size={20} strokeWidth={2} />
              </span>
              <span>
                <span className="sr-only">Giờ hẹn: </span>
                {invite.whenText}
              </span>
            </p>
          </AppCard>

          <AppButton tall href={`${brand.web.appUrl}/ru-ban/${invite.code}`} ariaLabel={`Mở ${brand.name} để trả lời ${invite.hostName}`}>
            Mở {brand.name} để trả lời
          </AppButton>
          <AppButton
            tall
            variant="secondary"
            href={invite.mapsUrl}
            external
            ariaLabel={`Chỉ đường bằng Google Maps tới ${invite.placeName} (mở trang mới)`}
          >
            Chỉ đường bằng Google Maps
          </AppButton>

          <AppCard aria-labelledby="tai-frego" className="mt-1 flex items-center gap-3">
            <span aria-hidden="true" className="flex size-14 flex-none items-center justify-center rounded-app-block bg-app-primary-soft">
              <Object3DImg name="gift" size={40} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <h2 id="tai-frego" className="m-0 text-[15px] font-bold leading-[22px]">
                Chưa có {brand.name}?
              </h2>
              <p className="m-0 text-[13px] leading-5 text-app-ink-2">Tải app để nhận quà chào mừng</p>
              <a
                href={storeHref(brand.web.playStoreUrl)}
                className="inline-flex min-h-11 items-center gap-1 text-[14px] font-bold text-app-primary no-underline hover:underline"
              >
                Tải {brand.name}
                <WebIcon name="chev" size={16} strokeWidth={2} />
              </a>
            </div>
          </AppCard>

          <p className="m-0 px-1 text-[13px] leading-5 text-app-ink-2">{brand.name} không chia sẻ vị trí của bạn với người rủ.</p>
        </>
      ) : (
        <AppCard as="div" role="status" className="flex flex-col gap-2">
          <h1 className="m-0 text-[20px] font-bold leading-7">Không tìm thấy lời mời này</h1>
          <p className="m-0 text-[15px] leading-[22px] text-app-ink-2">
            Liên kết {code ? <strong className="text-app-ink">{`${brand.web.domain}/r/${code}`}</strong> : null} có thể đã gõ sai hoặc hẹn đã bị
            hủy. Hỏi lại người rủ, hoặc tải {brand.name} để so giá Grab, Be, Green SM sau khi trừ voucher.
          </p>
          <AppButton tall href={storeHref(brand.web.playStoreUrl)} className="mt-2">
            Tải {brand.name}
          </AppButton>
        </AppCard>
      )}
    </main>
  );
}
