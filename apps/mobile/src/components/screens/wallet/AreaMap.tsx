import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { Object3DKey } from '@frego/core';
import { GradientFill, Object3D } from '@/components/ui';
import { colors, fontFamily, gradient, radius, shadow } from '@/theme/tokens';

export interface AreaMapProps {
  /** Tên quán (nhãn trắng cạnh ghim). */
  businessName: string;
  /** Bán kính dạng chữ, VD "500 m". */
  radiusText: string;
  /** Nơi bạn hay đến nằm trong vùng (VD "Chợ Bến Thành"); bỏ trống thì không vẽ. */
  placeLabel?: string | null;
  /** Vật 3D ngành quán trong ghim cam (V32-ChiTietVoucher). Mặc định `cafe`. */
  object?: Object3DKey;
  style?: StyleProp<ViewStyle>;
}

const W = 326;
const H = 168;
const LABEL_FONT = 12;
/** Ghim quán: ô cuống cam 52×54 viền trắng 2, bo 16, vật 40; mũi nhọn trắng 14×9 (bảng `.cv-pin`). */
const PIN = { w: 52, h: 54, left: 130, top: 22 } as const;

/** Ước lượng bề rộng nhãn (12px, đậm 700) để khung trắng ôm vừa chữ. */
function labelWidth(text: string) {
  return Math.round(text.length * 7 + 16);
}

/**
 * Bản đồ nhỏ minh họa vùng áp dụng mã (V32-ChiTietVoucher): đường phố, sông, công viên; vòng tròn đứt bán kính quanh quán,
 * nhãn bán kính, ghim quán có vật 3D, nhãn tên quán và nơi bạn hay đến nằm trong vòng tròn. SVG 326×168 cắt vừa khung.
 */
export function AreaMap({ businessName, radiusText, placeLabel, object = 'cafe', style }: AreaMapProps) {
  const cx = 156;
  const cy = 84;
  const bizW = Math.max(84, labelWidth(businessName));
  const placeW = placeLabel ? Math.max(108, labelWidth(placeLabel)) : 0;
  const a11y = placeLabel
    ? `Bản đồ: vòng tròn ${radiusText} quanh ${businessName}, ${placeLabel} nằm bên trong vòng tròn`
    : `Bản đồ: vòng tròn ${radiusText} quanh ${businessName}`;
  const label = { fontFamily: fontFamily[700], fontSize: LABEL_FONT, textAnchor: 'middle' as const };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={a11y}
      style={[{ width: '100%', height: H, borderRadius: radius.row, overflow: 'hidden', backgroundColor: colors.mapBg }, style]}
    >
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" pointerEvents="none">
        <Rect x={0} y={0} width={W} height={H} fill={colors.mapBg} />
        <Path d="M250 0C282 40 240 84 282 124S330 160 322 168H326V0Z" fill={colors.mapWater} />
        <Rect x={18} y={112} width={62} height={40} rx={9} fill={colors.mapPark} />
        <G stroke={colors.white} strokeWidth={9} fill="none" strokeLinecap="round">
          <Path d="M0 34L326 18" />
          <Path d="M58 0L96 168" />
          <Path d="M0 140L326 120" />
          <Path d="M236 0L250 168" />
        </G>
        <G stroke={colors.white} strokeWidth={4} fill="none" strokeLinecap="round">
          <Path d="M0 86L326 76" />
          <Path d="M150 0L164 168" />
          <Path d="M290 40L326 60" />
        </G>
        <Circle cx={cx} cy={cy} r={66} fill={colors.areaFill} stroke={colors.badge} strokeWidth={2} strokeDasharray="6 5" />
        <Path d={`M${cx} ${cy}H90`} fill="none" stroke={colors.badge} strokeWidth={1.5} strokeDasharray="3 3" />
        <Rect x={94} y={90} width={48} height={20} rx={10} fill={colors.white} />
        <SvgText x={118} y={104} fill={colors.dealInk} {...label}>
          {radiusText}
        </SvgText>
        <Circle cx={cx} cy={cy} r={4} fill={colors.badge} stroke={colors.white} strokeWidth={2} />
        <Rect x={190} y={34} width={bizW} height={20} rx={10} fill={colors.white} />
        <SvgText x={190 + bizW / 2} y={48} fill={colors.ink} {...label}>
          {businessName}
        </SvgText>
        {placeLabel ? (
          <>
            <Circle cx={190} cy={118} r={9} fill={colors.primary} stroke={colors.white} strokeWidth={3} />
            <Circle cx={190} cy={118} r={3} fill={colors.white} />
            <Rect x={205} y={108} width={placeW} height={20} rx={10} fill={colors.white} />
            <SvgText x={205 + placeW / 2} y={122} fill={colors.ink} {...label}>
              {placeLabel}
            </SvgText>
          </>
        ) : null}
      </Svg>
      <View
        accessible={false}
        aria-hidden
        pointerEvents="none"
        style={{ position: 'absolute', left: '50%', marginLeft: PIN.left - W / 2, top: PIN.top, width: PIN.w, alignItems: 'center' }}
      >
        <View
          style={{
            width: PIN.w,
            height: PIN.h,
            borderRadius: radius.row,
            borderWidth: 2,
            borderColor: colors.white,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: shadow.vtile,
          }}
        >
          <GradientFill spec={gradient.stubDeal} />
          <Object3D name={object} size="row" />
        </View>
        <Svg width={14} height={9} viewBox="0 0 14 9" style={{ marginTop: -1 }}>
          <Path d="M0 0H14L7 9Z" fill={colors.white} />
        </Svg>
      </View>
    </View>
  );
}
