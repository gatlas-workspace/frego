import { formatNumber, formatVndSpoken } from "@frego/core";
import { Object3DImg } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import {
  DemoChip32,
  E0,
  E1,
  Eyebrow32,
  H2_32,
  Lead32,
  Price32,
  Section32,
  Split32,
  SplitArt32,
  SplitCopy32,
  T32,
  Tile32,
} from "@/components/landing/v32";

/** Số liệu minh hoạ của bảng (Cà phê Mây, một tuần). */
const SAMPLE = { given: 1240, used: 386, spent: 8138000 };
/** Chiều cao cột (%) theo ngày T2…CN; cột cao nhất (T7) tô tím đậm. */
const BARS: { day: string; pct: number }[] = [
  { day: "T2", pct: 42 },
  { day: "T3", pct: 55 },
  { day: "T4", pct: 48 },
  { day: "T5", pct: 70 },
  { day: "T6", pct: 64 },
  { day: "T7", pct: 96 },
  { day: "CN", pct: 82 },
];
const PEAK = Math.max(...BARS.map((b) => b.pct));

/** Số không phải tiền, cỡ `.p-card`. */
const NUM_CARD = "text-xl font-extrabold leading-[26px] tracking-[-0.015em] tabular-nums";

/** Mục `#bao-cao`: báo cáo mẫu (trái) + chữ (phải); ≤1100px chữ lên trên, hình xuống dưới. */
export function BizReport() {
  return (
    <Section32 id="bao-cao" labelledBy="h-bao-cao" bg="bg">
      <Wrap>
        <Split32 flip>
          <SplitArt32>
            <div
              role="img"
              aria-label={`Minh hoạ báo cáo: mã đã tặng ${formatNumber(SAMPLE.given)}, mã đã dùng ${formatNumber(SAMPLE.used)}, đã chi ${formatVndSpoken(SAMPLE.spent)}, biểu đồ số mã được dùng theo ngày trong tuần.`}
              className={`flex flex-col gap-5 rounded-[28px] p-7 ${E1}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={T32.screen}>Báo cáo · Cà phê Mây</p>
                <DemoChip32 label="Số liệu minh hoạ" />
              </div>
              <div className="grid grid-cols-3 gap-3 max-[640px]:grid-cols-1">
                <div className={`flex flex-col gap-0.5 rounded-2xl p-3.5 ${E0}`}>
                  <span className={`${T32.label} text-app-muted`}>Mã đã tặng</span>
                  <span className={NUM_CARD}>{formatNumber(SAMPLE.given)}</span>
                </div>
                <div className={`flex flex-col gap-0.5 rounded-2xl p-3.5 ${E0}`}>
                  <span className={`${T32.label} text-app-muted`}>Mã đã dùng</span>
                  <span className={NUM_CARD}>{formatNumber(SAMPLE.used)}</span>
                </div>
                <div className={`flex flex-col gap-0.5 rounded-2xl p-3.5 ${E0}`}>
                  <span className={`${T32.label} text-app-muted`}>Đã chi</span>
                  <Price32 amount={SAMPLE.spent} size="card" />
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <p className={`${T32.label} text-app-muted`}>Mã được dùng theo ngày</p>
                <div aria-hidden="true" className="flex h-[150px] items-end gap-3 border-b border-app-line pb-1">
                  {BARS.map((b) => (
                    <span
                      key={b.day}
                      className={`flex-1 rounded-[8px_8px_4px_4px] ${b.pct === PEAK ? "bg-app-primary" : "bg-lp-brand-line"}`}
                      style={{ height: `${b.pct}%` }}
                    />
                  ))}
                </div>
                <div aria-hidden="true" className="flex gap-3">
                  {BARS.map((b) => (
                    <span key={b.day} className={`${T32.label} flex-1 text-center text-app-muted`}>
                      {b.day}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </SplitArt32>
          <SplitCopy32>
            <Eyebrow32>Báo cáo</Eyebrow32>
            <H2_32 id="h-bao-cao">Biết mã của quán mang về bao nhiêu&nbsp;khách</H2_32>
            <Lead32>
              Xem mã đã tặng, mã đã dùng, tiền đã chi, lọc theo ngày, hãng xe và khung giờ. Khu vực khách đến được gộp
              theo&nbsp;quận.
            </Lead32>
            <div className="flex items-center gap-3.5">
              <Tile32 size={56} radius={16} tone="surface">
                <Object3DImg name="lock" size={40} />
              </Tile32>
              <p className="text-base font-bold leading-[22px]">Bạn thấy số liệu tổng, không thấy ai nhận&nbsp;mã.</p>
            </div>
          </SplitCopy32>
        </Split32>
      </Wrap>
    </Section32>
  );
}
