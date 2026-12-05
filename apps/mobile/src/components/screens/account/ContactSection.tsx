import { View } from 'react-native';
import { brand } from '@frego/core';
import { ListCard, ListRow, T } from '@/components/ui';
import { openLink } from './links';

/** "Liên hệ Frego" (V32-TaiKhoan, V32-TaiKhoanKhach): gọi hotline, gửi email. Hotline, email lấy từ `brand`. */
export function ContactSection() {
  const phone = brand.company.hotline;
  const email = brand.company.supportEmail;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ paddingHorizontal: 4, gap: 2 }}>
        <T variant="sec" accessibilityRole="header" nativeID="tk-lien-he">
          Liên hệ {brand.name}
        </T>
        <T variant="sub">Hỗ trợ voucher, điểm và tài khoản</T>
      </View>
      <ListCard divider="full" accessibilityLabel={`Liên hệ ${brand.name}`} tone="e0">
        <ListRow
          icon="phone"
          title={`Gọi ${phone}`}
          sub={`Đường dây hỗ trợ ${brand.name}`}
          trail="chev"
          accessibilityLabel={`Gọi ${phone}, đường dây hỗ trợ ${brand.name}`}
          onPress={() => openLink(`tel:${phone.replace(/\s/g, '')}`)}
        />
        <ListRow
          icon="mail"
          title={`Email ${email}`}
          sub="Gửi câu hỏi hoặc góp ý"
          trail="chev"
          onPress={() => openLink(`mailto:${email}`)}
        />
      </ListCard>
    </View>
  );
}
