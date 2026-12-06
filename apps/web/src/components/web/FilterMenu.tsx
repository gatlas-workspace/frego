'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from './cx';
import { WebIcon } from './WebIcon';

export type FilterMenuItem = {
  key: string;
  label: ReactNode;
  /** Đường dẫn đã gắn bộ lọc này (giữ các tham số khác). */
  href: string;
  active?: boolean;
  /** Phần đầu dòng, vd. chấm màu loại địa điểm. */
  leading?: ReactNode;
};

export type FilterMenuProps = {
  /** Tên bộ lọc, vd. "Loại". */
  label: string;
  /** Giá trị đang chọn, vd. "Tất cả" hoặc "Công viên". */
  value: ReactNode;
  items: FilterMenuItem[];
  /** Đang lọc (khác "Tất cả"): nút tô xám, chữ đậm. */
  active?: boolean;
  className?: string;
};

/**
 * Nút lọc có menu (WebQtDiaDiem): "Loại: Tất cả ▾" mở danh sách lựa chọn, mỗi lựa chọn là một liên kết nên bộ lọc nằm
 * trên URL và chạy cả khi chưa tải JS (dùng <details>, có trong mọi trình duyệt kể cả Zalo, Facebook).
 * Bấm ra ngoài, chọn xong hoặc Esc thì đóng; Esc trả focus về nút.
 */
export function FilterMenu({ label, value, items, active = false, className }: FilterMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onDown = (e: MouseEvent) => {
      if (el.open && !el.contains(e.target as Node)) el.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !el.open) return;
      el.open = false;
      el.querySelector('summary')?.focus();
    };
    // Tab ra khỏi menu (kể cả mở menu bên cạnh bằng bàn phím) thì đóng, để không có hai menu chồng nhau.
    // relatedTarget rỗng (Safari không đặt focus khi bấm liên kết) thì bỏ qua: đóng lúc đó sẽ nuốt cú bấm vào mục.
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (el.open && next && !el.contains(next)) el.open = false;
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    el.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      el.removeEventListener('focusout', onFocusOut);
    };
  }, []);
  // Chọn xong: đóng và trả focus về nút, để người dùng bàn phím ở lại chỗ bộ lọc sau khi trang đổi URL.
  const close = () => {
    const el = ref.current;
    if (!el) return;
    el.open = false;
    el.querySelector('summary')?.focus();
  };
  return (
    <details ref={ref} className={cx('group relative flex-none', className)}>
      <summary
        className={cx(
          'relative flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-frame border border-line-strong px-2.5 text-[14px] whitespace-nowrap text-ink',
          // Máy cảm ứng: vùng chạm cao 44px (lớp ::before trong suốt), như Button.
          "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-1.5 pointer-coarse:before:content-['']",
          '[&::-webkit-details-marker]:hidden hover:bg-hover group-open:border-blue',
          active ? 'bg-grey' : 'bg-white',
        )}
      >
        <span className="text-ink-2">{label}:</span>
        <span className={active ? 'font-semibold' : undefined}>{value}</span>
        <WebIcon name="caret" size={14} strokeWidth={2} className="text-nav-icon" />
      </summary>
      <div role="group" aria-label={`Chọn ${label.toLowerCase()}`} className="absolute top-full left-0 z-30 mt-1 flex max-h-80 w-56 flex-col overflow-y-auto rounded-frame bg-white p-1 shadow-pop">
        {items.map((it) => (
          <Link
            key={it.key}
            href={it.href}
            scroll={false}
            onClick={close}
            aria-current={it.active ? 'true' : undefined}
            className={cx(
              'flex min-h-8 items-center gap-2 rounded-ctl px-2 text-[14px] text-ink no-underline hover:bg-hover pointer-coarse:min-h-11',
              it.active && 'bg-grey font-medium',
            )}
          >
            {it.leading}
            <span className="min-w-0 flex-1">{it.label}</span>
            {it.active ? <WebIcon name="check" size={14} strokeWidth={2} className="text-ink-2" /> : null}
          </Link>
        ))}
      </div>
    </details>
  );
}
