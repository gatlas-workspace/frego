/**
 * Thanh điều hướng 5 ô cho các màn Khám phá nằm ngoài nhóm tab (5d Địa điểm của bạn, 5e Bản đồ khám phá):
 * bảng V32 vẽ thanh này với ô Khám phá đang chọn.
 */
import { useQuery } from '@tanstack/react-query';
import { router, type Href } from 'expo-router';
import { NavBar, type NavKey } from '@/components/ui';
import { useApi } from '@/lib/api';

const ROUTE: Record<NavKey, Href> = {
  home: '/',
  voucher: '/vi',
  explore: '/kham-pha',
  notif: '/thong-bao',
  account: '/tai-khoan',
};

export function ExploreNavBar() {
  const { status, svc } = useApi();
  const unread = useQuery({ queryKey: ['unread'], queryFn: () => svc.unreadCount(), enabled: status === 'signedIn' });
  return <NavBar active="explore" badge={unread.data ?? 0} onNavigate={(k) => router.dismissTo(ROUTE[k])} />;
}
