import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import type { PriceRow, Selection } from '@frego/core';
import { refreshAll, useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';

/** Tham số điều hướng sau khi đăng nhập xong (thống nhất với màn Đăng nhập, Xác nhận: `returnTo`). */
export const LOGIN_RETURN_PARAM = 'returnTo';

/**
 * Bấm "Mở app <hãng>" ở So giá và Gắn voucher theo xe: ghi chuyến (phát mã nếu cần), lấy quảng cáo của quán, rồi sang
 * màn Quảng cáo hoặc Mở app. Khách chọn hãng có mã của quán tài trợ: không mở, trả về hàng đó để hỏi đăng nhập
 * (chốt 27/11/2026, bảng V32-YeuCauDangNhap). Mã của quán vẫn giữ trong `selection` để đăng nhập xong so giá lại.
 */
export function useOpenProvider() {
  const { svc, guest } = useApi();
  const { plan, setOpenView, setSponsorAd } = useTripFlow();
  const [askLogin, setAskLogin] = useState<PriceRow | null>(null);

  const open = useMutation({
    mutationFn: async ({ row, selection }: { row: PriceRow; selection: Selection }) => {
      // Khách: bỏ mã của quán tài trợ ở các hãng khác để không phát mã (máy chủ cũng chặn).
      const sel: Selection = guest
        ? Object.fromEntries(
            Object.entries(selection).filter(
              ([, refId]) => plan!.evaluation.eligible.find((e) => e.offer.refId === refId)?.offer.source !== 'sponsor',
            ),
          )
        : selection;
      const view = await svc.openProvider(plan!, sel, row);
      // Mã của quán tài trợ → quảng cáo trước (màn 2c); lỗi thì bỏ qua, không chặn luồng.
      const ad = await svc.sponsorAd(plan!, row).catch(() => null);
      return { view, ad };
    },
    onSuccess: ({ view, ad }) => {
      setOpenView(view);
      setSponsorAd(ad);
      refreshAll();
      router.push(ad ? '/chuyen/quang-cao' : '/chuyen/mo-app');
    },
  });

  const go = useCallback(
    (row: PriceRow, selection: Selection) => {
      if (!plan || open.isPending) return;
      if (guest && row.attached?.offer.source === 'sponsor') setAskLogin(row);
      else open.mutate({ row, selection });
    },
    [plan, guest, open],
  );

  /** Sang Đăng nhập, xong thì quay lại `returnTo` (trạng thái chuyến, kể cả mã quán đã gắn, nằm ở TripFlow nên còn nguyên). */
  const login = useCallback((returnTo: string) => {
    setAskLogin(null);
    router.push({ pathname: '/dang-nhap', params: { [LOGIN_RETURN_PARAM]: returnTo } });
  }, []);

  return { go, open, askLogin, closeAskLogin: () => setAskLogin(null), login };
}
