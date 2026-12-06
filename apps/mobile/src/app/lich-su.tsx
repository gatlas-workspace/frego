// 8 · Lịch sử so giá (bảng V32-LichSu): chuyến chưa báo giá có nút báo ngay.
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { TripHistoryItem } from '@frego/core';
import { FilterChip, Object3D, StateView, T } from '@/components/ui';
import { TripCard } from '@/components/screens/wallet/TripCard';
import { WalletHeader } from '@/components/screens/wallet/WalletHeader';
import { useApi } from '@/lib/api';
import { colors, elevation, layout, radius } from '@/theme/tokens';

type Filter = 'all' | 'pending';

/** Gom các chuyến liền nhau cùng nhóm ngày (danh sách đã xếp mới nhất trước). */
function groupTrips(trips: TripHistoryItem[]) {
  const groups: { label: string; items: TripHistoryItem[] }[] = [];
  for (const t of trips) {
    const last = groups[groups.length - 1];
    if (last && last.label === t.group) last.items.push(t);
    else groups.push({ label: t.group, items: [t] });
  }
  return groups;
}

export default function HistoryScreen() {
  const { svc } = useApi();
  const q = useQuery({ queryKey: ['trips'], queryFn: () => svc.listTrips() });
  const [filter, setFilter] = useState<Filter>('all');
  const trips = useMemo(() => q.data ?? [], [q.data]);
  const pendingCount = trips.filter((t) => t.status === 'pending').length;
  const groups = useMemo(
    () => groupTrips(filter === 'pending' ? trips.filter((t) => t.status === 'pending') : trips),
    [trips, filter],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <WalletHeader title="Lịch sử so giá" backLabel="Quay lại Tài khoản" />
      <View accessibilityRole="tablist" accessibilityLabel="Lọc chuyến" style={{ paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', gap: 8 }}>
        <FilterChip role="tab" label="Tất cả" selected={filter === 'all'} onPress={() => setFilter('all')} />
        <FilterChip
          role="tab"
          label="Chưa báo giá"
          selected={filter === 'pending'}
          count={pendingCount > 0 ? pendingCount : undefined}
          countTone="deal"
          onPress={() => setFilter('pending')}
        />
      </View>
      {q.isPending ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 4 }}>
          <StateView kind="loading" label="Đang tải lịch sử so giá" rows={3} />
        </View>
      ) : q.isError ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 4 }}>
          <StateView kind="error" message="Chưa tải được lịch sử so giá. Kiểm tra kết nối rồi thử lại." onRetry={() => q.refetch()} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 28, gap: 20 }}>
          {groups.length === 0 ? (
            filter === 'pending' ? (
              <StateView
                kind="empty"
                size="sm"
                card
                live
                art={<Object3D name="check" size="card" tile="good" />}
                text="Bạn đã báo giá mọi chuyến. Chuyến mới dùng mã sẽ hiện ở đây."
                textVariant="body"
                style={{ gap: 12 }}
              />
            ) : (
              <StateView kind="empty" size="sm" card object="compass" title="Chưa có chuyến nào." text="Mỗi lần so giá sẽ được lưu ở đây." />
            )
          ) : (
            groups.map((g) => (
              <View key={g.label} style={{ gap: 8 }}>
                <T variant="label" color={colors.muted} accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
                  {g.label}
                </T>
                <View style={{ ...elevation.e0, borderRadius: radius.row, overflow: 'hidden' }}>
                  {g.items.map((t, i) => (
                    <TripCard key={t.id} trip={t} first={i === 0} onReport={() => router.push(`/bao-gia/${t.id}`)} />
                  ))}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}
