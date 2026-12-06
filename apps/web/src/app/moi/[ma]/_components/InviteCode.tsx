'use client';

import { CopyText } from '@/components/web/CopyText';

/**
 * @deprecated Dùng `CopyText` (variant "code") trong `@/components/web`. File giữ lại để trang /moi hiện tại vẫn chạy;
 * dựng lại /moi theo V32-TrangMoi ở đợt 7.
 *
 * Ô mã mời + nút "Chép mã" (V3-TrangMoi). Chép 3 bậc (CopyText): navigator.clipboard → execCommand("copy")
 * → mã được chọn sẵn kèm dòng "Nhấn giữ để chép". Chạy được trong trình duyệt của Zalo, Facebook.
 */
export function InviteCode({ code }: { code: string }) {
  return <CopyText variant="code" label="Mã mời" value={code} buttonLabel="Chép mã" buttonAriaLabel={`Chép mã ${code}`} />;
}
