import { brand } from "@frego/core";
import { ProviderLogo } from "@/components/app/ProviderLogo";
import { Object3DImg } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import { Chip32, E1, Ic32, Section32, SectionHead32, T32, Tile32 } from "@/components/landing/v32";

const CARD = `flex flex-col gap-3.5 rounded-3xl p-7 ${E1}`;

const COMMITMENTS = [
  "Ghi nguồn và giờ kiểm tra",
  `${brand.autoHideReportThreshold} lượt báo lỗi trong 24 giờ thì mã tự ẩn`,
  "Không lưu số thẻ, mật khẩu",
];

/** `#ma`: ba nguồn mã (`.three`) + dải cam kết có dấu tích. */
export function CodeSources() {
  return (
    <Section32 id="ma" labelledBy="h-ma" bg="bg">
      <Wrap className="flex flex-col gap-12">
        <SectionHead32
          eyebrow="Nguồn mã"
          id="h-ma"
          title="Chỉ hiện mã bạn dùng được"
          lead={
            <>
              Mỗi hãng dùng {brand.maxCodesPerProviderPerTrip} mã mỗi chuyến. {brand.name} chọn mã giảm nhiều nhất cho
              hãng và loại xe bạn&nbsp;chọn.
            </>
          }
        />
        <div className="grid grid-cols-3 gap-5 max-[860px]:grid-cols-1">
          <div className={CARD}>
            <span aria-hidden="true" className="flex h-16 items-center gap-2">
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
            <Tile32 size={64} tone="deal">
              <Object3DImg name="cafe" size={48} />
            </Tile32>
            <h3 className={T32.sec}>Quà của quán gần điểm đến</h3>
            <p className={`${T32.body} text-app-ink-2`}>
              Điểm đến gần quán tài trợ, đúng khung giờ, thì mã của quán tự&nbsp;hiện.
            </p>
          </div>
          <div className={CARD}>
            <Tile32 size={64} tone="brand">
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
      </Wrap>
    </Section32>
  );
}
