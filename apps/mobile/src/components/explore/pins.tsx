/**
 * Ghim bản đồ Khám phá (V32-KhamPha `.kp-*`, V32-KhamPhaQuan `.kq-pin`, V32-KhamPhaDiaDiem `.kd-sel`).
 * Chỉ là hình: nút bấm (vai trò, nhãn đọc) do ExploreMap bọc ngoài. Dùng chung cho bản app (Marker) và bản web (lớp phủ).
 */
import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { exploreObject3D, explorePoiKind, POI_KIND_ICON, type ExplorePin, type Object3DKey, type PoiKind } from '@frego/core';
import { Chip, GradientFill, Icon, Object3D, T } from '@/components/ui';
import { svgHidden } from '@/components/ui/a11y';
import { colors, gradient, mapPoiColor, radius, shadow } from '@/theme/tokens';
import type { PinNameSide } from './mapTypes';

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

/** Đệm trên của ghim địa điểm chưa thích khi tên nằm dưới, để cả ghim cao 44. */
const POI_PAD_TOP = 4;

/** Tâm ghim nằm ở đâu trong khung ghim (tỉ lệ 0–1), để đặt đúng toạ độ. */
export const PIN_ANCHOR = {
  /** Đệm 4 + chấm 22 + cách 2 + tên 16 = 44: tâm chấm ở 15/44. */
  poi: { x: 0.5, y: 15 / 44 },
  fav: { x: 0.5, y: 22 / 64 },
  deal: { x: 0.5, y: 1 },
  me: { x: 0.5, y: 0.5 },
  shop: { x: 0.5, y: 1 },
  place: { x: 0.5, y: 1 },
} as const;

/** Neo của ghim theo chỗ đặt tên: tên bên phải hoặc ẩn tên thì ghim là ô 44 có chấm/ô ở giữa. */
export function pinAnchor(kind: keyof typeof PIN_ANCHOR, side: PinNameSide = 'below') {
  return (kind === 'poi' || kind === 'fav') && side !== 'below' ? { x: 0.5, y: 0.5 } : PIN_ANCHOR[kind];
}

/** Bề rộng tối đa của tên đặt bên phải chấm (`.kp-poi-name` không xuống dòng). */
const SIDE_NAME_W = 240;

/** Đường kính chấm loại của địa điểm chưa thích (lớn hơn chấm 18 của lớp tên nền, `mapPois.web.ts`). */
export const POI_DOT = 22;

/**
 * Tên địa điểm trên bản đồ Khám phá: 10 px nét thường, xám (`mapPoiBaseText`), như tên điểm nền (DECISIONS #38).
 * Dòng cao 16 để ghim vẫn cao 44 (neo `PIN_ANCHOR.poi` không đổi).
 */
const POI_NAME = { size: 10, lineHeight: 16, weight: 400, color: colors.mapPoiBaseText } as const;

/**
 * Địa điểm chưa thích: chấm màu theo loại có icon trắng (kiểu Apple Maps / Google), tên xám nét thường (DECISIONS #38);
 * lớn hơn và có bóng so với điểm có sẵn của nền bản đồ (chấm 18 xám, DECISIONS #35) để ghim Frego nổi.
 * Vật 3D chỉ còn ở nơi đã thả tim, quán đang tặng mã và ghim đang chọn (chủ sản phẩm 06/12/2026, DECISIONS #34;
 * trước đó là `.kp-poi` chấm trắng có vật 3D). Tên `POI_NAME`: `right` cạnh chấm, `below` dưới chấm (gần mép phải),
 * `none` ẩn tên (chồng ghim khác).
 */
export function PoiPin({ kind, name, side = 'below' }: { kind: PoiKind; name: string; side?: PinNameSide }) {
  const tint = mapPoiColor[kind];
  const dot = (
    <View
      style={{
        width: POI_DOT,
        height: POI_DOT,
        borderRadius: POI_DOT / 2,
        backgroundColor: tint,
        borderWidth: 1.5,
        borderColor: colors.white,
        boxShadow: shadow.float,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={POI_KIND_ICON[kind]} size={13} color={colors.white} strokeWidth={2.2} />
    </View>
  );
  if (side !== 'below') {
    // Ô 44 có chấm ở giữa (neo giữa); tên nằm ngoài ô, cách mép chấm 4, không đổi neo.
    return (
      <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        {dot}
        {side === 'right' ? (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 22 + POI_DOT / 2 + 4, top: 14, width: SIDE_NAME_W, flexDirection: 'row' }}>
            <T {...POI_NAME} numberOfLines={1} style={HALO}>
              {name}
            </T>
          </View>
        ) : null}
      </View>
    );
  }
  // Cao đủ 44 (đệm 4 + chấm 22 + cách 2 + tên 16): vùng chạm ở bản app, và khớp khung 44 bọc ghim ở bản web.
  return (
    <View style={{ alignItems: 'center', gap: 2, minWidth: 44, paddingTop: POI_PAD_TOP }}>
      {dot}
      <T {...POI_NAME} numberOfLines={1} style={HALO}>
        {name}
      </T>
    </View>
  );
}

/** Nơi bạn thích: ô trắng 44 nổi, ô tím nhạt 32 có vật 28, tim đỏ; tên tím dưới (`.kp-fav`). `showName` false: ẩn tên. */
export function FavPin({ obj3d, name, showName = true }: { obj3d: Object3DKey; name: string; showName?: boolean }) {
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
      {showName ? (
        <T variant="label" weight={800} color={colors.primary} numberOfLines={1} style={HALO}>
          {name}
        </T>
      ) : null}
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

/** Khung vuông của chấm có nón hướng: nón (80×90, mũi ở tâm chấm) xoay quanh tâm vẫn nằm trong khung (bản app chụp Marker theo khung). */
const ME_CONE_FRAME = 182;

/**
 * Chấm "Vị trí của bạn": tím viền trắng 3, không nhấp nháy (`.kp-me`).
 * `heading` (độ, 0 = bắc): nón hướng nhìn `kp-non` (tím 0,4 → trong suốt) xoay theo la bàn. Chỉ vẽ khi máy báo hướng thật;
 * null (chưa có quyền, la bàn chưa hiệu chỉnh, trình duyệt không có la bàn) thì chỉ có chấm. Có nón thì khung 182×182, chấm ở giữa (neo 0,5/0,5).
 */
export function MeDot({ heading = null }: { heading?: number | null }) {
  const id = `frego-me-cone-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const dot = (
    <View
      style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.white, boxShadow: shadow.float }}
    />
  );
  if (heading == null) return dot;
  const c = ME_CONE_FRAME / 2;
  return (
    <View pointerEvents="none" style={{ width: ME_CONE_FRAME, height: ME_CONE_FRAME, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: ME_CONE_FRAME, height: ME_CONE_FRAME, transform: [{ rotate: `${heading}deg` }] }}>
        {/* Bảng: svg đặt left −31, top −82 so với chấm 18 → mũi (40,90) ở tâm chấm, cao hơn 1 px. */}
        <Svg width={80} height={90} viewBox="0 0 80 90" style={{ position: 'absolute', left: c - 40, top: c - 91 }} {...svgHidden}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={colors.primary} stopOpacity={0.4} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d="M40 90 22 8Q40 0 58 8Z" fill={`url(#${id})`} />
        </Svg>
      </View>
      {dot}
    </View>
  );
}

/** Bề rộng nhãn cạnh ghim quán đang chọn (`.kq-tag`). */
const SHOP_TAG_W = 150;

/**
 * Quán đang chọn (5b): ghim cuống vé 64×60 dải cam, viền trắng 3, vật 3D 40, đuôi (`.kq-pin`). Ngoài giờ: vật mờ.
 * Có `name`: nhãn bên phải ghim cách 6 (`.kq-tag`): chip "Tặng từ 13:00" (ngoài giờ), tên 13/18 tím, dòng lượt đến.
 * Khung rộng đối xứng hai bên để neo giữa vẫn đúng mũi ghim (bản app chụp Marker theo khung).
 */
export function SelectedShopPin({
  obj3d,
  liked,
  dim,
  name,
  sub,
  dealFrom,
}: {
  obj3d: Object3DKey;
  liked: boolean;
  dim: boolean;
  name?: string;
  sub?: string;
  dealFrom?: string | null;
}) {
  const pin = <ShopPinBody obj3d={obj3d} liked={liked} dim={dim} />;
  if (!name) return pin;
  const side = 6 + SHOP_TAG_W;
  return (
    <View style={{ width: 64 + 2 * side, alignItems: 'center' }}>
      {pin}
      <View style={{ position: 'absolute', left: side + 64 + 6, top: 7, width: SHOP_TAG_W, alignItems: 'flex-start', gap: 2 }}>
        {dealFrom ? <Chip text={dealFrom} tone="deal" size="sm" style={{ marginBottom: 2 }} /> : null}
        <T size={13} lineHeight={18} weight={800} color={colors.primary} numberOfLines={1} style={HALO}>
          {name}
        </T>
        {sub ? (
          <T variant="label" color={colors.ink2} numberOfLines={1} style={HALO}>
            {sub}
          </T>
        ) : null}
      </View>
    </View>
  );
}

function ShopPinBody({ obj3d, liked, dim }: { obj3d: Object3DKey; liked: boolean; dim: boolean }) {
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
          <T variant="card" color={colors.primary} numberOfLines={1}>
            {name}
          </T>
          <T variant="label" color={colors.muted}>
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

/** Kiểu ghim theo dữ liệu: quán đang tặng mã → viên thuốc; nơi đã thích → ô trắng có tim; còn lại → chấm màu theo loại. */
export function pinKind(p: ExplorePin): 'deal' | 'fav' | 'poi' {
  return p.type === 'deal' ? 'deal' : p.liked ? 'fav' : 'poi';
}

/** Hình của một ghim (bản app và bản web dùng chung). `nameSide`: chỗ đặt tên (bản web xếp tránh chồng, xem `layoutPinNames`). */
export function PinContent({ pin, nameSide = 'below' }: { pin: ExplorePin; nameSide?: PinNameSide }) {
  const obj = exploreObject3D(pin.tone);
  const k = pinKind(pin);
  if (k === 'deal') return <DealPin obj3d={obj} amountText={pin.amountText ?? ''} liked={pin.liked} dim={!pin.offeringNow} />;
  if (k === 'fav') return <FavPin obj3d={obj} name={pin.name} showName={nameSide !== 'none'} />;
  return <PoiPin kind={explorePoiKind(pin.tone)} name={pin.name} side={nameSide} />;
}
