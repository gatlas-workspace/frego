'use client';

import { useId, useRef, type ReactNode } from 'react';
import { cx } from './cx';
import { useModal } from './useModal';
import { WebIcon } from './WebIcon';

export type DialogProps = {
  /** Đang mở. */
  open: boolean;
  /** Đóng (nút X, bấm lớp phủ, phím Esc). */
  onClose: () => void;
  /** Tiêu đề 15px đậm 600, vd. "Cho hết hạn mã BENXE?". */
  title: ReactNode;
  /** Dòng mô tả 14px xám dưới tiêu đề (aria-describedby). */
  description?: ReactNode;
  children?: ReactNode;
  /** Hàng nút cuối hộp, canh phải (Hủy, xác nhận). */
  footer?: ReactNode;
  /** Bề rộng tối đa px. Mặc định 440 (cùng bề rộng khung trượt). */
  width?: number;
  /** alertdialog: hỏi lại trước thao tác không hoàn tác được (từ chối, hết hạn, hoàn tiền). */
  role?: 'dialog' | 'alertdialog';
  className?: string;
};

/**
 * Hộp thoại giữa màn hình cho web quản lý (Dialog web), phong cách Notion: nền trắng bo 6px, bóng nổi (shadow-pop),
 * lớp phủ 25%. Dùng cho câu hỏi xác nhận ngắn. Form dài (thêm mã, thêm ưu đãi) dùng Drawer như WebQtKhoMa / WebQtDoiTac.
 * role="dialog" | "alertdialog", aria-modal, bẫy focus, Esc đóng, khoá cuộn nền.
 */
export function Dialog({ open, onClose, title, description, children, footer, width = 440, role = 'dialog', className }: DialogProps) {
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const descId = useId();
  useModal(open, onClose, panel);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Đóng"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-pointer border-0 bg-overlay p-0 motion-safe:animate-scrim-in"
      />
      <section
        ref={panel}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cx('relative flex max-h-[85vh] w-full flex-col rounded-frame bg-white text-ink shadow-pop outline-none', className)}
        style={{ maxWidth: width }}
      >
        <div className={cx('flex items-start justify-between gap-3 pl-5 pr-3 pt-4', !children && 'pb-3')}>
          <div className="flex min-w-0 flex-col gap-1 pb-1">
            <h2 id={titleId} className="m-0 text-[15px] font-semibold leading-[1.35]">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="m-0 text-[14px] leading-normal text-ink-2">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="relative -mt-1 flex size-7 flex-none cursor-pointer items-center justify-center rounded-frame border-0 bg-transparent text-ink-2 before:absolute before:-inset-2 before:content-[''] hover:bg-hover hover:text-ink"
          >
            <WebIcon name="x" size={18} strokeWidth={2} />
          </button>
        </div>
        {children ? <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-3">{children}</div> : null}
        {footer ? <div className="flex flex-none flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</div> : null}
      </section>
    </div>
  );
}
