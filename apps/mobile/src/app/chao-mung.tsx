// V32-ChaoMung · Chào mừng: thẻ tím có hình minh hoạ, tiêu đề, 3 ý chính; "Bắt đầu" (đăng nhập) hoặc xem voucher trước.
// "Xem voucher trước, đăng nhập sau" vào thẳng Trang chủ ở chế độ khách (V32-TrangChuKhach).
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, type Object3DKey, type Object3DTone } from '@frego/core';
import { BottomBar, Button, GradientFill, Object3D, StateView, T } from '@/components/ui';
import { resetTo } from '@/components/screens/account/navigation';
import { TextWordmark, WelcomeArt } from '@/components/screens/account/WelcomeArt';
import { useApi } from '@/lib/api';
import { colors, gradient, layout, radius, space } from '@/theme/tokens';

const POINTS: { object: Object3DKey; tile: Object3DTone; title: string; sub: string }[] = [
  { object: 'coupon', tile: 'brand', title: 'Voucher mọi hãng ở một nơi', sub: 'Mã công khai, mã ngân hàng và quà tặng riêng, luôn ghi nguồn.' },
  { object: 'cheaper', tile: 'good', title: 'Gắn mã rồi mới so giá', sub: 'Giá so sánh là giá sau khi trừ voucher của từng hãng.' },
  { object: 'coins', tile: 'deal', title: 'Báo giá thật, nhận thêm voucher', sub: 'Điểm thưởng đổi lấy mã giảm giá.' },
];

export default function ChaoMungScreen() {
  const insets = useSafeAreaInsets();
  const { continueAsGuest } = useApi();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const browseFirst = async () => {
    setBusy(true);
    setError(null);
    try {
      await continueAsGuest();
      resetTo('/');
    } catch {
      setError('Chưa mở được chế độ xem trước. Thử lại sau ít phút.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} bounces={false}>
        <View
          style={{
            overflow: 'hidden',
            paddingTop: Math.max(insets.top + 12, layout.topInset - 4),
            paddingHorizontal: layout.gutter,
            paddingBottom: 44,
            gap: space[3],
            backgroundColor: colors.primary,
          }}
        >
          <GradientFill spec={gradient.hero} />
          <TextWordmark onHero />
          <WelcomeArt />
        </View>
        <View
          style={{
            marginTop: -28,
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.sheetTop,
            borderTopRightRadius: radius.sheetTop,
            paddingTop: space[6],
            paddingHorizontal: layout.gutter,
            paddingBottom: layout.gutter,
            gap: 18,
          }}
        >
          <View style={{ gap: space[2] }}>
            <T variant="display" accessibilityRole="header">
              {brand.tagline}
            </T>
            <T variant="body" color={colors.ink2}>
              {brand.shortPitch}
            </T>
          </View>
          <View accessibilityRole="list" style={{ gap: space[3] }}>
            {POINTS.map((p) => (
              <View key={p.title} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                <Object3D name={p.object} size="row" tile={p.tile} style={{ width: 48, height: 48, borderRadius: radius.button }} />
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <T variant="card">{p.title}</T>
                  <T variant="sub">{p.sub}</T>
                </View>
              </View>
            ))}
          </View>
          {error ? <StateView kind="error" message={error} /> : null}
        </View>
      </ScrollView>
      <BottomBar flat gap={4}>
        <Button label="Bắt đầu" onPress={() => router.push('/dang-nhap')} />
        <Button label="Xem voucher trước, đăng nhập sau" variant="text" size="sm" loading={busy} onPress={browseFirst} />
      </BottomBar>
    </View>
  );
}
