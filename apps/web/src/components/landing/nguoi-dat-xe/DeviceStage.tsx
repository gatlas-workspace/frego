import { E1 } from "@/components/landing/v32";

/**
 * `.hero-art` bản 06/12/2026: khối tím 540 × 600 bo 40, hai vòng tròn trang trí (`.stage-bg`).
 * ≤1100px rộng hết (tối đa 540), cách chữ 24px; ≤640px cao 560 và chừa 96px dưới cho thẻ nổi tụt xuống.
 */
export function DeviceStage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-[600px] flex-[0_0_540px] rounded-[40px] bg-app-primary max-[1100px]:mx-auto max-[1100px]:mt-6 max-[1100px]:w-full max-[1100px]:max-w-[540px] max-[1100px]:flex-none max-[640px]:mb-24 max-[640px]:h-[560px]">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[40px]">
        <svg
          viewBox="0 0 540 600"
          preserveAspectRatio="xMaxYMin slice"
          className="absolute left-0 top-0 block h-full w-full"
        >
          <circle cx="520" cy="40" r="170" className="fill-app-glow" />
          <circle cx="40" cy="600" r="150" className="fill-app-glow-2" />
        </svg>
      </div>
      {children}
    </div>
  );
}

/**
 * Điện thoại `.dev` (thân app-ink 324 × 678, màn 304 × 658 bo 44, tai thỏ), nhô 26px trên đầu khối tím.
 * Màn là ảnh chụp từ bảng V32-Landing (`public/landing/`), cả máy đọc bằng `label` (role="img").
 * `tilt`: đặt nghiêng góc 3/4 (`.dev-tilt`), cạnh máy dày hiện bằng bóng lệch trái. ≤640px thu 0,9 từ mép trên.
 */
export function Device({
  src,
  label,
  tilt = false,
  priority = false,
}: {
  src: string;
  label: string;
  tilt?: boolean;
  /** Ảnh ở màn hình đầu: tải ngay, ưu tiên cao. */
  priority?: boolean;
}) {
  return (
    <div
      className={`absolute left-1/2 -top-[26px] -ml-[162px] ${
        tilt ? "origin-[50%_40%] [transform:perspective(2000px)_rotateY(18deg)_rotateX(8deg)_rotateZ(-5deg)]" : ""
      }`}
    >
      <div
        role="img"
        aria-label={label}
        className={`relative h-[678px] w-[324px] rounded-[54px] bg-app-ink p-2.5 max-[640px]:origin-top max-[640px]:scale-[.9] ${
          tilt ? "shadow-lp-dev-tilt" : "shadow-lp-dev"
        }`}
      >
        <div aria-hidden="true" className="relative h-[658px] w-[304px] overflow-hidden rounded-[44px] bg-app-bg">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh; chạy tốt trong trình duyệt Zalo/Facebook */}
          <img
            src={src}
            alt=""
            width={304}
            height={658}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className="block h-full w-full"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-5 z-[9] -ml-12 h-[26px] w-24 rounded-[13px] bg-app-ink"
        />
      </div>
    </div>
  );
}

/**
 * Thẻ nổi trang trí (`.float.e1`, aria-hidden). `corner`:
 * - `tr` (góc trên phải): ẩn ở ≤640px;
 * - `bl` (góc dưới trái): ≤640px tụt xuống giữa đáy khối tím, rộng 300, nghiêng −2°.
 * Vị trí, cỡ và góc nghiêng ở máy tính truyền qua `className` (giá trị của bảng).
 * `surface={false}`: con tự có nền, viền, bóng (vd. `Ticket32`), khung ngoài chỉ lo vị trí.
 * Lắc lư nhẹ (`animate-lp-sway`, thẻ dưới lệch nhịp); tắt khi người dùng chọn giảm chuyển động.
 */
export function StageFloat({
  corner,
  surface = true,
  className,
  children,
}: {
  corner: "tr" | "bl";
  surface?: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const mobile =
    corner === "tr"
      ? "max-[640px]:hidden"
      : "max-[640px]:left-1/2 max-[640px]:top-auto max-[640px]:-bottom-[84px] max-[640px]:w-[300px] max-[640px]:-translate-x-1/2 max-[640px]:-rotate-2";
  const sway = corner === "tr" ? "motion-safe:animate-lp-sway" : "motion-safe:animate-lp-sway-2";
  return (
    <div aria-hidden="true" className={`absolute z-[2] ${surface ? E1 : ""} ${sway} ${className} ${mobile}`}>
      {children}
    </div>
  );
}
