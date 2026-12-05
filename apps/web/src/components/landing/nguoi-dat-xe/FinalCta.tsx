import { brand, formatVnd } from "@frego/core";
import { Wrap } from "@/components/landing/ui";
import { FinalCta32 } from "@/components/landing/v32";

/** `#dung-ngay`: khối tím cuối trang (`.final.hero`). Bảng đặt lề inline `0 0 112px`, không đổi theo màn hình. */
export function FinalCta() {
  return (
    <section id="dung-ngay" aria-labelledby="h-final" className="pb-28">
      <Wrap>
        <FinalCta32
          title={<>Chuyến tới, gắn voucher trước khi&nbsp;đặt.</>}
          lead={
            <>
              Đăng nhập lần đầu để nhận {brand.welcomeCode} giảm {formatVnd(brand.welcomeAmount)}, dành cho{" "}
              {brand.welcomeQuota} người đầu&nbsp;tiên.
            </>
          }
          cta={{ href: brand.web.appUrl, label: "Dùng ngay, miễn phí" }}
          note={<>App iOS, Android: sắp có. Trên điện thoại, thêm vào màn hình chính để mở nhanh như&nbsp;app.</>}
          art="gift"
        />
      </Wrap>
    </section>
  );
}
