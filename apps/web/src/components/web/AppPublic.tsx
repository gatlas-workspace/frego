import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';

/**
 * Khối dựng của trang công khai theo màu app (/moi V32-TrangMoi, /r V32-RuBanWeb), mở trong trình duyệt Zalo/Facebook:
 * nút tím đặc và nút phụ, thẻ `.e1`, danh sách bước có số tròn, ảnh 3D trang trí.
 * Dùng được trong Server Component và Client Component. Không dùng API trình duyệt mới.
 * Gộp `PublicButton`/`NumberedSteps`/`Object3DImg` (components/landing/PublicUi.tsx, đợt 7) với `AppButton`/`AppCard` (đợt 8).
 */

export type AppButtonVariant = 'primary' | 'secondary';

const BUTTON_BASE =
  'flex w-full cursor-pointer items-center justify-center gap-2 rounded-app-block border-0 px-5 text-[16px] font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary-deep';

const BUTTON_VARIANT: Record<AppButtonVariant, string> = {
  // `.btn`: nền tím, chữ trắng (7,5:1). `.btn-2`: nền tím nhạt, chữ tím (6,2:1).
  primary: 'bg-app-primary text-white hover:bg-app-primary-deep',
  secondary: 'bg-app-primary-soft text-app-primary hover:bg-app-on-primary-soft',
};

/** Lớp CSS của nút trang công khai: cao 52px (mặc định) hoặc 56px (`tall`: nút chốt trong tấm dưới, nút chính của /r). */
export function appButtonClass(variant: AppButtonVariant = 'primary', tall = false): string {
  return `${BUTTON_BASE} ${tall ? 'min-h-14' : 'min-h-[52px]'} ${BUTTON_VARIANT[variant]}`;
}

export type AppButtonProps = {
  variant?: AppButtonVariant;
  /** Nút 56px (vd. "Đã hiểu" cuối tấm thể lệ, nút của /r). Mặc định 52px. */
  tall?: boolean;
  /** Tên cho trình đọc màn hình khi chữ trên nút chưa đủ nghĩa. */
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
} & (
  | {
      href: string;
      /** Mở trang mới (`target="_blank" rel="noopener"`); ghi rõ "(mở trang mới)" trong `ariaLabel`. */
      external?: boolean;
      onClick?: never;
    }
  | { href?: never; external?: never; onClick: () => void }
);

/**
 * Nút của trang công khai: có `href` thì là liên kết thật (`<a>`), có `onClick` thì là `<button>`.
 * Mỗi trang tối đa một nút `primary` ở lớp chính (RECIPE32 "Nút").
 */
export function AppButton({ variant = 'primary', tall = false, ariaLabel, className, children, ...rest }: AppButtonProps) {
  const cls = cx(appButtonClass(variant, tall), className);
  if (rest.href !== undefined) {
    return (
      <a href={rest.href} aria-label={ariaLabel} className={cls} {...(rest.external ? { target: '_blank', rel: 'noopener' } : null)}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={rest.onClick} aria-label={ariaLabel} className={cls}>
      {children}
    </button>
  );
}

export type AppCardProps = HTMLAttributes<HTMLElement> & {
  /** Thẻ HTML: `section` (mặc định), `article`, `div`. */
  as?: 'section' | 'article' | 'div';
};

/** Thẻ nội dung `.e1` của trang công khai: nền trắng, viền `app-line`, bo 24, đệm 16, bóng `app-card`. */
export function AppCard({ as: Tag = 'section', className, children, ...rest }: AppCardProps) {
  return (
    <Tag {...rest} className={cx('rounded-app-card border border-app-line bg-app-surface p-4 shadow-app-card', className)}>
      {children}
    </Tag>
  );
}

/** Danh sách bước có số tròn 28px nền tím nhạt (`.tm-steps` của V32-TrangMoi). */
export function NumberedSteps({ label, items }: { label: string; items: ReactNode[] }) {
  return (
    <ol aria-label={label} className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-7 flex-none items-center justify-center rounded-full bg-app-primary-soft text-[13px] font-bold leading-5 text-app-primary"
          >
            {i + 1}
          </span>
          <span className="min-w-0 flex-1 pt-[3px] text-[15px] leading-[22px] text-app-ink">{item}</span>
        </li>
      ))}
    </ol>
  );
}

/** Ảnh 3D đã chép sang `apps/web/public/3d` (gốc: `apps/mobile/assets/3d`; vật `o-*`, loại địa điểm `p-*`). */
const OBJECT_3D_FILE = {
  gift: 'o-gift',
  cafe: 'o-cafe',
  tea: 'o-tea',
  bowl: 'o-bowl',
  book: 'o-book',
  cake: 'o-cake',
  park: 'p-park',
  // Landing v3.2 (V32-Landing, V32-LandingDoanhNghiep)
  coins: 'o-coins',
  cheaper: 'o-cheaper',
  bell: 'o-bell',
  shop: 'o-shop',
  check: 'o-check',
  coupon: 'o-coupon',
  lock: 'o-lock',
  compass: 'o-compass',
  pin: 'o-pin',
  wallet: 'o-wallet',
} as const;

export type Object3DName = keyof typeof OBJECT_3D_FILE;

/** Khoá có ảnh trên web (vd. `object3d` của lời mời /r); khoá khác thì trang tự chọn hình thay. */
export function hasObject3DImg(name: string): name is Object3DName {
  return name in OBJECT_3D_FILE;
}

/** Ảnh vật thể 3D trang trí (`.o3`): ẩn khỏi trình đọc màn hình, không kéo, không chọn. */
export function Object3DImg({ name, size, className = '' }: { name: Object3DName; size: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ; chạy tốt trong trình duyệt Zalo/Facebook
    <img
      src={`/3d/${OBJECT_3D_FILE[name]}.webp`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      draggable={false}
      className={cx('pointer-events-none block flex-none select-none', className)}
      style={{ width: size, height: size }}
    />
  );
}
