"use client";

/**
 * Khung `<details>` của menu điện thoại ở đầu trang landing. Menu vẫn mở/đóng được khi chưa có JS
 * (thẻ details gốc). Phần JS chỉ đóng menu sau khi chạm một link mục, để menu không che nội dung vừa cuộn tới.
 */
export function MobileMenuDetails({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <details
      className={className}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) e.currentTarget.open = false;
      }}
    >
      {children}
    </details>
  );
}
