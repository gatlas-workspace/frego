import type { ReactNode } from 'react';

// Kiểu và hàm thuần của danh sách kiểm — tách khỏi Checklist.tsx ('use client') để server action dùng được.

export type ChecklistItem = {
  key: string;
  /** Mục cần kiểm, 14px đậm 500, vd. "Ưu đãi rõ ràng". */
  title: ReactNode;
  /** Giải thích 13px xám, vd. "Nói rõ món, mua bao nhiêu, tặng gì". */
  text?: ReactNode;
};

/** Đã đánh dấu đủ mọi mục chưa (dùng trước khi cho bấm Duyệt / Cho hiện). */
export function isChecklistComplete(items: readonly ChecklistItem[], checked: readonly string[]): boolean {
  return items.every((it) => checked.includes(it.key));
}
