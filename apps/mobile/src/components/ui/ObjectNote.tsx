import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { Object3DKey, Object3DTone } from '@frego/core';
import { Object3D } from './Object3D';
import { T } from './Text';
import { colors, elevation, radius, space } from '@/theme/tokens';

export type ObjectNoteTone = 'bg' | 'alt' | 'card' | 'good' | 'goodCard';

export interface ObjectNoteProps {
  /** Vật 3D 40 trong ô 48. */
  object: Object3DKey;
  /** Câu ghi chú (t-sub). */
  text: string;
  /**
   * Kiểu khối:
   * - `bg` nền `bg`, ô vật `brand`, đệm 8/12/8/8 (V32-ThongTin "Frego gửi quà vào tuần sinh nhật"). Mặc định.
   * - `alt` nền `surfaceAlt`, ô vật `brand`, đệm 10/12/10/10 (V32-ChiTietMa "Hạn dùng: chưa rõ ngày kết thúc…").
   * - `card` thẻ `.e0` trắng, ô vật theo `tile` (V32-SuaThongTin, mặc định `deal`).
   * - `good` nền `goodBg`, ô vật trắng, chữ `goodInk` đậm 600 (mã giới thiệu hợp lệ, V32-ThongTin).
   * - `goodCard` thẻ trắng viền `line`, ô vật xanh, chữ `goodInk` (V32-GioiThieu "Đã nhận mã của …").
   */
  tone?: ObjectNoteTone;
  /** Tông ô vật (ghi đè mặc định của `tone`). */
  tile?: Object3DTone | 'plain';
  /** Đọc lại khi xuất hiện (`role="status"`). */
  live?: boolean;
  style?: StyleProp<ViewStyle>;
}

const LOOK = {
  bg: { box: { backgroundColor: colors.bg }, tile: 'brand', ink: colors.ink2, weight: 400, pad: space[2] },
  alt: { box: { backgroundColor: colors.surfaceAlt }, tile: 'brand', ink: colors.ink2, weight: 400, pad: 10 },
  card: { box: { ...elevation.e0 }, tile: 'deal', ink: colors.ink2, weight: 400, pad: space[2] },
  good: { box: { backgroundColor: colors.goodBg }, tile: 'plain', ink: colors.goodInk, weight: 600, pad: space[2] },
  goodCard: { box: { ...elevation.e0 }, tile: 'good', ink: colors.goodInk, weight: 600, pad: space[2] },
} as const;

/**
 * Khối ghi chú có vật 3D: ô 48 + câu t-sub, bo 16 (nhóm màn tài khoản, Chi tiết mã).
 * Gộp `ObjectNote` của tài khoản và của ví (`screens/wallet/DetailList`).
 */
export function ObjectNote({ object, text, tone = 'bg', tile, live, style }: ObjectNoteProps) {
  const look = LOOK[tone];
  return (
    <View
      accessible
      accessibilityLabel={text}
      accessibilityLiveRegion={live ? 'polite' : undefined}
      role={live ? 'status' : undefined}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space[3],
          paddingVertical: look.pad,
          paddingLeft: look.pad,
          paddingRight: space[3],
          borderRadius: radius.row,
        },
        look.box,
        style,
      ]}
    >
      <Object3D name={object} size="row" tile={tile ?? look.tile} />
      <T variant="sub" color={look.ink} weight={look.weight} style={{ flex: 1, minWidth: 0 }}>
        {text}
      </T>
    </View>
  );
}
