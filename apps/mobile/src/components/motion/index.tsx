// Bộ chuyển động dùng chung, chỉ dùng Animated có sẵn của React Native (không Reanimated). Rung máy đi qua
// `@/lib/haptics` (không gọi thẳng expo-haptics); hiện chỉ `Shake` rung `warning`.
// v3.2 (bảng "Chuyển động" của V32-ThanhPhan, GC-06, GC-10):
//   - Đường cong `motion.easeOut` = cubic-bezier(.23,1,.32,1); không ease-in, không lặp vô hạn, không shimmer,
//     không stagger danh sách khi vào màn.
//   - Giảm chuyển động: bỏ dịch, nảy, rung; chỉ còn mờ dần `motion.fade` (150ms) hoặc đổi tức thì.
// Thành phần v3.2: Pop, FadeIn, PriceSwap, Shake, Celebrate, PressScale (và `pressScale` cho style của Pressable).
// Thành phần v3 còn giữ để màn cũ chạy: Rise, Float, Blink, Shimmer (đã bỏ, gỡ dần theo đợt màn), SlideUp, Fill.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  type AccessibilityRole,
  type GestureResponderEvent,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { haptics } from '@/lib/haptics';
import { colors, motion, press } from '@/theme/tokens';

/* ───────── Giảm chuyển động: đọc một lần, mọi thành phần dùng chung ───────── */
let reduced = false;
const listeners = new Set<(v: boolean) => void>();
let watching = false;
function watchReducedMotion() {
  if (watching) return;
  watching = true;
  AccessibilityInfo.isReduceMotionEnabled()
    .then((v) => {
      reduced = v;
      listeners.forEach((l) => l(v));
    })
    .catch(() => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
    reduced = v;
    listeners.forEach((l) => l(v));
  });
}

/** true khi người dùng bật "Giảm chuyển động" trong cài đặt máy. */
export function useReducedMotion(): boolean {
  const [v, setV] = useState(reduced);
  useEffect(() => {
    watchReducedMotion();
    listeners.add(setV);
    setV(reduced);
    return () => {
      listeners.delete(setV);
    };
  }, []);
  return v;
}

/** Đọc trạng thái "Giảm chuyển động" ngoài vòng render (giá trị đã lưu sau lần đọc đầu). */
export function isReducedMotion(): boolean {
  watchReducedMotion();
  return reduced;
}

/** Native driver không có trên web (react-native-web chạy bằng JS và báo cảnh báo). */
const NATIVE = Platform.OS !== 'web';

/** cubic-bezier(.23,1,.32,1): đường cong chung của v3.2 (`motion.easeOut`). */
export const easeOut = Easing.bezier(motion.easeOut[0], motion.easeOut[1], motion.easeOut[2], motion.easeOut[3]);
/** Mờ dần khi giảm chuyển động (CSS `ease`). */
const easeFade = Easing.bezier(0.25, 0.1, 0.25, 1);

/**
 * Tấm trượt v3.1/v3.2: trồi lên 300ms cubic-bezier(.32,.72,0,1) (mọi `@keyframes *Sheet` trên canvas).
 * Chưa có token: đề xuất chuyển sang `motion.sheet` và `motion.easeSheet` trong tokens.ts.
 * `dialogDistance`: hộp thoại trên màn (24px); `screenDistance`: cả màn là một tấm (48px, MoApp).
 */
export const sheetMotion = {
  duration: 300,
  easing: Easing.bezier(0.32, 0.72, 0, 1),
  dialogDistance: 24,
  screenDistance: 48,
} as const;

/** Pháo giấy `*Conf` trên canvas: 900ms. Chưa có token (đề xuất `motion.celebrate`). */
const CELEBRATE_MS = 900;

/* ───────── Chạy lại hiệu ứng khi `trigger` đổi ───────── */
const NONE: unique symbol = Symbol('none');

/**
 * Chạy `run()` khi gắn (trừ khi `skipMount`) và mỗi lần `trigger` đổi.
 * Lần chạy trùng `trigger` (VD StrictMode gắn hai lần) chỉ gọi `settle()` để về trạng thái cuối, không bị kẹt giữa chừng.
 */
function useReplay(
  trigger: unknown,
  skipMount: boolean,
  run: (reduce: boolean) => Animated.CompositeAnimation | null,
  settle: () => void,
) {
  const last = useRef<unknown>(skipMount ? trigger : NONE);
  const fns = useRef({ run, settle });
  fns.current = { run, settle };
  useEffect(() => {
    if (Object.is(last.current, trigger)) {
      fns.current.settle();
      return;
    }
    last.current = trigger;
    const a = fns.current.run(isReducedMotion());
    if (!a) return;
    a.start();
    return () => a.stop();
  }, [trigger]);
}

/* ───────────────────────────── v3.2 ───────────────────────────── */

export interface PopProps {
  children?: ReactNode;
  /** Trễ trước khi bật (ms). */
  delay?: number;
  /** Tỉ lệ bắt đầu: .9 dấu tích "Đã chép", "Đã gắn" (mặc định); .96 cuống vé vừa gắn. */
  from?: number;
  /** Hiện dần cùng lúc (mặc định có, như `r32Pop`). Cuống vé: `fade={false}` (`gvPunch`). */
  fade?: boolean;
  /** Thời lượng ms. Mặc định `motion.fade` (150, dấu tích); cuống vé dùng `motion.fast` (180). */
  duration?: number;
  /** Đổi giá trị để bật lại (VD số lần gắn). Không truyền thì chỉ bật một lần khi gắn. */
  trigger?: unknown;
  /** Không bật khi gắn, chỉ bật khi `trigger` đổi (cuống vé đã có sẵn trên màn). */
  skipMount?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Bật nhẹ `scale(from) → 1` theo `motion.easeOut` (dấu tích "Đã chép", cuống vé vừa gắn mã, nhãn "Rẻ nhất").
 * Giảm chuyển động: hiện ngay, không nảy.
 */
export function Pop({ children, delay = 0, from = 0.9, fade = true, duration = motion.fade, trigger, skipMount = false, style }: PopProps) {
  const v = useRef(new Animated.Value(skipMount || isReducedMotion() ? 1 : 0)).current;
  useReplay(
    trigger,
    skipMount,
    (reduce) => {
      if (reduce) {
        v.setValue(1);
        return null;
      }
      v.setValue(0);
      return Animated.timing(v, { toValue: 1, duration, delay, easing: easeOut, useNativeDriver: NATIVE });
    },
    () => v.setValue(1),
  );
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: fade ? v : 1,
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [from, 1] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export interface FadeInProps {
  children?: ReactNode;
  /** Trễ (ms), VD 120 cho khối hiện sau tiêu đề (`.xn-fade`). */
  delay?: number;
  /** Trồi lên bao nhiêu px (mặc định 8 như `*Fade`/`*In` trên canvas; 0 = chỉ mờ dần). */
  distance?: number;
  /** Thời lượng ms (mặc định `motion.toast` 240). */
  duration?: number;
  /** Đổi giá trị để chạy lại (VD đổi nội dung lỗi). */
  trigger?: unknown;
  style?: StyleProp<ViewStyle>;
}

/**
 * Hiện dần và trồi lên 8px, 240ms `motion.easeOut` (lỗi nội tuyến, khối kết quả, toast).
 * Giảm chuyển động: chỉ mờ dần `motion.fade` 150ms, không dịch.
 */
export function FadeIn({ children, delay = 0, distance = 8, duration = motion.toast, trigger, style }: FadeInProps) {
  const off = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useReplay(
    trigger,
    false,
    (reduce) => {
      v.setValue(0);
      return reduce
        ? Animated.timing(v, { toValue: 1, duration: motion.fade, easing: easeFade, useNativeDriver: NATIVE })
        : Animated.timing(v, { toValue: 1, duration, delay, easing: easeOut, useNativeDriver: NATIVE });
    },
    () => v.setValue(1),
  );
  const move = !off && distance !== 0;
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [{ translateY: move ? v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) : 0 }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export type PriceSwapDirection = 'up' | 'down';

export interface PriceSwapProps {
  /** Giá hiện tại (số đồng). Đổi giá trị thì số mới chạy vào; giảm thì vào từ trên, tăng thì vào từ dưới. */
  value: number;
  /** Ép chiều (mặc định tự so với giá trước). */
  direction?: PriceSwapDirection;
  /** Phần hiển thị giá, thường là `<Price … />`. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Đổi giá có chiều (GC-10, `.swap.dn/.up`): giá giảm thì số mới vào từ trên (−6px), tăng thì từ dưới (+6px),
 * 200ms `motion.easeOut`. Giảm chuyển động: chỉ mờ dần 150ms. Lần gắn đầu không chạy.
 * Trình đọc màn hình: đặt `accessibilityLiveRegion` ở khối cha nếu cần đọc giá mới.
 */
export function PriceSwap({ value, direction, children, style }: PriceSwapProps) {
  const op = useRef(new Animated.Value(1)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const prev = useRef(value);
  useReplay(
    value,
    true,
    (reduce) => {
      const dir: PriceSwapDirection = direction ?? (value < prev.current ? 'down' : 'up');
      prev.current = value;
      op.setValue(0);
      if (reduce) {
        ty.setValue(0);
        return Animated.timing(op, { toValue: 1, duration: motion.fade, easing: easeFade, useNativeDriver: NATIVE });
      }
      ty.setValue(dir === 'down' ? -6 : 6);
      return Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: motion.swap, easing: easeOut, useNativeDriver: NATIVE }),
        Animated.timing(ty, { toValue: 0, duration: motion.swap, easing: easeOut, useNativeDriver: NATIVE }),
      ]);
    },
    () => {
      op.setValue(1);
      ty.setValue(0);
    },
  );
  return <Animated.View style={[style, { opacity: op, transform: [{ translateY: ty }] }]}>{children}</Animated.View>;
}

export interface ShakeProps {
  /** Đổi giá trị để rung (VD số lần nhập sai). Lần gắn đầu không rung. */
  trigger: unknown;
  /** Biên độ px (mặc định 6). */
  distance?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Rung ngang báo sai (mã không hợp lệ, OTP sai): 0 → −6 → 6 → −6 → 0 trong 240ms, mỗi đoạn `motion.easeOut`
 * (khóa 17%/50%/83% của `*Shake` trên canvas), kèm rung máy `haptics.warning`. Giảm chuyển động: không lắc
 * (thông báo lỗi vẫn hiện, máy vẫn rung).
 */
export function Shake({ trigger, distance = 6, children, style }: ShakeProps) {
  const x = useRef(new Animated.Value(0)).current;
  useReplay(
    trigger,
    true,
    (reduce) => {
      x.setValue(0);
      // Rung máy báo sai đi cùng mỗi lần lắc (lần gắn đầu không chạy vì `skipMount`). Rung máy không phải chuyển
      // động trên màn nên vẫn rung khi bật "Giảm chuyển động".
      haptics.warning();
      if (reduce) return null;
      const total = motion.toast;
      const step = (to: number, part: number) =>
        Animated.timing(x, { toValue: to, duration: total * part, easing: easeOut, useNativeDriver: NATIVE });
      return Animated.sequence([step(-distance, 0.17), step(distance, 0.33), step(-distance, 0.33), step(0, 0.17)]);
    },
    () => x.setValue(0),
  );
  return <Animated.View style={[style, { transform: [{ translateX: x }] }]}>{children}</Animated.View>;
}

/** Một mảnh pháo giấy: cỡ, bo, màu, đích bay (px), góc quay (độ), trễ (ms). */
export interface ConfettiPiece {
  width: number;
  height: number;
  radius: number;
  color: string;
  /** Viền 1px quanh mảnh trắng (để thấy trên nền trắng). */
  ring?: string;
  dx: number;
  dy: number;
  rotate: number;
  delay: number;
}

/**
 * Bộ mảnh mặc định theo V32-DiemThuong (`.dt-cf`). Màu cam của mảnh: `colors.confetti`.
 */
export const CONFETTI_PIECES: readonly ConfettiPiece[] = [
  { width: 8, height: 8, radius: 4, color: colors.primary, dx: -20, dy: 70, rotate: -200, delay: 200 },
  { width: 12, height: 7, radius: 2, color: colors.confetti, dx: 60, dy: 90, rotate: 140, delay: 220 },
  { width: 12, height: 7, radius: 2, color: colors.white, ring: colors.onHero, dx: 110, dy: 60, rotate: -120, delay: 240 },
  { width: 8, height: 8, radius: 4, color: colors.confetti, dx: 160, dy: 110, rotate: 90, delay: 260 },
  { width: 12, height: 7, radius: 2, color: colors.primary, dx: 220, dy: 80, rotate: -240, delay: 280 },
  { width: 8, height: 8, radius: 4, color: colors.white, ring: colors.onHero, dx: 30, dy: 120, rotate: 60, delay: 210 },
  { width: 12, height: 7, radius: 2, color: colors.primary, dx: 90, dy: 140, rotate: 200, delay: 230 },
];

export interface CelebrateProps {
  /** Bắn pháo giấy mỗi khi giá trị này đổi sang giá trị "thật" (true, số > 0…), kể cả lúc gắn. */
  trigger: unknown;
  /** Điểm bắn, tính từ góc trên trái của khối cha (đặt khối cha `position: 'relative'`). Mặc định (30, 28). */
  origin?: { x: number; y: number };
  /** Mảnh pháo giấy (mặc định `CONFETTI_PIECES`). */
  pieces?: readonly ConfettiPiece[];
}

/**
 * Pháo giấy một lần (đổi điểm thành công, báo giá xong, quà chào mừng): 7 mảnh bay chéo xuống, 900ms `motion.easeOut`,
 * mờ hết ở cuối. Trang trí: ẩn với trình đọc màn hình, không chặn chạm. Giảm chuyển động: không vẽ gì.
 */
export function Celebrate({ trigger, origin = { x: 30, y: 28 }, pieces = CONFETTI_PIECES }: CelebrateProps) {
  const off = useReducedMotion();
  const values = useRef<Animated.Value[]>([]).current;
  while (values.length < pieces.length) values.push(new Animated.Value(1));
  const [shot, setShot] = useState(0);
  const last = useRef<unknown>(NONE);
  const piecesRef = useRef(pieces);
  piecesRef.current = pieces;
  useEffect(() => {
    if (Object.is(last.current, trigger)) {
      // Gắn lần hai (StrictMode): đưa mảnh về cuối (đã mờ hết) thay vì kẹt giữa chừng.
      values.forEach((v) => v.setValue(1));
      return;
    }
    last.current = trigger;
    if (!trigger || isReducedMotion()) return;
    const list = piecesRef.current;
    setShot((n) => n + 1);
    list.forEach((_, i) => values[i].setValue(0));
    const a = Animated.parallel(
      list.map((p, i) =>
        Animated.timing(values[i], { toValue: 1, duration: CELEBRATE_MS, delay: p.delay, easing: easeOut, useNativeDriver: NATIVE }),
      ),
    );
    a.start();
    return () => a.stop();
    // Chỉ chạy lại theo `trigger`; mảnh đọc qua ref để mảng truyền thẳng trong JSX không cắt ngang hiệu ứng.
  }, [trigger, values]);
  if (off || shot === 0) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', left: origin.x, top: origin.y, width: 1, height: 1 }}
    >
      {pieces.map((p, i) => {
        const v = values[i];
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: p.width,
              height: p.height,
              borderRadius: p.radius,
              backgroundColor: p.color,
              borderWidth: p.ring ? 1 : 0,
              borderColor: p.ring,
              opacity: v.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.dy] }) },
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.rotate}deg`] }) },
              ],
            }}
          />
        );
      })}
    </Animated.View>
  );
}

/* ───────── Nhấn (GC-06) ───────── */

/** Mức co khi nhấn: `button` .97, `row` .985 (hàng, thẻ rộng hết bề ngang), `nav` không co. */
export type PressKind = keyof typeof press;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Bắt buộc: vai trò cho trình đọc màn hình ('button', 'link', 'tab', 'radio'…). */
  accessibilityRole: AccessibilityRole;
  /** Mức co (mặc định `button`). */
  kind?: PressKind;
  style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
  children?: ReactNode | ((state: PressableStateCallbackType) => ReactNode);
}

/**
 * Pressable co khi nhấn theo GC-06: xuống `motion.press` 120ms, nhả `motion.fast` 180ms, đường cong `motion.easeOut`.
 * Giảm chuyển động: vẫn co nhưng đổi tức thì (canvas: "Co, không chuyển tiếp").
 * Cần vùng chạm ≥ 44 (`HIT`): đặt `minHeight`/`hitSlop` ở chỗ dùng.
 */
export function PressScale({ kind = 'button', style, children, onPressIn, onPressOut, ...rest }: PressScaleProps) {
  const s = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  const to = (value: number, duration: number) => {
    if (isReducedMotion()) {
      s.setValue(value);
      return;
    }
    Animated.timing(s, { toValue: value, duration, easing: easeOut, useNativeDriver: NATIVE }).start();
  };
  const state: PressableStateCallbackType = { pressed };
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true);
        to(press[kind], motion.press);
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false);
        to(1, motion.fast);
        onPressOut?.(e);
      }}
      style={[typeof style === 'function' ? style(state) : style, { transform: [{ scale: s }] }]}
    >
      {typeof children === 'function' ? children(state) : children}
    </AnimatedPressable>
  );
}

/**
 * Kiểu nhấn cho `style` của Pressable: co `press[kind]` khi giữ (mặc định nút .97; hàng `'row'` .985; nav không co).
 * Không có chuyển tiếp; cần chuyển tiếp 120/180ms thì dùng `<PressScale>`.
 */
export const pressScale = (on: boolean, kind: PressKind = 'button'): ViewStyle | null =>
  on && press[kind] !== 1 ? { transform: [{ scale: press[kind] }] } : null;

/* ───────────────────────────── v3 (giữ để màn cũ chạy) ───────────────────────────── */

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

/** Chạy một Animated.Value từ 0 → 1 khi gắn (bỏ qua khi giảm chuyển động). */
function useEnter(duration: number, delay = 0, easing = ease) {
  const off = useReducedMotion();
  const v = useRef(new Animated.Value(off ? 1 : 0)).current;
  useEffect(() => {
    if (off) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, { toValue: 1, duration, delay, easing, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [off, v, duration, delay, easing]);
  return v;
}

/**
 * Hiện dần + trồi lên 10px. `index` tạo độ trễ nối tiếp cho danh sách (70ms mỗi mục, tối đa 8 mục).
 * @deprecated v3.2 cấm stagger danh sách khi vào màn. Khối cần hiện dần dùng `<FadeIn>`; danh sách hiện ngay.
 */
export function Rise({ index = 0, children, style }: { index?: number; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useEnter(motion.base, Math.min(index, 8) * motion.stagger);
  return (
    <Animated.View
      style={[
        style,
        { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Tấm trượt lên từ đáy (v3). Tấm v3.2 dùng `<Sheet>` (đã có chuyển động riêng theo `sheetMotion`). */
export function SlideUp({ children, style, distance = 56, ...rest }: ViewProps & { distance?: number }) {
  const v = useEnter(motion.slow, 0, Easing.bezier(0.22, 1, 0.36, 1));
  return (
    <Animated.View {...rest} style={[style, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Thanh tiến độ chạy tới `progress` (0–1), neo mép trái. */
export function Fill({ progress, color, style }: { progress: number; color: string; style?: StyleProp<ViewStyle> }) {
  const v = useEnter(900, 250, Easing.bezier(0.22, 1, 0.36, 1));
  const p = Math.max(0, Math.min(1, progress));
  return (
    <Animated.View
      style={[
        { height: '100%', width: `${p * 100}%`, backgroundColor: color, transformOrigin: 'left' },
        style,
        { transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [0.04, 1] }) }] },
      ]}
    />
  );
}

/**
 * Trôi nhẹ lên xuống (thẻ voucher ở màn Chào mừng).
 * @deprecated v3.2 cấm lặp vô hạn. Đặt tĩnh; gỡ khi làm lại màn (ChaoMung, ViTrong).
 */
export function Float({ index = 0, children, style }: { index?: number; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const off = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (off) return;
    const half = 2100;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay((index * 700) % half),
        Animated.timing(v, { toValue: 1, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [off, v, index]);
  return (
    <Animated.View style={[style, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/**
 * Nhấp nháy (con trỏ ô mã OTP).
 * @deprecated v3.2 cấm lặp vô hạn. Con trỏ đứng yên; gỡ khi làm lại màn Xác nhận.
 */
export function Blink({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const off = useReducedMotion();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (off) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 0, useNativeDriver: true }),
        Animated.delay(500),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(500),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [off, v]);
  return <Animated.View style={[style, { opacity: off ? 1 : v }]}>{children}</Animated.View>;
}

/* ───────── Khung xương lấp lánh: một vòng lặp chung cho mọi khối ───────── */
const shimmer = new Animated.Value(0);
let shimmerUsers = 0;
let shimmerLoop: Animated.CompositeAnimation | null = null;
function useShimmer(off: boolean) {
  useEffect(() => {
    if (off) return;
    shimmerUsers += 1;
    if (!shimmerLoop) {
      shimmerLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(shimmer, { toValue: 1, duration: 550, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(shimmer, { toValue: 0, duration: 550, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      );
      shimmerLoop.start();
    }
    return () => {
      shimmerUsers -= 1;
      if (shimmerUsers <= 0 && shimmerLoop) {
        shimmerLoop.stop();
        shimmerLoop = null;
      }
    };
  }, [off]);
}

/**
 * Khối giữ chỗ khi đang tải, nhịp sáng tối nhẹ.
 * @deprecated v3.2 cấm shimmer: khung chờ tĩnh `Skeleton` / `<StateView kind="loading">` (ui/StateView).
 */
export function Shimmer({ style }: { style?: StyleProp<ViewStyle> }) {
  const off = useReducedMotion();
  useShimmer(off);
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[style, { opacity: off ? 1 : shimmer.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] }) }]}
    />
  );
}
