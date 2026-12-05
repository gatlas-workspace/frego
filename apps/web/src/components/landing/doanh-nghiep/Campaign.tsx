import { brand, formatMeters, formatNumber, formatVnd, type ProviderId } from "@frego/core";
import { ProviderLogo } from "@/components/app/ProviderLogo";
import { Wrap } from "@/components/landing/ui";
import {
  DemoChip32,
  E0,
  E1,
  Eyebrow32,
  H2_32,
  Ic32,
  Lead32,
  Price32,
  Section32,
  Split32,
  SplitArt32,
  SplitCopy32,
  T32,
} from "@/components/landing/v32";

/** Một lựa chọn trong chiến dịch mẫu (`.fchip`, `.fchip.on`). Chỉ là hình minh hoạ, không bấm được. */
type Opt = { label: string; on?: boolean; provider?: ProviderId };

const GROUPS: { label: string; opts: Opt[] }[] = [
  {
    label: "Mức giảm mỗi mã",
    opts: [
      { label: formatVnd(10000) },
      { label: formatVnd(15000) },
      { label: formatVnd(20000), on: true },
      { label: formatVnd(30000) },
    ],
  },
  {
    label: "Vùng quanh quán",
    opts: [
      { label: formatMeters(300) },
      { label: formatMeters(500), on: true },
      { label: formatMeters(800) },
      { label: formatMeters(1000) },
    ],
  },
  {
    label: "Hãng và loại xe",
    opts: [
      { label: "Grab", on: true, provider: "grab" },
      { label: "Be", on: true, provider: "be" },
      { label: "Green SM", provider: "gsm" },
      { label: "Xe máy", on: true },
      { label: "Ô tô 4 chỗ", on: true },
      { label: "Ô tô 7 chỗ" },
    ],
  },
  { label: "Khung giờ", opts: [{ label: "Giờ mở cửa", on: true }, { label: "Giờ riêng" }] },
];

const FCHIP =
  "inline-flex min-h-11 flex-none items-center gap-1.5 whitespace-nowrap rounded-[22px] border px-3.5 text-sm font-semibold leading-5";

/** Mục "Kiểm soát": chữ trái, thẻ chiến dịch mẫu phải (nền app-bg). */
export function BizCampaign() {
  return (
    <Section32 labelledBy="h-kiem-soat" bg="bg">
      <Wrap>
        <Split32>
          <SplitCopy32>
            <Eyebrow32>Kiểm soát</Eyebrow32>
            <H2_32 id="h-kiem-soat">Theo vùng, giờ và ngân sách của&nbsp;bạn</H2_32>
            <Lead32>
              Mỗi chiến dịch bạn tự chọn mức giảm, vùng quanh quán, hãng, loại xe và khung giờ. Đặt ngân sách tối đa, tạm
              dừng bất cứ lúc&nbsp;nào.
            </Lead32>
            <div className={`flex items-start gap-3 rounded-[20px] px-[18px] py-4 ${E0}`}>
              <span className="flex size-7 flex-none items-center justify-center rounded-full bg-app-primary-soft text-app-primary">
                <Ic32 name="info" size={16} />
              </span>
              <p className={`${T32.body} text-app-ink-2`}>
                Đổi ngân sách không cần duyệt lại. Đổi hãng, mức giảm, vùng, ảnh hoặc địa chỉ quán thì {brand.name} duyệt
                lại.
              </p>
            </div>
          </SplitCopy32>
          <SplitArt32>
            <div className={`relative flex flex-col gap-[22px] rounded-[28px] p-7 ${E1}`}>
              <div className="flex items-center justify-between gap-3">
                <p className={T32.screen}>Chiến dịch mẫu</p>
                <DemoChip32 />
              </div>
              {GROUPS.map((g) => (
                <div key={g.label} className="flex flex-col gap-2.5">
                  <p className={`${T32.label} text-app-muted`}>{g.label}</p>
                  <div className="flex flex-wrap gap-2">
                    {g.opts.map((o) => (
                      <span
                        key={o.label}
                        className={`${FCHIP} ${
                          o.on ? "border-app-ink bg-app-ink text-white" : "border-app-line bg-app-surface text-app-ink"
                        }`}
                      >
                        {o.provider && <ProviderLogo provider={o.provider} size={20} className="rounded-md" />}
                        {o.label}
                        {o.on && <span className="sr-only">, đang chọn</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
                <div className={`flex flex-col gap-0.5 rounded-2xl px-3.5 py-3 ${E0}`}>
                  <span className={`${T32.label} text-app-muted`}>Ngân sách tối đa</span>
                  <Price32 amount={2000000} size="row" />
                </div>
                <div className={`flex flex-col gap-0.5 rounded-2xl px-3.5 py-3 ${E0}`}>
                  <span className={`${T32.label} text-app-muted`}>Số mã tối đa mỗi ngày</span>
                  <span className="text-[17px] font-extrabold leading-[22px] tracking-[-0.01em] tabular-nums">
                    {formatNumber(30)} mã
                  </span>
                </div>
              </div>
            </div>
          </SplitArt32>
        </Split32>
      </Wrap>
    </Section32>
  );
}
