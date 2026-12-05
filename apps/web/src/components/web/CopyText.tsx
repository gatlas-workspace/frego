'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { copyToClipboard, selectAllIn, type CopyResult } from './copy';
import { cx } from './cx';
import { WebIcon } from './WebIcon';

export type CopyTextVariant = 'field' | 'code' | 'inline';
/**
 * web: cổng doanh nghiệp, quản trị (Notion). app: trang công khai /moi, /r (màu app, bo mềm).
 * hero: khối mã trên nền tím (V32-TrangMoi), chỉ cho `variant="code"`; biến thể khác coi như `app`.
 */
export type CopyTextAppearance = 'web' | 'app' | 'hero';

export type CopyTextProps = {
  /** Chữ được chép (vd. số tài khoản không dấu cách, mã mời, địa chỉ). */
  value: string;
  /** Chữ hiển thị nếu khác `value` (vd. số tài khoản có dấu cách). Mặc định = value. */
  display?: string;
  /**
   * Nhãn của chữ: field = nhãn trên ô; code = tiêu đề khung ("Mã mời"); inline = chữ trên nút nếu không có buttonLabel.
   * Cũng dùng để đặt tên nút cho trình đọc màn hình ("Chép số tài khoản").
   */
  label?: string;
  /**
   * field: nhãn + ô chữ chỉ đọc + nút "Chép" (thông tin chuyển khoản ở Ví).
   * code: khung nét đứt, mã chữ lớn + nút "Chép mã" (mã mời).
   * inline: chỉ một nút; khi không chép được thì hiện hộp chữ chọn sẵn bên dưới (chép địa chỉ, chép liên kết).
   */
  variant?: CopyTextVariant;
  appearance?: CopyTextAppearance;
  /** Chữ trên nút. Mặc định: field "Chép", code "Chép mã", inline = label hoặc "Chép". */
  buttonLabel?: string;
  /** Tên nút cho trình đọc màn hình. Mặc định "Chép <label viết thường>" hoặc "Chép <value>". */
  buttonAriaLabel?: string;
  /** Chữ khi đã chép. Mặc định "Đã chép". */
  copiedLabel?: string;
  /** Dòng hướng dẫn ở bậc 3. Mặc định "Nhấn giữ để chép". */
  hint?: string;
  /** Chữ đơn cách (mã, số tài khoản). */
  mono?: boolean;
  /** id của ô chữ (field). Mặc định tự sinh. */
  id?: string;
  /**
   * Nhãn đọc của mã cho trình đọc màn hình (vd. `Mã ${spellCode(code)}` → "Mã M I N H A 7 K"). Có thì chữ mã hiện ra
   * bị ẩn với trình đọc màn hình và nhãn này được đọc thay. Hiện chỉ dùng cho `variant="code"`.
   */
  spokenValue?: string;
  /** Chữ trong hộp lỗi khi không chép tự động được (`appearance="hero"`). Mặc định theo bảng V32-TrangMoi. */
  failText?: string;
  /** Gọi sau mỗi lần bấm chép, kèm bậc đã dùng ('clipboard' | 'execCommand' | 'manual'). */
  onCopy?: (result: CopyResult) => void;
  className?: string;
};

type State = 'idle' | 'ok' | 'manual';

const FAIL_TITLE = 'Chưa chép tự động được';
const HERO_FAIL = 'Trình duyệt này không cho chép tự động. Giữ ngón tay lên mã ở trên để chọn và chép.';
const COPIED_MS = 2500;

/**
 * Chép chữ 3 bậc (CopyText): navigator.clipboard → document.execCommand("copy") → hộp chữ chọn sẵn "Nhấn giữ để chép".
 * Chạy được trong trình duyệt của Zalo/Facebook (không dùng API mới). Kết quả đọc cho trình đọc màn hình qua vùng role="status".
 * Thay cho CopyField (Ví doanh nghiệp) và InviteCode (/moi) — hai file cũ giữ lại, gọi CopyText bên trong.
 */
export function CopyText({
  value,
  display,
  label,
  variant = 'field',
  appearance = 'web',
  buttonLabel,
  buttonAriaLabel,
  copiedLabel = 'Đã chép',
  hint = 'Nhấn giữ để chép',
  mono = false,
  id,
  spokenValue,
  failText = HERO_FAIL,
  onCopy,
  className,
}: CopyTextProps) {
  const autoId = useId();
  const fieldId = id ?? `chep-${autoId}`;
  const textRef = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<State>('idle');
  const shown = display ?? value;
  const hero = appearance === 'hero' && variant === 'code';
  const app = appearance === 'app' || appearance === 'hero';

  useEffect(() => {
    if (state !== 'ok') return;
    const t = setTimeout(() => setState('idle'), COPIED_MS);
    return () => clearTimeout(t);
  }, [state]);

  // Bậc 3: chọn sẵn chữ sau khi hộp dự phòng đã hiện.
  useEffect(() => {
    if (state === 'manual') selectAllIn(textRef.current);
  }, [state]);

  const copy = async () => {
    const r = await copyToClipboard(value);
    setState(r === 'manual' ? 'manual' : 'ok');
    onCopy?.(r);
  };

  const btnText = buttonLabel ?? (variant === 'code' ? 'Chép mã' : variant === 'inline' ? (label ?? 'Chép') : 'Chép');
  const aria = buttonAriaLabel ?? (label ? `Chép ${label.toLocaleLowerCase('vi')}` : `Chép ${value}`);
  const ok = state === 'ok';
  const live = ok ? copiedLabel : state === 'manual' ? `${FAIL_TITLE}. ${hint}.` : '';

  const button = hero ? (
    <button
      type="button"
      onClick={copy}
      aria-label={ok ? undefined : aria}
      className={cx(
        'inline-flex min-h-12 min-w-28 flex-none cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[14px] border-0 px-4 text-[14px] font-bold transition-colors',
        ok ? 'bg-app-good-soft text-app-good-ink' : 'bg-app-surface text-app-primary hover:bg-app-primary-soft',
      )}
    >
      <WebIcon name={ok ? 'check' : 'copy'} size={16} strokeWidth={2} />
      {ok ? copiedLabel : btnText}
    </button>
  ) : app ? (
      <button
        type="button"
        onClick={copy}
        aria-label={ok ? undefined : aria}
        className={cx(
          'inline-flex min-h-11 min-w-[88px] flex-none cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-app-small border-0 px-3.5 text-[14px] font-bold transition-colors',
          ok ? 'bg-app-live text-app-live-ink' : 'bg-app-surface text-app-primary shadow-app-ring-chip hover:bg-app-alt',
        )}
      >
        <WebIcon name={ok ? 'check' : 'copy'} size={16} strokeWidth={2} />
        {ok ? copiedLabel : btnText}
      </button>
    ) : (
      <button
        type="button"
        onClick={copy}
        aria-label={ok ? undefined : aria}
        className={cx(
          'relative inline-flex flex-none cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap border-0 text-[14px] leading-none transition-colors',
          variant === 'code'
            ? 'min-h-11 min-w-[88px] rounded-tile px-3.5 font-semibold'
            : // Nhìn cao 28px như WebButton sm; vùng chạm 44px trên màn hình cảm ứng.
              "h-7 rounded-ctl px-2 font-medium pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-2 pointer-coarse:before:content-['']",
          ok ? 'bg-tag-green text-tag-green-ink' : 'bg-white text-ink shadow-btn-secondary hover:bg-hover',
        )}
      >
        {variant === 'inline' ? <WebIcon name={ok ? 'check' : 'copy'} size={16} strokeWidth={2} /> : null}
        {ok ? copiedLabel : btnText}
      </button>
    );

  const statusRegion = (
    <span role="status" aria-live="polite" className="sr-only">
      {live}
    </span>
  );

  const failBox = (withText: boolean) =>
    state === 'manual' ? (
      <div
        className={cx(
          'flex flex-col gap-0.5 motion-safe:animate-fade-up',
          app
            ? 'rounded-app-block border-[1.5px] border-dashed border-app-primary bg-app-surface px-3.5 py-3'
            : 'rounded-frame border border-dashed border-line-strong bg-field px-3 py-2.5',
        )}
      >
        <span className={cx('text-[12px] font-semibold', app ? 'text-app-muted' : 'text-ink-2')}>{FAIL_TITLE}</span>
        {withText ? (
          <span
            ref={(el) => {
              textRef.current = el;
            }}
            className={cx(
              'select-all break-all [-webkit-user-select:all]',
              app ? 'text-[16px] font-bold leading-6 text-app-ink' : 'text-[14px] font-semibold text-ink',
              mono && 'font-mono',
            )}
          >
            {shown}
          </span>
        ) : null}
        <span className={cx('text-[13px] leading-5', app ? 'text-app-ink-2' : 'text-ink-2')}>{hint}</span>
      </div>
    ) : null;

  if (variant === 'inline') {
    return (
      <div className={cx('flex flex-col items-start gap-2', className)}>
        {button}
        {failBox(true)}
        {statusRegion}
      </div>
    );
  }

  if (variant === 'code' && hero) {
    const headingId = `${fieldId}-nhan`;
    return (
      <div className={cx('flex flex-col gap-2.5', className)}>
        <section
          aria-labelledby={label ? headingId : undefined}
          aria-label={label ? undefined : 'Mã'}
          className="flex flex-col gap-2 rounded-app-card bg-linear-140 from-app-glow via-app-primary via-52% to-app-primary-deep px-5 pb-[18px] pt-4 text-white shadow-app-card"
        >
          {label ? (
            <span id={headingId} className="text-[12px] font-semibold leading-4 text-app-on-hero">
              {label}
            </span>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {spokenValue ? <span className="sr-only">{spokenValue}</span> : null}
            <span
              ref={(el) => {
                textRef.current = el;
              }}
              aria-hidden={spokenValue ? true : undefined}
              className={cx(
                'min-w-0 select-all break-all text-[28px] font-extrabold leading-9 tracking-[0.08em] text-white [-webkit-user-select:all]',
                mono && 'font-mono',
              )}
            >
              {shown}
            </span>
            {button}
          </div>
          {statusRegion}
        </section>
        {state === 'manual' ? (
          <p role="alert" className="m-0 rounded-app-block bg-app-err-soft px-3.5 py-3 text-[13px] font-semibold leading-5 text-app-err motion-safe:animate-fade-up">
            {failText}
          </p>
        ) : null}
      </div>
    );
  }

  if (variant === 'code') {
    const headingId = `${fieldId}-nhan`;
    return (
      <section
        aria-labelledby={label ? headingId : undefined}
        aria-label={label ? undefined : 'Mã'}
        className={cx(
          'flex flex-col gap-2.5 p-4',
          app ? 'rounded-app-block bg-app-surface shadow-app-card' : 'rounded-[10px] border border-dashed border-line-strong bg-field',
          className,
        )}
      >
        {label ? (
          <span id={headingId} className={cx('text-[13px] font-semibold', app ? 'text-app-muted' : 'text-ink-2')}>
            {label}
          </span>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {spokenValue ? <span className="sr-only">{spokenValue}</span> : null}
          <span
            ref={(el) => {
              textRef.current = el;
            }}
            aria-hidden={spokenValue ? true : undefined}
            className={cx(
              'min-w-0 select-all break-all [-webkit-user-select:all]',
              app ? 'text-[28px] font-extrabold leading-9 tracking-[0.08em] text-app-ink' : 'text-[30px] font-bold tracking-[3px] text-ink',
              mono && 'font-mono',
            )}
          >
            {shown}
          </span>
          {button}
        </div>
        {state === 'manual' ? (
          <p
            className={cx(
              'm-0 px-2.5 py-2 text-[13px] leading-normal motion-safe:animate-fade-up',
              app ? 'rounded-app-small bg-app-deal text-app-deal-ink' : 'rounded-md bg-tag-amber text-tag-amber-ink',
            )}
          >
            {FAIL_TITLE}. Mã đã được chọn sẵn, {hint.charAt(0).toLocaleLowerCase('vi') + hint.slice(1)}.
          </p>
        ) : null}
        {statusRegion}
      </section>
    );
  }

  // field
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      {label ? (
        <label htmlFor={fieldId} className={cx('text-[12px]', app ? 'font-semibold text-app-muted' : 'font-medium text-ink-2')}>
          {label}
        </label>
      ) : null}
      <div className="flex items-center gap-2">
        <input
          ref={(el) => {
            textRef.current = el;
          }}
          id={fieldId}
          readOnly
          value={shown}
          aria-label={label ? undefined : 'Chữ để chép'}
          onFocus={(e) => selectAllIn(e.currentTarget)}
          className={cx(
            'min-w-0 flex-1 border px-2 py-1.5 text-[14px] font-semibold',
            app ? 'rounded-app-small border-app-line bg-app-surface text-app-ink' : 'rounded-ctl border-line bg-white text-ink',
            mono && 'font-mono',
          )}
        />
        {button}
      </div>
      {state === 'manual' ? (
        <span className={cx('text-[12px] leading-[1.4] motion-safe:animate-fade-up', app ? 'text-app-ink-2' : 'text-ink-2')}>
          {FAIL_TITLE}. Chữ đã được chọn sẵn, {hint.charAt(0).toLocaleLowerCase('vi') + hint.slice(1)}.
        </span>
      ) : null}
      {statusRegion}
    </div>
  );
}
