import Link from "next/link";
import { brand, formatDiscount, formatVnd, formatVndApprox } from "@frego/core";
import { Object3DImg, type Object3DName } from "@/components/web/AppPublic";

/**
 * Khối dựng dùng chung của landing v3.2 (V32-Landing.dc.html, V32-LandingDoanhNghiep.dc.html).
 * Mỗi khối ghi tên lớp tương ứng trong helmet của bảng. Mốc co giãn của bảng: ≤1100px, ≤860px, ≤640px (DN thêm ≤420px).
 * Token màu/bóng/nền chuyển màu: khối "LANDING v3.2" cuối globals.css (lp-*). Server Component, không cần JS.
 */

/* ---------- Chữ ---------- */

/** Lớp chữ của bảng (`.lp-h1`, `.lp-h2`, `.t-*`, `.p-*`). Không kèm màu chữ, trừ `eyebrow`. */
export const T32 = {
  /** `.lp-h1`: 64/72 (38/46 trên điện thoại). */
  h1: "text-[64px] leading-[72px] font-extrabold tracking-[-0.025em] max-[640px]:text-[38px] max-[640px]:leading-[46px]",
  /** `.lp-h2`: 40/48 (30/38 trên điện thoại). */
  h2: "text-[40px] leading-[48px] font-bold tracking-[-0.02em] max-[640px]:text-[30px] max-[640px]:leading-[38px]",
  /** `.lp-lead`: 19/30 (17/27 trên điện thoại). */
  lead: "text-[19px] leading-[30px] max-[640px]:text-[17px] max-[640px]:leading-[27px]",
  /** `.eyebrow`: 14/20 đậm, tím (không viết hoa). */
  eyebrow: "text-sm leading-5 font-bold text-app-primary",
  screen: "text-xl leading-7 font-bold tracking-[-0.015em]",
  sec: "text-lg leading-6 font-bold tracking-[-0.01em]",
  card: "text-[15px] leading-[22px] font-bold",
  body: "text-[15px] leading-[22px]",
  sub: "text-[13px] leading-5",
  meta: "text-sm leading-5 font-semibold",
  /** `.t-meta` kèm font-weight:700 của bảng (link phụ). Không ghép `meta` với font-bold: font-semibold sẽ thắng. */
  metaBold: "text-sm leading-5 font-bold",
  label: "text-xs leading-4 font-semibold tracking-[0.01em]",
} as const;

/** `.e0`: nền trắng, viền app-line. */
export const E0 = "bg-app-surface border border-app-line";
/** `.e1`: nền trắng, viền mảnh, bóng nhẹ. */
export const E1 = "bg-app-surface border border-lp-hairline shadow-lp-e1";
/** `.hero`: khối tím chuyển màu, chữ trắng; `lp32-on-hero` đổi viền focus sang trắng. */
export const HERO_SURFACE = "lp32-on-hero bg-lp-hero text-white shadow-lp-hero";
/** `.sec`: 112px trên dưới (72px trên điện thoại). */
export const SEC32 = "py-28 max-[640px]:py-[72px]";

/* ---------- Liên kết ---------- */

/** `tel:` từ số hiển thị ("0327 878 987" → "tel:0327878987"). */
export function telHref32(phone: string = brand.company.hotline) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

/** Liên kết: đường dẫn trong trang web ("/…") dùng next/link (không tải trước), còn lại (#, http, tel, mailto) dùng <a>. */
export function Anchor32({
  href,
  className,
  ariaLabel,
  children,
}: {
  href: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link href={href} prefetch={false} aria-label={ariaLabel} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} aria-label={ariaLabel} className={className}>
      {children}
    </a>
  );
}

/* ---------- Icon nét (đúng nét vẽ của bảng, stroke 2) ---------- */

export type Ic32Name = "arrow" | "phone" | "mail" | "check" | "plus" | "menu" | "store" | "info";

const IC32: Record<Ic32Name, React.ReactNode> = {
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  store: (
    <>
      <path d="M3 9l1.5-5h15L21 9" />
      <path d="M4 9v11h16V9" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5" />
      <path d="M12 16h.01" />
    </>
  ),
};

/** Icon `.ic16/.ic20/.ic24` của bảng: luôn trang trí (aria-hidden), màu theo chữ. */
export function Ic32({ name, size = 20, className = "" }: { name: Ic32Name; size?: 16 | 20 | 24; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`block flex-none ${className}`}
    >
      {IC32[name]}
    </svg>
  );
}

/* ---------- Logo ---------- */

/** Ảnh logo Frego 36px bo 11 (không bóng như LogoMark cũ) + chữ "Fre" + "go" tím. Chữ aria-hidden: đặt tên ở liên kết bao ngoài. */
export function BrandLockup32({ size = 36 }: { size?: 32 | 36 }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- logo nhỏ, tĩnh; chạy tốt cả trong trình duyệt Zalo/Facebook */}
      <img
        src="/logos/frego.png"
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        className={`block flex-none bg-app-primary object-cover ${size === 36 ? "size-9 rounded-[11px]" : "size-8 rounded-[10px]"}`}
      />
      <span aria-hidden="true" className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] text-app-ink">
        {brand.logoParts[0]}
        <span className="text-app-primary">{brand.logoParts[1]}</span>
      </span>
    </>
  );
}

/* ---------- Bố cục ---------- */

/**
 * `<section class="sec">`: 112px trên dưới (72px trên điện thoại). `bg="bg"` → nền app-bg.
 * `flushBottom`: bỏ lề dưới (bảng: `style="padding-bottom:0"`). Bọc nội dung bằng `Wrap` của ./ui.
 */
export function Section32({
  id,
  labelledBy,
  bg = "white",
  flushBottom = false,
  className = "",
  children,
}: {
  id?: string;
  labelledBy: string;
  bg?: "white" | "bg";
  flushBottom?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const pad = flushBottom ? "pt-28 max-[640px]:pt-[72px]" : SEC32;
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${pad} ${bg === "bg" ? "bg-app-bg" : ""} ${className}`}>
      {children}
    </section>
  );
}

/** Đầu mục: eyebrow + h2 + đoạn dẫn, rộng tối đa 720px. */
export function SectionHead32({
  eyebrow,
  id,
  title,
  lead,
  className = "",
}: {
  eyebrow: string;
  /** id của h2 (dùng cho aria-labelledby của section). */
  id: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex max-w-[720px] flex-col gap-4 ${className}`}>
      <p className={T32.eyebrow}>{eyebrow}</p>
      <H2_32 id={id}>{title}</H2_32>
      {lead && <Lead32>{lead}</Lead32>}
    </div>
  );
}

/** `.eyebrow`. */
export function Eyebrow32({ children }: { children: React.ReactNode }) {
  return <p className={T32.eyebrow}>{children}</p>;
}

/** `.lp-h2` (màu chữ kế thừa: trên khối tím tự thành trắng). */
export function H2_32({ id, className = "", children }: { id: string; className?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className={`${T32.h2} ${className}`}>
      {children}
    </h2>
  );
}

/** `.lp-lead`: chữ phụ app-ink-2; `onHero` → app-on-hero. */
export function Lead32({
  onHero = false,
  className = "",
  children,
}: {
  onHero?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={`${T32.lead} ${onHero ? "text-app-on-hero" : "text-app-ink-2"} ${className}`}>{children}</p>;
}

/** `.hero-grid`: chữ trái, hình phải, cách 56px; ≤1100px xếp dọc. */
export function HeroGrid32({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-14 max-[1100px]:flex-col max-[1100px]:items-stretch">{children}</div>
  );
}

/** `.hero-copy`: cột chữ 600px, các khối cách 28px. */
export function HeroCopy32({ children }: { children: React.ReactNode }) {
  return <div className="flex min-w-0 flex-[0_1_600px] flex-col gap-7 max-[1100px]:flex-none">{children}</div>;
}

/** `.hero-art`: cột hình 520px, căn giữa; ≤1100px rộng hết. */
export function HeroArt32({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex flex-[0_0_520px] justify-center max-[1100px]:w-full max-[1100px]:flex-none">{children}</div>
  );
}

/** `.split` (+ `.flip`): chữ và hình hai cột cách 64px; ≤1100px xếp dọc, `flip` → hình nằm dưới chữ. Thứ tự con như bảng. */
export function Split32({ flip = false, children }: { flip?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`flex items-center justify-between gap-16 max-[1100px]:items-stretch ${
        flip ? "max-[1100px]:flex-col-reverse" : "max-[1100px]:flex-col"
      }`}
    >
      {children}
    </div>
  );
}

/** `.split-copy`: cột chữ 520px, các khối cách 24px. */
export function SplitCopy32({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-[0_1_520px] flex-col gap-6 max-[1100px]:w-full max-[1100px]:flex-none">{children}</div>
  );
}

/** `.split-art`: cột hình 600px. */
export function SplitArt32({ children }: { children: React.ReactNode }) {
  return <div className="min-w-0 flex-[0_1_600px] max-[1100px]:w-full max-[1100px]:flex-none">{children}</div>;
}

/** `.tile`: ô vuông bo góc chứa ảnh 3D. Cạnh và bo góc theo px (bảng ghi inline). */
export function Tile32({
  size,
  radius = 18,
  tone = "bg",
  className = "",
  children,
}: {
  size: number;
  radius?: number;
  /** bg app-bg · surface trắng · deal app-deal · brand app-primary-soft · on-hero trắng 14% · deal-tile lp-deal-tile */
  tone?: "bg" | "surface" | "deal" | "brand" | "on-hero" | "deal-tile";
  className?: string;
  children: React.ReactNode;
}) {
  const bg = {
    bg: "bg-app-bg",
    surface: "bg-app-surface",
    deal: "bg-app-deal",
    brand: "bg-app-primary-soft",
    "on-hero": "bg-app-on-primary-fill",
    "deal-tile": "bg-lp-deal-tile",
  }[tone];
  return (
    <span
      className={`flex flex-none items-center justify-center ${bg} ${className}`}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {children}
    </span>
  );
}

/* ---------- Ảnh xe (PNG 3D) ---------- */

export type Vehicle32Name = "bike-grab" | "bike-be" | "bike-gsm" | "bike-other" | "car-other" | "suv-other";

/** Dịch/thu ảnh để các loại xe cân nhau (giá trị inline của bảng). */
const VEHICLE_FIT: Record<Vehicle32Name, string> = {
  "bike-grab": "translateY(.4%) scale(.87)",
  "bike-be": "translateY(.4%) scale(.87)",
  "bike-gsm": "translateY(.4%) scale(.87)",
  "bike-other": "translateY(.4%) scale(.87)",
  "car-other": "translateY(4.9%) scale(1.12)",
  "suv-other": "translateY(1.6%) scale(1)",
};

/** Ảnh xe 3D (`/3d/veh-*.png`, gốc apps/mobile/assets/3d), trang trí. Kích thước qua `size` (px). */
export function Vehicle32({ name, size, className = "" }: { name: Vehicle32Name; size: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ; chạy tốt trong trình duyệt Zalo/Facebook
    <img
      src={`/3d/veh-${name}.png`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      draggable={false}
      className={`pointer-events-none block flex-none select-none ${className}`}
      style={{ width: size, height: size, transform: VEHICLE_FIT[name] }}
    />
  );
}

/* ---------- Chip ---------- */

export type Chip32Tone = "deal" | "good" | "brand" | "neu" | "on-hero";
export type Chip32Size = "sm" | "sm-tight" | "header" | "md" | "lg" | "xl";

const CHIP_TONE: Record<Chip32Tone, string> = {
  deal: "bg-app-deal text-app-deal-ink",
  good: "bg-app-good-soft text-app-good-ink",
  brand: "bg-app-primary-soft text-app-primary",
  neu: "bg-app-alt text-app-ink-2",
  "on-hero": "bg-lp-on-hero-chip text-white",
};

const CHIP_SIZE: Record<Chip32Size, string> = {
  /** cao 24, lề 10 */
  sm: "h-6 px-2.5 text-xs leading-4",
  /** cao 24, lề 8 (chip mức giảm trong hàng giá) */
  "sm-tight": "h-6 px-2 text-xs leading-4",
  /** cao 26 (chip "Doanh nghiệp" ở đầu trang) */
  header: "h-[26px] px-2.5 text-xs leading-4",
  /** cao 28, mặc định `.chip` */
  md: "h-7 px-2.5 text-xs leading-4",
  /** cao 32, chữ 13 (chip trên tiêu đề hero) */
  lg: "h-8 px-3.5 text-[13px] leading-4",
  /** cao 36, chữ 13 (dải cam kết có dấu tích) */
  xl: "h-9 px-3.5 text-[13px] leading-4",
};

/** `.chip` + `.c-deal/.c-good/.c-brand/.c-neu`; `on-hero` = chip trắng 16% trên khối tím. */
export function Chip32({
  tone = "neu",
  size = "md",
  as: Tag = "span",
  className = "",
  children,
}: {
  tone?: Chip32Tone;
  size?: Chip32Size;
  as?: "span" | "li" | "p";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag
      className={`inline-flex flex-none items-center gap-1 whitespace-nowrap rounded-[14px] font-semibold ${CHIP_SIZE[size]} ${CHIP_TONE[tone]} ${className}`}
    >
      {children}
    </Tag>
  );
}

/** Chip "Minh hoạ" / "Số liệu minh hoạ" / "Ví dụ" (c-neu; trên khối tím dùng `onHero`). */
export function DemoChip32({
  label = "Minh hoạ",
  onHero = false,
  className = "",
}: {
  label?: string;
  onHero?: boolean;
  className?: string;
}) {
  return (
    <Chip32 tone={onHero ? "on-hero" : "neu"} className={className}>
      {label}
    </Chip32>
  );
}

/** Dải chip xanh có dấu tích (cao 36): "Ghi nguồn và giờ kiểm tra"… */
export function CheckChips32({ label, items }: { label: string; items: React.ReactNode[] }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2.5">
      {items.map((item, i) => (
        <Chip32 key={i} as="li" tone="good" size="xl">
          <Ic32 name="check" size={16} />
          {item}
        </Chip32>
      ))}
    </ul>
  );
}

/** `.ok`: chấm tròn 28px nền xanh nhạt có dấu tích. */
export function CheckDot32() {
  return (
    <span className="flex size-7 flex-none items-center justify-center rounded-full bg-app-good-soft text-app-good-ink">
      <Ic32 name="check" size={16} />
    </span>
  );
}

/** Danh sách dòng có `.ok` + chữ `.t-body`, cách 14px. `className` cho khung ngoài (vd. thẻ `E0`). */
export function CheckRows32({ items, className = "" }: { items: React.ReactNode[]; className?: string }) {
  return (
    <ul className={`flex flex-col gap-3.5 ${className}`}>
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <CheckDot32 />
          <span className={T32.body}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Giá ---------- */

export type Price32Size = "hero" | "mid" | "card" | "row" | "stub";

const PRICE_SIZE: Record<Price32Size, { num: string; unit: string }> = {
  hero: { num: "text-[32px] leading-10 tracking-[-0.02em]", unit: "text-xl" },
  mid: { num: "text-[26px] leading-8 tracking-[-0.02em]", unit: "text-base" },
  card: { num: "text-xl leading-[26px] tracking-[-0.015em]", unit: "text-[13px]" },
  row: { num: "text-[17px] leading-[22px] tracking-[-0.01em]", unit: "text-xs" },
  stub: { num: "text-lg leading-6 tracking-[-0.015em] whitespace-nowrap", unit: "text-xs" },
};

/**
 * Số tiền kiểu `.p-hero/.p-mid/.p-card/.p-row` (cuống vé: `stub`), chữ "đ" nhỏ hơn như `.dd`.
 * Chuỗi lấy từ format.ts: `formatVnd`, `discount` → `formatDiscount` (dấu U+2212), `approx` → `formatVndApprox` ("~" như `.ap`).
 * Muốn cỡ chữ khác bảng (vd. 40/48) thì thêm `className` cỡ chữ cho số.
 */
export function Price32({
  amount,
  discount = false,
  approx = false,
  size = "card",
  className = "",
}: {
  amount: number;
  discount?: boolean;
  approx?: boolean;
  size?: Price32Size;
  className?: string;
}) {
  const text = approx ? formatVndApprox(amount) : discount ? formatDiscount(amount) : formatVnd(amount);
  const lead = approx ? text.slice(0, 1) : "";
  const num = text.slice(lead.length, -1);
  const unit = text.slice(-1);
  const s = PRICE_SIZE[size];
  return (
    <span className={`font-extrabold tabular-nums lining-nums ${s.num} ${className}`}>
      {lead && <span className="mr-[.04em] inline-block translate-y-[.06em] font-bold">{lead}</span>}
      {num}
      <span className={`ml-[.04em] font-bold tracking-normal ${s.unit}`}>{unit}</span>
    </span>
  );
}

/* ---------- Nút ---------- */

export type Btn32Variant = "primary" | "soft" | "outline" | "white";
export type Btn32Size = "sm" | "md" | "lg";

const BTN_BASE =
  "lp32-btn inline-flex items-center justify-center gap-2 whitespace-nowrap border-0 font-bold no-underline transition-[transform,background-color,color,box-shadow] duration-[180ms] ease-[cubic-bezier(.23,1,.32,1)] active:scale-[.97] active:duration-[120ms] motion-reduce:transition-none";

const BTN_SIZE: Record<Btn32Size, string> = {
  /** `.btn-sm`: cao 44, bo 14, chữ 14 */
  sm: "min-h-11 rounded-[14px] px-4 text-sm",
  /** `.btn`: cao 48, bo 16, chữ 15 */
  md: "min-h-12 rounded-app-block px-5 text-[15px]",
  /** `.btn-lg`: cao 56, chữ 16 */
  lg: "min-h-14 rounded-app-block px-7 text-base",
};

const BTN_VARIANT: Record<Btn32Variant, string> = {
  /** `.btn` tím đặc: mỗi trang tối đa MỘT nút này ở lớp chính. */
  primary: "bg-app-primary text-white hover:bg-app-primary-deep",
  /** `.btn-2`: nền tím nhạt, chữ tím. */
  soft: "bg-app-primary-soft text-app-primary hover:bg-app-on-primary-soft",
  /** `.btn-o`: nền trắng, viền tím 1,5px. */
  outline: "lp32-btn-o bg-app-surface text-app-primary shadow-lp-btn-o hover:text-app-primary-deep",
  /** `.btn-w`: nút trắng trên khối tím. */
  white: "bg-app-surface text-app-primary hover:text-app-primary-deep",
};

/** Lớp CSS của nút v3.2 (dùng khi cần `<a>`/`<span>` tự viết). Có lớp đánh dấu `lp32-btn` cho `CtaRow32`. */
export function btn32Class(variant: Btn32Variant = "primary", size: Btn32Size = "md") {
  return `${BTN_BASE} ${BTN_SIZE[size]} ${BTN_VARIANT[variant]}`;
}

/** Nút-liên kết v3.2 (`<a href>` thật). `arrow` → mũi tên sau chữ; `icon` → icon trước chữ. */
export function Btn32({
  href,
  variant = "primary",
  size = "md",
  arrow = false,
  icon,
  ariaLabel,
  className = "",
  children,
}: {
  href: string;
  variant?: Btn32Variant;
  size?: Btn32Size;
  arrow?: boolean;
  icon?: Ic32Name;
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Anchor32 href={href} ariaLabel={ariaLabel} className={`${btn32Class(variant, size)} ${className}`}>
      {icon && <Ic32 name={icon} size={20} />}
      {children}
      {arrow && <Ic32 name="arrow" size={20} />}
    </Anchor32>
  );
}

/**
 * `.cta-row`: hàng nút cách 12px, xuống dòng khi hẹp; ≤640px mọi nút `Btn32` rộng hết hàng (link chữ thì không),
 * lề ngang 20px và cho chữ xuống dòng để không tràn ở 320px.
 */
export function CtaRow32({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-3 max-[640px]:[&>.lp32-btn]:w-full max-[640px]:[&>.lp32-btn]:whitespace-normal max-[640px]:[&>.lp32-btn]:px-5 max-[640px]:[&>.lp32-btn]:text-center ${className}`}
    >
      {children}
    </div>
  );
}

/** Liên kết chữ tím đậm cao 44 có icon (gọi điện, gửi thư) — `.t-meta` màu tím. */
export function ContactLinks32({ email }: { email: string }) {
  const cls = `${T32.metaBold} flex min-h-11 items-center gap-2.5 text-app-primary hover:text-app-primary-deep`;
  return (
    <div className="flex flex-col gap-1">
      <a href={telHref32()} className={cls}>
        <Ic32 name="phone" size={20} />
        {brand.company.hotline}
      </a>
      <a href={`mailto:${email}`} className={cls}>
        <Ic32 name="mail" size={20} />
        {email}
      </a>
    </div>
  );
}

/* ---------- Vé voucher ---------- */

/**
 * `.tk.e1` + `.tk-stub` (`stub-brand` tím / `stub-deal` cam) + hai khía `.tk-n` + `.tk-body`.
 * Cuống: ảnh 3D, mức giảm (Price32 `stub`, dấu U+2212), nhãn nhỏ. Khía tô màu nền phía sau vé (mặc định app-bg).
 * `bodyLayout="row"`: thân vé xếp ngang (vé đổi điểm có nút "Đổi"); ≤374px cho phép xuống dòng.
 */
export function Ticket32({
  stub,
  art,
  artSize = 40,
  amount,
  stubLabel,
  bodyLayout = "column",
  notchClassName = "bg-app-bg",
  className = "",
  children,
}: {
  stub: "brand" | "deal";
  art: Object3DName;
  artSize?: number;
  /** Mức giảm dương (VND), hiển thị "−20.000đ". */
  amount: number;
  stubLabel: string;
  bodyLayout?: "column" | "row";
  notchClassName?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const stubCls =
    stub === "brand"
      ? "bg-lp-stub-brand text-app-primary-deep border-lp-brand-line"
      : "bg-lp-stub-deal text-app-deal-ink border-lp-deal-line";
  const notch = `pointer-events-none absolute left-[108px] -ml-[9px] h-[9px] w-[18px] ${notchClassName}`;
  return (
    <div className={`relative flex rounded-[20px] ${E1} ${className}`}>
      <div
        className={`flex w-[108px] flex-none flex-col items-center justify-center gap-1 rounded-l-[20px] border-r-2 border-dashed px-1.5 py-3 ${stubCls}`}
      >
        <Object3DImg name={art} size={artSize} />
        <Price32 amount={amount} discount size="stub" />
        <span className={T32.label}>{stubLabel}</span>
      </div>
      <span aria-hidden="true" className={`${notch} -top-px rounded-b-[9px]`} />
      <span aria-hidden="true" className={`${notch} -bottom-px rounded-t-[9px]`} />
      <div
        className={`flex min-w-0 flex-1 py-3.5 pl-4 pr-3.5 ${
          bodyLayout === "row" ? "flex-row items-center gap-3 max-[374px]:flex-wrap max-[374px]:gap-2" : "flex-col justify-center gap-1"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/* ---------- Bốn bước ---------- */

export type Step32 = {
  /** Ảnh 3D 56px: `{ obj: "pin" }` hoặc ảnh xe `{ veh: "bike-other" }`. */
  art: { obj: Object3DName } | { veh: Vehicle32Name };
  title: string;
  body: React.ReactNode;
};

/**
 * `.steps` + `.step.e1`: lưới 4 cột (2 cột ≤1100px, 1 cột ≤640px). Mỗi bước: ô 72px ảnh 56px, "Bước n", h3, đoạn.
 * ≤640px: xếp ngang, ô 56px ảnh 44px. `tone="deal"` → chữ "Bước n" cam đậm (trang doanh nghiệp).
 */
export function Steps32({ items, tone = "primary" }: { items: Step32[]; tone?: "primary" | "deal" }) {
  return (
    <ol className="grid grid-cols-4 gap-5 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-1">
      {items.map((s, i) => (
        <li
          key={i}
          className={`flex flex-col gap-4 rounded-3xl p-6 max-[640px]:flex-row max-[640px]:items-start max-[640px]:p-5 ${E1}`}
        >
          <span className="flex size-[72px] flex-none items-center justify-center rounded-[18px] bg-app-bg max-[640px]:size-14 max-[640px]:[&_img]:size-11!">
            {"obj" in s.art ? <Object3DImg name={s.art.obj} size={56} /> : <Vehicle32 name={s.art.veh} size={56} />}
          </span>
          <div className="flex flex-col gap-2 max-[640px]:gap-1">
            <span className={`${T32.label} ${tone === "deal" ? "text-app-deal-ink" : "text-app-primary"}`}>
              Bước {i + 1}
            </span>
            <h3 className={T32.sec}>{s.title}</h3>
            <p className={`${T32.body} text-app-ink-2`}>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Câu hỏi ---------- */

export type Faq32Item = { q: string; a: React.ReactNode };

/** `.faq-list`: thẻ `<details>` `.e0` bo 20, dấu cộng xoay 45° khi mở. Câu đầu mở sẵn như bảng. */
export function FaqList32({ items, openFirst = true }: { items: Faq32Item[]; openFirst?: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 max-[860px]:w-full max-[860px]:flex-none">
      {items.map((it, i) => (
        <details key={i} open={openFirst && i === 0} className={`group rounded-[20px] ${E0}`}>
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-[18px] pl-6 pr-5 [&::-webkit-details-marker]:hidden">
            <span className="text-base leading-[22px] font-bold">{it.q}</span>
            <Ic32
              name="plus"
              size={20}
              className="transition-transform duration-200 ease-[cubic-bezier(.23,1,.32,1)] group-open:rotate-45 motion-reduce:transition-none"
            />
          </summary>
          <p className={`${T32.body} px-6 pb-5 text-app-ink-2`}>{it.a}</p>
        </details>
      ))}
    </div>
  );
}

/**
 * Cả mục câu hỏi (`#cau-hoi`, h2 `#h-faq`): cột trái eyebrow "Câu hỏi" + tiêu đề + lời mời + gọi/thư; cột phải FaqList32.
 * ≤860px xếp dọc. `bg="bg"` → nền app-bg (trang doanh nghiệp).
 */
export function FaqSection32({
  title,
  intro,
  email,
  items,
  bg = "white",
}: {
  title: string;
  intro: string;
  /** Thư liên hệ: người đặt xe `brand.company.supportEmail`, doanh nghiệp `brand.company.businessEmail`. */
  email: string;
  items: Faq32Item[];
  bg?: "white" | "bg";
}) {
  return (
    <section id="cau-hoi" aria-labelledby="h-faq" className={`${SEC32} ${bg === "bg" ? "bg-app-bg" : ""}`}>
      <div className="relative mx-auto flex max-w-[1264px] items-start gap-20 px-8 max-[860px]:flex-col max-[860px]:items-stretch max-[860px]:gap-8 max-[640px]:px-5">
        <div className="flex flex-[0_0_360px] flex-col gap-5 max-[860px]:flex-none">
          <Eyebrow32>Câu hỏi</Eyebrow32>
          <H2_32 id="h-faq">{title}</H2_32>
          <p className={`${T32.body} text-app-ink-2`}>{intro}</p>
          <ContactLinks32 email={email} />
        </div>
        <FaqList32 items={items} />
      </div>
    </section>
  );
}

/* ---------- Khối tím cuối trang ---------- */

/**
 * `.final.hero`: tiêu đề 44/52 (≤640: 32/40 cho khỏi vỡ 5 dòng trên điện thoại; bảng để 44 ở mọi cỡ), đoạn dẫn, nút trắng (`.btn-w .btn-lg`) + link chữ trắng tuỳ chọn, ghi chú, ảnh 3D 200px.
 * ≤1100px xếp dọc; ≤640px lề 40/24, bo 28. Chỉ là khối bên trong: trang tự bọc `<section aria-labelledby={headingId}>` + `Wrap`.
 */
export function FinalCta32({
  headingId = "h-final",
  title,
  lead,
  cta,
  secondary,
  note,
  art,
}: {
  headingId?: string;
  title: React.ReactNode;
  lead: React.ReactNode;
  cta: { href: string; label: string };
  secondary?: { href: string; label: string };
  note?: React.ReactNode;
  art: Object3DName;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-12 rounded-[36px] px-[72px] py-16 max-[1100px]:flex-col max-[1100px]:items-start max-[1100px]:px-10 max-[1100px]:py-12 max-[640px]:rounded-[28px] max-[640px]:px-6 max-[640px]:py-10 ${HERO_SURFACE}`}
    >
      <div className="flex min-w-0 max-w-[620px] flex-1 flex-col gap-4 max-[1100px]:w-full">
        <h2 id={headingId} className="text-[44px] font-bold leading-[52px] tracking-[-0.02em] max-[640px]:text-[32px] max-[640px]:leading-10">
          {title}
        </h2>
        <Lead32 onHero>{lead}</Lead32>
        <CtaRow32 className="mt-2">
          <Btn32 href={cta.href} variant="white" size="lg" arrow>
            {cta.label}
          </Btn32>
          {secondary && (
            <Anchor32
              href={secondary.href}
              className={`${T32.metaBold} flex min-h-11 items-center px-2 text-white hover:text-app-on-hero`}
            >
              {secondary.label}
            </Anchor32>
          )}
        </CtaRow32>
        {note && <p className={`${T32.sub} text-app-on-hero`}>{note}</p>}
      </div>
      <Object3DImg name={art} size={200} />
    </div>
  );
}
