/* Tệp sinh bởi tools/3d/export.mjs. Không sửa tay: sửa danh sách trong script rồi chạy lại `node tools/3d/export.mjs`. */
import type { ImageSourcePropType } from 'react-native';
import type { Object3DKey, VehicleArtBrand, VehicleArtKind } from '@frego/core';

/** Vật 3D Thiings (bản free, cạnh 320px) theo khoá. Khoá khớp `Object3DKey` của `@frego/core`. */
export const OBJECT_3D: Record<Object3DKey, ImageSourcePropType> = {
  cafe: require('./o-cafe.webp'),
  book: require('./o-book.webp'),
  cake: require('./o-cake.webp'),
  bowl: require('./o-bowl.webp'),
  tea: require('./o-tea.webp'),
  shop: require('./o-shop.webp'),
  gift: require('./o-gift.webp'),
  coupon: require('./o-coupon.webp'),
  coins: require('./o-coins.webp'),
  wallet: require('./o-wallet.webp'),
  envelope: require('./o-envelope.webp'),
  check: require('./o-check.webp'),
  hourglass: require('./o-hourglass.webp'),
  pin: require('./o-pin.webp'),
  bell: require('./o-bell.webp'),
  lock: require('./o-lock.webp'),
  compass: require('./o-compass.webp'),
  cheaper: require('./o-cheaper.webp'),
  within: require('./o-within.webp'),
  pricier: require('./o-pricier.webp'),
  restaurant: require('./p-restaurant.webp'),
  beer: require('./p-beer.webp'),
  icecream: require('./p-icecream.webp'),
  supermarket: require('./p-supermarket.webp'),
  market: require('./p-market.webp'),
  mall: require('./p-mall.webp'),
  fashion: require('./p-fashion.webp'),
  phone: require('./p-phone.webp'),
  pharmacy: require('./p-pharmacy.webp'),
  hospital: require('./p-hospital.webp'),
  spa: require('./p-spa.webp'),
  hair: require('./p-hair.webp'),
  gym: require('./p-gym.webp'),
  park: require('./p-park.webp'),
  museum: require('./p-museum.webp'),
  cinema: require('./p-cinema.webp'),
  karaoke: require('./p-karaoke.webp'),
  metro: require('./p-metro.webp'),
  bus: require('./p-bus.webp'),
  airport: require('./p-airport.webp'),
  fuel: require('./p-fuel.webp'),
  parking: require('./p-parking.webp'),
  school: require('./p-school.webp'),
  pagoda: require('./p-pagoda.webp'),
  church: require('./p-church.webp'),
  pet: require('./p-pet.webp'),
  bubbletea: require('./p-bubbletea.webp'),
  fastfood: require('./p-fastfood.webp'),
  atm: require('./p-atm.webp'),
  laundry: require('./p-laundry.webp'),
  flower: require('./p-flower.webp'),
  dental: require('./p-dental.webp'),
  amusement: require('./p-amusement.webp'),
};

/** Xe 3D đã tô màu hãng (bản K, cạnh 160px). `other` = tím Frego. */
export const VEHICLE_3D: Record<VehicleArtKind, Record<VehicleArtBrand, ImageSourcePropType>> = {
  bike: { grab: require('./veh-bike-grab.png'), be: require('./veh-bike-be.png'), gsm: require('./veh-bike-gsm.png'), other: require('./veh-bike-other.png') },
  car: { grab: require('./veh-car-grab.png'), be: require('./veh-car-be.png'), gsm: require('./veh-car-gsm.png'), other: require('./veh-car-other.png') },
  suv: { grab: require('./veh-suv-grab.png'), be: require('./veh-suv-be.png'), gsm: require('./veh-suv-gsm.png'), other: require('./veh-suv-other.png') },
};

/** Cạnh ảnh gốc (px) để biết giới hạn cỡ hiển thị nét: cỡ pt × mật độ màn ≤ cạnh ảnh. */
export const ASSET_3D_PX = { object: 320, vehicle: 160 } as const;
