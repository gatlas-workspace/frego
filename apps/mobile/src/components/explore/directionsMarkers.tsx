/**
 * Khối hình của chế độ chỉ đường trên bản đồ Khám phá (bảng 5k1/5k2 V32-KhamPhaChiDuong `.cd-*`, plan 19).
 * Chỉ là hình, ẩn khỏi trình đọc: nhãn đọc của cả lớp tuyến do ExploreMap gắn ở chấm xuất phát.
 * Mỗi khối có khung đối xứng quanh điểm neo (`ROUTE_ANCHOR`): bản app chụp Marker theo khung (Android cắt phần tràn),
 * bản web đặt khung theo cùng neo.
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Object3DKey } from '@frego/core';
import { FadeIn } from '@/components/motion';
import { Object3D, T } from '@/components/ui';
import { colors, radius, shadow } from '@/theme/tokens';

/** Mọi khối chỉ đường neo ở tâm khung (điểm toạ độ nằm giữa khung). */
export const ROUTE_ANCHOR = { x: 0.5, y: 0.5 } as const;

/** Chừa quanh hình cho bóng đổ (Android cắt phần tràn khung Marker). */
const SHADOW_PAD = 12;

/** Chấm xuất phát `.cd-from`: 16, nền tím, viền trắng 3. */
const FROM_DOT = 16;

/** Chấm nơi đến `.kd-dot`: 36, vật 3D 24 ở giữa. */
const DEST_DOT = 36;
/** Mép trái tên nơi đến cách tâm chấm (`.cd-name` left 144 = chấm 118 + 26). */
const DEST_NAME_GAP = 26;
/** Bề rộng tối đa của tên nơi đến (một dòng, quá thì cắt "…"). */
const DEST_NAME_MAX = 180;
/** Tên nơi đến chiếm tới ngần này bên phải tâm chấm: lề phải khi canh khung tuyến, ô chắn chữ nền (bản web). */
export const DEST_LABEL_SPAN = DEST_NAME_GAP + DEST_NAME_MAX;

/** Nhãn "Đường ước tính" lệch sang phải điểm giữa tuyến (`.cd-tag` left 172 ≈ giữa tuyến 150 + 22). */
const TAG_GAP = 22;
/** Bề rộng chừa cho nhãn "Đường ước tính" (chữ ~100 + đệm 16). */
const TAG_MAX = 130;
const TAG_H = 28;

/** Thẻ chữ nhỏ trên bản đồ (`.e1 .t-label`, bo 8, đệm 4/8): tên nơi đến, nhãn đường ước tính. */
function MapTag({ text, color }: { text: string; color: string }) {
  return (
    <View
      style={{
        flexShrink: 1,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: radius.skel,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.lineSoft,
        boxShadow: shadow.e1,
      }}
    >
      <T variant="label" color={color} numberOfLines={1}>
        {text}
      </T>
    </View>
  );
}

/** Khung đối xứng rộng `2 × half`, cao `h`, nội dung đặt tự do bên trong. */
function Frame({ half, h, children }: { half: number; h: number; children: ReactNode }) {
  return (
    <View aria-hidden pointerEvents="none" style={{ width: 2 * half, height: h, alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </View>
  );
}

/** Chấm điểm xuất phát (`.cd-from`). */
export function RouteFromDot() {
  const s = FROM_DOT + 2 * SHADOW_PAD;
  return (
    <Frame half={s / 2} h={s}>
      <View
        style={{
          width: FROM_DOT,
          height: FROM_DOT,
          borderRadius: FROM_DOT / 2,
          backgroundColor: colors.primary,
          borderWidth: 3,
          borderColor: colors.white,
          boxShadow: shadow.float,
        }}
      />
    </Frame>
  );
}

/** Chấm nơi đến có vật 3D (`.cd-dest .kd-dot`) + tên bên phải (`.cd-name`), tâm chấm ở tâm khung. */
export function RouteDestMarker({ obj3d, name }: { obj3d: Object3DKey; name: string }) {
  const half = DEST_NAME_GAP + DEST_NAME_MAX;
  return (
    <Frame half={half} h={DEST_DOT + 2 * SHADOW_PAD}>
      <View
        style={{
          width: DEST_DOT,
          height: DEST_DOT,
          borderRadius: DEST_DOT / 2,
          backgroundColor: colors.surface,
          borderWidth: 2,
          borderColor: colors.primary,
          boxShadow: `0 0 0 3px ${colors.primarySoft}, ${shadow.float}`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Object3D name={obj3d} size={24} />
      </View>
      <View style={{ position: 'absolute', left: half + DEST_NAME_GAP, top: 0, bottom: 0, width: DEST_NAME_MAX, flexDirection: 'row', alignItems: 'center' }}>
        <MapTag text={name} color={colors.ink} />
      </View>
    </Frame>
  );
}

/** Nhãn "Đường ước tính" (`.cd-tag`): mép trái lệch phải điểm neo `TAG_GAP`, giữa dọc; hiện mờ dần 200 ms khi gắn. */
export function EstimateTag() {
  const half = TAG_GAP + TAG_MAX;
  return (
    <Frame half={half} h={TAG_H + 2 * SHADOW_PAD}>
      <FadeIn
        distance={0}
        duration={200}
        style={{ position: 'absolute', left: half + TAG_GAP, top: 0, bottom: 0, width: TAG_MAX, flexDirection: 'row', alignItems: 'center' }}
      >
        <MapTag text="Đường ước tính" color={colors.ink2} />
      </FadeIn>
    </Frame>
  );
}
