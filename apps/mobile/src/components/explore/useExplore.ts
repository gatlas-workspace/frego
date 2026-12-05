/**
 * Dịch vụ Khám phá cho các màn nhóm 5 (đợt 4). Nối `createExploreService` trên cùng `db` của `useApi()`.
 *
 * Không truyền `local` (lượt dừng ghi trên máy): theo DECISIONS #24, "Đã đến" chỉ tính từ chuyến đặt qua Frego.
 * Đặt ở đây thay vì `lib/api.tsx` để không đụng file dùng chung đang có đợt khác sửa (xem báo cáo đợt 4).
 */
import { router } from 'expo-router';
import { useMemo } from 'react';
import { createExploreService, type ExploreService } from '@frego/core';
import { useApi } from '@/lib/api';

export function useExplore(): ExploreService {
  const { db } = useApi();
  return useMemo(() => createExploreService(db), [db]);
}

/** Khoá react-query của nhóm Khám phá: làm mới cả nhóm sau khi thả tim / đổi cài đặt. */
export const EXPLORE_QK = 'explore';

/** Tâm Quận 1 (nút "Xem trung tâm Quận 1" khi chưa có vị trí). */
export const Q1_CENTER = { lat: 10.7769, lng: 106.7009 } as const;

/** Mở tấm chi tiết (5b/5c) trên bản đồ Khám phá từ màn phụ (5d): tab giữ bản đồ + thanh điều hướng. */
export const openOnMap = (ref: string) => router.dismissTo({ pathname: '/kham-pha', params: { place: ref } });
