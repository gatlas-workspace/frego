import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '@frego/core';
import { Icon } from './Icon';
import { T } from './Text';
import { easeOut, isReducedMotion } from '@/components/motion';
import { colors, iconSize, motion, radius, shadow, space } from '@/theme/tokens';

/** Thời gian toast đứng yên trước khi mờ đi (V32-GanVoucher, V32-RuBanDaGui: 2,6 giây). */
const TOAST_HOLD = 2600;
/** Đệm dọc của toast (bảng: 10). Chưa có token (đề xuất `toast` trong tokens.ts). */
const TOAST_PAD_Y = 10;

export interface ToastProps {
  /** Câu báo ngắn, VD "Đã gắn Cà phê Mây cho Grab". `null` = không hiện. */
  message: string | null;
  /** Đổi giá trị để hiện lại cùng một câu (mỗi lần bấm). `useToast` tự đặt. */
  messageKey?: string | number;
  /** Icon 16 đầu câu, nét `goodBg` (mặc định `check`). `null` = không icon. */
  icon?: IconName | null;
  /** Thời gian đứng yên (ms), mặc định 2600. */
  duration?: number;
  /**
   * Cách đáy vùng chứa (pt). Mặc định `space[4]` cộng vùng an toàn dưới.
   * Màn có thanh đáy (BottomBar) truyền khoảng trên thanh đó, VD GanVoucher 132.
   */
  bottom?: number;
  /** Gọi sau khi toast tự mờ hết (để xoá `message`). */
  onHidden?: () => void;
}

type Phase = 'in' | 'out';

/**
 * Toast v3.2 (GanVoucher, RuBanDaGui, QuyenDuLieu): viên tối `ink` bo 16, chữ trắng 13/20/700, icon dấu tích 16 màu
 * `goodBg`. Vào: trồi 8px và hiện dần 240ms `motion.easeOut`; đứng 2,6 giây; ra: mờ và lùi 8px trong 180ms rồi gỡ.
 * Giảm chuyển động: chỉ mờ dần 150ms.
 *
 * Đặt trong khối gốc của màn (`position: 'relative'`, cùng cấp với nội dung). Vùng `role="status"` luôn có sẵn để
 * trình đọc màn hình đọc câu mới (web, Android); iOS đọc bằng `announceForAccessibility`. Không nhận chạm.
 */
export function Toast({ message, messageKey, icon = 'check', duration = TOAST_HOLD, bottom, onHidden }: ToastProps) {
  const insets = useSafeAreaInsets();
  const [shown, setShown] = useState<{ text: string; key: unknown } | null>(null);
  const [phase, setPhase] = useState<Phase>('in');
  const v = useRef(new Animated.Value(0)).current;
  const hidden = useRef(onHidden);
  hidden.current = onHidden;

  // Câu mới (hoặc cùng câu với key mới): hiện lại từ đầu.
  useEffect(() => {
    if (message == null) {
      if (shown) setPhase('out');
      return;
    }
    setShown({ text: message, key: messageKey });
    setPhase('in');
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
    // `shown` chỉ dùng để biết có đang hiện; không đưa vào deps để tránh chạy lại khi chính hiệu ứng đặt nó.
  }, [message, messageKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Chạy hiệu ứng theo pha.
  useEffect(() => {
    if (!shown) return;
    const reduce = isReducedMotion();
    if (phase === 'in') {
      v.setValue(0);
      const enter = Animated.timing(v, {
        toValue: 1,
        duration: reduce ? motion.fade : motion.toast,
        easing: easeOut,
        useNativeDriver: Platform.OS !== 'web',
      });
      enter.start();
      const t = setTimeout(() => setPhase('out'), duration);
      return () => {
        enter.stop();
        clearTimeout(t);
      };
    }
    const exit = Animated.timing(v, {
      toValue: 0,
      duration: reduce ? motion.fade : motion.fast,
      easing: easeOut,
      useNativeDriver: Platform.OS !== 'web',
    });
    exit.start(({ finished }) => {
      if (!finished) return;
      setShown(null);
      hidden.current?.();
    });
    return () => exit.stop();
  }, [shown, phase, duration, v]);

  const move = !isReducedMotion();
  return (
    <View
      pointerEvents="none"
      role="status"
      aria-live="polite"
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: space[4],
        right: space[4],
        bottom: bottom ?? insets.bottom + space[4],
        zIndex: 20,
        alignItems: 'center',
      }}
    >
      {shown ? (
        <Animated.View
          style={{
            maxWidth: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            gap: space[2],
            paddingVertical: TOAST_PAD_Y,
            paddingHorizontal: space[4],
            borderRadius: radius.row,
            backgroundColor: colors.ink,
            // Bảng: bóng 0 12 24 −12 màu ink 55%.
            boxShadow: shadow.toast,
            opacity: v,
            transform: [{ translateY: move ? v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) : 0 }],
          }}
        >
          {icon ? <Icon name={icon} size={iconSize.sm} color={colors.goodBg} strokeWidth={iconSize.stroke} /> : null}
          <T variant="sub" weight={700} color={colors.white} style={{ flexShrink: 1 }}>
            {shown.text}
          </T>
        </Animated.View>
      ) : null}
    </View>
  );
}

export interface UseToast {
  /** Hiện câu (mỗi lần gọi hiện lại, kể cả cùng câu). */
  show: (text: string) => void;
  /** Ẩn ngay (mờ 180ms). */
  hide: () => void;
  /** Rải vào `<Toast {...toast.props} />`. */
  props: Pick<ToastProps, 'message' | 'messageKey' | 'onHidden'>;
}

/**
 * Trạng thái toast của một màn.
 * ```tsx
 * const toast = useToast();
 * toast.show('Đã gắn Cà phê Mây cho Grab');
 * <Toast {...toast.props} bottom={132} />
 * ```
 */
export function useToast(): UseToast {
  const [state, setState] = useState<{ text: string; key: number } | null>(null);
  const seq = useRef(0);
  const show = useCallback((text: string) => {
    seq.current += 1;
    setState({ text, key: seq.current });
  }, []);
  const hide = useCallback(() => setState(null), []);
  return { show, hide, props: { message: state?.text ?? null, messageKey: state?.key, onHidden: hide } };
}
