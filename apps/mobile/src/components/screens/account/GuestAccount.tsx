// V32-TaiKhoanKhach · phần thân tab Tài khoản khi đang xem với tư cách khách.
import { router } from 'expo-router';
import { View } from 'react-native';
import { brand, formatDiscount } from '@frego/core';
import { Button, Hero, HeroChip, Icon, ListCard, ListRow, Object3D, T } from '@/components/ui';
import { colors, space } from '@/theme/tokens';
import { ContactSection } from './ContactSection';
import { TERMS_URL, openUrl } from './links';

const PERKS = [
  null, // quà chào mừng: dòng riêng có mã và số tiền in đậm
  'Mã riêng của quán gần nơi bạn hay đến',
  'Báo giá thật để nhận điểm đổi voucher',
] as const;

function Perk({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
      <View
        aria-hidden
        style={{
          marginTop: -2,
          width: 24,
          height: 24,
          borderRadius: 12,
          backgroundColor: colors.onPrimaryTrack,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="check" size={14} color={colors.white} strokeWidth={2.6} />
      </View>
      <T variant="sub" color={colors.onHero} style={{ flex: 1, minWidth: 0 }}>
        {children}
      </T>
    </View>
  );
}

/** Thân tab Tài khoản cho khách. `locationOn` = sub của hàng "Quyền dữ liệu" (chưa tải thì bỏ trống). */
export function GuestAccount({ locationOn }: { locationOn?: boolean }) {
  return (
    <>
      <Hero contentStyle={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
          <View style={{ flex: 1, minWidth: 0, gap: 10 }}>
            <HeroChip text="Đang xem với tư cách khách" style={{ alignSelf: 'flex-start' }} />
            <T variant="screen" color={colors.white} accessibilityRole="header">
              Đăng nhập để giữ mã và tích điểm
            </T>
          </View>
          <Object3D name="gift" size="card" />
        </View>
        <View role="list" style={{ gap: 10 }}>
          {PERKS.map((p, i) => (
            <Perk key={i}>
              {p ?? (
                <>
                  Quà chào mừng{' '}
                  <T variant="sub" weight={700} color={colors.white}>
                    {`${brand.welcomeCode} ${formatDiscount(brand.welcomeAmount)}`}
                  </T>
                </>
              )}
            </Perk>
          ))}
        </View>
        <Button label="Đăng nhập bằng số điện thoại" variant="onHero" size="lg" onPress={() => router.push('/dang-nhap')} />
      </Hero>
      <T variant="sub" style={{ paddingHorizontal: 4 }}>
        Khách vẫn so giá được với mã công khai. Lịch sử so giá chỉ lưu trên máy này và mất khi xóa app.
      </T>
      <ListCard divider="full" accessibilityLabel="Mục tài khoản" tone="e0">
        <ListRow
          icon="shield"
          leadTone="neu"
          title="Quyền dữ liệu"
          sub={locationOn === undefined ? undefined : locationOn ? 'Vị trí đang bật' : 'Vị trí đang tắt'}
          trail="chev"
          onPress={() => router.push('/quyen-du-lieu')}
        />
        <ListRow
          icon="info"
          leadTone="neu"
          title={`${brand.name} là gì?`}
          sub="Xem lại giới thiệu ngắn"
          trail="chev"
          onPress={() => router.push('/chao-mung')}
        />
        <ListRow
          icon="receipt"
          leadTone="neu"
          title="Điều khoản và chính sách dữ liệu"
          sub={`Bản đầy đủ trên ${brand.web.domain}`}
          trail="external"
          accessibilityLabel={`Điều khoản và chính sách dữ liệu, bản đầy đủ trên ${brand.web.domain} (mở trang ngoài)`}
          onPress={() => openUrl(TERMS_URL)}
        />
      </ListCard>
      <ContactSection />
    </>
  );
}
