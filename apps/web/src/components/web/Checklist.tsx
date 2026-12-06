'use client';

import { useState, type ChangeEvent, type ReactNode } from 'react';
import { type ChecklistItem } from './checklist-utils';
import { cx } from './cx';
import { WebIcon } from './WebIcon';

export type ChecklistProps = {
  /** Các mục (thiết kế: 3 mục). */
  items: ChecklistItem[];
  /** Tiêu đề nhóm 13px đậm 600 xám, vd. "Kiểm ưu đãi tại quầy". Cũng là tên nhóm cho trình đọc màn hình. */
  title: string;
  /** id gốc của nhóm (tiêu đề = `${id}-tieu-de`, lỗi = `${id}-loi`). Bắt buộc. */
  id: string;
  /** Tên trường — form gửi `name=<key>` cho mỗi mục đã đánh dấu (formData.getAll(name)). */
  name?: string;
  /** Có điều khiển: các key đã đánh dấu + onChange. */
  value?: readonly string[];
  onChange?: (checked: string[]) => void;
  /** Không điều khiển: các key đánh dấu sẵn. */
  defaultValue?: readonly string[];
  /** Dòng lỗi đỏ dưới danh sách, vd. "Đánh dấu đủ 3 mục trước khi duyệt.". */
  error?: ReactNode;
  /** Cấp tiêu đề. Mặc định h3 (trong khung chi tiết của Duyệt). */
  headingLevel?: 'h2' | 'h3' | 'h4';
  /**
   * Kiểu mục. 'box' (mặc định): dòng nền xám nhạt, ô đánh dấu 18px (WebQtDuyet).
   * 'check' (WebQtKhoMa "Danh sách kiểm"): tiêu đề 14px đậm, mỗi mục viền 1px nền trắng, icon WebCheck
   * (vàng khi chưa kiểm, xanh khi đạt) và chữ "Chưa kiểm" / "Đạt" bên phải. Vẫn là checkbox thật.
   */
  variant?: 'box' | 'check';
  className?: string;
};

/**
 * Danh sách kiểm (WebQtDuyet "Kiểm ưu đãi tại quầy", WebQtKhoMa "Danh sách kiểm"): tiêu đề + "Đã kiểm n/3" bên phải,
 * mỗi mục là một dòng nền xám nhạt cao ≥ 44px, ô đánh dấu 18px (đã đánh dấu: nền xanh, dấu trắng).
 * Mỗi mục là checkbox thật trong <label> — cả dòng bấm được, Space để bật/tắt, gửi được trong form.
 * Chỉ là giao diện: server action vẫn phải kiểm đủ mục trước khi duyệt.
 */
export function Checklist({
  items,
  title,
  id,
  name,
  value,
  onChange,
  defaultValue = [],
  error,
  headingLevel = 'h3',
  variant = 'box',
  className,
}: ChecklistProps) {
  const [inner, setInner] = useState<string[]>(() => [...defaultValue]);
  const controlled = value !== undefined && onChange !== undefined;
  const checked = controlled ? value : inner;
  const done = items.filter((it) => checked.includes(it.key)).length;
  const H = headingLevel;
  const titleId = `${id}-tieu-de`;
  const errorId = `${id}-loi`;

  const toggle = (key: string, on: boolean) => {
    const next = items.map((it) => it.key).filter((k) => (k === key ? on : checked.includes(k)));
    if (controlled) onChange(next);
    else setInner(next);
  };

  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <H id={titleId} className={cx('m-0 font-semibold', variant === 'check' ? 'text-[14px] text-ink' : 'text-[13px] text-ink-2')}>
          {title}
        </H>
        <span role="status" className="text-[13px] text-ink-2 tabular-nums">
          Đã kiểm {done}/{items.length}
        </span>
      </div>
      <div role="group" id={id} aria-labelledby={titleId} aria-describedby={error ? errorId : undefined} className="flex flex-col gap-1.5">
        {items.map((it) => {
          const on = checked.includes(it.key);
          if (variant === 'check') {
            return (
              <label
                key={it.key}
                className="relative flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-frame border border-line bg-white px-2.5 py-2 text-ink hover:bg-hover"
              >
                <input
                  type="checkbox"
                  name={name}
                  value={it.key}
                  checked={on}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => toggle(it.key, e.currentTarget.checked)}
                  className="peer absolute size-px opacity-0"
                />
                <span className="flex min-w-0 flex-1 items-start gap-2 rounded-ctl peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue">
                  <span aria-hidden="true" className={cx('mt-0.5 flex size-[18px] flex-none items-center justify-center', on ? 'text-good' : 'text-warn')}>
                    <WebIcon name={on ? 'check' : 'info'} size={17} strokeWidth={2.4} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="text-[14px] leading-normal">{it.title}</span>
                    {it.text ? <span className="text-[13px] leading-normal text-ink-2">{it.text}</span> : null}
                  </span>
                </span>
                <span aria-hidden="true" className={cx('flex-none text-[13px] font-medium', on ? 'text-good' : 'text-ink-2')}>
                  {on ? 'Đạt' : 'Chưa kiểm'}
                </span>
              </label>
            );
          }
          return (
            <label
              key={it.key}
              className="relative flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-frame bg-sidebar px-2.5 py-2 text-ink hover:bg-hover"
            >
              <input
                type="checkbox"
                name={name}
                value={it.key}
                checked={on}
                onChange={(e: ChangeEvent<HTMLInputElement>) => toggle(it.key, e.currentTarget.checked)}
                className="peer absolute size-px opacity-0"
              />
              <span
                aria-hidden="true"
                className={cx(
                  'flex size-[18px] flex-none items-center justify-center rounded-ctl',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue',
                  on ? 'bg-blue text-white' : 'bg-white shadow-check-off',
                )}
              >
                {on ? <WebIcon name="check" size={14} strokeWidth={3} /> : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="text-[14px] font-medium">{it.title}</span>
                {it.text ? <span className="text-[13px] text-ink-2">{it.text}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={errorId} role="status" className="m-0 text-[13px] leading-normal text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
