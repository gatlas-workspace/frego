import { brand, formatVndApproxLabel, formatVndSpoken } from "@frego/core";
import { ProviderLogo } from "@/components/app/ProviderLogo";
import { Object3DImg } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import {
  Chip32,
  E1,
  HeroCopy32,
  Ic32,
  Price32,
  Section32,
  SectionHead32,
  T32,
  Ticket32,
  Tile32,
} from "@/components/landing/v32";
import { Device, DeviceStage, StageFloat } from "./DeviceStage";

/**
 * `.ma-cards`: một cột cách 14px; mỗi thẻ là lưới (icon | chữ), icon chiếm 2 hàng, căn giữa dọc.
 * ≤640px trở lại cột dọc (icon trên, chữ dưới) như thẻ `.three` cũ.
 */
const CARD = `grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-[18px] gap-y-1 rounded-3xl px-[22px] py-5 max-[640px]:flex max-[640px]:flex-col max-[640px]:gap-3.5 ${E1}`;
const CARD_ICON = "row-span-2 self-center max-[640px]:self-start";

const COMMITMENTS = [
  "Ghi nguồn và giờ kiểm tra",
  `${brand.autoHideReportThreshold} lượt báo lỗi trong 24 giờ thì mã tự ẩn`,
  "Không lưu số thẻ, mật khẩu",
];

// Nhãn đọc cho cả máy (bảng: role="img" + aria-label), khớp nội dung ảnh `man-so-gia.webp`.
const SO_GIA_LABEL =
  `Màn So giá sau voucher của ${brand.name}, minh hoạ: tuyến Landmark 81 tới Chợ Bến Thành, xe máy. ` +
  `Be ${formatVndApproxLabel(7000)} sau khi trừ ${formatVndSpoken(brand.welcomeAmount)} mã ${brand.welcomeCode}, rẻ nhất. ` +
  `Grab ${formatVndApproxLabel(21000)} sau khi trừ ${formatVndSpoken(10000)} mã của Quán bún Ngõ Nhỏ. ` +
  "Green SM tự giảm 25%, chưa có giá khu này.";

/** `#ma` (bảng bản 06/12/2026, `.hero-grid.cd-grid`): máy So giá nghiêng bên trái, chữ + ba nguồn mã + dải cam kết bên phải. */
export function CodeSources() {
  return (
    <Section32 id="ma" labelledBy="h-ma" bg="bg">
      <Wrap>
        <div className="flex flex-row-reverse items-center justify-between gap-14 max-[1100px]:flex-col max-[1100px]:items-stretch">
          <HeroCopy32>
            <SectionHead32
              eyebrow="Nguồn mã"
              id="h-ma"
              title="Chỉ hiện mã bạn dùng được"
              className="max-w-[600px]"
              lead={
                <>
                  Mỗi hãng dùng {brand.maxCodesPerProviderPerTrip} mã mỗi chuyến. {brand.name} chọn mã giảm nhiều nhất
                  cho hãng và loại xe bạn&nbsp;chọn.
                </>
              }
            />
            <div className="grid grid-cols-1 gap-3.5">
              <div className={CARD}>
                <span aria-hidden="true" className={`${CARD_ICON} flex h-16 items-center gap-2`}>
                  <ProviderLogo provider="grab" size={44} className="rounded-[14px]" />
                  <ProviderLogo provider="be" size={44} className="rounded-[14px]" />
                  <ProviderLogo provider="gsm" size={44} className="rounded-[14px]" />
                </span>
                <h3 className={T32.sec}>Mã của hãng</h3>
                <p className={`${T32.body} text-app-ink-2`}>
                  Mã công khai của Grab, Be, Green SM. Mỗi mã ghi nguồn và giờ kiểm&nbsp;tra.
                </p>
              </div>
              <div className={CARD}>
                <Tile32 size={64} tone="deal" className={CARD_ICON}>
                  <Object3DImg name="cafe" size={48} />
                </Tile32>
                <h3 className={T32.sec}>Quà của quán gần điểm đến</h3>
                <p className={`${T32.body} text-app-ink-2`}>
                  Điểm đến gần quán tài trợ, đúng khung giờ, thì mã của quán tự&nbsp;hiện.
                </p>
              </div>
              <div className={CARD}>
                <Tile32 size={64} tone="brand" className={CARD_ICON}>
                  <Object3DImg name="wallet" size={48} />
                </Tile32>
                <h3 className={T32.sec}>Mã theo thẻ, ví</h3>
                <p className={`${T32.body} text-app-ink-2`}>
                  Chọn ngân hàng, ví bạn dùng để lọc mã. {brand.name} chỉ lưu tên ngân hàng, loại thẻ, tên&nbsp;ví.
                </p>
              </div>
            </div>
            {/* Như CheckChips32 nhưng ≤640px cho chữ xuống dòng: chip dài nhất (~300px) tràn ở màn 320px. */}
            <ul aria-label="Cam kết về mã" className="flex flex-wrap gap-2.5">
              {COMMITMENTS.map((item) => (
                <Chip32
                  key={item}
                  as="li"
                  tone="good"
                  size="xl"
                  className="max-[640px]:h-auto max-[640px]:min-h-9 max-[640px]:max-w-full max-[640px]:whitespace-normal max-[640px]:py-2"
                >
                  <Ic32 name="check" size={16} />
                  {item}
                </Chip32>
              ))}
            </ul>
          </HeroCopy32>
          <DeviceStage>
            <Device src="/landing/man-so-gia.webp" label={SO_GIA_LABEL} tilt />
            <StageFloat
              corner="tr"
              className="-right-9 top-[118px] flex rotate-3 items-center gap-3 rounded-[20px] py-3.5 pl-3.5 pr-[18px]"
            >
              <Tile32 size={44} radius={14} tone="deal">
                <Object3DImg name="coupon" size={34} />
              </Tile32>
              <span className="flex flex-col gap-px">
                <span className={`${T32.sub} font-semibold text-app-muted`}>Đã trừ mã {brand.welcomeCode}</span>
                <Price32 amount={brand.welcomeAmount} discount size="card" className="text-app-deal-ink" />
              </span>
            </StageFloat>
            {/* Bảng: vé nổi không có khía (`.tk-n`), vì nền sau vé là khối tím. */}
            <StageFloat corner="bl" surface={false} className="-left-4 top-[452px] w-[340px] -rotate-3">
              <Ticket32 stub="brand" art="gift" amount={brand.welcomeAmount} stubLabel={brand.name} notchClassName="hidden">
                <p className={`${T32.sub} text-app-ink-2`}>Dùng cho Be xe máy</p>
                <p className={T32.card}>Quà chào mừng {brand.welcomeCode}</p>
                <p className={`${T32.sub} text-app-ink-2`}>
                  Đăng nhập lần đầu để nhận. {brand.welcomeQuota} suất, hết suất thì&nbsp;dừng.
                </p>
              </Ticket32>
            </StageFloat>
          </DeviceStage>
        </div>
      </Wrap>
    </Section32>
  );
}
