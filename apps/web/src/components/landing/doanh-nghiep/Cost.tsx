import { brand, formatNumber, formatVnd } from "@frego/core";
import { Wrap } from "@/components/landing/ui";
import {
  CheckRows32,
  DemoChip32,
  E0,
  E1,
  HERO_SURFACE,
  Price32,
  Section32,
  SectionHead32,
  T32,
} from "@/components/landing/v32";

/** Ví dụ một tháng của bảng: mã 20.000đ, 100 lượt khách mở app hãng kèm mã. */
const EXAMPLE_DISCOUNT = 20000;
const EXAMPLE_USES = 100;

/** Dòng của thẻ ví dụ (`.row-line`). */
const ROW = "flex min-h-12 items-center justify-between gap-4 border-b border-lp-hairline";

/** Mục `#chi-phi`: thẻ công thức (tím), ví dụ một tháng, danh sách cách trừ ví. 3 cột → 1 cột ở ≤1100px. */
export function BizCost() {
  const fee = brand.serviceFeePerCode;
  const total = (EXAMPLE_DISCOUNT + fee) * EXAMPLE_USES;
  return (
    <Section32 id="chi-phi" labelledBy="h-chi-phi">
      <Wrap className="flex flex-col gap-12">
        <SectionHead32
          eyebrow="Chi phí"
          id="h-chi-phi"
          title={<>Chỉ trả cho mã khách đã mở app&nbsp;hãng</>}
          lead={
            <>
              Một cách tính duy nhất, không chia gói. Nạp ví trước, {brand.name} trừ theo số mã khách đã&nbsp;dùng.
            </>
          }
        />
        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] items-stretch gap-5 max-[1100px]:grid-cols-1">
          <div className={`flex flex-col justify-center gap-4 rounded-[28px] p-8 ${HERO_SURFACE}`}>
            <p className="text-sm font-semibold leading-5 tracking-[0.01em] text-app-on-hero">
              Mỗi lần khách mở app hãng kèm mã của quán
            </p>
            <p className="text-[40px] font-extrabold leading-[48px] tracking-[-0.02em]">
              Mức giảm +{" "}
              <Price32 amount={fee} size="hero" className="text-[40px] leading-[48px]" />
            </p>
            <p className={`${T32.body} text-app-on-hero`}>
              {formatVnd(fee)} là phí dịch vụ của {brand.name} cho mỗi mã được dùng.
            </p>
          </div>
          <div className={`flex flex-col gap-1.5 rounded-[28px] p-7 ${E1}`}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className={T32.sec}>Ví dụ một tháng</p>
              <DemoChip32 label="Ví dụ" />
            </div>
            <div className={ROW}>
              <span className={T32.body}>Mức giảm mỗi mã</span>
              <Price32 amount={EXAMPLE_DISCOUNT} size="row" />
            </div>
            <div className={ROW}>
              <span className={T32.body}>Phí dịch vụ mỗi mã</span>
              <Price32 amount={fee} size="row" />
            </div>
            <div className={ROW}>
              <span className={T32.body}>Khách mở app hãng kèm mã</span>
              <span className="whitespace-nowrap text-[17px] font-extrabold leading-[22px] tracking-[-0.01em] tabular-nums">
                {formatNumber(EXAMPLE_USES)} lượt
              </span>
            </div>
            <div className={`${ROW} border-b-0 pt-4`}>
              <span className={T32.sec}>Tổng trừ ví</span>
              <Price32 amount={total} size="mid" />
            </div>
            <p className={`${T32.sub} text-app-ink-2`}>Mã đã tặng mà không ai dùng: {formatVnd(0)}.</p>
          </div>
          <CheckRows32
            className={`rounded-[28px] px-7 py-6 ${E0}`}
            items={[
              <>Nạp ví trước bằng mã QR chuyển&nbsp;khoản.</>,
              <>Ví bị trừ lúc 00:05 hôm sau, một lần cho cả&nbsp;ngày.</>,
              <>Hãng báo không có chuyến thì hoàn&nbsp;tiền.</>,
              <>Ví hết tiền thì chiến dịch tự&nbsp;dừng.</>,
              <>Mã đã tặng hết hạn cùng ngày kết thúc chiến&nbsp;dịch.</>,
            ]}
          />
        </div>
      </Wrap>
    </Section32>
  );
}
