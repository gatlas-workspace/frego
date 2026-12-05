// V32-CaiDatThongBao · Cài đặt thông báo: tin của luồng chính bật sẵn, ưu đãi chung tắt sẵn, giờ yên lặng ban đêm.
// Tắt nhắc báo giá thì nói rõ vẫn báo được trong Lịch sử so giá.
// Trạng thái "đang tắt trên điện thoại" (thẻ cam + nút "Mở Cài đặt điện thoại") của bảng cần đọc quyền thông báo của máy
// (expo-notifications chưa cài, L6) → chỉ hiện trạng thái "đang bật".
import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { brand, type NotificationPrefs } from '@frego/core';
import { Icon, InfoNote, ListCard, ListRow, Object3D, ScreenHeader, StateView, T } from '@/components/ui';
import { panel } from '@/components/screens/account/styles';
import { useSettings } from '@/components/screens/account/useSettings';
import { useApi } from '@/lib/api';
import { colors, iconSize, radius, space } from '@/theme/tokens';

type PrefKey = keyof Omit<NotificationPrefs, 'userId'>;
type Row = { key: PrefKey; title: string; desc: string };

const VOUCHER_ROWS: Row[] = [
  { key: 'gift', title: 'Voucher tặng riêng', desc: 'Khi quán gần nơi bạn hay đến tặng mã cho bạn.' },
  { key: 'card', title: 'Mã mới hợp thẻ, ví của bạn', desc: 'Chỉ báo mã khớp thẻ, ví bạn đã lưu.' },
  { key: 'expire', title: 'Voucher sắp hết hạn', desc: 'Nhắc trước 3 ngày với mã còn trong Ví.' },
];
const TRIP_ROWS: Row[] = [
  { key: 'report', title: 'Nhắc báo giá sau chuyến', desc: 'Sau khi bạn mở app hãng kèm mã, để bạn báo giá và nhận điểm.' },
  { key: 'points', title: 'Điểm thưởng', desc: 'Khi được cộng điểm hoặc đủ điểm đổi voucher.' },
];
const OTHER_ROWS: Row[] = [
  { key: 'promo', title: 'Ưu đãi chung của hãng', desc: 'Chương trình giảm giá lớn của Grab, Be, Green SM, tối đa 2 tin mỗi tuần.' },
  { key: 'quiet', title: 'Giờ yên lặng', desc: `Không gửi tin từ ${brand.quietHours.from} đến ${brand.quietHours.to}.` },
];

export default function CaiDatThongBaoScreen() {
  const { status, svc } = useApi();
  const { query, set, saveError } = useSettings<NotificationPrefs>(
    'notification-prefs',
    () => svc.getNotificationPrefs(),
    (patch) => svc.updateNotificationPrefs(patch),
  );

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const p = query.data;
  const group = (id: string, title: string, rows: Row[], prefs: NotificationPrefs) => (
    <>
      <T variant="sec" accessibilityRole="header" nativeID={id} style={{ paddingHorizontal: 4 }}>
        {title}
      </T>
      <ListCard divider="full" accessibilityLabel={title} tone="e0">
        {rows.map((r) => (
          <ListRow
            key={r.key}
            lead="none"
            title={r.title}
            sub={r.desc}
            subWrap
            trail="toggle"
            checked={prefs[r.key]}
            onPress={() => set({ [r.key]: !prefs[r.key] })}
          />
        ))}
      </ListCard>
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        variant="clear"
        title="Cài đặt thông báo"
        backLabel="Quay lại Tài khoản"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/tai-khoan'))}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: space[4], paddingBottom: 28, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <T variant="sub" style={{ paddingHorizontal: 4 }}>
          Chọn loại tin gửi lên điện thoại. Tin đã tắt vẫn nằm trong mục Thông báo để bạn xem lại.
        </T>
        <View
          accessible
          accessibilityLabel="Trạng thái thông báo trên điện thoại: Thông báo đang bật trên điện thoại này. Muốn tắt hẳn, vào Cài đặt của điện thoại."
          style={[panel, { padding: space[4], flexDirection: 'row', alignItems: 'center', gap: 14 }]}
        >
          <Object3D name="bell" size="card" tile="brand" />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <T variant="card">Thông báo đang bật trên điện thoại này</T>
            <T variant="sub">Muốn tắt hẳn, vào Cài đặt của điện thoại.</T>
          </View>
        </View>
        {saveError ? <StateView kind="error" message="Chưa lưu được thay đổi. Kiểm tra kết nối rồi bấm lại." /> : null}
        {p ? (
          <>
            <View style={{ gap: space[2] }}>
              {group('nhom-voucher', 'Voucher', VOUCHER_ROWS, p)}
              <Pressable
                onPress={() => router.push('/quyen-du-lieu')}
                accessibilityRole="link"
                accessibilityLabel="Voucher tặng riêng chỉ có khi bạn bật mục này trong Quyền dữ liệu. Mở Quyền dữ liệu"
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  minHeight: 44,
                  paddingHorizontal: 4,
                  borderRadius: radius.small,
                  backgroundColor: pressed ? colors.primarySoft : 'transparent',
                })}
              >
                <T variant="meta" weight={700} color={colors.primary} style={{ flex: 1, minWidth: 0 }}>
                  Voucher tặng riêng chỉ có khi bạn bật mục này trong Quyền dữ liệu
                </T>
                <Icon name="chev" size={iconSize.md} color={colors.primary} />
              </Pressable>
            </View>
            <View style={{ gap: space[2] }}>
              {group('nhom-chuyen-di', 'Chuyến đi', TRIP_ROWS, p)}
              <View accessibilityLiveRegion="polite">
                {!p.report ? (
                  <InfoNote tone="deal" icon="info" style={{ marginTop: 4 }}>
                  <T variant="sub" color={colors.dealInk}>
                    Tắt nhắc báo giá, bạn vẫn báo giá được trong{' '}
                    <T
                      variant="sub"
                      weight={700}
                      color={colors.dealInk}
                      accessibilityRole="link"
                      onPress={() => router.push('/lich-su')}
                      style={{ textDecorationLine: 'underline' }}
                    >
                      Lịch sử so giá
                    </T>
                    .
                  </T>
                  </InfoNote>
                ) : null}
              </View>
            </View>
            <View style={{ gap: space[2] }}>{group('nhom-khac', 'Khác', OTHER_ROWS, p)}</View>
          </>
        ) : query.isError ? (
          <StateView kind="error" message="Chưa tải được cài đặt thông báo. Kiểm tra kết nối rồi thử lại." onRetry={() => query.refetch()} />
        ) : (
          <StateView kind="loading" label="Đang tải cài đặt thông báo" />
        )}
      </ScrollView>
    </View>
  );
}
