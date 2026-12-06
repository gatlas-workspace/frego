'use client';

import type { AdminRole, PublicCodeRow } from '@frego/core';
import {
  Callout,
  Checklist,
  Drawer,
  KeyValue,
  KeyValueList,
  PendingAction,
  ProviderMark,
  RoleGate,
  Status,
  WebIcon,
  type ChecklistItem,
} from '@/components/web';

/** Vai được Cho hiện / Cho hết hạn (WebQtKhoMa: "Chỉ vai trò Vận hành…"). */
const CHECK_ROLES: readonly AdminRole[] = ['ops'];

/**
 * Khung "Kiểm tra mã …" (WebQtKhoMa): thông tin mã, nguồn, danh sách kiểm 3 mục, Cho hết hạn / Cho hiện trên app.
 * Cho hiện và Cho hết hạn cần lệnh tin cậy mới (G03) nên đang khoá (PendingAction): không đổi trạng thái mã, không báo thành công.
 * Danh sách kiểm chỉ để người vận hành đánh dấu trong lúc xem, chưa được lưu.
 */
export function CheckCodeDrawer({ row, closeHref, role }: { row: PublicCodeRow | null; closeHref: string; role: AdminRole | null }) {
  const items: ChecklistItem[] = row
    ? [
        { key: 'nguon', title: 'Mã còn trên trang hãng', text: `Mở nguồn, thấy đúng mã ${row.code}` },
        { key: 'dieu-kien', title: 'Điều kiện khớp', text: 'Mức giảm, loại xe, đơn tối thiểu, hạn dùng' },
        { key: 'thu-nhap', title: 'Thử nhập trong app hãng', text: `Nhập mã ở bước thanh toán của app ${row.providerName}` },
      ]
    : [];
  return (
    <Drawer
      open={!!row}
      title={row ? `Kiểm tra mã ${row.code}` : 'Kiểm tra mã'}
      closeHref={closeHref}
      footer={
        row ? (
          // WebQtKhoMa: dòng khoá vai nằm ở chân khung, trên cụm nút.
          <div className="flex w-full flex-col gap-2">
            <p className="m-0 flex items-center gap-1.5 text-[13px] text-ink-2">
              <WebIcon name="lock" size={15} strokeWidth={2} />
              Chỉ vai trò Vận hành được cho hiện hoặc cho hết hạn. Mỗi lần bấm đều ghi nhật ký.
            </p>
            <div className="flex justify-end">
              <RoleGate role={role} allow={CHECK_ROLES} id="km-kt-vai" showNote="locked" notePlacement="below" lockedLabel="Cho hiện trên app">
                <span className="inline-flex flex-wrap items-start justify-end gap-2">
                  <PendingAction label="Cho hết hạn" id="km-kt-het-han" notePlacement="below" note="Chờ nối hệ thống" />
                  <PendingAction label="Cho hiện trên app" id="km-kt-cho-hien" variant="primary" notePlacement="below" note="Chờ nối hệ thống" />
                </span>
              </RoleGate>
            </div>
          </div>
        ) : null
      }
    >
      {row ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-frame p-3 shadow-frame">
            <div className="flex items-center justify-between gap-2">
              <code className="rounded-tag bg-code-bg px-1.5 font-mono text-[14px] text-code">{row.code}</code>
              <Status text={row.chip.text} tone={row.chip.tone} />
            </div>
            <span className="flex items-center gap-2 text-[14px] font-medium">
              <ProviderMark provider={row.providerId} size={20} />
              {row.offerText}
            </span>
            <KeyValueList>
              <KeyValue label="Hãng">{row.providerName}</KeyValue>
              <KeyValue label="Điều kiện">{row.conditionFull}</KeyValue>
              <KeyValue label="Hạn dùng">{row.expiresText}</KeyValue>
            </KeyValueList>
          </div>
          <div className="flex items-center justify-between gap-2 text-[14px]">
            <span className="flex flex-col">
              <span className="text-[12px] text-ink-2">Nguồn</span>
              <span>{row.sourceName}</span>
            </span>
            {row.sourceUrl ? (
              <a
                href={row.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 text-blue-deep no-underline hover:underline"
              >
                Mở nguồn
                <WebIcon name="external" size={14} strokeWidth={2} />
              </a>
            ) : null}
          </div>
          <Checklist key={row.id} items={items} title="Danh sách kiểm" id={`km-kt-${row.id}`} headingLevel="h3" variant="check" />
          <Callout
            tone="grey"
            text="Cho hiện: mã lên app ngay, kèm nguồn và giờ kiểm tra. Cho hết hạn: mã không lên app, vẫn giữ trong kho để tra lại."
          />
        </div>
      ) : null}
    </Drawer>
  );
}
