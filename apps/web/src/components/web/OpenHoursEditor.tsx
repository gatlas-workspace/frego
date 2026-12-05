'use client';

import { useState, type ChangeEvent, type ReactNode } from 'react';
import { cx } from './cx';
import { OPEN_HOURS_ROWS, normalizeTime, type OpenHoursRow } from './open-hours';
import { Toggle } from './Toggle';

export type OpenHoursEditorProps = {
  /** Có điều khiển: các dòng hiện tại + onChange. */
  value?: OpenHoursRow[];
  onChange?: (rows: OpenHoursRow[]) => void;
  /** Không điều khiển: dòng ban đầu. Mặc định OPEN_HOURS_ROWS. */
  defaultValue?: OpenHoursRow[];
  /**
   * Tiền tố tên trường cho form: gửi `${name}.${key}.open`, `${name}.${key}.close`, và `${name}.${key}.closed=on` khi nghỉ.
   * Bỏ trống thì không gửi gì (dùng onChange).
   */
  name?: string;
  /** Lỗi theo dòng (key → câu lỗi), vd. { weekdays: "Giờ đóng phải sau giờ mở." }. */
  errors?: Partial<Record<string, ReactNode>>;
  /** Chữ khi nghỉ. Mặc định "Nghỉ cả ngày". */
  closedText?: string;
  className?: string;
};

const timeBox = 'flex h-8 w-[76px] flex-none items-center rounded-ctl';
const timeBoxOk = 'bg-field shadow-field focus-within:bg-white focus-within:shadow-field-focus';
const timeBoxError = 'bg-white shadow-field-error';
const timeInput =
  'web-field h-full w-full rounded-ctl border-0 bg-transparent px-2 text-center text-[14px] text-ink tabular-nums outline-none focus-visible:outline-none';

/**
 * Bộ sửa giờ mở cửa theo ngày (WebDnHoSo "Giờ mở cửa"): mỗi dòng = nhãn ngày 56px, ô giờ mở – ô giờ đóng (76×32),
 * công tắc "Nghỉ" bên phải; bật Nghỉ thì thay hai ô bằng chữ "Nghỉ cả ngày". Đường kẻ mảnh giữa các dòng.
 * Ô giờ là ô chữ bàn phím số (không dùng <input type="time"> vì webview Zalo/Facebook hiển thị không đều), tự chuẩn hoá khi rời ô.
 * Chỉ là giao diện: kiểm giờ hợp lệ ở server action / service.
 */
export function OpenHoursEditor({
  value,
  onChange,
  defaultValue = OPEN_HOURS_ROWS,
  name,
  errors,
  closedText = 'Nghỉ cả ngày',
  className,
}: OpenHoursEditorProps) {
  const [inner, setInner] = useState<OpenHoursRow[]>(defaultValue);
  const controlled = value !== undefined && onChange !== undefined;
  const rows = controlled ? value : inner;
  const set = (next: OpenHoursRow[]) => (controlled ? onChange(next) : setInner(next));
  const patch = (key: string, p: Partial<OpenHoursRow>) => set(rows.map((r) => (r.key === key ? { ...r, ...p } : r)));

  return (
    <div className={cx('flex flex-col', className)}>
      {rows.map((r, i) => {
        const sr = r.srLabel ?? r.label;
        const rowId = `gio-${name ?? 'mo-cua'}-${r.key}`;
        const err = errors?.[r.key];
        const field = (which: 'open' | 'close') => (
          <span className={cx(timeBox, err ? timeBoxError : timeBoxOk)}>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={5}
              placeholder={which === 'open' ? '07:00' : '22:00'}
              name={name ? `${name}.${r.key}.${which}` : undefined}
              value={r[which]}
              aria-label={`${which === 'open' ? 'Giờ mở' : 'Giờ đóng'} ${sr}`}
              aria-invalid={err ? true : undefined}
              aria-describedby={err ? `${rowId}-loi` : undefined}
              onChange={(e: ChangeEvent<HTMLInputElement>) => patch(r.key, { [which]: e.currentTarget.value })}
              onBlur={(e) => {
                const n = normalizeTime(e.currentTarget.value);
                if (n && n !== r[which]) patch(r.key, { [which]: n });
              }}
              className={timeInput}
            />
          </span>
        );
        return (
          <div key={r.key} className={cx('flex flex-col py-1', i < rows.length - 1 && 'shadow-soft-b')}>
            <div role="group" aria-labelledby={`${rowId}-nhan`} className="flex min-h-10 items-center gap-3">
              <span id={`${rowId}-nhan`} className="w-14 flex-none text-[14px] font-medium">
                <span aria-hidden="true">{r.label}</span>
                <span className="sr-only">{sr}</span>
              </span>
              {r.closed ? (
                <span className="min-w-0 flex-1 text-[14px] text-ink-2">{closedText}</span>
              ) : (
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  {field('open')}
                  <span aria-hidden="true" className="text-ink-2">
                    –
                  </span>
                  {field('close')}
                </span>
              )}
              {r.closed && name ? (
                <>
                  <input type="hidden" name={`${name}.${r.key}.open`} value={r.open} />
                  <input type="hidden" name={`${name}.${r.key}.close`} value={r.close} />
                </>
              ) : null}
              <label className="flex min-h-9 flex-none cursor-pointer items-center gap-2 rounded-ctl px-1.5 text-[13px] text-ink">
                <span aria-hidden="true">Nghỉ</span>
                <Toggle
                  label={`Nghỉ ${sr}`}
                  name={name ? `${name}.${r.key}.closed` : undefined}
                  checked={r.closed}
                  onChange={(on) => patch(r.key, { closed: on })}
                />
              </label>
            </div>
            {err ? (
              <span id={`${rowId}-loi`} className="pb-1 pl-[68px] text-[12px] leading-[1.4] text-danger">
                {err}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
