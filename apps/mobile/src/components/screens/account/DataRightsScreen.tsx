// V32-QuyenDuLieu · Quyền dữ liệu (mở từ Tài khoản): công tắc từng quyền, có hiệu lực ngay, toast "Đã lưu".
// Dùng ở route `/quyen-du-lieu` và đường dẫn cũ `/quyen-rieng-tu?tu=tai-khoan`.
// Nút "Yêu cầu xóa dữ liệu" (xoá trong 30 ngày) của bảng cần lệnh ghi yêu cầu xoá mới (P13/G23): ẩn tới khi có backend.
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { brand, type Consents } from '@frego/core';
import { Button, Icon, InfoNote, ListRow, Object3D, ScreenHeader, StateView, T, Toast, useToast } from '@/components/ui';
import { useApi } from '@/lib/api';
import { colors, iconSize, space } from '@/theme/tokens';
import { ConsentList, consentPatch } from './ConsentList';
import { POLICY_URL, openUrl } from './links';
import { panel } from './styles';
import { useSettings } from './useSettings';

export function DataRightsScreen() {
  const { status, svc } = useApi();
  const toast = useToast();
  /** Người dùng vừa tự tắt "Voucher tặng riêng" ở màn này: nhắc rằng mã đã có vẫn dùng được. */
  const [personalizedOff, setPersonalizedOff] = useState(false);
  const { query, set, saveError } = useSettings<Consents>(
    'consents',
    () => svc.getConsents(),
    (patch) => svc.updateConsents(patch),
    () => toast.show('Đã lưu'),
  );

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const c = query.data;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/tai-khoan'));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader variant="clear" title="Quyền dữ liệu" backLabel="Quay lại Tài khoản" onBack={back} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: space[4], paddingBottom: 96, gap: space[4] }}
        showsVerticalScrollIndicator={false}
      >
        <View accessible accessibilityLabel="Mỗi mục bật, tắt riêng và có hiệu lực ngay." style={[panel, { padding: space[4], flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
          <Object3D name="lock" size="card" tile="brand" />
          <T variant="body" color={colors.ink2} style={{ flex: 1, minWidth: 0 }}>
            Mỗi mục bật, tắt riêng và có hiệu lực ngay.
          </T>
        </View>
        {saveError ? <StateView kind="error" message="Chưa lưu được thay đổi. Kiểm tra kết nối rồi bấm lại." /> : null}
        {c ? (
          <View style={{ gap: space[2] }}>
            <ConsentList
              value={c}
              onToggle={(k) => {
                const patch = consentPatch(c, k);
                if (k === 'personalized') setPersonalizedOff(patch.personalized === false);
                set(patch);
              }}
            >
              {/* Hàng link sang bản đồ hành trình khám phá (V32-KhamPhaHanhTrinh, route `/kham-pha/hanh-trinh`); chế độ ghi theo công tắc ở trên. */}
              <ListRow
                lead="none"
                title="Ghi khám phá"
                titleSuffix={` · ${c.exploreTracking ? 'Khi mở app' : 'Tắt'}`}
                sub="Chỉ lưu các ô khoảng 150 m trên máy bạn"
                subWrap
                trail="chev"
                onPress={() => router.push('/kham-pha/hanh-trinh')}
                style={{ minHeight: 76 }}
              />
            </ConsentList>
            <View accessibilityLiveRegion="polite">
              {personalizedOff && !c.personalized ? (
                <InfoNote
                  tone="deal"
                  icon="info"
                  text="Bạn sẽ không nhận quà mới từ quán gần nơi bạn hay đến. Mã đã có trong Ví vẫn dùng được."
                />
              ) : null}
            </View>
          </View>
        ) : query.isError ? (
          <StateView kind="error" message="Chưa tải được quyền dữ liệu. Kiểm tra kết nối rồi thử lại." onRetry={() => query.refetch()} />
        ) : (
          <StateView kind="loading" label="Đang tải quyền dữ liệu" />
        )}
        <View style={{ paddingHorizontal: 4, flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
          <View style={{ marginTop: 2 }}>
            <Icon name="info" size={iconSize.sm} color={colors.ink2} />
          </View>
          <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
            Tắt hết các mục này, bạn vẫn so giá được bằng cách gõ điểm đón.
          </T>
        </View>
        <Button
          label="Đọc chính sách dữ liệu"
          variant="text"
          size="sm"
          icon="external"
          block={false}
          accessibilityLabel={`Đọc chính sách dữ liệu của ${brand.name} (mở trang ngoài)`}
          onPress={() => openUrl(POLICY_URL)}
          style={{ alignSelf: 'flex-start', marginLeft: -12 }}
        />
      </ScrollView>
      <Toast {...toast.props} />
    </View>
  );
}
