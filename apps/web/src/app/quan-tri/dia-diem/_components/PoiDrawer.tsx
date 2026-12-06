'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  distanceM,
  formatMeters,
  POI_DUPLICATE_WARN_M,
  POI_MOVE_WARN_M,
  type AdminRole,
  type PoiAdminDetail,
  type PoiKind,
  type PoiPoint,
} from '@frego/core';
import { Button, Callout, ChoiceGroup, Drawer, Input, PendingAction, PinMap, RoleGate, Status, WebIcon } from '@/components/web';
import { KindDot } from './KindDot';

/** Vai được thêm, sửa, ẩn địa điểm (WebQtDiaDiem: "Chỉ vai trò Vận hành…"). */
const EDIT_ROLES: readonly AdminRole[] = ['ops'];
/** Tâm bản đồ khi thêm mới: cùng tâm mặc định của Khám phá (trung tâm Quận 1). */
const ADD_CENTER = { lat: 10.7769, lng: 106.7009 };
const PENDING_NOTE = 'Chờ nối hệ thống';

export type PoiHistoryItem = { id: string; text: string; meta: string };

/**
 * Khung "Sửa địa điểm" / "Thêm địa điểm" (WebQtDiaDiem). Chỉ đọc: Lưu, Ẩn, Hiện lại cần RPC ghi ở máy chủ
 * (docs/plan.md, khối "QT 14 · Quản lý địa điểm", chờ duyệt) nên là PendingAction, không đổi dữ liệu, không báo thành công.
 * Ô nhập và ghim vẫn thao tác được để người vận hành xem cảnh báo dời ghim, trùng chỗ.
 */
export function PoiDrawer({
  mode,
  detail,
  kinds,
  history,
  points,
  closeHref,
  role,
}: {
  mode: 'edit' | 'add' | null;
  detail: PoiAdminDetail | null;
  kinds: { value: PoiKind; label: string }[];
  history: PoiHistoryItem[];
  points: PoiPoint[];
  closeHref: string;
  role: AdminRole | null;
}) {
  const editing = mode === 'edit' && detail !== null;
  const adding = mode === 'add';
  const origin = editing ? { lat: detail.lat, lng: detail.lng } : ADD_CENTER;
  const [movingPin, setMovingPin] = useState(adding);
  const [pin, setPin] = useState(origin);
  const [kind, setKind] = useState<string>(editing ? detail.kind : '');
  const [confirmHide, setConfirmHide] = useState(false);
  const confirmRef = useRef<HTMLParagraphElement>(null);
  const askedHide = useRef(false);
  // Hỏi lại ngay trong chân khung (không mở hộp thoại thứ hai chồng lên khung: hai bẫy focus và Esc sẽ giành nhau).
  // Mở: focus vào câu hỏi. Hủy: trả focus về nút "Ẩn khỏi bản đồ" (nút Hủy vừa bị gỡ khỏi trang).
  useEffect(() => {
    if (confirmHide) confirmRef.current?.focus();
    else if (askedHide.current) document.getElementById('dd-an-nut')?.focus();
    askedHide.current = confirmHide;
  }, [confirmHide]);

  const moved = editing ? distanceM(origin, pin) : 0;
  const nearest = useMemo(() => {
    if (!adding) return null;
    let best: { p: PoiPoint; d: number } | null = null;
    for (const p of points) {
      const d = distanceM(pin, p);
      if (!best || d < best.d) best = { p, d };
    }
    return best && best.d <= POI_DUPLICATE_WARN_M ? best : null;
  }, [adding, points, pin]);

  const open = editing || adding;
  const title = editing ? `Sửa ${detail.name}` : 'Thêm địa điểm';
  const coordText = editing
    ? pin === origin
      ? detail.coordText
      : `Toạ độ ${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)} · Mã ${detail.osmId ?? detail.id}`
    : `Toạ độ ${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}`;

  return (
    <Drawer
      open={open}
      title={title}
      closeHref={closeHref}
      width={460}
      footer={
        open ? (
          <div className="flex w-full flex-col gap-2">
            <p className="m-0 flex items-center gap-1.5 text-[13px] text-ink-2">
              <WebIcon name="lock" size={15} strokeWidth={2} />
              Chỉ vai trò Vận hành được thêm, sửa, ẩn. Mỗi lần lưu đều ghi nhật ký.
            </p>
            <RoleGate
              role={role}
              allow={EDIT_ROLES}
              id="dd-vai"
              showNote="locked"
              notePlacement="below"
              lockedLabel={editing ? 'Lưu thay đổi' : 'Lưu địa điểm'}
              className="w-full *:self-end"
            >
              {confirmHide && editing ? (
                <div role="group" aria-labelledby="dd-an-hoi" aria-describedby="dd-an-mo-ta" className="flex w-full flex-col gap-2 rounded-frame bg-callout-red p-3">
                  <p id="dd-an-hoi" ref={confirmRef} tabIndex={-1} className="m-0 text-[14px] font-semibold text-ink outline-none">
                    Ẩn {detail.name} khỏi bản đồ?
                  </p>
                  <p id="dd-an-mo-ta" className="m-0 text-[13px] leading-normal text-ink">
                    Nơi này không còn ghim trên Khám phá, không ai lưu mới được. {detail.hideNote} Bấm Hiện lại để đưa về.
                  </p>
                  <span className="inline-flex flex-wrap items-start justify-end gap-2">
                    <Button variant="secondary" onClick={() => setConfirmHide(false)}>
                      Hủy
                    </Button>
                    <PendingAction label="Ẩn khỏi bản đồ" id="dd-an" variant="danger" notePlacement="below" note={PENDING_NOTE} />
                  </span>
                </div>
              ) : (
                <div className="flex w-full flex-wrap items-start gap-2">
                  {editing ? (
                    detail.hidden ? (
                      <PendingAction label="Hiện lại" id="dd-hien-lai" notePlacement="below" note={PENDING_NOTE} />
                    ) : (
                      <Button id="dd-an-nut" variant="secondary" icon="pinOff" onClick={() => setConfirmHide(true)}>
                        Ẩn khỏi bản đồ
                      </Button>
                    )
                  ) : null}
                  <span className="ml-auto inline-flex flex-wrap items-start gap-2">
                    <Button variant="secondary" href={closeHref}>
                      Hủy
                    </Button>
                    <PendingAction
                      label={editing ? 'Lưu thay đổi' : 'Lưu địa điểm'}
                      id="dd-luu"
                      variant="primary"
                      notePlacement="below"
                      note={PENDING_NOTE}
                    />
                  </span>
                </div>
              )}
            </RoleGate>
          </div>
        ) : null
      }
    >
      {open ? (
        <div className="flex flex-col gap-4">
          {editing ? (
            <div className="flex flex-wrap items-center gap-2">
              <Status text={detail.status.text} tone={detail.status.tone} />
              <Status text={detail.sourceTag} tone="grey" shape="tag" />
              <span className="inline-flex items-center gap-1 text-[13px] text-ink-2">
                <WebIcon name="heart" size={14} strokeWidth={2} />
                {detail.likesSummary}
              </span>
            </div>
          ) : null}

          <section aria-labelledby="dd-ban-do" className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 id="dd-ban-do" className="m-0 text-[13px] font-semibold text-ink">
                Vị trí trên bản đồ
              </h3>
              {editing ? (
                <Button variant="ghost" size="sm" icon={movingPin ? 'check' : 'pencil'} onClick={() => setMovingPin((v) => !v)}>
                  {movingPin ? 'Xong' : 'Sửa ghim'}
                </Button>
              ) : null}
            </div>
            {movingPin ? (
              // key riêng cho từng kiểu: PinMap đo khung một lần lúc gắn, dùng lại bản chỉ xem (cao 180) sẽ lệch tâm ghim.
              <PinMap
                key="sua-ghim"
                initial={pin}
                hideActions
                onCenterChange={setPin}
                ariaLabel={`Bản đồ ghim vị trí ${editing ? detail.name : 'địa điểm mới'}. Kéo bản đồ hoặc dùng phím mũi tên để ghim giữa khung nằm đúng chỗ.`}
              />
            ) : (
              <PinMap key="xem" readOnly initial={pin} ariaLabel={`Vị trí ${editing ? detail.name : 'địa điểm mới'} trên bản đồ`} />
            )}
            <p className="m-0 text-[12px] text-ink-2 tabular-nums">{coordText}</p>
            {editing && moved > POI_MOVE_WARN_M ? (
              <Callout tone="amber" role="status">
                Ghim dời khoảng {formatMeters(moved)} so với chỗ cũ. Kiểm lại trước khi lưu: người đã lưu nơi này sẽ thấy vị trí mới.
              </Callout>
            ) : null}
            {nearest ? (
              <Callout tone="amber" role="status">
                Có thể trùng: {nearest.p.name} cách ghim khoảng {formatMeters(nearest.d)}. Mở nơi đó để sửa thay vì thêm mới.
              </Callout>
            ) : null}
          </section>

          <Input label="Tên" id="dd-ten" name="name" defaultValue={editing ? detail.name : ''} required />
          <div className="flex flex-col gap-1.5">
            <span id="dd-loai-nhan" className="text-[12px] text-ink-2">
              Loại
            </span>
            <ChoiceGroup
              name="kind"
              label="Loại địa điểm"
              value={kind}
              onChange={setKind}
              className="[&>label]:min-w-0 [&>label]:flex-[1_1_calc(50%-4px)]"
              items={kinds.map((k) => ({ value: k.value, label: k.label, leading: <KindDot kind={k.value} /> }))}
            />
          </div>
          <Input label="Địa chỉ" id="dd-dia-chi" name="address" defaultValue={editing ? detail.address : ''} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Quận, huyện" id="dd-quan" name="district" defaultValue={editing ? detail.district : ''} />
            <Input
              label="Giờ mở cửa"
              id="dd-gio"
              name="openingHours"
              defaultValue={editing ? detail.openingHours : ''}
              help="Ghi như OpenStreetMap. Để trống nếu chưa rõ."
            />
          </div>

          {editing ? (
            <section aria-labelledby="dd-lich-su" className="flex flex-col gap-2">
              <h3 id="dd-lich-su" className="m-0 text-[13px] font-semibold text-ink">
                Lịch sử thay đổi
              </h3>
              {history.length ? (
                <ul className="m-0 flex list-none flex-col p-0">
                  {history.map((h) => (
                    <li key={h.id} className="flex flex-col gap-0.5 border-b border-line py-2 last:border-b-0">
                      <span className="text-[13px] text-ink">{h.text}</span>
                      <span className="text-[12px] text-ink-2 tabular-nums">{h.meta}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 text-[13px] text-ink-2">Chưa có thay đổi nào được ghi lại.</p>
              )}
            </section>
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}
