'use client';

import { CopyText } from '@/components/web/CopyText';

/**
 * @deprecated Dùng `CopyText` (variant "field") trong `@/components/web`. File giữ lại để TopupPanel và mã cũ vẫn chạy.
 *
 * Một dòng thông tin chuyển khoản + nút "Chép". Chép 3 bậc (CopyText): navigator.clipboard → execCommand("copy")
 * → chữ trong ô được chọn sẵn kèm dòng "Nhấn giữ để chép". Chạy được trong trình duyệt của Zalo, Facebook.
 */
export function CopyField({ label, value, copyValue, mono }: { label: string; value: string; copyValue?: string; mono?: boolean }) {
  return <CopyText variant="field" label={label} value={copyValue ?? value} display={value} mono={mono} />;
}
