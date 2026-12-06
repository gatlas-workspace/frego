// V32-CaiDatThongBao · Cài đặt thông báo: tin của luồng chính bật sẵn, ưu đãi chung tắt sẵn, giờ yên lặng ban đêm.
// Tắt nhắc báo giá thì nói rõ vẫn báo được trong Lịch sử so giá.
// Thẻ trạng thái trên cùng đọc quyền thông báo của hệ điều hành (L6, lib/device/notifications): đang bật → thẻ tím như bảng;
// đang tắt → thẻ cam + nút "Mở Cài đặt điện thoại"; chưa hỏi lần nào → thẻ cam + nút "Bật thông báo" (hộp thoại xin quyền).
// Web không có thông báo trên máy nên không hiện thẻ. Đọc lại khi người dùng quay về từ Cài đặt điện thoại.
import { Redirect, router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { brand, type NotificationPrefs } from '@frego/core';
import { Button, InfoNote, ListCard, ListRow, Object3D, ScreenHeader, StateView, T, TextLink } from '@/components/ui';
import { useNotificationAccess } from '@/lib/device/useDeviceAccess';
import { panel } from '@/components/screens/account/styles';
import { useSettings } from '@/components/screens/account/useSettings';
import { useApi } from '@/lib/api';
import { openDeviceSettings, type DeviceAccess } from '@/lib/device/access';
import { colors, radius, space } from '@/theme/tokens';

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

/** Thẻ trạng thái thông báo trên điện thoại (bảng: `batTrenMay` / `tatTrenMay`). */
function DeviceNotificationStatus({ access, onAsk }: { access: DeviceAccess | undefined; onAsk: () => void }) {
  if (!access || access === 'unsupported') return null;
  if (access === 'granted') {
    return (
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
    );
  }
  const neverAsked = access === 'undetermined';
  const title = neverAsked ? 'Thông báo chưa bật trên điện thoại này' : 'Thông báo đang tắt trên điện thoại này';
  const text = neverAsked
    ? `${brand.name} chưa gửi được tin nhắc báo giá và voucher mới. Bật thông báo để nhận tin.`
    : `${brand.name} chưa gửi được tin nhắc báo giá và voucher mới. Bật lại trong Cài đặt điện thoại › ${brand.name} › Thông báo.`;
  // `denied` trên Android còn hỏi lại được: hộp thoại của hệ điều hành thay vì mở Cài đặt.
  const ask = access !== 'blocked';
  return (
    <View
      accessibilityLiveRegion="polite"
      role="status"
      style={{ borderRadius: radius.panel, padding: space[4], backgroundColor: colors.deal, gap: 14 }}
    >
      <View accessible accessibilityLabel={`${title}. ${text}`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
        <Object3D name="bell" size="card" tile="plain" />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="card" color={colors.dealInk}>
            {title}
          </T>
          <T variant="sub" color={colors.dealInk}>
            {text}
          </T>
        </View>
      </View>
      <Button
        label={ask ? 'Bật thông báo' : 'Mở Cài đặt điện thoại'}
        variant="deal"
        size="sm"
        onPress={ask ? onAsk : openDeviceSettings}
      />
    </View>
  );
}

export default function CaiDatThongBaoScreen() {
  const { status, svc } = useApi();
  const notif = useNotificationAccess();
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
        <DeviceNotificationStatus access={notif.access} onAsk={() => notif.ask()} />
        {saveError ? <StateView kind="error" message="Chưa lưu được thay đổi. Kiểm tra kết nối rồi bấm lại." /> : null}
        {p ? (
          <>
            <View style={{ gap: space[2] }}>
              {group('nhom-voucher', 'Voucher', VOUCHER_ROWS, p)}
              <TextLink
                label="Voucher tặng riêng chỉ có khi bạn bật mục này trong Quyền dữ liệu"
                weight={700}
                chevron
                onPress={() => router.push('/quyen-du-lieu')}
                accessibilityLabel="Voucher tặng riêng chỉ có khi bạn bật mục này trong Quyền dữ liệu. Mở Quyền dữ liệu"
                style={{ alignSelf: 'stretch', justifyContent: 'space-between', paddingHorizontal: 4 }}
              />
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
            <View style={{ gap: space[2] }}>
              {group('nhom-khac', 'Khác', OTHER_ROWS, p)}
              {/* Bảng `tatTrenMay`: thông báo của máy đang tắt thì các công tắc chưa có tác dụng. */}
              {notif.access && notif.access !== 'granted' && notif.access !== 'unsupported' ? (
                <T variant="sub" style={{ paddingHorizontal: 4 }}>
                  Chỉ có hiệu lực khi bật thông báo trên điện thoại
                </T>
              ) : null}
            </View>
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
