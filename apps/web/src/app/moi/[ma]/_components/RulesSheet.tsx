'use client';

import { useState } from 'react';
import { brand, POINTS_RULES } from '@frego/core';
import { AppButton, Sheet } from '@/components/web';

/** Nút "Xem thể lệ" + tấm dưới "Thể lệ giới thiệu" (V32-TrangMoi). Số lấy từ POINTS_RULES.referral. */
export function RulesSheet() {
  const [open, setOpen] = useState(false);
  const R = POINTS_RULES.referral;
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="-mt-2 min-h-11 cursor-pointer self-start border-0 bg-transparent p-0 text-[14px] font-bold leading-5 text-app-primary hover:underline"
      >
        Xem thể lệ
      </button>
      <Sheet
        open={open}
        onClose={close}
        title="Thể lệ giới thiệu"
        scrimLabel="Đóng thể lệ"
        footer={
          <AppButton tall onClick={close}>
            Đã hiểu
          </AppButton>
        }
      >
        <ul className="m-0 flex list-disc flex-col gap-2 pl-[18px] text-app-ink">
          <li>
            Bạn nhận {R.referrer} điểm, bạn bè nhận {R.referee} điểm khi bạn bè báo giá thật chuyến đầu tiên trong{' '}
            {R.qualifyDays} ngày kể từ lúc nhập mã.
          </li>
          <li>
            Bạn bè phải là tài khoản mới đăng nhập bằng số điện thoại và nhập mã trong {R.enterDays}&nbsp;ngày&nbsp;đầu.
            Không tự nhập mã của mình.
          </li>
          <li>
            Tối đa {R.monthlyCap} lượt được thưởng mỗi tháng. Lượt vượt mức hoặc có dấu hiệu bất thường được giữ lại để{' '}
            {brand.name} kiểm tra.
          </li>
          <li>Tạo nhiều tài khoản, mua bán mã hay dùng công cụ tự động sẽ bị thu hồi điểm và khóa tài khoản.</li>
          <li>{brand.name} có thể điều chỉnh hoặc dừng chương trình và sẽ báo trước trong app.</li>
        </ul>
      </Sheet>
    </>
  );
}
