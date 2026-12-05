// Ghim và nhãn của bản đồ chuyến theo bảng V32-BanDoChuyen. Chỉ là hình: bản app đặt vào `Marker` của react-native-maps,
// bản web đặt vào lớp phủ trên Leaflet (MapSurface.web.tsx). Vai trò nút, nhãn đọc do nơi đặt lo.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import type { SponsorPinView } from '@frego/core';
import { DashLine, GradientFill, Object3D, T, type GradientSpec } from '@/components/ui';
import { easeOut, isReducedMotion } from '@/components/motion';
import { colors, elevation, gradient, motion, shadow } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';

/* ───────────────────────── Chuyển động một lần (GUIDE: không lặp vô hạn) ───────────────────────── */

/** `.drop` của bảng: hiện dần và rơi 8px, 240ms `motion.easeOut`, trễ 260ms. Giảm chuyển động: hiện ngay. */
export const DROP = { distance: 8, delay: 260, duration: motion.toast } as const;

/** Bọc khối cần "rơi" vào chỗ một lần khi gắn. `style` không nên có `transform` (bị thay bằng chuyển động rơi). */
export function Drop({ children, style, ...rest }: ViewProps & { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(isReducedMotion() ? 1 : 0)).current;
  useEffect(() => {
    if (isReducedMotion()) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, { toValue: 1, duration: DROP.duration, delay: DROP.delay, easing: easeOut, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [v]);
  return (
    <Animated.View {...rest} style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-DROP.distance, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Sóng lan 480ms, đúng 2 nhịp rồi dừng (`.bd-wave`, `.cd-wave`). */
export const WAVE = { duration: 480, iterations: 2 } as const;

export interface WaveProps {
  /** Đường kính vòng lúc đầu. */
  size: number;
  color: string;
  /** Độ đậm lúc đầu (sau đó mờ về 0). */
  from: number;
  /** Phóng tới (VD 3.2 lần ở ghim quán, 3 lần ở chấm điểm đón). */
  scaleTo: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

/** Vòng sóng trang trí: chạy 2 nhịp khi gắn rồi tắt. Giảm chuyển động: không vẽ. */
export function Wave({ size, color, from, scaleTo, delay = 0, style }: WaveProps) {
  const [off] = useState(isReducedMotion);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (off) return;
    const a = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(Animated.timing(v, { toValue: 1, duration: WAVE.duration, easing: easeOut, useNativeDriver: NATIVE }), {
        iterations: WAVE.iterations,
      }),
    ]);
    a.start();
    return () => a.stop();
  }, [off, v, delay]);
  if (off) return null;
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden
      style={[
        { position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
        {
          // Trước khi chạy (trong lúc trễ) và sau nhịp cuối: trong suốt.
          opacity: v.interpolate({ inputRange: [0, 0.001, 1], outputRange: [0, from, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, scaleTo] }) }],
        },
      ]}
    />
  );
}

/* ───────────────────────── Điểm đi, điểm đến, nhãn ───────────────────────── */

/** Kích thước (px) để đặt neo `Marker` đúng tâm chấm. Nhãn: chữ `label` 16 + đệm 4×2 + viền `.e1` 1×2. */
export const POINT = { label: 26, gap: 6, origin: 19, dest: 24 } as const;

/** Nhãn trắng `.e1 t-label` cạnh điểm đi (chữ `ink`) / điểm đến (chữ `primary`), bo 8, đệm 4×8. */
export function PointLabel({ text, kind }: { text: string; kind: 'origin' | 'dest' }) {
  return (
    <View style={[elevation.e1, { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, maxWidth: 200 }]}>
      <T variant="label" color={kind === 'dest' ? colors.primary : colors.ink} numberOfLines={1}>
        {text}
      </T>
    </View>
  );
}

/** Điểm đi: chấm xanh `pickupDot` r8 viền trắng 3 (bảng: `circle r=8 fill #2563EB stroke 3`). */
export function OriginDot() {
  const d = POINT.origin;
  return <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: colors.pickupDot, borderWidth: 3, borderColor: colors.white }} />;
}

/** Điểm đến: chấm `primary` r10 viền trắng 4, rơi vào chỗ một lần (`.drop`). */
export function DestDot() {
  const d = POINT.dest;
  return (
    <Drop>
      <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: colors.primary, borderWidth: 4, borderColor: colors.white }} />
    </Drop>
  );
}

/** Nhãn + chấm, tâm chấm nằm ở đáy khối (neo y = `pointAnchorY`). */
export function PointMarker({ text, kind }: { text: string; kind: 'origin' | 'dest' }) {
  return (
    <View style={{ alignItems: 'center', gap: POINT.gap }}>
      <PointLabel text={text} kind={kind} />
      {kind === 'origin' ? <OriginDot /> : <DestDot />}
    </View>
  );
}

/** Tỉ lệ neo dọc (0–1) của `PointMarker`: đúng tâm chấm. */
export function pointAnchorY(kind: 'origin' | 'dest') {
  const d = kind === 'origin' ? POINT.origin : POINT.dest;
  return (POINT.label + POINT.gap + d / 2) / (POINT.label + POINT.gap + d);
}

/** Nhãn bán kính "1 km" trên đỉnh vòng quanh điểm đến (`.e1 t-label`, bo 8, đệm 2×8, chữ `primary`). Trang trí. */
export function RingTag({ text }: { text: string }) {
  return (
    <View aria-hidden style={[elevation.e1, { paddingVertical: 2, paddingHorizontal: 8, borderRadius: 8 }]}>
      <T variant="label" color={colors.primary}>
        {text}
      </T>
    </View>
  );
}

/* ───────────────────────── Ghim quán tài trợ: ghim cuống vé ───────────────────────── */

/**
 * Hình học ghim cuống vé (`.bd-pin`): thân cao 48 (viền 2, bo 14), cuống 46 (dải `stubDeal` 165°, vật 3D 40, nét đứt
 * `stubDealDash`), ô số tiền; đuôi 12 xoay 45° lấn lên 7 → mũi ghim ở y = 53. Chấm cam r4.5 viền trắng 2 đánh dấu
 * đúng chỗ quán, nằm dưới mũi ghim. Ghim đang chọn có sóng cam 18 lan 3,2 lần (2 nhịp).
 */
export const TICKET = { body: 48, radius: 14, border: 2, stub: 46, tail: 12, tailOverlap: 7, tip: 53, dot: 11, wave: 18, waveScale: 3.2 } as const;

/** Chiều cao khối ghim (đủ chỗ cho chấm, và cho sóng khi đang chọn: bản app không vẽ ra ngoài khối Marker). */
export function ticketHeight(selected: boolean) {
  return Math.ceil(TICKET.tip + (selected ? (TICKET.wave * TICKET.waveScale) / 2 : TICKET.dot / 2));
}

/** Tỉ lệ neo dọc (0–1) của ghim: mũi ghim = đúng toạ độ quán. */
export function ticketAnchorY(selected: boolean) {
  return TICKET.tip / ticketHeight(selected);
}

export interface SponsorTicketPinProps {
  pin: SponsorPinView;
  selected: boolean;
  /**
   * Bọc riêng phần thân + đuôi ghim (bảng: `button.bd-pin` chỉ ôm thân và đuôi; chấm quán, sóng nằm ngoài nút).
   * Bản web dùng để đặt nút thật đúng chỗ: vòng focus và vùng bấm không lan xuống khoảng trống dưới ghim.
   */
  wrapBody?: (body: ReactNode) => ReactNode;
}

export function SponsorTicketPin({ pin, selected, wrapBody }: SponsorTicketPinProps) {
  const on = selected;
  const body = (
    <>
      {/* Bóng ở lớp ngoài, cắt góc ở lớp trong (iOS: overflow hidden cắt mất bóng). */}
      <View style={{ borderRadius: TICKET.radius, boxShadow: on ? shadow.mapPinOn : shadow.mapPin }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'stretch',
            height: TICKET.body,
            borderRadius: TICKET.radius,
            borderWidth: TICKET.border,
            borderColor: on ? colors.dealInk : colors.white,
            backgroundColor: colors.white,
            overflow: 'hidden',
          }}
        >
          <View style={{ width: TICKET.stub - 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <GradientFill spec={gradient.stubDeal as GradientSpec} />
            <Object3D name={pin.category} size="row" />
          </View>
          <DashLine color={colors.stubDealDash} />
          <View style={{ justifyContent: 'center', paddingHorizontal: 10, backgroundColor: on ? colors.dealInk : colors.deal }}>
            <T size={13} lineHeight={18} weight={800} color={on ? colors.white : colors.dealInk} tabular numberOfLines={1}>
              {pin.amountText}
            </T>
          </View>
        </View>
      </View>
      <View
        style={{
          width: TICKET.tail,
          height: TICKET.tail,
          marginTop: -TICKET.tailOverlap,
          backgroundColor: on ? colors.dealInk : colors.white,
          borderBottomRightRadius: 3,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </>
  );
  return (
    <View pointerEvents="box-none" style={{ height: ticketHeight(on), alignItems: 'center' }}>
      {/* Chấm vị trí quán (dưới ghim) */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: TICKET.tip - TICKET.dot / 2,
          left: '50%',
          marginLeft: -TICKET.dot / 2,
          width: TICKET.dot,
          height: TICKET.dot,
          borderRadius: TICKET.dot / 2,
          backgroundColor: colors.badge,
          borderWidth: 2,
          borderColor: colors.white,
        }}
      />
      {on ? (
        <Wave
          size={TICKET.wave}
          color={colors.badge}
          from={0.55 * 0.45}
          scaleTo={TICKET.waveScale}
          style={{ top: TICKET.tip - TICKET.wave / 2, left: '50%', marginLeft: -TICKET.wave / 2 }}
        />
      ) : null}
      <Drop style={{ alignItems: 'center' }}>{wrapBody ? wrapBody(body) : body}</Drop>
    </View>
  );
}
