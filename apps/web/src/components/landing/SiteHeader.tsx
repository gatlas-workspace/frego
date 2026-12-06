import Link from "next/link";
import { brand } from "@frego/core";
import { MobileMenuDetails } from "./MobileMenuDetails";
import { Wrap } from "./ui";
import { Anchor32, BrandLockup32, btn32Class, Chip32, E1, Ic32, T32 } from "./v32";

/** Biến thể landing: trang người đặt xe (`/`) hay trang doanh nghiệp (`/doanhnghiep`). */
export type LandingVariant = "nguoi-dat-xe" | "doanh-nghiep";

/** Trang chủ của từng biến thể. */
export const LANDING_HOME: Record<LandingVariant, string> = {
  "nguoi-dat-xe": "/",
  "doanh-nghiep": "/doanhnghiep",
};

/** Đường dẫn cổng doanh nghiệp (proxy tự chuyển tới đăng nhập khi chưa có phiên). */
export const BUSINESS_PORTAL_HREF = "/doanh-nghiep";
export const BUSINESS_REGISTER_HREF = "/doanh-nghiep/dang-ky";

const NAV: Record<LandingVariant, { id: string; label: string }[]> = {
  "nguoi-dat-xe": [
    { id: "kham-pha", label: "Khám phá" },
    { id: "quan-tang-ma", label: "Quán tặng mã" },
    { id: "cach-dung", label: "Cách dùng" },
    { id: "diem-thuong", label: "Điểm thưởng" },
    { id: "cau-hoi", label: "Câu hỏi" },
  ],
  "doanh-nghiep": [
    { id: "cach-hoat-dong", label: "Cách hoạt động" },
    { id: "chi-phi", label: "Chi phí" },
    { id: "bao-cao", label: "Báo cáo" },
    { id: "cau-hoi", label: "Câu hỏi" },
  ],
};

/** Liên kết tới một mục của landing người đặt xe: cùng trang → "#id", trang khác → "/#id". */
export function sectionHref(id: string, onLanding: boolean) {
  return onLanding ? `#${id}` : `/#${id}`;
}

/** Liên kết tới một mục của landing theo biến thể: cùng trang → "#id", trang khác → "<trang chủ biến thể>#id". */
export function landingSectionHref(variant: LandingVariant, id: string, onLanding: boolean) {
  return onLanding ? `#${id}` : `${LANDING_HOME[variant]}#${id}`;
}

export function NavAnchor({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** `.nav-link`: cao 44, chữ 15 đậm vừa, nền xám khi rê chuột. */
const navLinkBase = "flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 text-[15px] transition-colors hover:bg-app-bg hover:text-app-ink";
const navLink = `${navLinkBase} font-semibold text-app-ink-2`;
/** Mục cuối của menu điện thoại (Dùng ngay / Đăng ký): chữ tím đậm. */
const navLinkAccent = `${navLinkBase} font-bold text-app-primary`;
/** Link chữ tím đậm cạnh nút (Doanh nghiệp, Đăng nhập). */
const metaLink = `${T32.metaBold} flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-app-primary hover:text-app-primary-deep`;

/**
 * Đầu trang v3.2 (dính trên cùng, viền đáy mảnh): logo, menu mục, link phụ, nút `.btn-2`.
 * ≤1100px ẩn menu mục và nút phụ, hiện menu điện thoại bằng `<details>` (không cần JS; có JS thì tự đóng sau khi chạm link). Bảng ghi 860px nhưng
 * đầu trang tràn ngang ở 861–1073px (DN) và 861–943px (người đặt xe), nên gập sớm hơn ở mốc 1100 của bảng.
 * `onLanding=false` (trang pháp lý): link mục thành "<trang chủ biến thể>#id".
 */
export function SiteHeader({
  variant = "nguoi-dat-xe",
  onLanding = true,
}: {
  variant?: LandingVariant;
  onLanding?: boolean;
}) {
  const isBiz = variant === "doanh-nghiep";
  const nav = NAV[variant].map((n) => ({ ...n, href: landingSectionHref(variant, n.id, onLanding) }));
  const logoLabel = `${brand.name}${isBiz ? " Doanh nghiệp" : ""}, ${onLanding ? "về đầu trang" : "về trang chủ"}`;

  return (
    <header id="dau-trang" className="sticky top-0 z-10 border-b border-lp-hairline bg-app-surface">
      <Wrap className="flex min-h-[76px] items-center gap-8 max-[640px]:gap-3">
        <Anchor32
          href={onLanding ? "#dau-trang" : LANDING_HOME[variant]}
          ariaLabel={logoLabel}
          className="flex min-h-11 flex-none items-center gap-2.5 text-app-ink"
        >
          <BrandLockup32 />
          {isBiz && (
            <Chip32 tone="deal" size="header" className="max-[420px]:hidden">
              Doanh nghiệp
            </Chip32>
          )}
        </Anchor32>

        <nav aria-label="Mục chính" className="flex items-center gap-1 max-[1100px]:hidden">
          {nav.map((n) => (
            <Anchor32 key={n.id} href={n.href} className={navLink}>
              {n.label}
            </Anchor32>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 max-[420px]:gap-1">
          {isBiz ? (
            <>
              <Anchor32 href={LANDING_HOME["nguoi-dat-xe"]} className={`${navLink} max-[1100px]:hidden`}>
                Người đặt xe
              </Anchor32>
              <Anchor32 href={BUSINESS_PORTAL_HREF} className={`${metaLink} max-[640px]:px-2`}>
                Đăng nhập
              </Anchor32>
              <Anchor32 href={BUSINESS_REGISTER_HREF} className={`${btn32Class("soft", "sm")} max-[1100px]:hidden`}>
                Đăng ký
              </Anchor32>
            </>
          ) : (
            <>
              <Anchor32 href={LANDING_HOME["doanh-nghiep"]} className={`${metaLink} max-[420px]:px-2`}>
                <Ic32 name="store" size={20} className="max-[374px]:hidden" />
                Doanh nghiệp
              </Anchor32>
              <a href={brand.web.appUrl} className={`${btn32Class("soft", "sm")} max-[1100px]:hidden`}>
                Dùng ngay
              </a>
            </>
          )}

          <MobileMenuDetails className="relative hidden max-[1100px]:block">
            <summary
              aria-label="Mở menu"
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-[14px] text-app-ink [&::-webkit-details-marker]:hidden"
            >
              <Ic32 name="menu" size={24} />
            </summary>
            <nav
              aria-label="Mục chính trên điện thoại"
              className={`absolute right-0 top-[52px] z-[5] flex w-[240px] flex-col rounded-[20px] p-2 ${E1}`}
            >
              {nav.map((n) => (
                <Anchor32 key={n.id} href={n.href} className={navLink}>
                  {n.label}
                </Anchor32>
              ))}
              {isBiz ? (
                <>
                  <Anchor32 href={LANDING_HOME["nguoi-dat-xe"]} className={navLink}>
                    Người đặt xe
                  </Anchor32>
                  <Anchor32 href={BUSINESS_REGISTER_HREF} className={navLinkAccent}>
                    Đăng ký
                  </Anchor32>
                </>
              ) : (
                <a href={brand.web.appUrl} className={navLinkAccent}>
                  Dùng ngay
                </a>
              )}
            </nav>
          </MobileMenuDetails>
        </div>
      </Wrap>
    </header>
  );
}
