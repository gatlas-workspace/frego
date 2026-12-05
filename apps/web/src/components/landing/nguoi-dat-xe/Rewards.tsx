import { brand, formatNumber, formatPercent, POINTS_RULES } from "@frego/core";
import { Wrap } from "@/components/landing/ui";
import {
  btn32Class,
  Chip32,
  DemoChip32,
  E0,
  Eyebrow32,
  H2_32,
  HERO_SURFACE,
  Lead32,
  Section32,
  Split32,
  SplitArt32,
  SplitCopy32,
  T32,
  Ticket32,
} from "@/components/landing/v32";

// Số minh hoạ của bảng: 1.250 điểm, còn 250 điểm để đổi quà 1.500 điểm.
const POINTS = 1250;
const GOAL = 1500;

const SWAPS = [
  { amount: 10000, label: "Dùng cho Be xe máy", cost: 500 },
  { amount: 15000, label: "Dùng cho Green SM xe máy", cost: 1000 },
  { amount: 20000, label: "Dùng cho Grab ô tô", cost: 1500 },
];

const RULES: { label: string; chip: string; tone: "brand" | "neu" }[] = [
  { label: "Báo giá một chạm", chip: `+${POINTS_RULES.tap} điểm`, tone: "brand" },
  { label: "Nhập số tiền đã trả", chip: `+${POINTS_RULES.amount} điểm`, tone: "brand" },
  { label: "Báo ở nơi chưa có dữ liệu", chip: `Điểm ×${POINTS_RULES.noDataMultiplier}`, tone: "brand" },
  { label: "Tối đa mỗi ngày", chip: `${formatNumber(POINTS_RULES.dailyCap)} điểm`, tone: "neu" },
];

/** `#diem-thuong`: thẻ điểm + vé đổi điểm (trái), chữ và bảng cộng điểm (phải); ≤1100px hình xuống dưới chữ (`.split.flip`). */
export function Rewards() {
  return (
    <Section32 id="diem-thuong" labelledBy="h-diem" bg="bg">
      <Wrap>
        <Split32 flip>
          <SplitArt32>
            <div className="flex max-w-[520px] flex-col gap-3.5">
              <div className={`relative flex flex-col gap-3.5 rounded-[28px] px-7 py-6 ${HERO_SURFACE}`}>
                <DemoChip32 onHero className="absolute right-5 top-5" />
                <p className={`${T32.label} text-app-on-hero`}>Điểm của bạn</p>
                <p className="text-[32px] font-extrabold leading-10 tracking-[-0.02em] tabular-nums">
                  {formatNumber(POINTS)} <span className="text-xl font-bold tracking-normal">điểm</span>
                </p>
                <div aria-hidden="true" className="h-2 overflow-hidden rounded bg-lp-on-hero-rail">
                  <div className="h-2 rounded bg-app-surface" style={{ width: `${Math.round((POINTS / GOAL) * 100)}%` }} />
                </div>
                <p className={`${T32.sub} text-app-on-hero`}>
                  Còn {formatNumber(GOAL - POINTS)} điểm nữa để đổi quà {formatNumber(GOAL)}&nbsp;điểm
                </p>
              </div>
              {SWAPS.map((s) => {
                const short = POINTS < s.cost;
                return (
                  <Ticket32
                    key={s.amount}
                    stub="brand"
                    art="coins"
                    artSize={36}
                    amount={s.amount}
                    stubLabel="Đổi điểm"
                    bodyLayout="row"
                  >
                    <span className="flex min-w-0 flex-1 flex-col max-[374px]:basis-full">
                      <span className={`${T32.sub} text-app-ink-2`}>{s.label}</span>
                      <span className={T32.card}>{formatNumber(s.cost)} điểm</span>
                    </span>
                    {short ? (
                      // ≤420px cho "Thiếu … điểm" xuống dòng để thân vé còn chỗ cho chữ; ≤374px nhãn/nút xuống dưới chữ.
                      <span
                        className={`${T32.sub} flex-none font-semibold text-app-ink-2 min-[375px]:max-[420px]:max-w-[72px] min-[375px]:max-[420px]:text-right`}
                      >
                        Thiếu {formatNumber(s.cost - POINTS)} điểm
                      </span>
                    ) : (
                      <span aria-hidden="true" className={`${btn32Class("soft", "sm")} flex-none`}>
                        Đổi
                      </span>
                    )}
                  </Ticket32>
                );
              })}
            </div>
          </SplitArt32>
          <SplitCopy32>
            <Eyebrow32>Điểm thưởng</Eyebrow32>
            <H2_32 id="h-diem">Báo giá thật, nhận điểm đổi voucher</H2_32>
            <Lead32>
              Mỗi lần bạn báo giá chuyến vừa đi, {brand.name} cộng điểm. Đủ điểm thì đổi lấy mã giảm cho chuyến&nbsp;sau.
            </Lead32>
            <ul className={`flex flex-col rounded-3xl ${E0}`}>
              {RULES.map((r) => (
                <li
                  key={r.label}
                  className="flex min-h-[60px] items-center justify-between gap-4 border-b border-lp-hairline px-5 py-3.5 last:border-b-0"
                >
                  <span className={T32.body}>{r.label}</span>
                  <Chip32 tone={r.tone}>{r.chip}</Chip32>
                </li>
              ))}
            </ul>
            <p className={`${T32.sub} text-app-ink-2`}>
              Số tiền nhập lệch quá {formatPercent(POINTS_RULES.maxDeviation)} so với ước tính thì không cộng điểm. Điểm
              không đổi ra tiền&nbsp;mặt.
            </p>
          </SplitCopy32>
        </Split32>
      </Wrap>
    </Section32>
  );
}
