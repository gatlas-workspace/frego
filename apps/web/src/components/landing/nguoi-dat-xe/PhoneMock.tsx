import {
  brand,
  formatDiscount,
  formatKm,
  formatVndApproxLabel,
  formatVndSpoken,
  POINTS_RULES,
  type ProviderId,
} from "@frego/core";
import { ProviderLogo } from "@/components/app/ProviderLogo";
import { Chip32, DemoChip32, E0, Price32, T32, Vehicle32, type Vehicle32Name } from "@/components/landing/v32";

// Bảng: `.sel-on` / `.sel-off` (ô đang chọn / chưa chọn).
const SEL_ON = "border-2 border-app-primary bg-app-primary-soft";
const SEL_OFF = "border-2 border-app-line bg-app-surface";

const VEHICLES: { name: Vehicle32Name; label: string; on: boolean }[] = [
  { name: "bike-other", label: "Xe máy", on: true },
  { name: "car-other", label: "Ô tô 4 chỗ", on: false },
  { name: "suv-other", label: "Ô tô 7 chỗ", on: false },
];

/** `.vt`: ô xe 64 × 62 có logo hãng ở góc (trang trí). */
function VehicleBadge({ provider, vehicle }: { provider: ProviderId; vehicle: Vehicle32Name }) {
  return (
    <span aria-hidden="true" className="relative h-[62px] w-16 flex-none">
      <span className="absolute bottom-0 left-1.5 right-0 top-1.5 flex items-center justify-center rounded-2xl border border-app-line bg-app-surface shadow-lp-vt">
        <Vehicle32 name={vehicle} size={44} />
      </span>
      <ProviderLogo
        provider={provider}
        size={24}
        className="absolute left-0 top-0 rounded-lg border-2 border-app-surface shadow-lp-vt-logo"
      />
    </span>
  );
}

const ROW = "flex min-h-[76px] items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-3.5";

// Nhãn đọc cho cả hình (bảng: role="img" + aria-label).
const PHONE_LABEL =
  `Màn So giá sau voucher của ${brand.name}, minh hoạ: tuyến Landmark 81 tới Chợ Bến Thành, xe máy. ` +
  `Be ${formatVndApproxLabel(7000)} sau khi trừ ${formatVndSpoken(brand.welcomeAmount)} mã ${brand.welcomeCode}, rẻ nhất. ` +
  `Grab ${formatVndApproxLabel(21000)} sau khi trừ ${formatVndSpoken(10000)} mã của Quán bún Ngõ Nhỏ. ` +
  "Green SM tự giảm 25%, chưa có giá khu này.";

/**
 * Điện thoại minh hoạ màn "So giá sau voucher" ở hero (bảng: `.phone`, rộng 380).
 * ≤640px thu 0,86, kéo lề dưới −110 như bảng; ≤366px thu 0,73 (−190) để vừa màn 320px. Khối vẫn rộng 380, căn giữa nên thu đều hai bên.
 */
export function PhoneMock() {
  return (
    <div
      role="img"
      aria-label={PHONE_LABEL}
      className="relative w-[380px] flex-none rounded-[44px] bg-app-surface p-2.5 shadow-lp-phone max-[640px]:-mb-[110px] max-[640px]:origin-top max-[640px]:[transform:scale(.86)] max-[366px]:-mb-[190px] max-[366px]:[transform:scale(.73)]"
    >
      <div className="flex flex-col overflow-hidden rounded-[34px] bg-app-bg">
        <div className="flex flex-col gap-3 bg-app-surface px-[18px] pb-3.5 pt-[22px]">
          <div className="flex items-center justify-between">
            <p className={T32.screen}>So giá sau voucher</p>
            <DemoChip32 />
          </div>
          <div className={`flex items-stretch gap-2.5 rounded-2xl px-3 py-2.5 ${E0}`}>
            <span aria-hidden="true" className="flex w-3 flex-none flex-col items-center py-[5px]">
              <span className="size-2.5 rounded-[5px] border-[2.5px] border-app-primary" />
              <span className="my-[3px] w-0.5 flex-1 bg-lp-dash-v" />
              <span className="size-2.5 rounded-[3px] bg-app-primary" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[15px] font-semibold leading-[22px]">Landmark 81</span>
              <span className={T32.card}>Chợ Bến Thành</span>
            </span>
            <span className={`${T32.sub} self-end whitespace-nowrap text-app-ink-2`}>{formatKm(5.8)} · ~20 phút</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {VEHICLES.map((v) => (
              <span
                key={v.name}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-0.5 rounded-2xl ${v.on ? SEL_ON : SEL_OFF}`}
              >
                <Vehicle32 name={v.name} size={40} />
                <span className={`${T32.label} text-app-ink`}>{v.label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 px-3.5 pt-3.5">
          <div className={`${ROW} ${SEL_ON}`}>
            <VehicleBadge provider="be" vehicle="bike-be" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-center gap-1.5">
                <span className={T32.card}>Be</span>
                <Chip32 tone="good" size="sm">
                  Rẻ nhất
                </Chip32>
              </span>
              <span className={`${T32.sub} text-app-ink-2`}>{brand.welcomeCode}</span>
            </span>
            <span className="flex flex-none flex-col items-end gap-1">
              <Price32 amount={7000} approx size="card" />
              <Chip32 tone="deal" size="sm-tight">
                {formatDiscount(brand.welcomeAmount)}
              </Chip32>
            </span>
          </div>

          <div className={`${ROW} ${SEL_OFF}`}>
            <VehicleBadge provider="grab" vehicle="bike-grab" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={T32.card}>Grab</span>
              <span className={`${T32.sub} text-app-ink-2`}>Quán bún Ngõ Nhỏ</span>
            </span>
            <span className="flex flex-none flex-col items-end gap-1">
              <Price32 amount={21000} approx size="row" />
              <Chip32 tone="deal" size="sm-tight">
                {formatDiscount(10000)}
              </Chip32>
            </span>
          </div>

          <div className={`${ROW} border-2 border-dashed border-lp-dash bg-app-surface`}>
            <VehicleBadge provider="gsm" vehicle="bike-gsm" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={T32.card}>Green SM</span>
              <span className={`${T32.sub} text-app-ink-2`}>Tự giảm 25%, không cần mã</span>
            </span>
            <Chip32 tone="brand" size="sm">
              Báo giá ×{POINTS_RULES.noDataMultiplier}
            </Chip32>
          </div>

          <p className={`${T32.sub} px-1 pb-[18px] pt-0.5 text-app-muted`}>
            Giá là ước tính sau voucher; giá cuối cùng do app hãng hiển&nbsp;thị.
          </p>
        </div>
      </div>
    </div>
  );
}
