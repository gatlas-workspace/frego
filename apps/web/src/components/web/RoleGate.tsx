import type { AdminRole } from '@frego/core';
import type { ReactNode } from 'react';
import { buttonClass, type ButtonSize, type ButtonVariant } from './Button';
import { cx } from './cx';
import { WebIcon } from './WebIcon';

/** Tên vai quản trị hiển thị trên giao diện (WebQtThanhToan "Chỉ Kế toán", WebQtDoanhNghiep "Chỉ Vận hành"). */
export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  ops: 'Vận hành',
  accounting: 'Kế toán',
  support: 'Hỗ trợ',
};

const KNOWN_ROLES = Object.keys(ADMIN_ROLE_LABEL) as AdminRole[];

/**
 * Vai có trong danh sách được phép không. Fail-closed: vai rỗng (null, undefined, ""), vai lạ hay sai kiểu → false.
 * Không coi vai nào là "siêu vai" (ops không tự có quyền của accounting) — ma trận quyền chờ chốt P15/G18.
 * Chỉ để ẩn/khoá nút trên giao diện; server action và RPC vẫn phải tự kiểm quyền.
 */
export function hasAdminRole(role: unknown, allow: readonly AdminRole[]): role is AdminRole {
  if (typeof role !== 'string' || role === '') return false;
  if (!(KNOWN_ROLES as string[]).includes(role)) return false;
  return (allow as readonly string[]).includes(role);
}

/** "Chỉ Kế toán", "Chỉ Vận hành và Kế toán", "Chỉ Vận hành, Kế toán và Hỗ trợ". */
export function roleOnlyText(allow: readonly AdminRole[]): string {
  const names = KNOWN_ROLES.filter((r) => allow.includes(r)).map((r) => ADMIN_ROLE_LABEL[r]);
  if (names.length === 0) return 'Không vai nào được dùng';
  if (names.length === 1) return `Chỉ ${names[0]}`;
  return `Chỉ ${names.slice(0, -1).join(', ')} và ${names[names.length - 1]}`;
}

export type RoleGateRenderProps = {
  /** Vai hiện tại có quyền không. */
  allowed: boolean;
  /** id của dòng "Chỉ …" — gắn vào aria-describedby của nút (undefined khi dòng đó không hiện). */
  describedBy: string | undefined;
};

export type RoleGateProps = {
  /** Vai của người đang đăng nhập (adminRole trong phiên). Rỗng hoặc lạ = không có quyền. */
  role: AdminRole | string | null | undefined;
  /** Các vai được làm thao tác này. */
  allow: readonly AdminRole[];
  /** id duy nhất trong trang cho dòng "Chỉ …" (vd. "qt7-ketoan"). Bắt buộc để nối aria-describedby. */
  id: string;
  /**
   * Thao tác khi có quyền. Hai cách:
   * - ReactNode: chỉ hiện khi có quyền; không có quyền thì thay bằng nút khoá (không bao giờ render children).
   * - Hàm ({ allowed, describedBy }) => ReactNode: tự vẽ cả hai trạng thái (người gọi phải tự khoá nút khi !allowed).
   */
  children: ReactNode | ((p: RoleGateRenderProps) => ReactNode);
  /** Chữ trên nút khoá khi không có quyền (thường = chữ của nút thật, vd. "Chạy trừ ví"). */
  lockedLabel?: ReactNode;
  lockedVariant?: ButtonVariant;
  lockedSize?: ButtonSize;
  /** Dòng ghi chú; mặc định tính từ allow ("Chỉ Kế toán"). */
  note?: string;
  /** Khi nào hiện dòng "Chỉ …": always (như bảng) hoặc chỉ khi bị khoá. Mặc định always. */
  showNote?: 'always' | 'locked';
  /** right: cạnh nút (WebQtThanhToan); below: dưới nút (WebQtDoanhNghiep). Mặc định right. */
  notePlacement?: 'right' | 'below';
  className?: string;
};

/**
 * Khung kiểm vai quản trị trên giao diện (RoleGate), nhận vai qua prop (ops | accounting | support).
 * Có quyền → hiện thao tác; không có quyền (kể cả vai rỗng hoặc lạ) → nút khoá có icon ổ khoá, aria-disabled,
 * kèm dòng 12px xám "Chỉ …" nối bằng aria-describedby. Dùng được trong Server Component.
 * Đây KHÔNG phải lớp bảo vệ: lệnh thật (server action, RPC) phải kiểm quyền riêng (M1, `canAdmin`).
 */
export function RoleGate({
  role,
  allow,
  id,
  children,
  lockedLabel = 'Không đủ quyền',
  lockedVariant = 'secondary',
  lockedSize = 'md',
  note,
  showNote = 'always',
  notePlacement = 'right',
  className,
}: RoleGateProps) {
  const allowed = hasAdminRole(role, allow);
  const text = note ?? roleOnlyText(allow);
  const noteVisible = showNote === 'always' || !allowed;

  let body: ReactNode;
  if (typeof children === 'function') {
    body = children({ allowed, describedBy: noteVisible ? id : undefined });
  } else if (allowed) {
    body = children;
  } else {
    // aria-disabled (không dùng disabled) để nút vẫn nhận focus bằng bàn phím và đọc được dòng "Chỉ …".
    // type="button", không có onClick: bấm hay Enter đều không làm gì, kể cả khi nằm trong <form>.
    body = (
      <button
        type="button"
        aria-disabled="true"
        aria-describedby={noteVisible ? id : undefined}
        className={buttonClass({ variant: lockedVariant, size: lockedSize, disabled: true })}
      >
        <WebIcon name="lock" size={16} strokeWidth={2} />
        {lockedLabel}
      </button>
    );
  }

  return (
    <span
      className={cx(
        'inline-flex max-w-full',
        notePlacement === 'right' ? 'flex-wrap items-center gap-2' : 'flex-col items-start gap-1',
        className,
      )}
    >
      {body}
      {noteVisible ? (
        <span id={id} className="text-[12px] leading-[1.4] text-ink-2">
          {text}
        </span>
      ) : null}
    </span>
  );
}
