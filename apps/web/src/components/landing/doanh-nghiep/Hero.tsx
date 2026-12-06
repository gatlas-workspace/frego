import { brand, formatDiscount, formatMeters, formatVnd, formatVndSpoken } from "@frego/core";
import { Object3DImg } from "@/components/web/AppPublic";
import { BUSINESS_REGISTER_HREF } from "@/components/landing/SiteHeader";
import { Wrap } from "@/components/landing/ui";
import {
  Btn32,
  CheckChips32,
  Chip32,
  CtaRow32,
  DemoChip32,
  E1,
  HeroArt32,
  HeroCopy32,
  HeroGrid32,
  Lead32,
  T32,
  Tile32,
  telHref32,
} from "@/components/landing/v32";

/** Số mẫu của bảng: quán Cà phê Mây tặng mã 20.000đ, vùng 500 m. */
const SAMPLE_DISCOUNT = 20000;
const SAMPLE_RADIUS_M = 500;

/** Hero trang doanh nghiệp: nền cam nhạt, chữ trái, bản đồ minh hoạ vùng tặng mã bên phải (≤1100px xếp dọc). */
export function BizHero() {
  return (
    <section aria-labelledby="h-hero" className="bg-lp-deal-from pb-24 pt-[72px]">
      <Wrap>
        <HeroGrid32>
          <HeroCopy32>
            <Chip32 tone="deal" size="lg" className="self-start bg-lp-deal-to">
              Cho quán và cửa hàng ở TP.HCM
            </Chip32>
            <h1 id="h-hero" className={T32.h1}>
              Đưa khách đặt xe tới quán của&nbsp;bạn.
            </h1>
            <Lead32>
              Tặng mã giảm tiền xe cho khách đặt xe tới gần quán. Bạn chỉ trả khi khách mở app hãng kèm mã của&nbsp;quán.
            </Lead32>
            <div className="flex flex-col gap-3">
              <CtaRow32>
                <Btn32 href={BUSINESS_REGISTER_HREF} size="lg" arrow>
                  Đăng ký doanh nghiệp
                </Btn32>
                <Btn32 href={telHref32()} variant="outline" size="lg" icon="phone">
                  Gọi {brand.company.hotline}
                </Btn32>
              </CtaRow32>
              <p className={`${T32.sub} text-app-ink-2`}>
                Quản lý trên web, không cần cài app. {brand.name} duyệt hồ sơ trong 1 ngày làm&nbsp;việc.
              </p>
            </div>
            <CheckChips32
              label="Điểm chính"
              items={[
                `Mã tặng mà không dùng: ${formatVnd(0)}`,
                "Tạm dừng bất cứ lúc nào",
                "Dùng với Grab, Be, Green SM",
              ]}
            />
          </HeroCopy32>
          <HeroArt32>
            <ZoneMap />
          </HeroArt32>
        </HeroGrid32>
      </Wrap>
    </section>
  );
}

/** Bản đồ minh hoạ: lưới, hai con đường, vòng 500 m quanh quán, ghim điểm đến, thẻ quán tặng mã. Vị trí theo phần trăm để co theo bề rộng. */
function ZoneMap() {
  return (
    <div
      role="img"
      aria-label={`Minh hoạ: khách đặt xe tới Chợ Bến Thành, trong vùng ${formatMeters(SAMPLE_RADIUS_M)} quanh Cà phê Mây. Trên app ${brand.name} hiện thẻ Cà phê Mây tặng mã giảm ${formatVndSpoken(SAMPLE_DISCOUNT)}.`}
      className="relative h-[560px] w-full max-w-[520px] overflow-hidden rounded-[36px] border border-lp-deal-border bg-app-surface"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-lp-grid" />
      <div aria-hidden="true" className="absolute -left-10 top-[250px] h-[22px] w-[640px] -rotate-[14deg] bg-app-line" />
      <div aria-hidden="true" className="absolute -top-10 left-[48%] h-[640px] w-[22px] rotate-[8deg] bg-app-line" />
      {/* Vùng tặng mã quanh quán */}
      <div className="absolute left-[21%] top-16 flex aspect-square w-[58%] max-w-[300px] flex-col items-center justify-center gap-2.5 rounded-full border-2 border-dashed border-lp-deal-ring bg-lp-zone">
        <Tile32 size={76} radius={24} tone="surface" className="shadow-lp-float">
          <Object3DImg name="cafe" size={56} />
        </Tile32>
        <Chip32 tone="deal" className="bg-app-surface shadow-lp-chip">
          Vùng {formatMeters(SAMPLE_RADIUS_M)}
        </Chip32>
      </div>
      {/* Điểm đến của khách */}
      <span className="absolute right-[6%] top-[104px] flex flex-col items-center gap-0.5 max-[420px]:top-[236px]">
        <Object3DImg name="pin" size={44} />
        <Chip32 className="bg-app-surface shadow-lp-chip">Chợ Bến Thành</Chip32>
      </span>
      <DemoChip32 className="absolute right-5 top-5" />
      {/* Thẻ quán khách thấy trên app */}
      <div
        className={`absolute inset-x-7 bottom-7 flex flex-col gap-3 rounded-3xl p-4 max-[420px]:inset-x-4 max-[420px]:bottom-4 ${E1}`}
      >
        <div className="flex items-center gap-3 max-[640px]:flex-wrap">
          <Tile32 size={56} radius={16} tone="deal-tile">
            <Object3DImg name="cafe" size={44} />
          </Tile32>
          <span className="flex min-w-0 flex-1 flex-col max-[640px]:basis-[calc(100%-68px)]">
            <span className={`${T32.sub} text-app-ink-2`}>Đi tới quán này, được tặng mã</span>
            <span className={T32.card}>Cà phê Mây</span>
          </span>
          <Chip32 tone="deal" className="max-[640px]:ml-[68px]">
            {formatDiscount(SAMPLE_DISCOUNT)}
          </Chip32>
        </div>
        <p className={`${T32.sub} border-t border-lp-hairline pt-2.5 text-app-ink-2`}>
          Khách thấy thẻ này trên app khi điểm đến nằm trong vùng của quán, đúng khung&nbsp;giờ.
        </p>
      </div>
    </div>
  );
}
