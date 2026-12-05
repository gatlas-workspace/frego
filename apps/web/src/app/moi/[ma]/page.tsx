// Trang mời bạn bè công khai /moi/<mã> (V32-TrangMoi): mở được trong trình duyệt của Zalo, Facebook, không cần đăng nhập.
// Chỉ hiện tên đã che của chủ mã (RPC referral_owner_name), không có số điện thoại hay id.
import type { Metadata } from 'next';
import Link from 'next/link';
import { brand, normalizeReferralCode, POINTS_RULES, spellCode } from '@frego/core';
import { getDb } from '@/lib/server/data';
import { AppButton, CopyText, NumberedSteps, Object3DImg } from '@/components/web';
import { RulesSheet } from './_components/RulesSheet';

type Params = Promise<{ ma: string }>;

async function ownerOf(raw: string): Promise<{ code: string; name: string | null }> {
  const code = normalizeReferralCode(decodeURIComponent(raw)).slice(0, 10);
  if (!code) return { code, name: null };
  try {
    const db = await getDb();
    const r = await db.rpc('referral_owner_name', { code });
    return { code, name: r?.ownerName ?? null };
  } catch {
    return { code, name: null };
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { code, name } = await ownerOf((await params).ma);
  return {
    title: name ? `${name} mời bạn đi xe rẻ hơn` : 'Mã mời không tồn tại',
    description: name
      ? `Nhập mã ${code} trên ${brand.name} để nhận ${POINTS_RULES.referral.referee} điểm sau chuyến đầu tiên.`
      : brand.shortPitch,
    robots: { index: false, follow: false },
  };
}

/** Link tải app: brand.web còn "#…" (chưa có link thật) thì về khối tải app ở trang chủ. */
function storeHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `/${url.startsWith('#') ? url : '#tai-app'}`;
}

export default async function InvitePage({ params }: { params: Params }) {
  const { code, name } = await ownerOf((await params).ma);
  const R = POINTS_RULES.referral;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-5 bg-app-surface px-5 pb-7 pt-5 text-app-ink">
      <p className="m-0">
        <Link
          href="/"
          aria-label={`${brand.name}, về trang chủ`}
          className="inline-flex min-h-11 items-center text-[22px] font-extrabold leading-7 tracking-[-0.5px] text-app-primary no-underline"
        >
          {brand.name}
        </Link>
      </p>

      {name ? (
        <>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <h1 className="m-0 min-w-0 flex-1 text-[30px] font-extrabold leading-[38px] tracking-[-0.02em]">
                {name} mời bạn đi xe rẻ hơn
              </h1>
              <Object3DImg name="gift" size={112} className="-my-2 -mr-1.5" />
            </div>
            <p className="m-0 text-[15px] leading-[22px] text-app-ink-2">
              {brand.name} gom mã Grab, Be, Green SM và quà của quán, gắn mã rồi mới so giá. Nhập mã mời để nhận{' '}
              <strong className="text-app-ink">{R.referee} điểm</strong> sau chuyến đầu tiên.
            </p>
          </div>

          <CopyText
            variant="code"
            appearance="hero"
            label="Mã mời"
            value={code}
            spokenValue={`Mã ${spellCode(code)}`}
            buttonLabel="Chép mã"
            buttonAriaLabel={`Chép mã ${code}`}
          />

          <NumberedSteps
            label="Các bước nhận điểm"
            items={[
              <>Tải {brand.name} và đăng nhập bằng số điện thoại.</>,
              <>
                Nhập mã <strong>{code}</strong> ở bước tạo tài khoản, hoặc trong {R.enterDays} ngày đầu.
              </>,
              <>
                Báo giá thật chuyến đầu tiên trong {R.qualifyDays} ngày để nhận {R.referee} điểm.
              </>,
            ]}
          />
        </>
      ) : (
        // Bảng V32-TrangMoi không vẽ trạng thái này; giữ để link gõ sai vẫn có lối ra (xem báo cáo đợt 7).
        <div className="flex flex-col gap-2.5" role="status">
          <h1 className="m-0 text-[30px] font-extrabold leading-[38px] tracking-[-0.02em]">Không tìm thấy mã mời này</h1>
          <p className="m-0 text-[15px] leading-[22px] text-app-ink-2">
            Mã {code ? <strong className="text-app-ink">{code}</strong> : null} có thể đã gõ sai. Hỏi lại người mời, hoặc cứ
            tải {brand.name} để so giá Grab, Be, Green SM sau khi trừ voucher.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        <AppButton href={storeHref(brand.web.playStoreUrl)}>Tải trên Google Play</AppButton>
        <AppButton variant="secondary" href={storeHref(brand.web.appStoreUrl)}>
          Tải trên App Store
        </AppButton>
      </div>

      <p className="m-0 text-[13px] leading-5 text-app-ink-2">
        Đã có {brand.name}? Mở app, vào Tài khoản → Giới thiệu bạn bè để nhập mã. Chương trình thưởng một tầng, điểm không
        đổi ra tiền mặt.
      </p>
      <RulesSheet />
    </main>
  );
}
