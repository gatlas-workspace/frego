// V32-QuaChaoMung · Khoảnh khắc quà chào mừng sau khi người mới đăng nhập: quà FREGO20 đã vào Ví, pháo giấy một lần.
// "Tiếp tục" → V32-ThongTin (luôn qua bước này, kể cả khi mở từ hộp V32-YeuCauDangNhap); `returnTo` được chuyển tiếp để
// xong luồng bắt đầu (ThongTin → QuyenRiengTu) thì quay về đúng màn đó.
import { useQuery } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand } from '@frego/core';
import { BottomBar, Button, GradientFill, StateView, Ticket } from '@/components/ui';
import { Celebrate, FadeIn } from '@/components/motion';
import { MomentHeader } from '@/components/screens/account/MomentHeader';
import { resetTo } from '@/components/screens/account/navigation';
import { momentBrand, safeReturnTo } from '@/components/screens/account/styles';
import { useApi } from '@/lib/api';
import { colors, layout, space } from '@/theme/tokens';

export default function QuaChaoMungScreen() {
  const insets = useSafeAreaInsets();
  const { status, svc } = useApi();
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const returnTo = safeReturnTo(params.returnTo);
  const wallet = useQuery({ queryKey: ['wallet'], queryFn: () => svc.getWallet(), enabled: status === 'signedIn' });

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const gift = wallet.data?.gifts.find((g) => g.source === 'frego' && (g.code === brand.welcomeCode || g.title === `Mã ${brand.welcomeCode}`));
  const code = gift?.code ?? brand.welcomeCode;
  const service = gift?.serviceText ?? '';
  const expires = gift?.expiresText ?? gift?.endsText ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: Math.max(insets.top + 28, layout.topInset + 16),
          paddingHorizontal: layout.gutter,
          paddingBottom: space[6],
          alignItems: 'center',
          gap: 14,
        }}
        showsVerticalScrollIndicator={false}
      >
        <GradientFill spec={momentBrand} />
        <MomentHeader object="gift" title={`Chào mừng bạn đến ${brand.name}!`}>
          {gift ? 'Đăng nhập thành công. Quà của bạn đã vào Ví.' : 'Đăng nhập thành công.'}
        </MomentHeader>
        <View style={{ alignSelf: 'stretch', marginTop: 10 }}>
          {wallet.isPending ? (
            <StateView kind="loading" label="Đang mở quà chào mừng" rows={1} />
          ) : gift ? (
            <FadeIn delay={300} distance={24}>
              <Ticket
                tone="brand"
                amount={gift.amount ?? brand.welcomeAmount}
                amountText={gift.amount == null ? gift.amountText : undefined}
                object="coupon"
                punched
                chip={{ text: 'Quà chào mừng' }}
                title={service ? `Mã ${code} cho chuyến ${service}` : `Mã ${code}`}
                serviceText={null}
                sub={`Đã có trong Ví voucher, ${brand.name} tự gắn khi bạn so giá.${expires ? ` ${expires}.` : ''}`}
                notchColor={colors.surface}
              />
            </FadeIn>
          ) : null}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: 150 }}>
          <Celebrate trigger={!!gift} origin={{ x: -80, y: 0 }} />
        </View>
      </ScrollView>
      <BottomBar flat>
        <Button label="Tiếp tục" onPress={() => resetTo(returnTo ? { pathname: '/thong-tin', params: { returnTo } } : '/thong-tin')} />
      </BottomBar>
    </View>
  );
}
