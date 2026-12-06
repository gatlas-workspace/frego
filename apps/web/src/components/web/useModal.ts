'use client';

import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Hành vi chung của khung nổi (Sheet, Dialog, Drawer):
 * - khi mở: đưa focus vào khung, khoá cuộn trang nền;
 * - Esc để đóng; Tab / Shift+Tab chỉ đi vòng trong khung (bẫy focus);
 * - khi đóng: trả focus về phần tử đã mở khung.
 *
 * `onClose` được giữ trong ref nên truyền hàm mới mỗi lần render (vd. `() => setOpen(false)`)
 * không làm effect chạy lại — nếu chạy lại, focus bị kéo về khung mỗi lần gõ phím trong ô nhập có điều khiển.
 * Chỉ dùng API phổ biến (querySelectorAll, style.overflow) để chạy được trong trình duyệt của Zalo, Facebook.
 */
export function useModal(open: boolean, onClose: (() => void) | undefined, panel: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = panel.current;
    el?.focus();
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const items = Array.prototype.slice.call(el.querySelectorAll(FOCUSABLE)) as HTMLElement[];
      if (items.length === 0) {
        e.preventDefault();
        el.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === el)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      body.style.overflow = prevOverflow;
      if (prev && typeof prev.focus === 'function') prev.focus();
    };
  }, [open, panel]);
}
