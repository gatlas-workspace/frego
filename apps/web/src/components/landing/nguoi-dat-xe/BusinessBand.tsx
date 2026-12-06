import { Object3DImg } from "@/components/web/AppPublic";
import { LANDING_HOME } from "@/components/landing/SiteHeader";
import { Wrap } from "@/components/landing/ui";
import { Btn32, Section32, T32, Tile32 } from "@/components/landing/v32";

/** Dải mời doanh nghiệp (`.biz`, nền cam nhạt), bỏ lề dưới như bảng. */
export function BusinessBand() {
  return (
    <Section32 labelledBy="h-biz" flushBottom>
      <Wrap>
        <div className="flex items-center gap-8 rounded-[28px] bg-app-deal px-10 py-8 max-[860px]:flex-col max-[860px]:items-start max-[860px]:px-6 max-[860px]:py-7">
          <Tile32 size={96} radius={28} tone="surface">
            <Object3DImg name="shop" size={72} />
          </Tile32>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h2 id="h-biz" className="text-2xl font-bold leading-8 tracking-[-0.015em]">
              Bạn có quán ở TP.HCM?
            </h2>
            <p className={`${T32.body} text-app-ink-2`}>
              Tặng mã giảm tiền xe cho khách đặt xe tới gần quán. Chỉ trả khi khách mở app hãng kèm mã của&nbsp;quán.
            </p>
          </div>
          {/* ≤640px: nút rộng hết hàng, cho chữ xuống dòng (320px không đủ chỗ cho cả dòng). */}
          <Btn32
            href={LANDING_HOME["doanh-nghiep"]}
            variant="outline"
            arrow
            className="max-[640px]:w-full max-[640px]:whitespace-normal max-[640px]:text-center"
          >
            Xem trang Doanh nghiệp
          </Btn32>
        </div>
      </Wrap>
    </Section32>
  );
}
