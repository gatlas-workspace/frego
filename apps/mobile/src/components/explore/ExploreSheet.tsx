/**
 * Tấm trên bản đồ Khám phá (V32-KhamPha `.kp-sheet`, V32-KhamPhaQuan `.kq-sheet`, V32-KhamPhaDiaDiem `.kd-sheet`):
 * nền trắng, bo 28 góc trên, bóng hướng lên, tay nắm 36×4 trong vùng bấm 96×44. Không có nút X: thu gọn bằng tay nắm,
 * kéo xuống, hoặc chạm phần bản đồ phía trên (`.kp-above`).
 *
 * Chuyển động (plan phụ lục, mục Khám phá): mở bằng lò xo (stiffness 400, damping 32, mass 1); kéo bằng PanResponder,
 * kéo lên quá thì chống dần; thả nhanh (vy > 0,5) hoặc kéo quá 30% chiều cao thì đóng 220 ms. Giảm chuyển động: hiện ngay.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { isReducedMotion } from '@/components/motion';
import { colors, radius, shadow } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';
const CLOSE_MS = 220;
const FLING = 0.5;
const CLOSE_RATIO = 0.3;
/** Tay nắm 36×4 trong vùng bấm 96×44 (`.kp-grip`). */
const GRIP = { width: 96, height: 44, bar: 36, barHeight: 4, top: 10 } as const;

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
  /** Báo chiều cao thật (để dời bản đồ, đặt ghim đang chọn trên mép tấm). */
  onHeight?: (h: number) => void;
  /** Id tiêu đề tấm (vùng `region` trỏ tới). */
  labelledBy?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function ExploreSheet({ onClose, gripLabel, height, dismissAbove = true, skipEnter, onHeight, labelledBy, children, style }: ExploreSheetProps) {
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
    Animated.spring(y, { toValue: 0, stiffness: 400, damping: 32, mass: 1, useNativeDriver: NATIVE }).start();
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
        else Animated.spring(y, { toValue: 0, stiffness: 400, damping: 32, mass: 1, useNativeDriver: NATIVE }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(y, { toValue: 0, stiffness: 400, damping: 32, mass: 1, useNativeDriver: NATIVE }).start();
      },
    }),
  ).current;

  return (
    <>
      {dismissAbove ? (
        // Chạm bản đồ phía trên tấm để thu gọn. Trình đọc màn hình dùng tay nắm (nút thật) nên vùng này ẩn.
        <Pressable
          accessibilityRole="button"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          aria-hidden
          tabIndex={-1}
          onPress={close}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: h, zIndex: 4 }}
        />
      ) : null}
      <Animated.View
        role="region"
        aria-labelledby={labelledBy}
        onLayout={(e) => {
          const v = e.nativeEvent.layout.height;
          setH(v);
          onHeight?.(v);
        }}
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 5,
            height,
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.sheetTop,
            borderTopRightRadius: radius.sheetTop,
            boxShadow: shadow.sheetUp,
            transform: [{ translateY: y }],
          },
          style,
        ]}
      >
        <View {...pan.panHandlers} style={{ alignItems: 'center', zIndex: 1 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={gripLabel}
            accessibilityState={{ expanded: true }}
            onPress={close}
            style={{ width: GRIP.width, height: GRIP.height, alignItems: 'center', paddingTop: GRIP.top, marginBottom: -22 }}
          >
            <View style={{ width: GRIP.bar, height: GRIP.barHeight, borderRadius: GRIP.barHeight / 2, backgroundColor: colors.handle }} />
          </Pressable>
        </View>
        {children}
      </Animated.View>
    </>
  );
}
