/**
 * Ghim bản đồ Khám phá (V32-KhamPha `.kp-*`, V32-KhamPhaQuan `.kq-pin`, V32-KhamPhaDiaDiem `.kd-sel`).
 * Chỉ là hình: nút bấm (vai trò, nhãn đọc) do ExploreMap bọc ngoài. Dùng chung cho bản app (Marker) và bản web (lớp phủ).
 */
import { View } from 'react-native';
import { exploreObject3D, type ExplorePin, type Object3DKey } from '@frego/core';
import { GradientFill, Icon, Object3D, T } from '@/components/ui';
import { colors, gradient, radius, shadow } from '@/theme/tokens';

/** Chữ có viền trắng để đọc được trên nền bản đồ (`.kp-halo`). */
const HALO = { textShadowColor: colors.white, textShadowRadius: 3, textShadowOffset: { width: 0, height: 0 } } as const;

/** Huy hiệu tim đỏ 20 viền trắng ở góc ô (`.kp-heart`). */
export function HeartBadge({ top = false }: { top?: boolean }) {
  return (
    <View
      style={{
        position: 'absolute',
        right: -6,
        ...(top ? { top: -8 } : { bottom: -6 }),
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.bad,
        borderWidth: 2,
        borderColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name="heart" size={12} color={colors.white} />
    </View>
  );
}

/** Tâm ghim nằm ở đâu trong khung ghim (tỉ lệ 0–1), để đặt đúng toạ độ. */
export const PIN_ANCHOR = {
  poi: { x: 0.5, y: 13 / 44 },
  fav: { x: 0.5, y: 22 / 64 },
  deal: { x: 0.5, y: 1 },
  me: { x: 0.5, y: 0.5 },
  shop: { x: 0.5, y: 1 },
  place: { x: 0.5, y: 1 },
} as const;

/** Địa điểm thường: chấm trắng 26 có vật 3D 22, tên dưới chấm (kiểu `.kp-stack`). */
export function PoiPin({ obj3d, name }: { obj3d: Object3DKey; name: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 2, minWidth: 44 }}>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.line,
          boxShadow: shadow.float,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Object3D name={obj3d} size={22} />
      </View>
      <T variant="label" weight={700} color={colors.ink2} numberOfLines={1} style={HALO}>
        {name}
      </T>
    </View>
  );
}

/** Nơi bạn thích: ô trắng 44 nổi, ô tím nhạt 32 có vật 28, tim đỏ; tên tím dưới (`.kp-fav`). */
export function FavPin({ obj3d, name }: { obj3d: Object3DKey; name: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 4, minWidth: 44 }}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: radius.chip,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.lineSoft,
          boxShadow: shadow.e1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Object3D name={obj3d} size={28} />
        </View>
        <HeartBadge />
      </View>
      <T variant="label" weight={800} color={colors.primary} numberOfLines={1} style={HALO}>
        {name}
      </T>
    </View>
  );
}

/** Đuôi tam giác trắng dưới viên thuốc / bong bóng. */
function Tail({ size = 7 }: { size?: number }) {
  return (
    <View
      style={{
        alignSelf: 'center',
        width: 0,
        height: 0,
        marginTop: -1,
        borderLeftWidth: size,
        borderRightWidth: size,
        borderTopWidth: size + 1,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: colors.surface,
      }}
    />
  );
}

/** Quán đang tặng mã: viên thuốc trắng nổi, vật 3D 28 trong ô cam + số tiền (`.kp-pill`). Ngoài giờ: vật mờ. */
export function DealPin({ obj3d, amountText, liked, dim }: { obj3d: Object3DKey; amountText: string; liked: boolean; dim: boolean }) {
  return (
    <View style={{ alignItems: 'center', minWidth: 44 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          height: 38,
          paddingLeft: 4,
          paddingRight: 12,
          borderRadius: 19,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.lineSoft,
          boxShadow: shadow.raised,
        }}
      >
        <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.deal, alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.5 : 1 }}>
          <Object3D name={obj3d} size={28} />
        </View>
        <T size={13} lineHeight={18} weight={800} color={colors.dealInk} tabular numberOfLines={1}>
          {amountText}
        </T>
        {liked ? <HeartBadge top /> : null}
      </View>
      <Tail />
    </View>
  );
}

/** Chấm "Vị trí của bạn": tím viền trắng 3, không nhấp nháy (`.kp-me`). */
export function MeDot() {
  return (
    <View
      style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.white, boxShadow: shadow.float }}
    />
  );
}

/** Quán đang chọn (5b): ghim cuống vé 64×60 dải cam, viền trắng 3, vật 3D 40, đuôi (`.kq-pin`). Ngoài giờ: vật mờ. */
export function SelectedShopPin({ obj3d, liked, dim }: { obj3d: Object3DKey; liked: boolean; dim: boolean }) {
  return (
    <View style={{ alignItems: 'center', width: 64 }}>
      <View
        style={{
          width: 64,
          height: 60,
          borderRadius: 18,
          borderWidth: 3,
          borderColor: colors.white,
          overflow: 'visible',
          boxShadow: shadow.floatButton,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <GradientFill spec={gradient.stubDeal} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderRadius: 15 }} />
        <View style={{ opacity: dim ? 0.5 : 1 }}>
          <Object3D name={obj3d} size={40} />
        </View>
        {liked ? <HeartBadge top /> : null}
      </View>
      <Tail size={8} />
    </View>
  );
}

/** Địa điểm đang chọn (5c): bong bóng tên + chấm 36 viền tím (`.kd-sel`). */
export function SelectedPlacePin({ obj3d, name, sub, liked }: { obj3d: Object3DKey; name: string; sub: string; liked: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingVertical: 8,
          paddingLeft: 8,
          paddingRight: 14,
          borderRadius: 16,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.lineSoft,
          boxShadow: shadow.e1,
        }}
      >
        <Object3D name={obj3d} size={32} tile="brand" />
        <View>
          <T variant="card" numberOfLines={1}>
            {name}
          </T>
          <T variant="label" color={colors.ink2}>
            {sub}
          </T>
        </View>
      </View>
      <Tail />
      <View
        style={{
          marginTop: 4,
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: colors.surface,
          borderWidth: 2,
          borderColor: colors.primary,
          boxShadow: `0 0 0 3px ${colors.primarySoft}, ${shadow.float}`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Object3D name={obj3d} size={24} />
        {liked ? <HeartBadge /> : null}
      </View>
    </View>
  );
}

/** Kiểu ghim theo dữ liệu: quán đang tặng mã → viên thuốc; nơi đã thích → ô trắng có tim; còn lại → chấm nhỏ. */
export function pinKind(p: ExplorePin): 'deal' | 'fav' | 'poi' {
  return p.type === 'deal' ? 'deal' : p.liked ? 'fav' : 'poi';
}

/** Hình của một ghim (bản app và bản web dùng chung). */
export function PinContent({ pin }: { pin: ExplorePin }) {
  const obj = exploreObject3D(pin.tone);
  const k = pinKind(pin);
  if (k === 'deal') return <DealPin obj3d={obj} amountText={pin.amountText ?? ''} liked={pin.liked} dim={!pin.offeringNow} />;
  if (k === 'fav') return <FavPin obj3d={obj} name={pin.name} />;
  return <PoiPin obj3d={obj} name={pin.name} />;
}
