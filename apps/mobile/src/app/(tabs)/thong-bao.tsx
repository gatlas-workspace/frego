// V32-ThongBao · Trung tâm thông báo: lọc Tất cả / Voucher / Chuyến đi, nhóm Hôm nay / Trước đó, "Đánh dấu đã đọc hết".
// Mỗi tin mở đúng màn liên quan. Số trên thanh tab theo query ['unread'].
// V32-ThongBaoKhach · khách: mời đăng nhập để nhận tin, hoặc xem mã công khai.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, type NotificationCategory, type NotificationView } from '@frego/core';
import { Button, FilterChip, IconButton, NotifItem, StateView, T } from '@/components/ui';
import { usePullRefresh } from '@/components/screens/account/usePullRefresh';
import { refreshAll, useApi } from '@/lib/api';
import { colors, iconSize, layout, space } from '@/theme/tokens';

type Filter = 'all' | NotificationCategory;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'voucher', label: 'Voucher' },
  { key: 'trip', label: 'Chuyến đi' },
];
const EMPTY_TEXT: Record<Filter, string> = {
  all: 'Tin về voucher và chuyến đi sẽ hiện ở đây.',
  voucher: 'Tin về voucher mới, mã sắp hết hạn sẽ hiện ở đây.',
  trip: 'Tin nhắc báo giá, cộng điểm sau chuyến sẽ hiện ở đây.',
} as Record<Filter, string>;

export default function ThongBaoScreen() {
  const { guest } = useApi();
  return guest ? <GuestNotifications /> : <NotificationCenter />;
}

/** Khung chung: tiêu đề tab + dòng phụ, nội dung cuộn trên nền `bg`. */
function useTop() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.top + 8, layout.headerTop + 4);
}

function GuestNotifications() {
  const top = useTop();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ flexGrow: 1, paddingTop: top, paddingHorizontal: space[4], paddingBottom: 24, gap: 16 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 4, gap: 2 }}>
        <T variant="tab" accessibilityRole="header">
          Thông báo
        </T>
        <T variant="sub">Bạn đang xem với tư cách khách.</T>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: 24, paddingTop: 8, paddingBottom: 16 }}>
        <StateView
          kind="empty"
          object="bell"
          halo
          title="Đăng nhập để nhận tin voucher"
          titleVariant="screen"
          textVariant="body"
          text={`${brand.name} báo khi có mã mới hợp thẻ, ví của bạn, khi quán gần nơi bạn hay đến tặng quà, và nhắc báo giá sau chuyến để nhận điểm.`}
          style={{ paddingHorizontal: 0, paddingVertical: 0 }}
        />
        <View style={{ gap: space[2] }}>
          <Button label="Đăng nhập bằng số điện thoại" size="lg" onPress={() => router.push('/dang-nhap')} />
          <Button label="Xem mã công khai" variant="secondary" size="md" onPress={() => router.push('/vi')} />
        </View>
      </View>
    </ScrollView>
  );
}

function NotificationCenter() {
  const top = useTop();
  const { status, svc } = useApi();
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['notifications'], queryFn: () => svc.listNotifications(), enabled: status === 'signedIn' });
  const pull = usePullRefresh(list.refetch);
  const [filter, setFilter] = useState<Filter>('all');
  const [marking, setMarking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const all = list.data ?? [];
  const unread = all.filter((n) => n.unread).length;
  const shown = all.filter((n) => filter === 'all' || n.category === filter);
  const today = shown.filter((n) => n.group === 'today');
  const earlier = shown.filter((n) => n.group === 'earlier');

  /** Đánh dấu đã đọc ngay trên giao diện (số trên tab giảm luôn), rồi lưu. */
  const markLocal = (ids: string[] | 'all') => {
    qc.setQueryData<NotificationView[]>(['notifications'], (prev) =>
      prev?.map((n) => (ids === 'all' || ids.includes(n.id) ? { ...n, unread: false, readAt: n.readAt ?? new Date().toISOString() } : n)),
    );
    qc.setQueryData<number>(['unread'], (prev) => (ids === 'all' ? 0 : Math.max(0, (prev ?? 0) - ids.length)));
  };

  const readAll = async () => {
    setMarking(true);
    setError(null);
    markLocal('all');
    try {
      await svc.markAllNotificationsRead();
    } catch {
      setError('Chưa đánh dấu được. Kiểm tra kết nối rồi thử lại.');
    } finally {
      setMarking(false);
      refreshAll();
    }
  };

  const open = (n: NotificationView) => {
    if (n.unread) {
      markLocal([n.id]);
      svc
        .markNotificationRead(n.id)
        .catch(() => {})
        .finally(() => refreshAll());
    }
    if (n.link) router.push(n.link);
  };

  const group = (id: string, title: string, items: NotificationView[], withAction: boolean) => (
    <View style={{ gap: space[2] }}>
      <View style={{ minHeight: 44, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] }}>
        <T variant="sec" accessibilityRole="header" nativeID={id} style={{ flexShrink: 1 }}>
          {title}
        </T>
        {withAction && unread > 0 ? (
          <Button
            label="Đánh dấu đã đọc hết"
            variant="text"
            size="xs"
            icon="check"
            block={false}
            disabled={marking}
            onPress={readAll}
            style={{ flexShrink: 0, marginRight: -8 }}
          />
        ) : null}
      </View>
      <View role="list" aria-labelledby={id} style={{ gap: 12 }}>
        {items.map((n) => (
          <View key={n.id} role="listitem">
            <NotifItem
              icon={n.icon}
              tone={n.tone}
              logo={n.logo}
              obj3d={n.obj3d}
              providerId={n.providerId}
              vehicleClass={n.vehicleClass}
              title={n.title}
              body={n.body}
              metaText={n.metaText}
              cta={n.cta}
              unread={n.unread}
              onPress={() => open(n)}
            />
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: top, paddingHorizontal: space[4], paddingBottom: 24, gap: 16 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl {...pull} tintColor={colors.primary} />}
    >
      <View style={{ paddingHorizontal: 4, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="tab" accessibilityRole="header">
            Thông báo
          </T>
          {list.data ? (
            <T variant="sub" role="status" accessibilityLiveRegion="polite">
              {unread > 0 ? `${unread} thông báo chưa đọc` : 'Bạn đã đọc hết thông báo.'}
            </T>
          ) : null}
        </View>
        <IconButton
          icon="sliders"
          variant="e1"
          iconSize={iconSize.md}
          onPress={() => router.push('/cai-dat-thong-bao')}
          accessibilityLabel="Cài đặt thông báo"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        role="tablist"
        aria-label="Lọc thông báo"
        style={{ marginHorizontal: -space[4], flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: space[4], gap: space[2] }}
      >
        {FILTERS.map((f) => (
          <FilterChip key={f.key} label={f.label} role="tab" selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ScrollView>

      {error ? <StateView kind="error" message={error} /> : null}
      {list.data ? (
        shown.length ? (
          <>
            {today.length ? group('tb-hom-nay', 'Hôm nay', today, true) : null}
            {earlier.length ? group('tb-truoc-do', 'Trước đó', earlier, today.length === 0) : null}
          </>
        ) : (
          <StateView
            kind="empty"
            object="bell"
            halo
            title="Chưa có thông báo nào"
            titleVariant="screen"
            text={EMPTY_TEXT[filter]}
            textVariant="body"
            live
            style={{ paddingVertical: 16, paddingHorizontal: 12 }}
          />
        )
      ) : list.isError ? (
        <StateView kind="error" message="Chưa tải được thông báo. Kiểm tra kết nối rồi thử lại." onRetry={() => list.refetch()} />
      ) : (
        <StateView kind="loading" label="Đang tải thông báo" />
      )}
    </ScrollView>
  );
}
