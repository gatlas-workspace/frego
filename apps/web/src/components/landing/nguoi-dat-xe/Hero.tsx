import { brand, formatDiscount } from "@frego/core";
import { ProviderLogo } from "@/components/app/ProviderLogo";
import { Object3DImg } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import { btn32Class, Btn32, Chip32, CtaRow32, HeroCopy32, HeroGrid32, Lead32, T32, Tile32 } from "@/components/landing/v32";
import { Device, DeviceStage, StageFloat } from "./DeviceStage";
import { nbspLast } from "./text";

const KHAM_PHA_LABEL =
  `Màn Khám phá của ${brand.name}, minh hoạ: bản đồ quanh Chợ Bến Thành với vòng 1 km quanh vị trí của bạn; ` +
  "4 quán đang tặng mã từ 10.000 đến 20.000 đồng; Công viên 23/9 là nơi bạn thích; ô tìm quán, địa điểm ở cuối màn.";

/* Ô lục giác của thẻ "Lớp khám phá" (bảng: r = 11, 4 hàng × 8 cột, hàng lẻ lệch nửa ô). Ô "đã qua" để trống. */
const HEX_R = 11;
const HEX_W = Math.sqrt(3) * HEX_R;
const HEX_OPEN = new Set(["1,0", "2,0", "1,1", "2,1", "3,1", "4,1", "5,1", "3,2", "4,2", "5,2"]);
const HEXES = Array.from({ length: 4 * 8 }, (_, i) => {
  const row = Math.floor(i / 8);
  const col = i % 8;
  const cx = 8 + col * HEX_W + (row % 2 ? HEX_W / 2 : 0);
  const cy = 8 + row * 1.5 * HEX_R;
  const hw = HEX_W / 2;
  const h = HEX_R / 2;
  const pts = [
    [cx + hw, cy - h],
    [cx + hw, cy + h],
    [cx, cy + HEX_R],
    [cx - hw, cy + h],
    [cx - hw, cy - h],
    [cx, cy - HEX_R],
  ]
    .map(([x, y]) => `${x!.toFixed(1)},${y!.toFixed(1)}`)
    .join(" ");
  return { key: `${col},${row}`, pts, open: HEX_OPEN.has(`${col},${row}`) };
});

/** Hero trang người đặt xe (bảng V32-Landing bản 06/12/2026: `section#kham-pha`, nền app-bg, lề 72/120). */
export function Hero() {
  return (
    <section id="kham-pha" aria-labelledby="h-hero" className="bg-app-bg pb-[120px] pt-[72px]">
      <Wrap>
        <HeroGrid32>
          <HeroCopy32>
            <p className="flex min-h-9 items-center gap-2 self-start rounded-[18px] bg-app-surface py-1 pl-1.5 pr-3.5 text-sm font-bold leading-5 text-app-ink-2 shadow-lp-pill">
              <span className="flex h-6 flex-none items-center rounded-xl bg-app-primary-soft px-2.5 text-xs font-extrabold text-app-primary-deep">
                Khám phá
              </span>
              Bản đồ quán tặng mã ở TP.HCM
            </p>
            <h1
              id="h-hero"
              className="text-[52px] font-extrabold leading-[1.1] tracking-[-0.025em] max-[640px]:text-[35px] max-[640px]:leading-[43px]"
            >
              Vi vu Khám phá,
              <br />
              <span className="text-app-primary">cùng voucher giảm giá.</span>
            </h1>
            <Lead32 className="max-w-[560px]">
              Mở bản đồ xem quán quanh bạn đang tặng mã đi xe. Đặt xe tới đó, {brand.name} gắn sẵn voucher Grab, Be,
              Green SM nên giá bạn thấy đã trừ&nbsp;mã.
            </Lead32>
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
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <span aria-hidden="true" className="flex gap-1.5">
                {(["grab", "be", "gsm"] as const).map((p) => (
                  <ProviderLogo
                    key={p}
                    provider={p}
                    size={40}
                    className="rounded-xl border-2 border-app-surface bg-app-surface shadow-lp-logo"
                  />
                ))}
              </span>
              <p className={`${T32.body} text-app-ink-2`}>
                Dùng với app Grab, Be, Green SM bạn đang&nbsp;có.
                <br />
                {nbspLast(brand.independenceNote)}
              </p>
            </div>
          </HeroCopy32>
          <DeviceStage>
            <Device src="/landing/man-kham-pha.webp" label={KHAM_PHA_LABEL} priority />
            <StageFloat
              corner="tr"
              className="-right-10 top-24 flex w-[208px] rotate-3 flex-col gap-2.5 rounded-[20px] px-4 py-3.5 text-app-ink"
            >
              <span className="flex items-center gap-2">
                <Tile32 size={36} radius={12} tone="brand">
                  <Object3DImg name="compass" size={28} />
                </Tile32>
                <span className={T32.card}>Lớp khám phá</span>
              </span>
              <svg viewBox="0 0 176 68" width={176} height={68} className="block rounded-xl bg-lp-map">
                <path d="M0 44L176 20" strokeWidth={6} fill="none" className="stroke-app-surface" />
                {HEXES.map((h) => (
                  <polygon
                    key={h.key}
                    points={h.pts}
                    strokeWidth={1}
                    className={`stroke-app-surface ${h.open ? "fill-none" : "fill-app-primary/14"}`}
                  />
                ))}
              </svg>
              <span className={`${T32.sub} text-app-ink-2`}>Ô trong là nơi bạn đã qua</span>
            </StageFloat>
            <StageFloat
              corner="bl"
              className="-left-12 top-[404px] flex w-[262px] -rotate-3 flex-col gap-2.5 rounded-[20px] p-3.5 text-app-ink"
            >
              <span className="flex items-center gap-2.5">
                <Tile32 size={44} radius={14} tone="deal">
                  <Object3DImg name="cafe" size={34} />
                </Tile32>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={T32.card}>Cà phê Mây</span>
                  <span className={`${T32.sub} text-app-ink-2`}>350 m · Đã đến 3 lần</span>
                </span>
              </span>
              <Chip32 tone="deal" className="self-start">
                Grab ô tô {formatDiscount(20000)}
              </Chip32>
              <span className="flex gap-2">
                <span className={`${btn32Class("outline", "sm")} flex-1`}>Chỉ đường</span>
                <span className={`${btn32Class("soft", "sm")} flex-1`}>Đặt xe</span>
              </span>
            </StageFloat>
          </DeviceStage>
        </HeroGrid32>
      </Wrap>
    </section>
  );
}
