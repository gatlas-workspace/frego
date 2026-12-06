'use client';

import { useEffect, useState, useTransition, type ReactNode } from 'react';
import { BIZ_INDUSTRY_CHOICES, type BizProfileView } from '@frego/core';
import {
  BizMark,
  Button,
  Callout,
  Columns,
  FileRow,
  Input,
  OpenHoursEditor,
  PageHeader,
  Panel,
  PinMap,
  Segmented,
  Status,
  ToggleRow,
  type OpenHoursRow,
} from '@/components/web';
import { FilePick } from '@/app/doanh-nghiep/_components/FilePick';
import { useFormSubmit } from '@/app/doanh-nghiep/_lib/use-form-submit';
import { savePinAction, saveProfileAction } from '../actions';

const FORM = 'ho-so-form';

/**
 * Hồ sơ cửa hàng (WebDnHoSo): một form "ho-so-form" cho mọi ô ở các khung (gắn bằng thuộc tính form),
 * nút "Lưu thay đổi" ở đầu trang. Khung Thành viên (form mời riêng) truyền qua `members`.
 */
export function ProfileForm({ view, members }: { view: BizProfileView; members: ReactNode }) {
  const { state, pending, onSubmit } = useFormSubmit(saveProfileAction);
  const err = (k: string) => (state.status === 'error' ? state.fieldErrors?.[k] : undefined);
  const locked = !view.canManage;

  // Logo: xem trước ngay ảnh vừa chọn; lưu khi bấm "Lưu thay đổi" (ô chọn tệp gửi kèm form với name="logo").
  const [preview, setPreview] = useState<string | null>(null);
  const [pickedAt, setPickedAt] = useState(0);
  const [logoNote, setLogoNote] = useState<string | null>(null);
  useEffect(() => () => {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
  }, [preview]);
  // Lưu thành công sau lúc chọn ảnh → dùng ảnh đã lưu (view mới), bỏ ảnh xem trước.
  const saved = state.status === 'ok' && (state.at ?? 0) > pickedAt;
  const logoPicked = pickedAt > 0 && !saved && !logoNote;
  const onLogoFile = (f: File | null) => {
    setLogoNote(null);
    setPickedAt(f ? Date.now() : 0);
    if (!f) return setPreview(null);
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) return setLogoNote('Logo phải là ảnh JPG, PNG hoặc WebP.');
    if (f.size > 1024 * 1024) return setLogoNote('Logo tối đa 1 MB. Chọn ảnh nhỏ hơn.');
    // Xem trước: URL.createObjectURL; trình duyệt trong app (Zalo, Facebook) không có thì đọc bằng FileReader; lỗi thì bỏ qua.
    try {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') return setPreview(URL.createObjectURL(f));
    } catch {
      /* thử FileReader */
    }
    if (typeof FileReader !== 'undefined') {
      const r = new FileReader();
      r.onload = () => setPreview(typeof r.result === 'string' ? r.result : null);
      r.readAsDataURL(f);
    }
  };
  const logoSrc = (!saved && preview) || view.logo.imageUrl;

  // Địa chỉ: đổi chữ thì nhắc kiểm tra lại ghim (bảng: "Địa chỉ đã đổi…").
  const [address, setAddress] = useState(view.address);
  const addrChanged = address.trim() !== view.address.trim();
  // Giờ mở cửa: bộ sửa giờ có điều khiển; ô ẩn gắn vào form "ho-so-form" (bộ sửa nằm ngoài <form>).
  const [hours, setHours] = useState<OpenHoursRow[]>(view.openHoursEdit);
  // Vị trí trên bản đồ: xem / sửa ghim / đã lưu ghim mới.
  const [pinEdit, setPinEdit] = useState(false);
  const [pinResult, setPinResult] = useState<{ ok: boolean; text: string; rereview: number } | null>(null);
  const [pinSaving, startPin] = useTransition();
  // Tâm khung bản đồ lúc sửa ghim (PinMap báo về); nút "Lưu ghim" ở đầu khung lưu toạ độ này.
  const [pinCenter, setPinCenter] = useState({ lat: view.lat, lng: view.lng });
  const startPinEdit = () => {
    setPinCenter({ lat: view.lat, lng: view.lng });
    setPinEdit(true);
  };
  const savePin = (p: { lat: number; lng: number }) =>
    startPin(async () => {
      const r = await savePinAction(p.lat, p.lng);
      setPinResult({ ok: r.status === 'ok', text: r.message ?? '', rereview: Number(r.data?.rereview ?? 0) });
      if (r.status === 'ok') setPinEdit(false);
    });
  const pinMoved = !!pinResult?.ok;
  const pin = pinEdit
    ? { text: 'Đang sửa ghim', tone: 'grey' as const, note: 'Kéo bản đồ để ghim nằm đúng cửa quán, rồi bấm Lưu ghim.' }
    : pinMoved && pinResult.rereview > 0
      ? { text: 'Chờ Frego duyệt', tone: 'amber' as const, note: pinResult.text }
      : pinMoved
        ? { text: 'Đã lưu ghim', tone: 'green' as const, note: pinResult.text }
        : addrChanged
          ? { text: 'Cần chỉnh ghim', tone: 'amber' as const, note: 'Địa chỉ đã đổi. Bấm Sửa ghim để đặt ghim đúng chỗ mới.' }
          : { text: 'Khớp địa chỉ', tone: 'green' as const, note: 'Vùng áp dụng của chiến dịch tính từ ghim này.' };
  return (
    <>
      <form id={FORM} onSubmit={onSubmit} noValidate aria-label="Hồ sơ cửa hàng" className="hidden" />
      <PageHeader
        title="Hồ sơ cửa hàng"
        description="Thông tin Frego dùng để duyệt chiến dịch, vẽ vùng áp dụng và xuất hóa đơn. Đổi địa chỉ thì chiến dịch đang chạy cần duyệt lại."
        actions={
          <Button type="submit" form={FORM} disabled={pending || locked}>
            Lưu thay đổi
          </Button>
        }
      />
      {state.status === 'ok' ? (
        <div role="status">
          <Callout tone="green" icon="check" text={state.message} />
        </div>
      ) : null}
      {state.status === 'error' ? <Callout tone="red" icon="x" role="alert" text={state.message} /> : null}
      {locked ? <Callout tone="amber" text="Chỉ chủ cửa hàng sửa được hồ sơ. Bạn vẫn xem được thông tin." /> : null}
      {/* Bảng: hai cột bằng nhau (trái: Cửa hàng, Giờ mở cửa; phải: Vị trí, Xuất hóa đơn, Thành viên, Email). */}
      <Columns template="minmax(0,1fr) minmax(0,1fr)">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title="Cửa hàng" id="hs-ch">
            <FilePick
              leading={
                logoSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước (blob/data URL), next/image không dùng được
                  <img src={logoSrc} alt="" aria-hidden="true" className="size-10 flex-none rounded-tile object-cover" />
                ) : (
                  <BizMark category={view.category} size={40} />
                )
              }
              name={<span className="font-medium">{view.logo.title}</span>}
              meta={view.logo.sub}
              accept="image/png,image/jpeg,image/webp"
              buttonLabel="Đổi ảnh"
              disabled={locked}
              framed={false}
              inputName="logo"
              form={FORM}
              onFile={onLogoFile}
            />
            {logoNote ? (
              <p role="alert" className="-mt-2 text-[12px] leading-[1.4] text-danger">
                {logoNote}
              </p>
            ) : err('logo') ? (
              <p role="alert" className="-mt-2 text-[12px] leading-[1.4] text-danger">
                {err('logo')}
              </p>
            ) : logoPicked ? (
              <p className="-mt-2 text-[12px] leading-[1.4] text-ink-2">Bấm “Lưu thay đổi” để dùng ảnh này làm logo.</p>
            ) : null}
            <Input label="Tên hiển thị" id="hs-ten" name="name" form={FORM} defaultValue={view.name} maxLength={60} disabled={locked} error={err('name')} />
            <div className="flex flex-col gap-1.5">
              <span id="hs-nganh-nhan" className="text-[12px] font-medium text-ink-2">
                Ngành
              </span>
              {/* Chỉ để xem: bảng ngành → loại chưa chốt (P11), đổi ngành thì đổi loại là lệnh tin cậy (G14). */}
              <Segmented
                items={BIZ_INDUSTRY_CHOICES.map((k) => ({ value: k, label: k, disabled: true }))}
                name="industryChoice"
                label="Ngành"
                defaultValue={view.industryChoice}
              />
              <p role="status" className="m-0 text-[13px] text-ink-2">
                Loại trên bản đồ: <b className="font-semibold text-ink">{view.categoryLabel}</b> · theo ngành. Đổi ngành: chưa bật, chờ nối
                hệ thống.
              </p>
            </div>
            <Input
              label="Địa chỉ"
              id="hs-dia-chi"
              name="address"
              form={FORM}
              value={address}
              onChange={(e) => setAddress(e.currentTarget.value)}
              autoComplete="street-address"
              disabled={locked}
              help={
                addrChanged
                  ? 'Địa chỉ đã đổi. Kiểm tra lại ghim ở khối Vị trí trên bản đồ.'
                  : 'Ghim trên bản đồ đã khớp địa chỉ. Vùng áp dụng của chiến dịch tính từ ghim này.'
              }
              error={err('address')}
            />
            <Input
              label="Địa danh gần quán"
              id="hs-dia-danh"
              name="landmark"
              form={FORM}
              defaultValue={view.landmark}
              maxLength={60}
              placeholder="Tên chợ, trường, tòa nhà gần quán"
              disabled={locked}
              help={view.landmark ? `App hiện là “Gần ${view.landmark}”.` : 'Ví dụ: Chợ Bến Thành. App dùng để ghi “Gần …”.'}
            />
            <FileRow
              icon="camera"
              name={view.storefront.title}
              trailing={<Status text={view.storefront.statusText} tone={view.storefront.tone} />}
            />
          </Panel>
          <Panel title="Giờ mở cửa" id="hs-gio" description="Hiện trên trang quán trong app">
            <fieldset disabled={locked} className="m-0 min-w-0 border-0 p-0">
              <legend className="sr-only">Giờ mở cửa</legend>
              <OpenHoursEditor
                value={hours}
                onChange={setHours}
                errors={Object.fromEntries(hours.map((r) => [r.key, err(`gio.${r.key}`)]))}
              />
            </fieldset>
            {hours.map((r) => (
              <span key={r.key} hidden>
                <input type="hidden" form={FORM} name={`gio.${r.key}.open`} value={r.open} />
                <input type="hidden" form={FORM} name={`gio.${r.key}.close`} value={r.close} />
                {r.closed ? <input type="hidden" form={FORM} name={`gio.${r.key}.closed`} value="on" /> : null}
              </span>
            ))}
          </Panel>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <Panel
            title="Vị trí trên bản đồ"
            id="hs-bd"
            action={
              <>
                <Status text={pin.text} tone={pin.tone} />
                {!pinEdit && !locked ? (
                  <Button variant="secondary" size="sm" onClick={startPinEdit}>
                    Sửa ghim
                  </Button>
                ) : null}
                {/* Bảng WebDnHoSo: khi sửa ghim, cặp "Hủy" / "Lưu ghim" cỡ sm, không icon, ở đầu khung. */}
                {pinEdit ? (
                  <>
                    <Button type="button" variant="secondary" size="sm" disabled={pinSaving} onClick={() => setPinEdit(false)}>
                      Hủy
                    </Button>
                    <Button type="button" size="sm" disabled={pinSaving} onClick={() => savePin(pinCenter)}>
                      {pinSaving ? 'Đang lưu…' : 'Lưu ghim'}
                    </Button>
                  </>
                ) : null}
              </>
            }
          >
            {/* Bảng WebDnHoSo: needReview = !pinEdit && (pinMoved || addrChanged); ở đây pinMoved chỉ tính khi có chiến dịch phải duyệt lại. */}
            {!pinEdit && ((pinMoved && pinResult.rereview > 0) || addrChanged) ? (
              <div role="status">
                <Callout tone="amber" text="Chiến dịch đang chạy sẽ cần Frego duyệt lại vị trí mới." />
              </div>
            ) : null}
            {pinEdit ? (
              <PinMap
                initial={{ lat: view.lat, lng: view.lng }}
                hideActions
                onCenterChange={setPinCenter}
                ariaLabel="Bản đồ sửa ghim cửa hàng. Kéo bản đồ hoặc dùng phím mũi tên để ghim giữa khung nằm đúng cửa quán; phím + và − để phóng to, thu nhỏ."
              />
            ) : (
              // Bảng WebDnHoSo (chế độ xem): chỉ bản đồ và dòng ghi chú, không có dòng toạ độ.
              <PinMap readOnly initial={{ lat: view.lat, lng: view.lng }} ariaLabel="Bản đồ vị trí ghim hiện tại của cửa hàng" />
            )}
            {pinResult && !pinResult.ok ? <Callout tone="red" icon="x" role="alert" text={pinResult.text} /> : null}
            <p role="status" className="m-0 text-[13px] text-ink-2">
              {pin.note}
            </p>
          </Panel>
          <Panel title="Xuất hóa đơn" id="hs-hd">
            <Input label="Tên trên hóa đơn" id="hs-phap-nhan" name="invoiceName" form={FORM} defaultValue={view.invoiceName} disabled={locked} />
            <div className="grid grid-cols-1 gap-3 @min-[420px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <Input label="Mã số thuế" id="hs-mst" defaultValue={view.taxCodeMasked} readOnly />
              <Input
                label="Email nhận hóa đơn"
                id="hs-email"
                name="invoiceEmail"
                form={FORM}
                type="email"
                autoComplete="email"
                defaultValue={view.invoiceEmail}
                disabled={locked}
                error={err('invoiceEmail')}
              />
            </div>
          </Panel>
          {members}
          <Panel title="Email thông báo" id="hs-email-tb">
            <ToggleRow
              title="Kết quả duyệt chiến dịch"
              description="Khi Frego duyệt hoặc từ chối"
              label="Email kết quả duyệt"
              name="notifyReview"
              form={FORM}
              defaultChecked={view.notifyPrefs.review}
              disabled={locked}
            />
            <ToggleRow
              title="Ví sắp hết tiền · hiện trong cổng, email khi Frego bật gửi email"
              description="Khi số dư đủ dưới 3 ngày"
              label="Email ví sắp hết"
              name="notifyLowBalance"
              form={FORM}
              defaultChecked={view.notifyPrefs.lowBalance}
              disabled={locked}
            />
            <ToggleRow
              title="Báo cáo hằng tuần"
              description="Thứ Hai, 8:00"
              label="Email báo cáo tuần"
              name="notifyWeekly"
              form={FORM}
              defaultChecked={view.notifyPrefs.weekly}
              disabled={locked}
            />
          </Panel>
        </div>
      </Columns>
    </>
  );
}
