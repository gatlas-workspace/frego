import { brand } from "@frego/core";
import {
  BUSINESS_PORTAL_HREF,
  BUSINESS_REGISTER_HREF,
  LANDING_HOME,
  landingSectionHref,
  type LandingVariant,
} from "./SiteHeader";
import { Wrap } from "./ui";
import { Anchor32, BrandLockup32, T32, telHref32 } from "./v32";

export const PRIVACY_HREF = "/quyen-rieng-tu";
export const TERMS_HREF = "/dieu-khoan";

/** `.foot a`: chữ 14 vừa, cao 44 (bảng 36, nâng lên cho đủ vùng chạm). */
const linkClass = "flex min-h-11 items-center text-sm font-medium text-app-ink-2 transition-colors hover:text-app-primary-deep";

type FootLink = { href: string; label: string };
type FootColumn = { title: string; nav: boolean; links: FootLink[] };

/** Cột liên kết theo biến thể (hai bảng khác nhau ở cột "Người đặt xe", "Doanh nghiệp" và thứ tự thư ở "Hỗ trợ"). */
function footColumns(variant: LandingVariant, onLanding: boolean): FootColumn[] {
  const s = (v: LandingVariant, id: string) => landingSectionHref(v, id, onLanding && v === variant);
  const { hotline, supportEmail, businessEmail } = brand.company;
  const tel = { href: telHref32(hotline), label: hotline };
  const support = { href: `mailto:${supportEmail}`, label: supportEmail };
  const biz = { href: `mailto:${businessEmail}`, label: businessEmail };

  if (variant === "doanh-nghiep") {
    return [
      {
        title: "Người đặt xe",
        nav: true,
        links: [
          { href: LANDING_HOME["nguoi-dat-xe"], label: "Trang người đặt xe" },
          { href: brand.web.appUrl, label: "Dùng ngay" },
        ],
      },
      {
        title: "Doanh nghiệp",
        nav: true,
        links: [
          { href: s("doanh-nghiep", "cach-hoat-dong"), label: "Cách hoạt động" },
          { href: s("doanh-nghiep", "chi-phi"), label: "Chi phí" },
          { href: BUSINESS_REGISTER_HREF, label: "Đăng ký" },
          { href: BUSINESS_PORTAL_HREF, label: "Đăng nhập cổng" },
        ],
      },
      { title: "Hỗ trợ", nav: false, links: [tel, biz, support] },
    ];
  }
  return [
    {
      title: "Người đặt xe",
      nav: true,
      links: [
        { href: s("nguoi-dat-xe", "cach-dung"), label: "Cách dùng" },
        { href: s("nguoi-dat-xe", "quan-tang-ma"), label: "Quán tặng mã" },
        { href: s("nguoi-dat-xe", "diem-thuong"), label: "Điểm thưởng" },
        { href: s("nguoi-dat-xe", "cau-hoi"), label: "Câu hỏi" },
      ],
    },
    {
      title: "Doanh nghiệp",
      nav: true,
      links: [
        { href: LANDING_HOME["doanh-nghiep"], label: "Trang doanh nghiệp" },
        { href: BUSINESS_REGISTER_HREF, label: "Đăng ký" },
        { href: BUSINESS_PORTAL_HREF, label: "Đăng nhập cổng" },
      ],
    },
    { title: "Hỗ trợ", nav: false, links: [tel, support, biz] },
  ];
}

/**
 * Chân trang v3.2: logo + giới thiệu (tagline, ghi chú độc lập), 3 cột liên kết theo biến thể,
 * hàng cuối "© năm tên công ty" + Điều khoản, Quyền riêng tư. Dùng chung cho hai landing và trang pháp lý.
 */
export function SiteFooter({
  variant = "nguoi-dat-xe",
  onLanding = true,
}: {
  variant?: LandingVariant;
  onLanding?: boolean;
}) {
  const columns = footColumns(variant, onLanding);
  return (
    <footer className="bg-app-bg pb-10 pt-16">
      <Wrap className="flex flex-col gap-10">
        <div className="flex flex-wrap gap-16">
          <div className="flex min-w-[160px] max-w-[300px] flex-col gap-3">
            <span className="flex items-center gap-2.5">
              <BrandLockup32 />
              <span className="sr-only">{brand.name}</span>
            </span>
            <p className={`${T32.sub} text-app-ink-2`}>
              {brand.tagline}. {brand.independenceNote}
            </p>
          </div>
          {columns.map((c) => {
            const body = (
              <>
                <p className={`${T32.label} mb-1 text-app-ink`}>{c.title}</p>
                {c.links.map((l) => (
                  <Anchor32 key={l.label} href={l.href} className={linkClass}>
                    {l.label}
                  </Anchor32>
                ))}
              </>
            );
            return c.nav ? (
              <nav key={c.title} aria-label={c.title} className="flex min-w-[160px] flex-col">
                {body}
              </nav>
            ) : (
              <div key={c.title} className="flex min-w-[160px] flex-col">
                {body}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-lp-foot-line pt-6">
          <p className={`${T32.sub} text-app-ink-2`}>
            © {new Date().getFullYear()} {brand.company.legalName}
          </p>
          <nav aria-label="Pháp lý" className="flex gap-5">
            <Anchor32 href={TERMS_HREF} className={`${T32.sub} flex min-h-11 items-center text-app-ink-2 hover:text-app-primary-deep`}>
              Điều khoản
            </Anchor32>
            <Anchor32 href={PRIVACY_HREF} className={`${T32.sub} flex min-h-11 items-center text-app-ink-2 hover:text-app-primary-deep`}>
              Quyền riêng tư
            </Anchor32>
          </nav>
        </div>
      </Wrap>
    </footer>
  );
}
