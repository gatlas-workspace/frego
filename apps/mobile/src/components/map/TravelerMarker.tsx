import { useQuery } from '@tanstack/react-query';
import { Image, View } from 'react-native';
import { Icon, T } from '@/components/ui';
import { useApi } from '@/lib/api';
import { colors, iconSize, shadow } from '@/theme/tokens';

/** Người đang "đi" trên tuyến: ảnh đại diện (hoặc chữ đầu) của bạn, hoặc khách (icon `user`). */
export type Traveler = { kind: 'me'; initials: string; uri: string | null } | { kind: 'guest' };

/** Cỡ avatar trên tuyến (`.cd-av` bảng 5k1): 36, neo ở tâm. */
export const TRAVELER_SIZE = 36;
/** Bóng của `.cd-av`: vòng tím 2 ngoài viền trắng 3 + bóng đổ của ghim bản đồ. */
const TRAVELER_SHADOW = `0 0 0 2px ${colors.primary}, ${shadow.mapPin}`;

/** Hồ sơ của bạn (đã đăng nhập) → avatar; khách hoặc chưa tải xong → khách. Cùng khoá `['me']` với Tài khoản. */
export function useTraveler(): Traveler {
  const { svc, guest, status } = useApi();
  const signedIn = !guest && status === 'signedIn';
  const me = useQuery({ queryKey: ['me'], queryFn: () => svc.getMe(), enabled: signedIn });
  if (!signedIn) return { kind: 'guest' };
  if (!me.data) return { kind: 'me', initials: '', uri: null };
  return { kind: 'me', initials: me.data.initials, uri: me.data.profile.avatarUrl };
}

/**
 * Avatar chạy dọc tuyến (`.cd-av` bảng 5k1/5k2): tròn 36, viền trắng 3, vòng tím 2. Có ảnh thì ảnh; không thì chữ đầu
 * 13/16 đậm 800 tím trên nền tím nhạt (`.cd-av-me`). Khách: nền tím, icon `user` trắng (`.cd-av-guest`). Trang trí
 * (nhãn đọc nằm ở tấm chỉ đường / lớp tuyến).
 */
export function TravelerMarker({ traveler }: { traveler: Traveler }) {
  const guest = traveler.kind === 'guest';
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{
        width: TRAVELER_SIZE,
        height: TRAVELER_SIZE,
        borderRadius: TRAVELER_SIZE / 2,
        borderWidth: 3,
        borderColor: colors.white,
        backgroundColor: guest ? colors.primary : colors.primarySoft,
        boxShadow: TRAVELER_SHADOW,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {traveler.kind === 'guest' ? (
        <Icon name="user" size={iconSize.md} color={colors.white} />
      ) : traveler.uri ? (
        // Cắt tròn ở ảnh (không ở khung): iOS cắt mất bóng nếu khung có overflow hidden.
        <Image source={{ uri: traveler.uri }} style={{ width: TRAVELER_SIZE - 6, height: TRAVELER_SIZE - 6, borderRadius: (TRAVELER_SIZE - 6) / 2 }} />
      ) : (
        <T weight={800} size={13} lineHeight={16} color={colors.primary}>
          {traveler.initials}
        </T>
      )}
    </View>
  );
}
