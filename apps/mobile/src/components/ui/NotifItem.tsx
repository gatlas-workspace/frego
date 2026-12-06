import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { CategoryKey, IconName, Obj3DKey, ProviderId, VehicleClass } from '@frego/core';
import { BrandLogo, type CategoryTileKey } from './BrandLogo';
import { focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { Icon } from './Icon';
import { Object3D } from './Object3D';
import { T } from './Text';
import { Vehicle3D } from './VehicleTile';
import { useReducedMotion } from '@/components/motion';
import { colors, elevation, iconSize, radius, shadow } from '@/theme/tokens';

export interface NotifItemProps {
  /** Icon ô đầu khi không có vật 3D lẫn logo (design cũ `icon`: receipt, gift, card2, sparkplus, tag). */
  icon?: IconName;
  /** Tông ô icon (design `tone`): tint | deal. Chỉ dùng cho ô icon cũ. */
  tone?: 'tint' | 'deal';
  /** Logo thay ô icon khi không có `obj3d` (design cũ `logo`: grab, be, gsm, frego, cafe…). */
  logo?: ProviderId | CategoryKey | CategoryTileKey | 'frego' | '';
  /**
   * v3.2 (V32-ThongBao): vật 3D 40 trong ô tròn 52 (`NotificationView.obj3d`). Loại xe (`bike`/`car4`/`car7`)
   * vẽ ô trắng bo 16 có bóng, xe màu hãng. Có `obj3d` thì bỏ qua `icon`/`tone`/`logo`.
   */
  obj3d?: Obj3DKey;
  /** Hãng của tin: logo 22 gắn góc trên trái ô (`NotificationView.providerId`). */
  providerId?: ProviderId | null;
  /** Loại xe của tin (`NotificationView.vehicleClass`); hiện chỉ để đồng bộ với `obj3d`. */
  vehicleClass?: VehicleClass | null;
  /** Tiêu đề (design `title`). */
  title: string;
  /** Nội dung (design `body`). */
  body: string;
  /** Giờ · nhóm (design `meta`; `NotificationView.metaText`), VD "18:05 · Chuyến đi". */
  metaText: string;
  /** Lời mời (design `cta`), VD "Báo giá ›". Dấu "›" cuối được thay bằng icon chev 16. */
  cta: string;
  /** Chưa đọc (design `unread`): thẻ `.e1` viền tím nhạt, tiêu đề 700 + chấm tím; đã đọc: thẻ `.e0`, tiêu đề 600. */
  unread?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

function isVehicle(k: Obj3DKey): k is VehicleClass {
  return k === 'bike' || k === 'car4' || k === 'car7';
}

/** Nền ô tròn theo vật (bảng: tím nhạt mặc định, cam quà quán, xanh điểm). */
function leadBg(k: Obj3DKey): string {
  if (k === 'coins') return colors.goodBg;
  if (k === 'gift' || k === 'cafe' || k === 'book' || k === 'gym' || k === 'bowl' || k === 'cake' || k === 'tea') return colors.deal;
  return colors.primarySoft;
}

function Lead3D({ obj3d, providerId }: { obj3d: Obj3DKey; providerId?: ProviderId | null }) {
  const vehicle = isVehicle(obj3d);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'relative',
        width: 52,
        height: 52,
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: vehicle ? radius.row : 26,
        backgroundColor: vehicle ? colors.surface : leadBg(obj3d),
        borderWidth: vehicle ? 1 : 0,
        borderColor: colors.line,
        boxShadow: vehicle ? shadow.e1 : undefined,
      }}
    >
      {vehicle ? <Vehicle3D kind={obj3d} brand={providerId ?? 'other'} size={40} /> : <Object3D name={obj3d} size={40} />}
      {providerId ? (
        <BrandLogo kind={providerId} size={22} radius={8} frame="badge" style={{ position: 'absolute', left: -4, top: -4 }} />
      ) : null}
    </View>
  );
}

/** UiNotifItem: thẻ thông báo trong Trung tâm thông báo. Dùng `<NotifItem {...n} onPress={…} />` với `NotificationView`. */
export function NotifItem({
  icon = 'receipt',
  tone = 'tint',
  logo,
  obj3d,
  providerId,
  title,
  body,
  metaText,
  cta,
  unread,
  onPress,
  style,
}: NotifItemProps) {
  const ctaText = cta.replace(/\s*›$/, '');
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const lead = obj3d ? (
    <Lead3D obj3d={obj3d} providerId={providerId} />
  ) : logo ? (
    <BrandLogo kind={logo} size={40} radius={12} iconSize={22} fontSize={18} />
  ) : (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 40,
        height: 40,
        borderRadius: radius.small,
        backgroundColor: tone === 'deal' ? colors.deal : colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={20} color={tone === 'deal' ? colors.dealInk : colors.primary} strokeWidth={1.9} />
    </View>
  );
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={[unread ? 'Chưa đọc' : '', title, body, metaText, ctaText].filter(Boolean).join('. ')}
      style={({ pressed }) => [
        unread ? elevation.e1 : elevation.e0,
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 12,
          paddingVertical: 14,
          paddingLeft: 14,
          paddingRight: 16,
          borderRadius: radius.panel,
        },
        unread ? { borderColor: colors.lineUnread } : null,
        style,
        // `.row-press` (V32-ThongBao): co .985 khi nhấn, vòng focus hai lớp giữ bóng `e1` của tin chưa đọc.
        pressFeedback(pressed, 'row', reduced),
        focusRingStyle(ring.visible, false, unread ? shadow.e1 : undefined),
      ]}
    >
      {lead}
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        {unread ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <T variant="card" style={{ flex: 1, minWidth: 0 }}>
              {title}
            </T>
            <View style={{ width: 10, height: 10, marginTop: 5, borderRadius: 5, backgroundColor: colors.primary }} />
          </View>
        ) : (
          <T variant="card" weight={600}>
            {title}
          </T>
        )}
        <T variant="sub">{body}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingTop: 2 }}>
          <T variant="sub" color={colors.muted} style={{ flexShrink: 1 }}>
            {metaText}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, flexShrink: 0 }}>
            <T variant="meta" color={colors.primary} numberOfLines={1}>
              {ctaText}
            </T>
            <Icon name="chev" size={iconSize.sm} color={colors.primary} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}
