import { brand } from "@frego/core";
import { BUSINESS_REGISTER_HREF } from "@/components/landing/SiteHeader";
import { Wrap } from "@/components/landing/ui";
import { Btn32, CheckRows32, CtaRow32, E1, Section32, SectionHead32, T32 } from "@/components/landing/v32";

const REG_STEPS: { title: string; body: string }[] = [
  { title: "Doanh nghiệp", body: "Tên trên giấy phép, ngành, người liên hệ." },
  { title: "Cửa hàng", body: "Tên hiển thị, địa chỉ và ghim trên bản đồ. Vùng tặng mã tính từ ghim." },
  { title: "Giấy tờ", body: "Giấy phép kinh doanh (PDF hoặc ảnh) và ảnh mặt tiền thấy rõ biển hiệu." },
  { title: "Liên hệ", body: `Số điện thoại, email để ${brand.name} gọi xác nhận nếu cần.` },
];

/** Mục "Đăng ký": 4 bước hồ sơ (`.reg-row`) + "Sau khi gửi hồ sơ" và nút `.btn-2`. 2 cột → 1 cột ở ≤1100px. */
export function BizRegister() {
  return (
    <Section32 labelledBy="h-dang-ky">
      <Wrap className="flex flex-col gap-10">
        <SectionHead32 eyebrow="Đăng ký" id="h-dang-ky" title={`Bắt đầu trong ${REG_STEPS.length} bước`} />
        <div className="grid grid-cols-2 items-center gap-14 max-[1100px]:grid-cols-1 max-[1100px]:gap-8">
          <ol className={`flex flex-col rounded-[28px] px-7 py-3 ${E1}`}>
            {REG_STEPS.map((s, i) => (
              <li
                key={s.title}
                className="flex min-h-[88px] items-center gap-4 border-b border-lp-hairline py-4 last:border-b-0"
              >
                <span className="flex size-10 flex-none items-center justify-center rounded-full bg-app-primary-soft text-base font-extrabold text-app-primary">
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className={T32.sec}>{s.title}</span>
                  <span className={`${T32.sub} text-app-ink-2`}>{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col justify-center gap-5">
            <h3 className="text-2xl font-bold leading-8 tracking-[-0.015em]">Sau khi gửi hồ sơ</h3>
            <CheckRows32
              items={[
                <>{brand.name} duyệt trong 1 ngày làm&nbsp;việc.</>,
                <>Nạp ví bằng mã QR chuyển&nbsp;khoản.</>,
                <>Tạo chiến dịch đầu tiên, {brand.name} duyệt rồi mã bắt đầu đến tay&nbsp;khách.</>,
              ]}
            />
            <CtaRow32>
              <Btn32 href={BUSINESS_REGISTER_HREF} variant="soft" size="lg" arrow>
                Bắt đầu đăng ký
              </Btn32>
            </CtaRow32>
          </div>
        </div>
      </Wrap>
    </Section32>
  );
}
