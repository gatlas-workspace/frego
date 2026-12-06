/**
 * Tấm trên bản đồ Khám phá (V32-KhamPha `.kp-sheet`, V32-KhamPhaQuan `.kq-sheet`, V32-KhamPhaDiaDiem `.kd-sheet`):
 * nền trắng, bo 28 góc trên, bóng hướng lên, tay nắm 36×4 trong vùng bấm 96×44. Không có nút X: thu gọn bằng tay nắm,
 * kéo xuống, hoặc chạm phần bản đồ phía trên (`.kp-above`).
 *
 * Chuyển động (plan phụ lục, mục Khám phá): mở bằng lò xo (stiffness 400, damping 32, mass 1); kéo bằng PanResponder,
 * kéo lên quá thì chống dần; thả nhanh (vy > 0,5) hoặc kéo quá 30% chiều cao thì đóng 220 ms. Giảm chuyển động: hiện ngay.
 *
 * Kiểu hai nấc (`scrollable`, tấm chi tiết địa điểm, DECISIONS #42): tấm tự cuộn nội dung, `footer` ghim ở đáy.
 * Mặc định gọn: chỉ hiện nội dung tới `peekAt` (đầu tấm) + footer, để không che bản đồ. Vuốt lên (ở bất kỳ đâu trên tấm)
 * thì mở to, tối đa `maxHeight`, nội dung dài thì cuộn; vuốt xuống thì thu gọn, đang gọn mà vuốt xuống thì đóng.
 * Phần bị giấu ít hơn 60 px thì không chia nấc, hiện đủ như cũ. Tay nắm là nút "Xem thêm" / "Thu gọn" cho trình đọc màn hình.
 */
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { isReducedMotion } from '@/components/motion';
import { colors, radius, shadow } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';
const CLOSE_MS = 220;
const FLING = 0.5;
const CLOSE_RATIO = 0.3;
/** Tay nắm 36×4 trong vùng bấm 96×44 (`.kp-grip`). */
const GRIP = { width: 96, height: 44, bar: 36, barHeight: 4, top: 10 } as const;
/** Chỗ tay nắm chiếm trong tấm: cao 44, kéo nội dung lên 22 (`marginBottom: -22`). */
const GRIP_SPACE = GRIP.height - 22;
/** Phần bị giấu dưới nấc gọn ngắn hơn số này thì không chia nấc (VD chỉ một dòng ghi chú). */
const MIN_HIDDEN = 60;
const SPRING = { stiffness: 400, damping: 32, mass: 1 } as const;

export interface ExploreSheetProps {
  /** Đóng (thu gọn) tấm. */
  onClose: () => void;
  /** Nhãn đọc của tay nắm, VD "Thu gọn danh sách Khám phá", "Đóng, quay lại bản đồ". */
  gripLabel: string;
  /** Chiều cao cố định (tấm Quanh đây 500). Bỏ trống: cao theo nội dung. */
  height?: number;
  /** Có vùng chạm phía trên để đóng (`.kp-above`). Mặc định có. */
  dismissAbove?: boolean;
  /** Bỏ hiệu ứng trượt lên lúc mở (VD mở sẵn khi vào màn, hoặc đổi sang ghim khác: thay nội dung ngay). */
  skipEnter?: boolean;
  /** Báo chiều cao thật đang thấy (để dời bản đồ, đặt ghim đang chọn trên mép tấm). */
  onHeight?: (h: number) => void;
  /** Id tiêu đề tấm (vùng `region` trỏ tới). */
  labelledBy?: string;
  /** Kiểu hai nấc: tấm tự bọc nội dung trong ScrollView. */
  scrollable?: boolean;
  /** Kiểu hai nấc: vị trí (px từ đầu nội dung) nơi nấc gọn dừng. Bỏ trống: không chia nấc. */
  peekAt?: number;
  /** Kiểu hai nấc: cao tối đa khi mở to. */
  maxHeight?: number;
  /** Kiểu hai nấc: phần ghim ở đáy (VD Chỉ đường / Đặt xe), luôn thấy ở cả hai nấc. */
  footer?: ReactNode;
  /** Kiểu hai nấc: đổi giá trị (VD sang địa điểm khác) thì về nấc gọn, cuộn lên đầu. */
  resetKey?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function ExploreSheet(props: ExploreSheetProps) {
  return props.scrollable ? <SnapSheet {...props} /> : <PlainSheet {...props} />;
}

function Grip({ label, expanded, onPress }: { label: string; expanded: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded }}
      // Bản web không chuyển accessibilityState.expanded thành aria-expanded; ghi thẳng cho trình đọc màn hình trên web.
      aria-expanded={expanded}
      onPress={onPress}
      style={{ width: GRIP.width, height: GRIP.height, alignItems: 'center', paddingTop: GRIP.top, marginBottom: -22 }}
    >
      <View style={{ width: GRIP.bar, height: GRIP.barHeight, borderRadius: GRIP.barHeight / 2, backgroundColor: colors.handle }} />
    </Pressable>
  );
}

function Above({ bottom, onPress }: { bottom: number; onPress: () => void }) {
  // Chạm bản đồ phía trên tấm để thu gọn. Trình đọc màn hình dùng tay nắm (nút thật) nên vùng này ẩn.
  return (
    <Pressable
      accessibilityRole="button"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      aria-hidden
      tabIndex={-1}
      onPress={onPress}
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom, zIndex: 4 }}
    />
  );
}

const sheetBase: ViewStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 5,
  backgroundColor: colors.surface,
  borderTopLeftRadius: radius.sheetTop,
  borderTopRightRadius: radius.sheetTop,
  boxShadow: shadow.sheetUp,
};

/** Tấm một nấc (tấm "Khám phá" Đề xuất / Gần đây / Hay đến): như trước, chỉ kéo ở tay nắm. */
function PlainSheet({ onClose, gripLabel, height, dismissAbove = true, skipEnter, onHeight, labelledBy, children, style }: ExploreSheetProps) {
  const [h, setH] = useState(height ?? 0);
  const y = useRef(new Animated.Value(skipEnter || isReducedMotion() ? 0 : height ?? 600)).current;
  const state = useRef({ h, onClose });
  state.current = { h, onClose };

  const close = () => {
    if (isReducedMotion()) return state.current.onClose();
    Animated.timing(y, {
      toValue: state.current.h || 600,
      duration: CLOSE_MS,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: NATIVE,
    }).start(({ finished }) => finished && state.current.onClose());
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  // Mở: lò xo từ đáy.
  useEffect(() => {
    if (skipEnter || isReducedMotion()) {
      y.setValue(0);
      return;
    }
    Animated.spring(y, { toValue: 0, ...SPRING, useNativeDriver: NATIVE }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        // Kéo lên quá vị trí mở: chống dần.
        y.setValue(g.dy >= 0 ? g.dy : -Math.sqrt(-g.dy) * 2);
      },
      onPanResponderRelease: (_, g) => {
        const hh = state.current.h || 1;
        if (g.vy > FLING || g.dy > hh * CLOSE_RATIO) closeRef.current();
        else Animated.spring(y, { toValue: 0, ...SPRING, useNativeDriver: NATIVE }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(y, { toValue: 0, ...SPRING, useNativeDriver: NATIVE }).start();
      },
    }),
  ).current;

  return (
    <>
      {dismissAbove ? <Above bottom={h} onPress={close} /> : null}
      <Animated.View
        role="region"
        aria-labelledby={labelledBy}
        onLayout={(e) => {
          const v = e.nativeEvent.layout.height;
          setH(v);
          onHeight?.(v);
        }}
        style={[sheetBase, { height, transform: [{ translateY: y }] }, style]}
      >
        <View {...pan.panHandlers} style={{ alignItems: 'center', zIndex: 1 }}>
          <Grip label={gripLabel} expanded onPress={close} />
        </View>
        {children}
      </Animated.View>
    </>
  );
}

/** Tấm hai nấc (tấm chi tiết địa điểm): gọn mặc định, vuốt lên mở to, vuốt xuống thu gọn hoặc đóng. */
function SnapSheet({
  onClose,
  gripLabel,
  dismissAbove = true,
  skipEnter,
  onHeight,
  labelledBy,
  peekAt,
  maxHeight = 600,
  footer,
  resetKey,
  children,
  style,
}: ExploreSheetProps) {
  const [contentH, setContentH] = useState(0);
  const [footerMeasured, setFooterH] = useState(0);
  const [expanded, setExpanded] = useState(false);
  // Footer gỡ đi (đang tải / lỗi khi đổi sang nơi khác) thì không tính chiều cao cũ: onLayout không báo 0 khi gỡ.
  const footerH = footer ? footerMeasured : 0;

  const fullH = Math.min(maxHeight, GRIP_SPACE + contentH + footerH);
  const hasPeek = peekAt !== undefined && peekAt > 0 && contentH - peekAt >= MIN_HIDDEN;
  const peekH = hasPeek ? Math.min(fullH, GRIP_SPACE + peekAt + footerH) : fullH;
  const visibleH = expanded && hasPeek ? fullH : peekH;
  const measured = contentH > 0;
  // Nội dung dài hơn khung đang mở thì cuộn (nấc to, hoặc tấm không chia nấc mà chạm trần maxHeight).
  const canScroll = (expanded || !hasPeek) && GRIP_SPACE + contentH + footerH > maxHeight;

  // y: trượt cả tấm (mở, đóng, kéo xuống dưới nấc gọn), chạy native. hAnim: chiều cao tấm (đổi nấc), chạy JS
  // trên một View con riêng (không trộn hai kiểu driver trên cùng một node).
  const y = useRef(new Animated.Value(skipEnter || isReducedMotion() ? 0 : 600)).current;
  const hAnim = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const live = useRef({ onClose, visibleH, fullH, peekH, hasPeek, expanded, canScroll, scrollY: 0, startH: 0 });
  live.current = { ...live.current, onClose, visibleH, fullH, peekH, hasPeek, expanded, canScroll };

  const springH = (to: number) => {
    if (isReducedMotion()) hAnim.setValue(to);
    else Animated.spring(hAnim, { toValue: to, ...SPRING, useNativeDriver: false }).start();
  };
  const springY0 = () => {
    if (isReducedMotion()) y.setValue(0);
    else Animated.spring(y, { toValue: 0, ...SPRING, useNativeDriver: NATIVE }).start();
  };

  const close = () => {
    if (isReducedMotion()) return live.current.onClose();
    Animated.timing(y, {
      toValue: live.current.visibleH || 600,
      duration: CLOSE_MS,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: NATIVE,
    }).start(({ finished }) => finished && live.current.onClose());
  };
  const snapTo = (exp: boolean) => {
    const s = live.current;
    setExpanded(exp);
    springH(exp && s.hasPeek ? s.fullH : s.peekH);
    springY0();
    if (!exp) scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const act = useRef({ close, snapTo });
  act.current = { close, snapTo };

  // Mở: lò xo từ đáy (đợi đo xong nội dung để biết chiều cao).
  const entered = useRef(false);
  useEffect(() => {
    if (!measured || entered.current) return;
    entered.current = true;
    hAnim.setValue(visibleH);
    if (skipEnter || isReducedMotion()) y.setValue(0);
    else Animated.spring(y, { toValue: 0, ...SPRING, useNativeDriver: NATIVE }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measured]);

  // Nội dung đổi chiều cao (tải xong, đổi ghim, bỏ thích…): đi tới nấc hiện tại.
  useEffect(() => {
    if (!entered.current) return;
    springH(visibleH);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleH]);

  // Báo chiều cao đang thấy để bản đồ đặt ghim trên mép tấm.
  useEffect(() => {
    if (measured) onHeight?.(visibleH);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measured, visibleH]);

  // Sang địa điểm khác: về nấc gọn, cuộn lên đầu.
  useEffect(() => {
    setExpanded(false);
    live.current.scrollY = 0;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [resetKey]);

  const pan = useRef(
    PanResponder.create({
      // Bắt cử chỉ dọc ở bất kỳ đâu trên tấm (kể cả trên nút: chạm vẫn là chạm, chỉ kéo mới thành vuốt tấm).
      // Đang mở to và nội dung còn cuộn được: để ScrollView cuộn, trừ khi đã ở đầu mà kéo xuống.
      onMoveShouldSetPanResponderCapture: (_, g) => {
        if (!(Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx))) return false;
        const s = live.current;
        if (s.canScroll) return g.dy > 0 && s.scrollY <= 0;
        return g.dy > 0 || (s.hasPeek && !s.expanded);
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        // Bắt lại giữa lúc tấm đang chạy (đổi nấc, bật về): lấy chỗ đang thấy thật (cao trừ phần trượt xuống), không giật.
        // hAnim chạy JS nên callback chạy ngay; y chạy native thì giá trị thật có thể về sau (bất đồng bộ).
        let hNow = live.current.visibleH;
        hAnim.stopAnimation((v) => (hNow = v));
        live.current.startH = hNow;
        y.stopAnimation((v) => (live.current.startH = hNow - v));
      },
      onPanResponderMove: (_, g) => {
        const s = live.current;
        const floor = s.hasPeek ? s.peekH : s.fullH;
        let h = s.startH - g.dy;
        // Kéo lên quá nấc to: chống dần.
        if (h > s.fullH) h = s.fullH + Math.sqrt(h - s.fullH) * 2;
        if (h >= floor) {
          hAnim.setValue(h);
          y.setValue(0);
        } else {
          hAnim.setValue(floor);
          y.setValue(floor - h);
        }
      },
      onPanResponderRelease: (_, g) => {
        const s = live.current;
        const floor = s.hasPeek ? s.peekH : s.fullH;
        const h = s.startH - g.dy;
        if (h < floor) {
          // Kéo xuống dưới nấc gọn: thả nhanh hoặc quá 30% thì đóng, không thì về nấc gọn.
          if (g.vy > FLING || floor - h > floor * CLOSE_RATIO) act.current.close();
          else act.current.snapTo(false);
          return;
        }
        if (!s.hasPeek) return act.current.snapTo(false);
        const exp = g.vy < -FLING ? true : g.vy > FLING ? false : h > (s.peekH + s.fullH) / 2;
        act.current.snapTo(exp);
      },
      onPanResponderTerminate: () => act.current.snapTo(live.current.expanded),
    }),
  ).current;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    live.current.scrollY = e.nativeEvent.contentOffset.y;
  };

  return (
    <>
      {dismissAbove ? <Above bottom={visibleH} onPress={close} /> : null}
      <Animated.View
        role="region"
        aria-labelledby={labelledBy}
        {...pan.panHandlers}
        style={[sheetBase, { transform: [{ translateY: y }], opacity: measured ? 1 : 0 }, style]}
      >
        <Animated.View style={{ height: hAnim, overflow: 'hidden', borderTopLeftRadius: radius.sheetTop, borderTopRightRadius: radius.sheetTop }}>
          <View style={{ alignItems: 'center', zIndex: 1 }}>
            {hasPeek ? (
              <Grip
                label={expanded ? 'Thu gọn thông tin' : 'Xem thêm thông tin'}
                expanded={expanded}
                onPress={() => act.current.snapTo(!expanded)}
              />
            ) : (
              <Grip label={gripLabel} expanded onPress={close} />
            )}
          </View>
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            bounces={false}
            scrollEnabled={canScroll}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onContentSizeChange={(_, ch) => setContentH(ch)}
          >
            {children}
          </ScrollView>
          {footer ? <View onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}>{footer}</View> : null}
        </Animated.View>
      </Animated.View>
    </>
  );
}
