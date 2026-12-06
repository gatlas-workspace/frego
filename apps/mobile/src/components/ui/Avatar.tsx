import { Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { Icon } from './Icon';
import { T } from './Text';
import { colors, iconSize, type FontWeight } from '@/theme/tokens';

/**
 * Cỡ ảnh đại diện theo bảng V32:
 * 36 chồng ảnh (RuBanNhan) · 40 hàng danh sách (KhamPhaNguoiThich, RuBanChonBan) · 48 thẻ lời mời (RuBanNhan, RuBanWeb)
 * · 56 thẻ hồ sơ (TaiKhoan) · 76 ô ảnh ở ThongTin.
 */
export type AvatarSize = 36 | 40 | 48 | 56 | 76;

/**
 * Tông: `brand` chữ `primary` trên `primarySoft` (mặc định) · `deep` chữ `primaryDeep` (hồ sơ) · `neu` chữ `ink2` trên `surfaceAlt`
 * (ô "+N", nhóm người; cùng tên tông với `Chip`). `neutral` là tên cũ của `neu` (@deprecated).
 */
export type AvatarTone = 'brand' | 'deep' | 'neu' | 'neutral';

export interface AvatarProps {
  /** Tên để lấy chữ đầu (VD "Minh Anh" → "M"; cỡ 56/76 → "MA"). */
  name?: string;
  /** Ép chữ hiển thị (VD "+3"). */
  initials?: string;
  /** Ảnh thật (nếu có). Không có thì hiện chữ đầu. */
  source?: ImageSourcePropType;
  /** Icon 20 thay cho chữ (VD `users` ở hàng "và 12 người khác"). */
  icon?: IconName;
  /** Cỡ (xem `AvatarSize`). Mặc định 40. */
  size?: AvatarSize;
  /** Tông (xem `AvatarTone`). Mặc định `brand`; cỡ 56/76 mặc định `deep`. */
  tone?: AvatarTone;
  /** Viền trắng 2 (khi chồng lên nhau trong `AvatarStack`). */
  ring?: boolean;
  /**
   * Nhãn đọc. Mặc định ảnh đại diện là trang trí (tên đã nằm cạnh) nên ẩn khỏi trình đọc màn hình;
   * truyền nhãn khi ảnh đứng một mình.
   */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Chữ theo cỡ: [cỡ chữ, cao dòng, độ đậm, khoảng chữ, số chữ cái]. */
const TEXT: Record<AvatarSize, [number, number, FontWeight, number, 1 | 2]> = {
  36: [15, 20, 700, 0, 1],
  40: [15, 22, 700, 0, 1],
  48: [18, 24, 700, 0, 1],
  56: [19, 24, 800, 0, 2],
  76: [24, 30, 800, -0.5, 2],
};

/** Viền trắng khi chồng ảnh (`.rb-ava-36`). */
const RING_WIDTH = 2;

/** Chữ đầu của tên: một chữ (chữ đầu của từ đầu) hoặc hai chữ (từ đầu và từ cuối). */
export function avatarInitials(name: string, count: 1 | 2 = 1): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = Array.from(words[0])[0] ?? '';
  if (count === 1 || words.length === 1) return first.toLocaleUpperCase('vi');
  const last = Array.from(words[words.length - 1])[0] ?? '';
  return (first + last).toLocaleUpperCase('vi');
}

/** Ảnh đại diện tròn: ảnh thật, hoặc chữ đầu của tên, hoặc icon. */
export function Avatar({ name, initials, source, icon, size = 40, tone, ring, accessibilityLabel, style }: AvatarProps) {
  const [fs, lh, w, ls, count] = TEXT[size];
  const t: AvatarTone = tone ?? (size >= 56 ? 'deep' : 'brand');
  const neu = t === 'neu' || t === 'neutral';
  const bg = neu ? colors.surfaceAlt : colors.primarySoft;
  const fg = neu ? colors.ink2 : t === 'deep' ? colors.primaryDeep : colors.primary;
  const text = initials ?? (name ? avatarInitials(name, count) : '');
  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

  return (
    <View
      {...a11y}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        ring ? { borderWidth: RING_WIDTH, borderColor: colors.white } : null,
        style,
      ]}
    >
      {source ? (
        <Image source={source} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      ) : icon ? (
        <Icon name={icon} size={iconSize.md} color={fg} />
      ) : (
        <T
          size={fs}
          lineHeight={lh}
          weight={w}
          color={fg}
          numberOfLines={1}
          style={{ letterSpacing: ls }}
        >
          {text}
        </T>
      )}
    </View>
  );
}
