// Đầu màn v3.2 của nhóm Trang chủ (V32-TimKiem, V32-DiemDon, V32-ThemDiaDiem). Nay là lối tắt của
// `ScreenHeader variant="clear"` trong thư viện (giữ tên cũ để các màn đang trỏ tới khỏi đổi).
import type { ReactNode } from 'react';
import { ScreenHeader } from '@/components/ui';

export interface TopBarProps {
  /** Tiêu đề t-screen (vai trò header). Bỏ trống khi truyền `children` (thẻ tìm kiếm ở V32-TimKiem). */
  title?: string;
  /** Nhãn nút quay lại, VD "Quay lại trang chủ". */
  backLabel: string;
  /** Nội dung thay tiêu đề; nút quay lại khi đó lùi xuống 8 cạnh thẻ cao. */
  children?: ReactNode;
}

export function TopBar({ title, backLabel, children }: TopBarProps) {
  return (
    <ScreenHeader variant="clear" title={title} backLabel={backLabel}>
      {children}
    </ScreenHeader>
  );
}
