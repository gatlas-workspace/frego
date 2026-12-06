import type { ChangeEvent, ReactNode } from 'react';
import { cx } from './cx';

/** Ngày trong tuần theo ISO: 1 = Thứ Hai … 7 = Chủ nhật (khớp `isodow` của Postgres). */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const WEEKDAYS: ReadonlyArray<{ value: IsoWeekday; short: string; name: string }> = [
  { value: 1, short: 'T2', name: 'Thứ Hai' },
  { value: 2, short: 'T3', name: 'Thứ Ba' },
  { value: 3, short: 'T4', name: 'Thứ Tư' },
  { value: 4, short: 'T5', name: 'Thứ Năm' },
  { value: 5, short: 'T6', name: 'Thứ Sáu' },
  { value: 6, short: 'T7', name: 'Thứ Bảy' },
  { value: 7, short: 'CN', name: 'Chủ nhật' },
];

export const ALL_WEEKDAYS: IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7];

/**
 * Chữ gọn cho danh sách ngày, như WebDnTaoChienDich: [1..7] → "mọi ngày"; [1,2,3,4,5] → "T2–T6"; [1,3,6] → "T2, T4, T7";
 * [1,2,6,7] → "T2, T3, T7, CN" (chuỗi liền từ 3 ngày mới gộp bằng gạch EN). Rỗng → "".
 */
export function weekdaysText(days: readonly number[]): string {
  const list = ALL_WEEKDAYS.filter((d) => days.includes(d));
  if (list.length === 7) return 'mọi ngày';
  const short = (d: number) => WEEKDAYS[d - 1].short;
  const runs: [number, number][] = [];
  for (const d of list) {
    const last = runs[runs.length - 1];
    if (last && last[1] === d - 1) last[1] = d;
    else runs.push([d, d]);
  }
  return runs
    .map(([a, b]) => (b - a >= 2 ? `${short(a)}–${short(b)}` : list.filter((d) => d >= a && d <= b).map(short).join(', ')))
    .join(', ');
}

export type DayChipsProps = {
  /** Nhãn nhóm 12px phía trên (vd. "Ngày tặng"). Cũng là tên nhóm cho trình đọc màn hình. */
  label: ReactNode;
  /** id gốc: nhãn = `${id}-nhan`, dòng lỗi = `${id}-loi`. Bắt buộc. */
  id: string;
  /** Tên trường — form gửi nhiều giá trị `name=1&name=3…` (đọc bằng formData.getAll(name)). */
  name?: string;
  /** Không điều khiển (Server Component / form). Mặc định mọi ngày. */
  defaultValue?: readonly number[];
  /** Có điều khiển — đi kèm onChange, chỉ trong Client Component. */
  value?: readonly number[];
  onChange?: (days: IsoWeekday[]) => void;
  /** Dòng lỗi đỏ dưới hàng chip, vd. "Chọn ít nhất 1 ngày.". */
  error?: ReactNode;
  disabled?: boolean;
  className?: string;
};

/**
 * Chip chọn ngày trong tuần (WebDnTaoChienDich "Ngày tặng"): 7 ô 40×32, bo 4px.
 * Ô đang chọn nền xanh nhạt, viền xanh 2px, chữ xanh đậm 600; ô chưa chọn nền trắng viền mảnh.
 * Mỗi ô là checkbox thật (gửi được trong form, bàn phím Space để bật/tắt), tên đọc đầy đủ "Thứ Hai"….
 * Vùng chạm nới ra 44px trên màn hình cảm ứng.
 */
export function DayChips({ label, id, name, defaultValue = ALL_WEEKDAYS, value, onChange, error, disabled, className }: DayChipsProps) {
  const controlled = value !== undefined && onChange !== undefined;
  const labelId = `${id}-nhan`;
  const errorId = `${id}-loi`;
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <span id={labelId} className="text-[12px] font-medium leading-[1.3] text-ink-2">
        {label}
      </span>
      <div
        id={id}
        role="group"
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        className="flex flex-wrap gap-1 scroll-mt-6"
      >
        {WEEKDAYS.map((d) => (
          <label
            key={d.value}
            className={cx(
              'relative block h-8 w-10 flex-none',
              "pointer-coarse:before:absolute pointer-coarse:before:-inset-x-0.5 pointer-coarse:before:-inset-y-1.5 pointer-coarse:before:content-['']",
            )}
          >
            <input
              type="checkbox"
              name={name}
              value={d.value}
              disabled={disabled}
              aria-label={d.name}
              className="peer absolute inset-0 z-10 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
              {...(controlled
                ? {
                    checked: value.includes(d.value),
                    onChange: (e: ChangeEvent<HTMLInputElement>) => {
                      const on = e.currentTarget.checked;
                      const next = ALL_WEEKDAYS.filter((x) => (x === d.value ? on : value.includes(x)));
                      onChange(next);
                    },
                  }
                : { defaultChecked: defaultValue.includes(d.value) })}
            />
            <span
              aria-hidden="true"
              className={cx(
                'pointer-events-none flex h-full w-full items-center justify-center rounded-ctl bg-white text-[13px] text-ink shadow-outline',
                'peer-checked:bg-blue-soft peer-checked:font-semibold peer-checked:text-blue-deep peer-checked:shadow-choice-on',
                'peer-hover:bg-sidebar peer-checked:peer-hover:bg-blue-soft peer-disabled:opacity-50',
                'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue',
              )}
            >
              {d.short}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <span id={errorId} role="status" className="text-[12px] leading-[1.4] text-danger">
          {error}
        </span>
      ) : null}
    </div>
  );
}
