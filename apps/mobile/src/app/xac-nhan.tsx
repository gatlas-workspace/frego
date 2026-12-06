// V32-XacNhan · Nhập mã 6 số. Đủ 6 số thì tự xác nhận.
// Người mới → V32-QuaChaoMung (quà chào mừng). Người đã có hồ sơ → bước "Chào mừng bạn trở lại!" ngay tại màn này → Trang chủ.
// Có `returnTo` (mở từ hộp V32-YeuCauDangNhap ở So giá): xong đăng nhập quay về đúng màn đó, không về Trang chủ.
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomBar, Button, GradientFill, ScreenHeader, StateView, T } from '@/components/ui';
import { Shake } from '@/components/motion';
import { MomentHeader, Strong } from '@/components/screens/account/MomentHeader';
import { resetTo } from '@/components/screens/account/navigation';
import { OtpInput } from '@/components/screens/account/OtpInput';
import { RESEND_SECONDS, otpSession } from '@/components/screens/account/otp-session';
import { momentGood, safeReturnTo } from '@/components/screens/account/styles';
import { useApi } from '@/lib/api';
import { colors, layout, space } from '@/theme/tokens';

const CODE_LENGTH = 6;

function formatCountdown(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function XacNhanScreen() {
  const { pendingPhone, verifyOtp } = useApi();
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const returnTo = safeReturnTo(params.returnTo);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shakes, setShakes] = useState(0);
  const [verifying, setVerifying] = useState(false);
  /** Đã xác nhận xong: số đã che để chào (bước sau đọc hồ sơ bằng phiên mới rồi chọn nhánh người mới / người cũ). */
  const [donePhone, setDonePhone] = useState<string | null>(null);
  const otpRef = useRef<TextInputInstance | null>(null);

  const fail = (msg: string) => {
    setError(msg);
    setShakes((n) => n + 1);
    otpRef.current?.focus();
  };

  const submit = async (input: string = code) => {
    if (verifying) return;
    if (input.length < CODE_LENGTH) {
      fail(`Mã gồm ${CODE_LENGTH} số.`);
      return;
    }
    setVerifying(true);
    setError(null);
    try {
      const res = await verifyOtp(input);
      if (!res.ok) {
        fail(res.error);
        return;
      }
      setDonePhone(pendingPhone ?? '');
    } catch {
      fail('Chưa xác nhận được mã. Thử lại sau ít phút.');
    } finally {
      setVerifying(false);
    }
  };

  if (donePhone !== null) return <AfterLogin phone={donePhone} returnTo={returnTo} />;

  const changePhone = () => (router.canGoBack() ? router.back() : router.replace('/dang-nhap'));

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader variant="clear" style={{ paddingHorizontal: 20 }} backLabel="Quay lại nhập số điện thoại" onBack={changePhone} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: space[5], paddingHorizontal: layout.gutter, paddingBottom: space[6], gap: space[6] }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: space[2] }}>
          <T variant="display" accessibilityRole="header">
            Nhập mã {CODE_LENGTH} số
          </T>
          <T variant="body" color={colors.ink2}>
            {pendingPhone ? (
              <>
                Mã đã gửi qua tin nhắn tới <Strong>{pendingPhone}</Strong>.
              </>
            ) : (
              'Mã đã gửi qua tin nhắn tới số điện thoại của bạn.'
            )}
          </T>
        </View>
        <View style={{ gap: space[3] }}>
          <Shake trigger={shakes}>
            <OtpInput
              ref={otpRef}
              value={code}
              onChange={(v) => {
                setCode(v);
                if (error) setError(null);
                // Đủ 6 số thì tự xác nhận (như các app gọi xe), không cần bấm nút.
                if (v.length === CODE_LENGTH && v !== code) submit(v);
              }}
              length={CODE_LENGTH}
              error={!!error}
              onSubmit={() => submit()}
              autoFocus
            />
          </Shake>
          {error ? <StateView kind="error" message={error} /> : null}
        </View>
        <ResendRow onResent={() => setCode('')} />
      </ScrollView>
      <BottomBar flat gap={4}>
        <Button label="Xác nhận" onPress={() => submit()} loading={verifying} />
        <Button label="Đổi số điện thoại" variant="text" size="sm" onPress={changePhone} />
      </BottomBar>
    </View>
  );
}

/** "Gửi lại mã sau 0:59" → khi hết giờ: nút chữ "Gửi lại mã". */
function ResendRow({ onResent }: { onResent: () => void }) {
  const { sendOtp } = useApi();
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const running = left > 0;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const resend = async () => {
    if (!otpSession.phone) {
      router.replace('/dang-nhap');
      return;
    }
    setSending(true);
    setNote(null);
    setError(null);
    const res = await sendOtp(otpSession.phone).catch(() => ({ ok: false as const, error: 'Chưa gửi được mã. Thử lại sau ít phút.' }));
    setSending(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNote('Đã gửi mã mới.');
    setLeft(RESEND_SECONDS);
    onResent();
  };

  return (
    <View accessibilityLiveRegion="polite" style={{ minHeight: 44, justifyContent: 'center', gap: 4 }}>
      {left > 0 ? (
        <T variant="sub" accessibilityLabel={`Gửi lại mã sau ${left} giây${note ? `. ${note}` : ''}`}>
          Gửi lại mã sau{' '}
          <T variant="sub" weight={700} color={colors.ink} tabular>
            {formatCountdown(left)}
          </T>
          {note ? ` · ${note}` : ''}
        </T>
      ) : (
        <Button label="Gửi lại mã" variant="text" size="sm" block={false} loading={sending} onPress={resend} style={{ alignSelf: 'flex-start', marginLeft: -12 }} />
      )}
      {error ? <StateView kind="error" message={error} /> : null}
    </View>
  );
}

/**
 * Sau khi xác nhận: đọc hồ sơ bằng phiên vừa đăng nhập. Người đã điền thông tin trước đó (đăng nhập lại) thì chào "trở lại"
 * ngay tại đây, không bắt đi lại các bước đăng ký; người mới sang V32-QuaChaoMung.
 */
function AfterLogin({ phone, returnTo }: { phone: string; returnTo: string | null }) {
  const { svc, status } = useApi();
  const me = useQuery({ queryKey: ['me'], queryFn: () => svc.getMe(), enabled: status === 'signedIn' });
  // Chờ bản đọc mới của phiên vừa đăng nhập (bộ nhớ đệm có thể còn hồ sơ khách).
  const fresh = me.isSuccess && !me.isFetching;
  const returning = fresh && !!me.data.profile.onboardedAt;
  const isNew = fresh && !me.data.profile.onboardedAt;
  const [stay, setStay] = useState(false);
  useEffect(() => {
    if (returning) setStay(true);
  }, [returning]);
  useEffect(() => {
    if (isNew && !stay) resetTo(returnTo ? { pathname: '/qua-chao-mung', params: { returnTo } } : '/qua-chao-mung');
  }, [isNew, stay, returnTo]);
  if (returning || stay) return <WelcomeBack phone={phone} returnTo={returnTo} />;
  if (me.isError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface, justifyContent: 'center', padding: layout.gutter }}>
        <StateView kind="error" message="Đã đăng nhập nhưng chưa tải được hồ sơ. Kiểm tra kết nối rồi thử lại." onRetry={() => me.refetch()} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, justifyContent: 'center', padding: layout.gutter }}>
      <StateView kind="loading" label="Đang mở tài khoản của bạn" />
    </View>
  );
}

/** Bước "Đăng nhập lại" của V32-XacNhan: nền xanh nhạt, dấu tích 3D, "Chào mừng bạn trở lại!", Tiếp tục → Trang chủ. */
function WelcomeBack({ phone, returnTo }: { phone: string; returnTo: string | null }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingTop: Math.max(insets.top + 12, layout.topInset - 4),
          paddingHorizontal: layout.gutter,
          paddingBottom: 64,
          alignItems: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        <GradientFill spec={momentGood} />
        <MomentHeader object="check" tone="good" title="Chào mừng bạn trở lại!">
          {phone ? (
            <>
              Đăng nhập thành công với số <Strong>{phone}</Strong>.
            </>
          ) : (
            'Đăng nhập thành công.'
          )}
        </MomentHeader>
      </ScrollView>
      <BottomBar flat>
        <Button label="Tiếp tục" onPress={() => resetTo(returnTo ?? '/')} />
      </BottomBar>
    </View>
  );
}
