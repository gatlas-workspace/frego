'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { placeObject3D, type BizAdView, type CategoryKey } from '@frego/core';
import {
  Button,
  Callout,
  Columns,
  Hint,
  Input,
  Object3DImg,
  Panel,
  PendingAction,
  PreviewBox,
  Status,
  WebIcon,
  hasObject3DImg,
  type Object3DName,
} from '@/components/web';
import { FilePick } from '@/app/doanh-nghiep/_components/FilePick';
import { useFormSubmit } from '@/app/doanh-nghiep/_lib/use-form-submit';
import { submitAdAction } from '../actions';

export type OfferWorkspaceProps = {
  /** Khung "Banner sau So giá" (Server Component). */
  banner: ReactNode;
  offer: BizAdView['offer'];
  category: CategoryKey;
  /** Tiêu đề banner đang chạy / chờ duyệt (= tiêu đề ưu đãi). */
  currentTitle: string;
  /** "Đang áp dụng" | "Chờ Frego duyệt" | null (chưa có banner). */
  status: { text: string; tone: 'green' | 'amber' } | null;
  canSubmit: boolean;
  /** Đang có bản chờ duyệt (bảng: nút "Rút lại yêu cầu"). */
  hasPending: boolean;
  submitBlockedText: string | null;
  titleMax: number;
  maxBytes: number;
};

/**
 * WebDnQuangCao (DN 8): "Ưu đãi tại quầy" (gửi Frego duyệt qua banner sẵn có), "Khách thấy trên app" (xem trước),
 * "Xác nhận mã tại quầy" (khoá: mã quầy chưa có, M6/P10).
 * Lưu được: ảnh + tiêu đề (submitAd). Chưa lưu được: giờ ưu đãi riêng, mã quầy, rút lại yêu cầu (chờ backend).
 */
export function OfferWorkspace({
  banner,
  offer,
  category,
  currentTitle,
  status,
  canSubmit,
  hasPending,
  submitBlockedText,
  titleMax,
  maxBytes,
}: OfferWorkspaceProps) {
  const { state, pending, onSubmit } = useFormSubmit(submitAdAction);
  const [title, setTitle] = useState(currentTitle);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const sent = state.status === 'ok';
  const err = (k: string) => (state.status === 'error' ? state.fieldErrors?.[k] : undefined);
  const shownTitle = title.trim() || currentTitle || 'Tiêu đề ưu đãi';
  const hoursText = `${offer.hoursFrom}–${offer.hoursTo}`;
  // Vật 3D của loại quán (DECISIONS #27/#28); loại chưa có ảnh trên web (vd. gym) thì dùng ghim như app.
  const placeKey = placeObject3D(category);
  const object3d: Object3DName = hasObject3DImg(placeKey) ? placeKey : 'pin';

  const submit = (e: FormEvent<HTMLFormElement>) => {
    if (file && file.size > maxBytes) {
      e.preventDefault();
      setFileError('Ảnh tối đa 1 MB. Chọn ảnh nhỏ hơn.');
      return;
    }
    onSubmit(e);
  };

  return (
    <Columns template="minmax(0,1.15fr) minmax(0,1fr)" stackBelow="lg">
      <div className="flex min-w-0 flex-col gap-5">
        {banner}
        <Panel
          title="Ưu đãi tại quầy"
          id="qc-ud"
          description="Khách đưa mã cho nhân viên quầy để nhận ưu đãi."
          action={sent ? <Status text="Chờ Frego duyệt" tone="amber" /> : status ? <Status text={status.text} tone={status.tone} /> : null}
        >
          <form onSubmit={submit} noValidate className="flex flex-col gap-3">
            <fieldset disabled={!canSubmit || sent} className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
              <legend className="sr-only">Ưu đãi tại quầy</legend>
              <Input
                label="Tiêu đề ưu đãi"
                id="qc-tieude"
                name="title"
                value={title}
                onChange={(e) => setTitle(e.currentTarget.value)}
                maxLength={titleMax}
                placeholder="VD: Mua 2 tặng 1"
                error={err('title')}
              />
              <input type="hidden" name="body" value="" />
              <FilePick
                icon="camera"
                name="Ảnh banner"
                meta="JPG, PNG hoặc WebP, tối đa 1 MB, nên 1200 × 675 px"
                accept="image/jpeg,image/png,image/webp"
                buttonLabel="Chọn ảnh"
                inputName="file"
                onFile={(f) => {
                  setFile(f);
                  setFileError(null);
                }}
                disabled={!canSubmit || sent}
              />
              {fileError || err('file') ? (
                <p role="alert" className="m-0 text-[12px] leading-[1.4] text-danger">
                  {fileError ?? err('file')}
                </p>
              ) : null}
            </fieldset>
            <div className="grid grid-cols-1 gap-3 @min-[480px]:grid-cols-3">
              {/* Giờ ưu đãi riêng chưa lưu được (cột mới của ad_banners): hiện khung giờ chiến dịch, khoá. */}
              <Input label="Áp dụng từ" id="qc-tu" value={offer.hoursFrom} readOnly disabled aria-describedby="qc-gio-cho" />
              <Input label="Đến" id="qc-den" value={offer.hoursTo} readOnly disabled aria-describedby="qc-gio-cho" />
              <Input label="Tiền tố mã (chỉ xem)" id="qc-tiento" value={offer.codePrefix} readOnly />
            </div>
            <Hint className="mt-0!">
              <span id="qc-gio-cho">Giờ ưu đãi riêng: chưa bật, chờ nối hệ thống. Đang theo khung giờ chiến dịch.</span>{' '}
              Mỗi khách sẽ nhận một mã riêng dạng {offer.sampleCode}: tiền tố của quán và 3 ký tự.
            </Hint>
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-ink-2">Điều kiện cố định</span>
              <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px]">
                <li className="flex items-center gap-2">
                  <WebIcon name="check" size={16} strokeWidth={2} className="flex-none text-good" />
                  Chỉ khách đi xe tới quán với mã của quán
                </li>
                <li className="flex items-center gap-2">
                  <WebIcon name="check" size={16} strokeWidth={2} className="flex-none text-good" />
                  Mỗi khách một mã, dùng một lần, hết hạn cuối ngày
                </li>
              </ul>
            </div>
            <div role="status">
              {sent ? (
                <Callout tone="blue" icon="clock" text={state.message} />
              ) : submitBlockedText ? (
                <Callout tone="amber" icon="clock" text={submitBlockedText} />
              ) : (
                <Callout text="Sửa tiêu đề, giờ hay ảnh thì Frego duyệt lại. Trong lúc chờ, bản đang chạy vẫn hiện cho khách." />
              )}
            </div>
            {state.status === 'error' && !state.fieldErrors ? <Callout tone="red" icon="x" role="alert" text={state.message} /> : null}
            <div className="flex flex-wrap items-center gap-2">
              {/* Rút lại bản chờ duyệt cần lệnh mới (ad_banners không cho doanh nghiệp sửa): khoá. */}
              {sent || hasPending ? (
                <PendingAction label="Rút lại yêu cầu" id="qc-rut-lai-cho" />
              ) : canSubmit ? (
                <Button type="submit" disabled={pending}>
                  {pending ? 'Đang gửi…' : 'Gửi Frego duyệt'}
                </Button>
              ) : null}
            </div>
          </form>
        </Panel>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <Panel title="Khách thấy trên app" id="qc-xem" description="Ví › Tại quán, sau khi khách đi xe tới quán với mã của quán.">
          <PreviewBox className="p-4!">
            {/* Thẻ kiểu app (bảng WebDnQuangCao, "Khách thấy trên app"): font app, bo 20, viền `.e1`, vật 3D theo loại quán. */}
            <article
              aria-label="Xem trước thẻ ưu đãi trên app"
              className="mx-auto flex w-full max-w-[380px] flex-col gap-3 rounded-[20px] border border-lp-hairline bg-app-surface p-3.5 font-app text-app-ink shadow-lp-e1"
            >
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="flex size-12 flex-none items-center justify-center rounded-[14px] bg-app-deal">
                  <Object3DImg name={object3d} size={34} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="inline-flex h-6 items-center self-start whitespace-nowrap rounded-xl bg-app-deal px-2.5 text-[12px] font-semibold leading-4 text-app-deal-ink">
                    Hôm nay {hoursText}
                  </span>
                  <span className="break-words text-[16px] font-bold leading-[22px] tracking-[-0.01em]">{shownTitle}</span>
                  <span className="text-[12px] leading-[17px] text-app-ink-2">{offer.placeLine}</span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[14px] bg-app-bg px-3.5 py-2.5">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[12px] font-semibold leading-4 text-app-muted">Mã ưu đãi tại quầy</span>
                  <span className="whitespace-nowrap text-[20px] font-extrabold leading-[26px] tracking-[0.06em]">{offer.sampleCode}</span>
                </span>
                <span className="inline-flex h-6 flex-none items-center whitespace-nowrap rounded-xl bg-app-good-soft px-2.5 text-[12px] font-semibold leading-4 text-app-good-ink">
                  Còn dùng được
                </span>
              </div>
            </article>
          </PreviewBox>
        </Panel>

        <Panel title="Xác nhận mã tại quầy" id="qc-quay" description="Nhập mã trên thẻ khách đưa, thấy “Hợp lệ” thì bấm Đã dùng.">
          {/* Mã quầy chưa có (bảng shop_offer_codes, RPC use_shop_offer: M6, P10): ô nhập và nút khoá thật. */}
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1 basis-[200px]">
              <Input label="Mã của khách" id="qc-ma" placeholder={`VD: ${offer.sampleCode}`} disabled autoComplete="off" />
            </div>
            <PendingAction label="Kiểm tra" id="qc-kiem-tra-cho" notePlacement="below" />
          </div>
          <p className="m-0 flex items-center gap-1.5 text-[13px] text-ink-2">
            <WebIcon name="shield" size={14} strokeWidth={2} className="flex-none" />
            Bạn chỉ thấy mã và ưu đãi, không thấy tên hay số điện thoại của khách.
          </p>
        </Panel>
      </div>
    </Columns>
  );
}
