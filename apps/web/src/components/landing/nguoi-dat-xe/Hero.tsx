import { brand } from "@frego/core";
import { ProviderLogo } from "@/components/app/ProviderLogo";
import { Wrap } from "@/components/landing/ui";
import { Btn32, Chip32, CtaRow32, HeroArt32, HeroCopy32, HeroGrid32, Lead32, T32, Ticket32 } from "@/components/landing/v32";
import { PhoneMock } from "./PhoneMock";
import { nbspLast } from "./text";

/** Hero trang người đặt xe (bảng V32-Landing: `section[aria-labelledby=h-hero]`, nền app-bg, lề 72/96). */
export function Hero() {
  return (
    <section aria-labelledby="h-hero" className="bg-app-bg pb-24 pt-[72px]">
      <Wrap>
        <HeroGrid32>
          <HeroCopy32>
            <Chip32 tone="brand" size="lg" className="self-start">
              Miễn phí · Ở TP.HCM
            </Chip32>
            <h1 id="h-hero" className={T32.h1}>
              Gắn voucher trước, so giá&nbsp;sau.
            </h1>
            <Lead32>{nbspLast(brand.shortPitch)}</Lead32>
            <div className="flex flex-col gap-3">
              <CtaRow32>
                <Btn32 href={brand.web.appUrl} size="lg" arrow>
                  Dùng ngay, miễn phí
                </Btn32>
                <Btn32 href="#cach-dung" variant="outline" size="lg">
                  Xem cách dùng
                </Btn32>
              </CtaRow32>
              <p className={`${T32.sub} text-app-ink-2`}>
                Chạy trên trình duyệt, đăng nhập bằng số điện thoại. App iOS, Android: sắp&nbsp;có.
              </p>
            </div>
            <Ticket32
              stub="brand"
              art="gift"
              amount={brand.welcomeAmount}
              stubLabel={brand.name}
              className="max-w-[460px]"
            >
              <p className={`${T32.sub} text-app-ink-2`}>Dùng cho Be xe máy</p>
              <p className={T32.card}>Quà chào mừng {brand.welcomeCode}</p>
              <p className={`${T32.sub} text-app-ink-2`}>
                Đăng nhập lần đầu để nhận. {brand.welcomeQuota} suất, hết suất thì&nbsp;dừng.
              </p>
            </Ticket32>
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <span aria-hidden="true" className="flex items-center gap-1.5">
                  <ProviderLogo provider="grab" size={32} className="rounded-[10px]" />
                  <ProviderLogo provider="be" size={32} className="rounded-[10px]" />
                  <ProviderLogo provider="gsm" size={32} className="rounded-[10px]" />
                </span>
                <p className={`${T32.meta} text-app-ink`}>Dùng với app Grab, Be, Green SM bạn đang&nbsp;có.</p>
              </div>
              <p className={`${T32.sub} text-app-ink-2`}>{nbspLast(brand.independenceNote)}</p>
            </div>
          </HeroCopy32>
          <HeroArt32>
            <PhoneMock />
          </HeroArt32>
        </HeroGrid32>
      </Wrap>
    </section>
  );
}
