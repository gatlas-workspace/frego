import { View } from 'react-native';
import { brand, formatDiscount, formatVnd, serviceShortLabel, type CategoryKey, type PriceRow } from '@frego/core';
import { Button, Halo, Icon, Object3D, Sheet, T, Ticket } from '@/components/ui';
import { colors, iconSize, radius, space } from '@/theme/tokens';

export interface LoginAskSheetProps {
  /** Hàng giá khách vừa chọn (mã gắn ở hãng này là của quán tài trợ). null = đóng. */
  row: PriceRow | null;
  onClose: () => void;
  onLogin: () => void;
}

/**
 * Tấm 2c "Đăng nhập để nhận mã của quán" (bảng V32-YeuCauDangNhap) trên màn So giá / Gắn voucher theo xe.
 * Mã của quán là quà riêng cho tài khoản đã xác thực số điện thoại (chốt 27/11/2026).
 */
export function LoginAskSheet({ row, onClose, onLogin }: LoginAskSheetProps) {
  const e = row?.attached ?? null;
  const category = e && e.offer.logo !== 'frego' && !['grab', 'be', 'gsm'].includes(e.offer.logo) ? (e.offer.logo as CategoryKey) : null;
  const service = row ? serviceShortLabel(row.providerId, row.vehicleClass) : '';
  return (
    <Sheet kind="dialog" visible={!!row} onClose={onClose} closeLabel="Đóng" gap={14}>
      <View style={{ alignItems: 'center' }}>
        <Halo style={{ borderRadius: 68, overflow: 'hidden' }}>
          <Object3D name="lock" size="hero" />
        </Halo>
      </View>
      <View style={{ gap: 6 }}>
        <T variant="screen" align="center" accessibilityRole="header">
          Đăng nhập để nhận mã của quán
        </T>
        <T variant="body" color={colors.ink2} align="center">
          Mã của quán là quà riêng cho tài khoản đã xác thực số điện thoại. Đăng nhập mất khoảng 30 giây, rồi so giá lại để
          nhận mã.
        </T>
      </View>
      {e && row ? (
        <Ticket
          tone="deal"
          amount={e.discount}
          providerId={row.providerId}
          vehicleClass={row.vehicleClass}
          object={category ?? undefined}
          chip={{ text: 'Quà riêng của quán', tone: 'deal' }}
          title={e.offer.label}
          serviceText={null}
          sub={`Mã ${service}`}
          notchColor={colors.surface}
          accessibilityLabel={`Quà riêng của ${e.offer.label}, giảm ${formatVnd(e.discount)} cho chuyến ${service}`}
        />
      ) : null}
      <View
        accessibilityRole="list"
        style={{ paddingVertical: space[3], paddingHorizontal: 14, borderRadius: radius.row, backgroundColor: colors.bg, gap: space[2] }}
      >
        {[
          {
            key: 'welcome',
            text: (
              <>
                Nhận thêm quà chào mừng{' '}
                {/* Bảng: mã và số tiền đậm 700, không ngắt dòng giữa hai phần. */}
                <T variant="sub" weight={700} color={colors.ink}>
                  {`${brand.welcomeCode} ${formatDiscount(brand.welcomeAmount)}`}
                </T>
              </>
            ),
          },
          { key: 'points', text: 'Báo giá thật để tích điểm đổi voucher' },
        ].map((item) => (
          <View key={item.key} style={{ flexDirection: 'row', gap: space[2] }}>
            <Icon name="check" size={iconSize.md} color={colors.primary} strokeWidth={iconSize.stroke} />
            <T variant="sub" color={colors.ink} style={{ flex: 1, minWidth: 0 }}>
              {item.text}
            </T>
          </View>
        ))}
      </View>
      <View style={{ gap: space[2] }}>
        <Button label="Đăng nhập" onPress={onLogin} />
        <Button label="Chọn hãng khác" variant="secondary" size="md" onPress={onClose} />
      </View>
      <T variant="sub">Hãng chỉ có mã công khai hoặc chưa có mã thì bạn vẫn mở app được ngay khi chưa đăng nhập.</T>
    </Sheet>
  );
}
