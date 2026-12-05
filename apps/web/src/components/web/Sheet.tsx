'use client';

import { useId, useRef, type ReactNode } from 'react';
import { cx } from './cx';
import { useModal } from './useModal';
import { WebIcon } from './WebIcon';

export type SheetProps = {
  /** Đang mở. */
  open: boolean;
  /** Đóng (nút X, bấm lớp phủ, phím Esc). */
  onClose: () => void;
  /** Tiêu đề 20px đậm 700 (t-screen), vd. "Thể lệ giới thiệu". */
  title: ReactNode;
  children: ReactNode;
  /** Hàng nút cuối tấm (nếu có). */
  footer?: ReactNode;
  /** Tên nút X cho trình đọc màn hình. Mặc định "Đóng". */
  closeLabel?: string;
  /** Tên lớp phủ cho trình đọc màn hình (lớp phủ là nút thật, tabIndex -1). Mặc định = closeLabel. */
  scrimLabel?: string;
  className?: string;
};

/**
 * Tấm dưới (Sheet web) cho trang công khai mở trong Zalo/Facebook (/moi, /r) — theo V32-TrangMoi "Thể lệ giới thiệu":
 * lớp phủ tối 32%, tấm trắng bo trên 28px, thanh kéo 36×4 (trang trí), tiêu đề + nút đóng tròn 44px nền xám.
 * Màn rộng ≥ 640px: tấm thành hộp giữa màn hình, rộng tối đa 480px.
 * role="dialog" aria-modal, bẫy focus, Esc đóng, khoá cuộn nền. Trượt lên 300ms, tắt khi bật "giảm chuyển động".
 * Không kéo được để đóng (không thêm thư viện cử chỉ) — đóng bằng nút, lớp phủ hoặc Esc.
 */
export function Sheet({ open, onClose, title, children, footer, closeLabel = 'Đóng', scrimLabel, className }: SheetProps) {
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  useModal(open, onClose, panel);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={scrimLabel ?? closeLabel}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-pointer border-0 bg-app-scrim p-0 motion-safe:animate-scrim-in"
      />
      <section
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(
          'relative flex max-h-[90vh] w-full flex-col gap-3 overflow-y-auto rounded-t-app-sheet bg-app-surface px-5 pb-7 pt-2.5 text-app-ink shadow-app-sheet outline-none motion-safe:animate-sheet-in',
          'sm:max-w-[480px] sm:rounded-app-sheet sm:pt-5',
          className,
        )}
      >
        <span aria-hidden="true" className="h-1 w-9 flex-none self-center rounded-full bg-app-grabber sm:hidden" />
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="m-0 text-[20px] font-bold leading-7 tracking-[-0.015em]">
            {title}
          </h2>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-app-alt p-0 text-app-ink hover:bg-app-track"
          >
            <WebIcon name="x" size={24} strokeWidth={2} />
          </button>
        </div>
        <div className="flex min-w-0 flex-col gap-3 text-[15px] leading-[22px]">{children}</div>
        {footer ? <div className="flex flex-col gap-2.5 pt-1">{footer}</div> : null}
      </section>
    </div>
  );
}
