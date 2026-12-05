import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { Object3DKey, Object3DTone } from '@frego/core';
import { Object3D, T } from '@/components/ui';
import { colors, elevation, radius, space } from '@/theme/tokens';

export interface ObjectNoteProps {
  /** Vật 3D 40 trong ô 48 bo 14. */
  object: Object3DKey;
  /** Câu ghi chú (t-sub). */
  text: string;
  /**
   * Kiểu khối:
   * `bg` nền xám `bg`, ô vật `brand` (V32-ThongTin "Frego gửi quà vào tuần sinh nhật");
   * `card` thẻ `.e0` trắng, ô vật theo `tile` (V32-SuaThongTin, mặc định `deal`);
   * `good` nền xanh `goodBg`, ô vật trắng, chữ `goodInk` đậm 600 (mã giới thiệu hợp lệ, V32-ThongTin);
   * `goodCard` thẻ trắng viền `line`, ô vật xanh, chữ `goodInk` (V32-GioiThieu "Đã nhận mã của …").
   */
  tone?: 'bg' | 'card' | 'good' | 'goodCard';
  /** Tông ô vật (ghi đè mặc định của `tone`). */
  tile?: Object3DTone | 'plain';
  /** Đọc lại khi xuất hiện (`role="status"`). */
  live?: boolean;
  style?: StyleProp<ViewStyle>;
}

const LOOK = {
  bg: { box: { backgroundColor: colors.bg }, tile: 'brand', ink: colors.ink2, weight: 400 },
  card: { box: { ...elevation.e0 }, tile: 'deal', ink: colors.ink2, weight: 400 },
  good: { box: { backgroundColor: colors.goodBg }, tile: 'plain', ink: colors.goodInk, weight: 600 },
  goodCard: { box: { ...elevation.e0 }, tile: 'good', ink: colors.goodInk, weight: 600 },
} as const;

/** Khối ghi chú có vật 3D (nhóm màn tài khoản): ô 48 + câu t-sub, bo 16, đệm 8/12/8/8. */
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
          paddingVertical: space[2],
          paddingLeft: space[2],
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
