import type { ReactNode } from 'react';
import { buttonClass, type ButtonSize, type ButtonVariant } from './Button';
import { cx } from './cx';
import { WebIcon } from './WebIcon';

/** Chữ mặc định dưới nút đang chờ lệnh backend. Đổi một chỗ ở đây khi chủ sản phẩm chốt chữ khác. */
export const PENDING_ACTION_NOTE = 'Chưa bật: chờ nối hệ thống';

export type PendingActionProps = {
  /** Chữ của nút thật (vd. "Chạy trừ ví"). */
  label: ReactNode;
  /** id duy nhất trong trang cho dòng ghi chú, nối aria-describedby. */
  id: string;
  /** Ghi chú riêng; mặc định PENDING_ACTION_NOTE. */
  note?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  notePlacement?: 'right' | 'below';
  className?: string;
};

/**
 * Nút cho thao tác cần lệnh tin cậy chưa có (front-end làm trước, backend sau).
 * Luôn khoá: aria-disabled, không có onClick, không gửi form, không đổi dữ liệu,
 * không báo thành công. Xem `docs/research/ra-soat-frontend-v32.md` §3.3.
 */
export function PendingAction({
  label,
  id,
  note = PENDING_ACTION_NOTE,
  variant = 'secondary',
  size = 'md',
  notePlacement = 'right',
  className,
}: PendingActionProps) {
  return (
    <span
      className={cx(
        'inline-flex max-w-full',
        notePlacement === 'right' ? 'flex-wrap items-center gap-2' : 'flex-col items-start gap-1',
        className,
      )}
    >
      <button
        type="button"
        aria-disabled="true"
        aria-describedby={id}
        className={buttonClass({ variant, size, disabled: true })}
      >
        <WebIcon name="lock" size={16} strokeWidth={2} />
        {label}
      </button>
      <span id={id} className="text-xs text-muted">
        {note}
      </span>
    </span>
  );
}
