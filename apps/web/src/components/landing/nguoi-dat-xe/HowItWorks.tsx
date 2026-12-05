import { brand, POINTS_RULES } from "@frego/core";
import { Object3DImg } from "@/components/web/AppPublic";
import { Wrap } from "@/components/landing/ui";
import {
  Chip32,
  HERO_SURFACE,
  Section32,
  SectionHead32,
  Steps32,
  T32,
  Tile32,
  type Step32,
} from "@/components/landing/v32";

const STEPS: Step32[] = [
  { art: { obj: "pin" }, title: "Nhập điểm đến", body: <>Gõ nơi bạn muốn tới hoặc chọn trên bản&nbsp;đồ.</> },
  {
    art: { obj: "coupon" },
    title: "Gắn voucher",
    body: `${brand.name} gắn sẵn mã giảm nhiều nhất cho từng hãng và loại xe. Bạn đổi được.`,
  },
  {
    art: { obj: "cheaper" },
    title: "So giá sau voucher",
    body: <>Giá bạn thấy đã trừ mã. Hãng rẻ nhất có nhãn “Rẻ&nbsp;nhất”.</>,
  },
  {
    art: { veh: "bike-other" },
    title: "Mở app hãng kèm mã",
    body: <>Grab mở sẵn điểm đến. Với Be, Green SM, {brand.name} chép sẵn địa chỉ để bạn&nbsp;dán.</>,
  },
];

/** `#cach-dung`: bốn bước + thẻ tím "Sau chuyến" (`.after.hero`). */
export function HowItWorks() {
  return (
    <Section32 id="cach-dung" labelledBy="h-cach-dung">
      <Wrap className="flex flex-col gap-12">
        <SectionHead32
          eyebrow="Cách dùng"
          id="h-cach-dung"
          title="Bốn bước trước mỗi chuyến"
          lead={
            <>
              {brand.name} không đặt xe thay bạn. {brand.name} tìm mã, trừ sẵn vào giá, rồi mở app hãng cho&nbsp;bạn.
            </>
          }
        />
        <Steps32 items={STEPS} />
        <div
          className={`flex items-center gap-10 rounded-[28px] px-9 py-8 max-[860px]:flex-col max-[860px]:items-stretch max-[860px]:p-6 ${HERO_SURFACE}`}
        >
          <Tile32 size={88} radius={24} tone="on-hero">
            <Object3DImg name="bell" size={64} />
          </Tile32>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className={`${T32.label} text-app-on-hero`}>Sau chuyến</p>
            <h3 className="text-[22px] font-bold leading-[30px] tracking-[-0.015em]">Báo giá thật để nhận điểm</h3>
            <p className={`${T32.body} text-app-on-hero`}>
              {brand.name} nhắc bạn báo số tiền đã trả. Càng nhiều người báo, giá ước tính càng sát.
            </p>
          </div>
          {/* Thẻ thông báo minh hoạ: trang trí. ≤860px bỏ flex-basis 340 (cột dọc thì basis thành chiều cao);
              ≤420px chip "+10 điểm" xuống dòng, thẳng hàng với chữ, để chữ không bị ép còn ~50px. */}
          <div
            aria-hidden="true"
            className="flex max-w-full flex-[0_0_340px] items-center gap-3 rounded-[20px] bg-app-surface px-4 py-3.5 text-app-ink max-[860px]:flex-none max-[420px]:flex-wrap"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- logo nhỏ, tĩnh; chạy tốt trong trình duyệt Zalo/Facebook */}
            <img
              src="/logos/frego.png"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="block size-9 flex-none rounded-[11px] bg-app-primary object-cover"
            />
            <span className="flex min-w-0 flex-1 flex-col max-[420px]:min-w-[140px]">
              <span className="text-sm font-bold leading-5">Chuyến Be với mã {brand.welcomeCode} thế nào?</span>
              <span className={`${T32.sub} text-app-ink-2`}>Chạm để báo giá</span>
            </span>
            <Chip32 tone="brand" className="max-[420px]:ml-12">
              +{POINTS_RULES.tap} điểm
            </Chip32>
          </div>
        </div>
      </Wrap>
    </Section32>
  );
}
