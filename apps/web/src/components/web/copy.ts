/**
 * Chép chữ vào bộ nhớ tạm theo 3 bậc, chạy được trong trình duyệt của Zalo và Facebook:
 * 1. `navigator.clipboard.writeText` — khi trình duyệt có và trang chạy https (`window.isSecureContext`);
 * 2. `document.execCommand('copy')` trên một ô chữ tạm (webview cũ, trang http);
 * 3. không chép được → trả `'manual'`: giao diện hiện hộp chữ chọn sẵn kèm dòng "Nhấn giữ để chép".
 *
 * Chỉ gọi trong trình duyệt (trong hàm xử lý sự kiện). Không ném lỗi.
 */
export type CopyResult = 'clipboard' | 'execCommand' | 'manual';

function execCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.setAttribute('aria-hidden', 'true');
  // Đặt ngoài tầm mắt nhưng vẫn chọn được; cỡ chữ 16px để iOS không phóng to trang.
  ta.style.position = 'fixed';
  ta.style.top = '0';
  ta.style.left = '0';
  ta.style.width = '1px';
  ta.style.height = '1px';
  ta.style.opacity = '0';
  ta.style.fontSize = '16px';
  const active = document.activeElement as HTMLElement | null;
  document.body.appendChild(ta);
  let ok = false;
  try {
    ta.focus();
    ta.select();
    try {
      ta.setSelectionRange(0, text.length);
    } catch {
      /* một số webview không hỗ trợ */
    }
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  if (active && typeof active.focus === 'function') active.focus();
  return ok;
}

export async function copyToClipboard(text: string): Promise<CopyResult> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof window !== 'undefined' && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return 'clipboard';
    }
  } catch {
    /* bị chặn quyền hoặc webview không cho — thử bậc 2 */
  }
  return execCopy(text) ? 'execCommand' : 'manual';
}

/**
 * Chọn sẵn toàn bộ chữ trong một phần tử (bậc 3): ô nhập thì select(), phần tử thường thì dùng Range.
 * Người dùng chỉ cần nhấn giữ rồi chọn "Sao chép".
 */
export function selectAllIn(el: HTMLElement | null) {
  if (!el) return;
  try {
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.focus();
      el.select();
      try {
        el.setSelectionRange(0, el.value.length);
      } catch {
        /* một số webview không hỗ trợ */
      }
      return;
    }
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel || !document.createRange) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  } catch {
    /* không chọn được thì người dùng tự nhấn giữ: chữ đã đặt user-select: all */
  }
}
