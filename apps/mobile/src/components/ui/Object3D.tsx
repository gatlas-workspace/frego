import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Object3DKey, Object3DTone, VehicleClass } from '@frego/core';
import { chip, colors, radius, ticket, vtile } from '@/theme/tokens';
import { OBJECT_3D } from '../../../assets/3d';
import { Vehicle3D, VehicleTile, VEHICLE_TAB_SIZE, type VehicleBrand } from './VehicleTile';

/**
 * Cỡ vật 3D theo GUIDE v3.2 (mục "Vật 3D Thiings"): 40 trong hàng, 56 trong thẻ và cuống vé,
 * 112 cho hình chính màn (tối đa 1 mỗi màn). 20 là vật nhỏ cạnh tên quán trong thân vé (V32-ThanhPhan),
 * 30 là xe trong tab loại xe.
 */
export const OBJECT3D_SIZE = {
  inline: 20,
  tab: VEHICLE_TAB_SIZE,
  row: 40,
  card: ticket.objectSize,
  hero: 112,
} as const;
export type Object3DSize = keyof typeof OBJECT3D_SIZE;

/**
 * Ô nền sau vật (bảng: "ô 48, vật 40" bo 14; vật 56 trong ô 72 bo 20).
 * Cỡ khác: vật < 56 thêm 4 mỗi bên, bo 14; vật ≥ 56 thêm 8 mỗi bên, bo 20.
 */
function tileBox(size: number): { box: number; radius: number } {
  return size >= OBJECT3D_SIZE.card ? { box: size + 16, radius: radius.panel } : { box: size + 8, radius: radius.chip };
}

const TILE_BG: Record<Object3DTone | 'plain', string> = {
  brand: chip.tone.brand.backgroundColor,
  deal: chip.tone.deal.backgroundColor,
  good: chip.tone.good.backgroundColor,
  neu: chip.tone.neu.backgroundColor,
  plain: colors.surface,
};

function isVehicleClass(k: string): k is VehicleClass {
  return k === 'bike' || k === 'car4' || k === 'car7';
}

export interface Object3DProps {
  /**
   * Khoá vật: `Object3DKey` của `@frego/core` (vật UI như `gift`, `coins`, ngành quán `cafe`/`book`/`bowl`…,
   * loại địa điểm `park`/`metro`…) hoặc loại xe `bike`/`car4`/`car7`. Nhận thẳng khoá `obj3d` (`Obj3DKey`) của services.
   */
  name: Object3DKey | VehicleClass;
  /** Cỡ theo bảng (`inline` 20, `tab` 30, `row` 40, `card` 56, `hero` 112) hoặc số pt. Mặc định `row`. */
  size?: Object3DSize | number;
  /**
   * Chỉ cho khoá loại xe: màu hãng của xe. Có hãng (`grab`/`be`/`gsm`) thì vẽ ô xe `VehicleTile` kèm logo hãng
   * (khung 64×62 cho xe 44, nhân theo cỡ); bỏ trống hoặc `other` thì vẽ xe tím Frego không logo.
   */
  brand?: VehicleBrand;
  /**
   * Đặt vật trong ô nền màu nhạt (dùng trong hàng, thông báo): `brand`, `deal`, `good`, `neu` lấy nền của
   * `chip.tone` cùng tên trong tokens; `plain` trắng. Tông theo loại địa điểm: `placeTone()` của `@frego/core`.
   * Bỏ trống: không có ô.
   */
  tile?: Object3DTone | 'plain';
  /**
   * Nhãn cho trình đọc màn hình. Mặc định không có: vật là trang trí, bị ẩn (tên luôn có ở chữ bên cạnh).
   * Chỉ đặt khi vật mang nghĩa mà chữ quanh nó không nói.
   */
  label?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Vật 3D Thiings theo khoá và cỡ. Không bấm được (`.o3`: không nhận chạm). */
export function Object3D({ name, size = 'row', brand, tile, label, style, testID }: Object3DProps) {
  const px = typeof size === 'number' ? size : OBJECT3D_SIZE[size];
  const a11y = label
    ? ({ accessible: true, accessibilityRole: 'image', accessibilityLabel: label } as const)
    : // `aria-hidden`: RN đổi ra accessibilityElementsHidden (iOS), no-hide-descendants (Android); web giữ aria-hidden.
      ({ accessible: false, 'aria-hidden': true } as const);

  if (isVehicleClass(name) && brand && brand !== 'other') {
    return (
      <View {...a11y} testID={testID} style={style}>
        <VehicleTile kind={name} brand={brand} scale={px / vtile.vehicle} />
      </View>
    );
  }

  const img = isVehicleClass(name) ? (
    <Vehicle3D kind={name} brand="other" size={px} />
  ) : (
    <Image source={OBJECT_3D[name]} style={{ width: px, height: px }} resizeMode="contain" fadeDuration={0} accessible={false} />
  );

  if (!tile) {
    return (
      <View {...a11y} pointerEvents="none" testID={testID} style={[{ width: px, height: px, flexShrink: 0 }, style]}>
        {img}
      </View>
    );
  }

  const t = tileBox(px);
  return (
    <View
      {...a11y}
      pointerEvents="none"
      testID={testID}
      style={[
        {
          width: t.box,
          height: t.box,
          borderRadius: t.radius,
          backgroundColor: TILE_BG[tile],
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        },
        style,
      ]}
    >
      {img}
    </View>
  );
}
