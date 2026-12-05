// Dữ liệu và hàm thuần của bộ sửa giờ mở cửa — tách khỏi OpenHoursEditor.tsx ('use client')
// để Server Component và server action dùng được (import từ file 'use client' chỉ nhận được tham chiếu client).

/** Một dòng giờ mở cửa. `key` dùng làm tên trường; `open`/`close` dạng "HH:MM". */
export type OpenHoursRow = {
  key: string;
  /** Nhãn ngắn hiển thị, vd. "T2–T6", "T7", "CN". */
  label: string;
  /** Tên đọc đầy đủ cho trình đọc màn hình, vd. "Thứ Hai đến Thứ Sáu". Mặc định = label. */
  srLabel?: string;
  open: string;
  close: string;
  /** Nghỉ cả ngày. */
  closed: boolean;
};

/**
 * Ba dòng mặc định khớp `Business.openHours` (weekdays, saturday, sunday) và bảng WebDnHoSo.
 * Muốn sửa từng ngày thì truyền 7 dòng (key "1".."7", nhãn T2…CN).
 */
export const OPEN_HOURS_ROWS: OpenHoursRow[] = [
  { key: 'weekdays', label: 'T2–T6', srLabel: 'Thứ Hai đến Thứ Sáu', open: '07:00', close: '22:00', closed: false },
  { key: 'saturday', label: 'T7', srLabel: 'Thứ Bảy', open: '07:00', close: '22:00', closed: false },
  { key: 'sunday', label: 'CN', srLabel: 'Chủ nhật', open: '07:00', close: '22:00', closed: false },
];

/** "7:05" / "0705" / "7h05" / "07.05" → "07:05"; không đọc được hoặc quá 23:59 → null. */
export function normalizeTime(text: string): string | null {
  const t = text.trim();
  const m = /^(\d{1,2})[:.h]?(\d{2})$/.exec(t);
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}
