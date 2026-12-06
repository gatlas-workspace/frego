// V32-QuyenRiengTu · Bạn chọn chia sẻ gì với Frego (luồng bắt đầu, sau V32-ThongTin). Tiếp tục → Trang chủ, hoặc `returnTo`
// (màn đã mở hộp V32-YeuCauDangNhap, chuyển tiếp từ V32-QuaChaoMung qua V32-ThongTin).
// Đường dẫn cũ `/quyen-rieng-tu?tu=tai-khoan` (mở từ Tài khoản, Ví, Chi tiết voucher, Cài đặt thông báo) nay là V32-QuyenDuLieu ở
// `/quyen-du-lieu`; giữ để các link cũ vẫn chạy.
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, type Consents } from '@frego/core';
import { BackButton, BottomBar, Button, Halo, Icon, Object3D, StateView, T } from '@/components/ui';
import { ConsentList, consentPatch } from '@/components/screens/account/ConsentList';
import { DataRightsScreen } from '@/components/screens/account/DataRightsScreen';
import { POLICY_URL, openUrl } from '@/components/screens/account/links';
import { resetTo } from '@/components/screens/account/navigation';
import { safeReturnTo } from '@/components/screens/account/styles';
import { useSettings } from '@/components/screens/account/useSettings';
import { TextWordmark } from '@/components/screens/account/WelcomeArt';
import { useApi } from '@/lib/api';
import { colors, iconSize, layout, space } from '@/theme/tokens';

export default function QuyenRiengTuScreen() {
  const { tu } = useLocalSearchParams<{ tu?: string }>();
  if (tu === 'tai-khoan') return <DataRightsScreen />;
  return <ConsentOnboarding />;
}

function ConsentOnboarding() {
  const insets = useSafeAreaInsets();
  const { status, svc } = useApi();
  const { query, set, saveError } = useSettings<Consents>('consents', () => svc.getConsents(), (patch) => svc.updateConsents(patch));
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const returnTo = safeReturnTo(params.returnTo);

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const c = query.data;
  // Bảng: nút quay lại về Chào mừng; trong app quay lại màn trước (Thông tin) nếu còn.
  const back = () => (router.canGoBack() ? router.back() : router.replace('/chao-mung'));

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: Math.max(insets.top + 4, layout.headerTop),
          paddingHorizontal: layout.gutter,
          paddingBottom: space[6],
          gap: space[4],
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <BackButton variant="e1" onPress={back} accessibilityLabel="Quay lại" />
          <TextWordmark />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <T variant="display" accessibilityRole="header" style={{ flex: 1, minWidth: 0 }}>
            Bạn chọn chia sẻ gì với {brand.name}
          </T>
          <Halo width={120} height={120} centerY={0.5} mid={0.6} style={{ borderRadius: 60, overflow: 'hidden' }}>
            <Object3D name="lock" size="hero" />
          </Halo>
        </View>
        <T variant="body" color={colors.ink2} style={{ marginTop: -4 }}>
          Mỗi mục bật, tắt riêng và đổi lại được bất cứ lúc nào trong Tài khoản.
        </T>
        {c ? (
          <ConsentList value={c} onToggle={(k) => set(consentPatch(c, k))} />
        ) : query.isError ? (
          <StateView kind="error" message="Chưa tải được quyền dữ liệu. Kiểm tra kết nối rồi thử lại." onRetry={() => query.refetch()} />
        ) : (
          <StateView kind="loading" label="Đang tải quyền dữ liệu" />
        )}
        {saveError ? <StateView kind="error" message="Chưa lưu được thay đổi. Kiểm tra kết nối rồi bấm lại." /> : null}
        <View style={{ paddingHorizontal: 4, flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
          <View style={{ marginTop: 2 }}>
            <Icon name="info" size={iconSize.sm} color={colors.ink2} />
          </View>
          <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
            Tắt hết, bạn vẫn so giá được bằng cách gõ điểm đón. Mục nào chưa bật, {brand.name} chỉ hỏi lại khi bạn dùng tới.
          </T>
        </View>
        <Button
          label="Đọc chính sách dữ liệu"
          variant="text"
          size="sm"
          icon="external"
          block={false}
          accessibilityLabel="Đọc chính sách dữ liệu (mở trang mới)"
          onPress={() => openUrl(POLICY_URL)}
          style={{ alignSelf: 'flex-start', marginLeft: -12 }}
        />
      </ScrollView>
      <BottomBar flat>
        <Button label="Tiếp tục" onPress={() => resetTo(returnTo ?? '/')} />
      </BottomBar>
    </View>
  );
}
