// Rủ bạn, Lịch hẹn (M9): truy vấn đọc trên service `createMeetupService` (DEMO; Supabase trả rỗng tới khi có migration M9).
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { createMeetupService } from '@frego/core';
import { useApi } from '@/lib/api';

export function useMeetupService() {
  const { db } = useApi();
  return useMemo(() => createMeetupService(db), [db]);
}

/** Khoá truy vấn gắn với người đang đăng nhập (đổi tài khoản thì không dùng lại dữ liệu cũ). */
function useUserKey() {
  const { db, status } = useApi();
  return { ready: status === 'signedIn', user: db.currentUserId() ?? 'khach' };
}

/** 5j3, 5j4, 5j5: một hẹn theo mã (chỉ người trong hẹn thấy). */
export function useMeetup(code: string) {
  const svc = useMeetupService();
  const { ready, user } = useUserKey();
  return useQuery({ queryKey: ['meetup', user, code], queryFn: () => svc.byCode(code), enabled: ready && !!code });
}

/** 4j: hẹn sắp tới. */
export function useUpcomingMeetups() {
  const svc = useMeetupService();
  const { ready, user } = useUserKey();
  return useQuery({ queryKey: ['meetups-upcoming', user], queryFn: () => svc.upcoming(), enabled: ready });
}

/** 5j1: nơi gợi ý. */
export function useMeetupPlaces() {
  const svc = useMeetupService();
  return useQuery({ queryKey: ['meetup-places'], queryFn: () => svc.placeOptions() });
}

/** 5j2: bạn trên Frego. */
export function useMeetupFriends() {
  const svc = useMeetupService();
  const { ready, user } = useUserKey();
  return useQuery({ queryKey: ['meetup-friends', user], queryFn: () => svc.friends(), enabled: ready });
}
