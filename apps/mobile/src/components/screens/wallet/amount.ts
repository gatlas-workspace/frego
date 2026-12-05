/**
 * TẠM: lấy số tiền (đ) từ chữ đã định dạng ("−10.000đ" → 10000) để đưa vào `<Price>`.
 * Chỉ dùng cho view chưa có trường số (`UsedVoucherView.amount`, `RewardView.amount`: đã ghi yêu cầu cho core).
 * Khi core có trường số thì bỏ hàm này.
 */
export function amountOf(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}
