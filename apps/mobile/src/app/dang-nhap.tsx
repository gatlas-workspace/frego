// V32-DangNhap · Nhập số điện thoại: gửi mã xác nhận rồi sang V32-XacNhan.
// Tham số `returnTo` (đường dẫn trong app, VD So giá mở từ hộp V32-YeuCauDangNhap) được chuyển tiếp sang màn Xác nhận.
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, View, type TextInputInstance } from 'react-native';
import { brand } from '@frego/core';
import { BottomBar, Button, Field, Icon, Object3D, ScreenHeader, T } from '@/components/ui';
import { Shake } from '@/components/motion';
import { POLICY_URL, TERMS_URL, openUrl } from '@/components/screens/account/links';
import { otpSession } from '@/components/screens/account/otp-session';
import { safeReturnTo } from '@/components/screens/account/styles';
import { useApi } from '@/lib/api';
import { colors, iconSize, layout, radius, space } from '@/theme/tokens';

const BAD_PHONE = 'Số điện thoại chưa đúng. Ví dụ: 909 123 456';

/** Số di động Việt Nam: 9 số sau mã vùng (bỏ số 0 đầu), bắt đầu bằng 3, 5, 7, 8, 9. */
const isMobile = (phone: string) => /^[35789]\d{8}$/.test(phone.replace(/\D/g, '').replace(/^0/, ''));

export default function DangNhapScreen() {
  const { sendOtp } = useApi();
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const returnTo = safeReturnTo(params.returnTo);
  const [phone, setPhone] = useState(otpSession.phone ?? '');
  const [error, setError] = useState<string | null>(null);
  const [shakes, setShakes] = useState(0);
  const [sending, setSending] = useState(false);
  const fieldRef = useRef<TextInputInstance>(null);

  const fail = (msg: string) => {
    setError(msg);
    setShakes((n) => n + 1);
    fieldRef.current?.focus();
  };

  const submit = async () => {
    if (sending) return;
    if (!isMobile(phone)) {
      fail(BAD_PHONE);
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await sendOtp(phone);
      if (!res.ok) {
        fail(res.error);
        return;
      }
      otpSession.phone = phone;
      router.push(returnTo ? { pathname: '/xac-nhan', params: { returnTo } } : '/xac-nhan');
    } catch {
      fail('Chưa gửi được mã. Thử lại sau ít phút.');
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader variant="clear" style={{ paddingHorizontal: 20 }} backLabel="Quay lại" onBack={() => (router.canGoBack() ? router.back() : router.replace('/chao-mung'))} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: space[5], paddingHorizontal: layout.gutter, paddingBottom: space[6], gap: space[6] }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: space[3] }}>
          <Object3D name="lock" size="card" tile="brand" style={{ borderRadius: radius.feature }} />
          <T variant="display" accessibilityRole="header" style={{ marginTop: 4 }}>
            Nhập số điện thoại
          </T>
          <T variant="body" color={colors.ink2}>
            Để giữ mã voucher riêng của bạn và cộng điểm mỗi lần báo giá.
          </T>
        </View>
        <Shake trigger={shakes}>
          <Field
            ref={fieldRef}
            label="Số điện thoại"
            prefix="+84"
            value={phone}
            onChangeText={(t) => {
              setPhone(t.replace(/[^\d ]/g, ''));
              if (error) setError(null);
            }}
            placeholder="909 123 456"
            inputMode="tel"
            keyboardType="phone-pad"
            autoComplete="tel-national"
            textContentType="telephoneNumber"
            returnKeyType="send"
            maxLength={14}
            tabular
            error={error ?? undefined}
            onSubmitEditing={submit}
          />
        </Shake>
      </ScrollView>
      <BottomBar flat gap={12}>
        <T variant="sub" align="center">
          Khi tiếp tục, bạn đồng ý với{' '}
          <T
            variant="sub"
            weight={600}
            color={colors.primary}
            accessibilityRole="link"
            accessibilityLabel="Điều khoản sử dụng (mở trang mới)"
            onPress={() => openUrl(TERMS_URL)}
            style={{ textDecorationLine: 'underline' }}
          >
            Điều khoản sử dụng{'\u200A'}
            <Icon name="external" size={iconSize.sm} color={colors.primary} />
          </T>{' '}
          và{' '}
          <T
            variant="sub"
            weight={600}
            color={colors.primary}
            accessibilityRole="link"
            accessibilityLabel="Chính sách dữ liệu (mở trang mới)"
            onPress={() => openUrl(POLICY_URL)}
            style={{ textDecorationLine: 'underline' }}
          >
            Chính sách dữ liệu{'\u200A'}
            <Icon name="external" size={iconSize.sm} color={colors.primary} />
          </T>{' '}
          của {brand.name}.
        </T>
        <Button label="Gửi mã xác nhận" onPress={submit} loading={sending} />
      </BottomBar>
    </View>
  );
}
