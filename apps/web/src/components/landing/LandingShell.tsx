import { SiteFooter } from "./SiteFooter";
import { SiteHeader, type LandingVariant } from "./SiteHeader";

/**
 * Khung chung của landing (người đặt xe `/`, doanh nghiệp `/cho-doanh-nghiep`) và các trang pháp lý:
 * font Be Vietnam Pro, màu app, lớp `lp32` (viền focus, chừa chỗ đầu trang dính — globals.css khối LANDING v3.2).
 * Chặn cuộn ngang ở `main` (không đặt ở khung ngoài để đầu trang `sticky` vẫn dính).
 */
export function LandingShell({
  variant = "nguoi-dat-xe",
  onLanding = true,
  children,
}: {
  variant?: LandingVariant;
  onLanding?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="land-root lp32 w-full min-w-[320px] bg-app-surface font-app text-base text-app-ink">
      <SiteHeader variant={variant} onLanding={onLanding} />
      <main className="overflow-x-hidden">{children}</main>
      <SiteFooter variant={variant} onLanding={onLanding} />
    </div>
  );
}
