import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '@frego/core';
import { BrandLogo } from './BrandLogo';
import { focusRingStyle, useFocusRing } from './Button';
import { Icon } from './Icon';
import { T } from './Text';
import { colors, iconSize, shadow } from '@/theme/tokens';

/** Khoá 5 ô theo thứ tự bảng V32-ThanhDieuHuong: Trang chủ, Ví voucher, Khám phá (nút nổi giữa), Thông báo, Tài khoản. */
export type NavKey = 'home' | 'voucher' | 'explore' | 'notif' | 'account';

/** Icon riêng của thanh (`navHome`, `navTicket`, `navBell`, `navUser`): đúng path trên bảng V32-ThanhDieuHuong. */
const ITEMS: { key: NavKey; label: string; icon?: IconName }[] = [
  { key: 'home', label: 'Trang chủ', icon: 'navHome' },
  { key: 'voucher', label: 'Ví voucher', icon: 'navTicket' },
  { key: 'explore', label: 'Khám phá' },
  { key: 'notif', label: 'Thông báo', icon: 'navBell' },
  { key: 'account', label: 'Tài khoản', icon: 'navUser' },
];

/**
 * Số đo của bảng V32-ThanhDieuHuong (`<nav class="navw">`). Chưa có khối `nav` trong `tokens.ts`; đề xuất chuyển sang đó.
 * - thanh: nền trắng, viền trên 1 `line`, đệm 6/4/24 (dưới tối thiểu 24, theo vùng an toàn), 5 cột đều, khoảng 2; phẳng, không bo, không bóng.
 * - ô: cao tối thiểu 52, icon 24 trong ô 52×28 bo 14 (đang chọn nền `primarySoft`), cách nhãn 3, nhãn 12/16 · 600.
 * - nút Khám phá: tròn 56, viền trắng 4, nền `primary`, nhô lên 28 (nhãn vẫn thẳng hàng 4 ô kia).
 * - huy hiệu: 16, đệm ngang 4, bo 8, cách trên 0 phải 10 trong ô icon, chữ 10/16 · 800.
 */
const NAV = {
  padTop: 6,
  padX: 4,
  padBottomMin: 24,
  gap: 2,
  itemMinHeight: 52,
  itemGap: 3,
  pillWidth: 52,
  pillHeight: 28,
  /** `bleed`: nhãn được tràn 4 mỗi bên vào khe giữa các ô, để màn 320 vẫn hiện đủ "Ví voucher", "Thông báo" (ô 61, chữ 64). */
  label: { size: 12, lineHeight: 16, bleed: 4 },
  fab: { size: 56, border: 4, lift: 28, ring: 3 },
  /** Biểu tượng Frego trong nút: ảnh 43 → quạt vé rộng ~42 như bảng (ảnh có nền `primary` trùng nền nút). */
  fabMark: 43,
  badge: { size: 16, padX: 4, top: 0, right: 10, fontSize: 10 },
} as const;

/** Bóng nút Khám phá như bảng (`shadow.navFab`). Đang chọn thêm vòng 3 `primarySoft`. */
const FAB_SHADOW = shadow.navFab;
const FAB_SHADOW_ON = `0 0 0 ${NAV.fab.ring}px ${colors.primarySoft}, ${FAB_SHADOW}`;

/** Chuỗi số trên huy hiệu: quá 99 thì "99+". Rỗng, 0 hoặc không phải số dương thì ẩn. */
function badgeText(badge: string | number | undefined): string {
  if (badge === undefined || badge === '') return '';
  const n = typeof badge === 'number' ? badge : Number(badge);
  if (Number.isFinite(n)) return n > 0 ? (n > 99 ? '99+' : String(Math.floor(n))) : '';
  return String(badge);
}

export interface NavBarProps {
  /** Ô đang mở. */
  active: NavKey;
  /** Số thông báo chưa đọc trên chuông (`unreadCount`). Rỗng hoặc 0 thì ẩn; quá 99 hiện "99+". */
  badge?: string | number;
  /** Bấm một ô (kể cả ô đang mở). */
  onNavigate: (k: NavKey) => void;
}

/**
 * NavBar 5 ô v3.2 (V32-ThanhDieuHuong): custom tab bar trong `src/app/(tabs)/_layout.tsx`.
 * - Thanh phẳng; ô đang chọn: chữ và icon `primary`, ô icon nền `primarySoft`; ô khác `ink2`. Nhãn cả 5 ô đều 600 và cùng một hàng.
 * - Ô giữa là nút tròn tím nổi mang biểu tượng Frego (quạt vé, plan.md "Nút Khám phá"); đang ở Khám phá thì có thêm vòng `primarySoft`.
 * - Nhấn không co (GC-06: `press.nav` = 1), không có chuyển động nên không cần nhánh giảm chuyển động.
 * - Tiếp cận: `tablist` + `tab` có trạng thái chọn; ô Thông báo đọc "Thông báo, 3 chưa đọc", huy hiệu ẩn với trình đọc;
 *   vùng chạm mỗi ô ≥ 52 cao × ~76 rộng; vòng focus hai lớp khi dùng bàn phím trên web.
 */
export function NavBar({ active, badge, onNavigate }: NavBarProps) {
  const insets = useSafeAreaInsets();
  const count = badgeText(badge);
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Điều hướng chính"
      style={{
        flexDirection: 'row',
        gap: NAV.gap,
        paddingTop: NAV.padTop,
        paddingHorizontal: NAV.padX,
        paddingBottom: Math.max(insets.bottom, NAV.padBottomMin),
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.line,
      }}
    >
      {ITEMS.map((it) => (
        <NavItem
          key={it.key}
          item={it}
          on={it.key === active}
          count={it.key === 'notif' ? count : ''}
          onPress={() => onNavigate(it.key)}
        />
      ))}
    </View>
  );
}

function NavItem({
  item,
  on,
  count,
  onPress,
}: {
  item: (typeof ITEMS)[number];
  on: boolean;
  count: string;
  onPress: () => void;
}) {
  const ring = useFocusRing();
  const fg = on ? colors.primary : colors.ink2;
  const label = count ? `${item.label}, ${count} chưa đọc` : item.label;
  return (
    <Pressable
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      aria-selected={on}
      accessibilityLabel={label}
      style={[
        {
          flex: 1,
          minWidth: 0,
          minHeight: NAV.itemMinHeight,
          alignItems: 'center',
          justifyContent: 'center',
          gap: NAV.itemGap,
        },
        focusRingStyle(ring.visible),
      ]}
    >
      {item.icon ? (
        <View
          style={{
            width: NAV.pillWidth,
            height: NAV.pillHeight,
            borderRadius: NAV.pillHeight / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: on ? colors.primarySoft : 'transparent',
          }}
        >
          <Icon name={item.icon} size={iconSize.lg} color={fg} />
          {count ? <NavBadge text={count} /> : null}
        </View>
      ) : (
        <ExploreFab on={on} />
      )}
      <View style={{ alignSelf: 'stretch', marginHorizontal: -NAV.label.bleed }}>
        <T size={NAV.label.size} lineHeight={NAV.label.lineHeight} weight={600} color={fg} numberOfLines={1} align="center">
          {item.label}
        </T>
      </View>
    </Pressable>
  );
}

/** Nút tròn tím nổi giữa thanh: 56, viền trắng 4, nhô lên 28 (chỉ chiếm 28 trong bố cục nên nhãn thẳng hàng các ô khác). */
function ExploreFab({ on }: { on: boolean }) {
  const { size, border, lift } = NAV.fab;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        marginTop: -lift,
        borderRadius: size / 2,
        borderWidth: border,
        borderColor: colors.surface,
        backgroundColor: colors.primary,
        boxShadow: on ? FAB_SHADOW_ON : FAB_SHADOW,
      }}
    >
      {/* Lõi tròn cắt góc ảnh (bóng nằm ở lớp ngoài để không bị cắt) */}
      <View style={{ flex: 1, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <BrandLogo kind="frego" size={NAV.fabMark} radius={0} />
      </View>
    </View>
  );
}

/** Huy hiệu đếm trên chuông: nền `badge`, chữ trắng (5,2:1). Ẩn với trình đọc (số đã có trong nhãn ô). */
function NavBadge({ text }: { text: string }) {
  const b = NAV.badge;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{
        position: 'absolute',
        top: b.top,
        right: b.right,
        minWidth: b.size,
        height: b.size,
        paddingHorizontal: b.padX,
        borderRadius: b.size / 2,
        backgroundColor: colors.badge,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <T size={b.fontSize} lineHeight={b.size} weight={800} color={colors.white} tabular align="center">
        {text}
      </T>
    </View>
  );
}
