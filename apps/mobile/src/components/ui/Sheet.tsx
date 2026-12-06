import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { T } from './Text';
import { easeOut, isReducedMotion, pressScale, sheetMotion, useReducedMotion } from '@/components/motion';
import { colors, HIT, iconSize, motion, radius, shadow, space, typeScale } from '@/theme/tokens';

const NATIVE = Platform.OS !== 'web';
/** Kéo xuống quá ngưỡng này (pt) hoặc vuốt nhanh hơn `FLING` thì đóng hộp thoại / thu gọn tấm. */
const DRAG_THRESHOLD = 40;
const CLOSE_DISTANCE = 80;
const FLING = 0.8;
/** Tay nắm v3.2: 36×4, cách mép trên 10 (`margin:10px auto 6px` trên canvas). */
const HANDLE = { width: 36, height: 4, top: 10, bottom: 6 } as const;
/** Vùng bấm quanh tay nắm của tấm trên bản đồ (`.kp-grip` 96×44). */
const GRIP_WIDTH = 96;
const FILL = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 } as const;

/* ───────────────────────── Phần dùng chung ───────────────────────── */

/** Tay nắm 36×4 trên đầu tấm trượt (trang trí; kéo được khi tấm cho kéo). */
export function SheetHandle() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ alignSelf: 'center', width: HANDLE.width, height: HANDLE.height, borderRadius: HANDLE.height / 2, backgroundColor: colors.handle }}
    />
  );
}

export interface SheetCloseButtonProps {
  onPress: () => void;
  /** Nhãn đọc, mặc định "Đóng" (nói rõ đi đâu nếu cần, VD "Đóng, quay lại chọn hãng xe"). */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** Nút đóng tròn 44, nền `surfaceAlt`, X 24 nét 2 (`.ma-close`, `.tk2-x` trên canvas). */
export function SheetCloseButton({ onPress, label = 'Đóng', style }: SheetCloseButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        {
          width: HIT,
          height: HIT,
          borderRadius: HIT / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed ? colors.track : colors.surfaceAlt,
        },
        pressScale(pressed),
        style,
      ]}
    >
      <Icon name="close" size={iconSize.lg} color={colors.ink} strokeWidth={iconSize.stroke} />
    </Pressable>
  );
}

export interface SheetHeaderProps {
  /** Dòng nhỏ trên tiêu đề (t-label màu `muted`), VD "Bước cuối". */
  eyebrow?: string;
  /** Tiêu đề t-screen 20/28/700, vai trò header. */
  title?: string;
  /** Dòng phụ t-sub. */
  subtitle?: string;
  /** `nativeID` của tiêu đề (để tấm trỏ `aria-labelledby`). */
  titleId?: string;
  /** Có thì hiện nút X 44 bên phải. */
  onClose?: () => void;
  closeLabel?: string;
}

/** Đầu tấm trượt: tiêu đề t-screen (kèm dòng nhỏ, dòng phụ) và nút đóng X 24 tùy chọn. */
export function SheetHeader({ eyebrow, title, subtitle, titleId, onClose, closeLabel }: SheetHeaderProps) {
  // Tiêu đề một dòng nằm giữa nút 44 (bảng: `padding-top:9px`).
  const padTop = onClose && !eyebrow ? (HIT - typeScale.screen.lineHeight) / 2 : 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[3] }}>
      <View style={{ flex: 1, minWidth: 0, gap: 2, paddingTop: padTop }}>
        {eyebrow ? (
          <T variant="label" color={colors.muted}>
            {eyebrow}
          </T>
        ) : null}
        {title ? (
          <T variant="screen" accessibilityRole="header" nativeID={titleId}>
            {title}
          </T>
        ) : null}
        {subtitle ? <T variant="sub">{subtitle}</T> : null}
      </View>
      {onClose ? <SheetCloseButton onPress={onClose} label={closeLabel} /> : null}
    </View>
  );
}

/* ───────────────────────── Kiểu tấm ───────────────────────── */

interface SheetCommon {
  /** Tiêu đề t-screen (VD "Giá đã trừ voucher", "Mở app Grab để đặt xe"). */
  title?: string;
  /** Dòng phụ t-sub, VD "5,8 km · khoảng 20 phút". */
  subtitle?: string;
  /** Dòng nhỏ t-label trên tiêu đề, VD "Bước cuối". */
  eyebrow?: string;
  /** Phần đầu cố định thêm dưới tiêu đề (không cuộn), VD tab loại xe. */
  header?: ReactNode;
  /** Nội dung. */
  children?: ReactNode;
  /** Có cuộn nội dung không. Tấm bản đồ mặc định có; hộp thoại mặc định không. */
  scroll?: boolean;
  /** Đệm và khoảng cách vùng nội dung. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Phần cố định dưới đáy tấm (VD BottomBar, nút xác nhận). */
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Tấm kéo trên bản đồ (KetQua, GanVoucher, SoGia, BanDoChuyen). Không có X (quyết định 21): đóng bằng tay nắm. */
export interface MapSheetProps extends SheetCommon {
  kind?: 'map';
  /** Tấm đang thu gọn (chỉ còn tiêu đề + footer) để lộ bản đồ. Truyền cùng `onCollapsedChange` để bật kéo/chạm tay nắm. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Nhãn đọc của tay nắm khi đang mở (mặc định "Thu gọn để xem bản đồ"). */
  collapseLabel?: string;
  /** Nhãn đọc của tay nắm khi đang thu gọn (mặc định "Mở rộng chi tiết chuyến"). */
  expandLabel?: string;
}

/** Hộp thoại trượt từ đáy trên màn hiện tại (hỏi xoá, chọn ảnh, chia sẻ, đổi điểm…). Mở bằng `visible`. */
export interface DialogSheetProps extends SheetCommon {
  kind: 'dialog';
  visible: boolean;
  /** Đóng: nút X, chạm lớp phủ, kéo tay nắm xuống, nút Back của Android. */
  onClose: () => void;
  /** Nhãn đọc của nút X (mặc định "Đóng"). */
  closeLabel?: string;
  /** Hiện nút X 24 cạnh tiêu đề (mặc định có, giữ cả tay nắm lẫn X như canvas). */
  showClose?: boolean;
  /** Chạm lớp phủ để đóng (mặc định có). Tắt khi đang gửi. */
  dismissOnScrim?: boolean;
  /** Hỏi xác nhận việc khó hoàn tác: vai trò `alertdialog`. */
  alert?: boolean;
  /** Khoảng cách giữa các khối (mặc định 12; bảng dùng 12–16). */
  gap?: number;
}

/** Cả màn là một tấm trên nền mờ (route `presentation: 'fullScreenModal'`: MoApp, BaoGia, QuangCao). */
export interface ScreenSheetProps extends SheetCommon {
  kind: 'screen';
  /** Lớp nền phía sau lớp phủ (VD `<MapRoute height="100%" labels={false} />`). */
  backdrop?: ReactNode;
  /** Đóng (quay lại). Không có thì không có X, lớp phủ không bấm được, không kéo đóng. */
  onClose?: () => void;
  closeLabel?: string;
  /** Hiện nút X khi có `onClose` (mặc định có). */
  showClose?: boolean;
  /**
   * Nhãn đọc của tay nắm. Có (cùng `onClose`) thì tay nắm thành nút 96×44 bấm để đóng
   * (V32-RuBanChonNoi `.rb-grip` "Kéo xuống để đóng"). Không có: tay nắm chỉ trang trí như cũ.
   */
  gripLabel?: string;
  alert?: boolean;
  gap?: number;
}

export type SheetProps = MapSheetProps | DialogSheetProps | ScreenSheetProps;

/**
 * Tấm trượt v3.2: nền trắng, bo 28 hai góc trên (`radius.sheetTop`), bóng `shadow.sheetUp`, tay nắm 36×4,
 * tiêu đề t-screen. Ba kiểu theo `kind`:
 * - `map` (mặc định): tấm kéo đè 28px lên bản đồ, đặt ngay sau `<MapRoute>` trong cột `flex: 1`. Kéo hoặc chạm tay
 *   nắm để thu gọn / mở rộng. Không có X.
 * - `dialog`: hộp thoại trên màn hiện tại (Modal), lớp phủ `scrimSoft`, tay nắm + X 44. Trồi lên 300ms; kéo xuống để đóng.
 * - `screen`: cả route là một tấm trên nền `backdrop` (thay `ModalSheet`).
 * Giảm chuyển động: không trượt, chỉ mờ dần 150ms.
 */
export function Sheet(props: SheetProps) {
  if (props.kind === 'dialog') return <DialogSheet {...props} />;
  if (props.kind === 'screen') return <ScreenSheet {...props} />;
  return <MapSheet {...props} />;
}

/* ───────────────────────── map ───────────────────────── */

function MapSheet({
  title,
  subtitle,
  eyebrow,
  header,
  children,
  scroll = true,
  contentStyle,
  footer,
  style,
  collapsed = false,
  onCollapsedChange,
  collapseLabel = 'Thu gọn để xem bản đồ',
  expandLabel = 'Mở rộng chi tiết chuyến',
}: MapSheetProps) {
  const titleId = useId();
  const state = useRef({ collapsed, onCollapsedChange });
  state.current = { collapsed, onCollapsedChange };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        !!state.current.onCollapsedChange && Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderRelease: (_, g) => {
        const s = state.current;
        if (!s.onCollapsedChange) return;
        if ((g.dy > DRAG_THRESHOLD || g.vy > FLING) && !s.collapsed) s.onCollapsedChange(true);
        else if ((g.dy < -DRAG_THRESHOLD || g.vy < -FLING) && s.collapsed) s.onCollapsedChange(false);
      },
    }),
  ).current;
  const content = [{ paddingTop: space[1], paddingHorizontal: space[5], paddingBottom: space[5], gap: space[4] }, contentStyle];
  const hasTitle = !!(title || subtitle || eyebrow);
  return (
    <View
      role="region"
      aria-labelledby={title ? titleId : undefined}
      style={[
        {
          // Thu gọn: cao vừa tiêu đề + footer (không dùng flex: 0 vì web hiểu thành cao 0).
          ...(collapsed ? { flexGrow: 0, flexShrink: 0 } : { flex: 1 }),
          minHeight: 0,
          marginTop: -radius.sheetTop,
          backgroundColor: colors.surface,
          borderTopLeftRadius: radius.sheetTop,
          borderTopRightRadius: radius.sheetTop,
          boxShadow: shadow.sheetUp,
        },
        style,
      ]}
    >
      <View style={{ paddingBottom: space[3], gap: space[3] }}>
        <View {...(onCollapsedChange ? pan.panHandlers : null)}>
          {onCollapsedChange ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={collapsed ? expandLabel : collapseLabel}
              accessibilityState={{ expanded: !collapsed }}
              onPress={() => onCollapsedChange(!collapsed)}
              style={{
                zIndex: 1,
                alignSelf: 'center',
                width: GRIP_WIDTH,
                height: HIT,
                paddingTop: HANDLE.top,
                alignItems: 'center',
                // Chiếm như tay nắm tĩnh (10 + 4 + 6), phần còn lại của vùng chạm 44 đè lên tiêu đề.
                marginBottom: HANDLE.top + HANDLE.height + HANDLE.bottom - HIT,
              }}
            >
              <SheetHandle />
            </Pressable>
          ) : (
            <View style={{ paddingTop: HANDLE.top, paddingBottom: HANDLE.bottom }}>
              <SheetHandle />
            </View>
          )}
          {hasTitle ? (
            <View style={{ paddingTop: space[1], paddingHorizontal: space[5] }}>
              <SheetHeader eyebrow={eyebrow} title={title} subtitle={subtitle} titleId={titleId} />
            </View>
          ) : null}
        </View>
        {header ? <View style={{ paddingHorizontal: space[5] }}>{header}</View> : null}
      </View>
      {collapsed ? null : scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={content} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, content]}>{children}</View>
      )}
      {footer}
    </View>
  );
}

/* ───────────────────────── dialog + screen ───────────────────────── */

/** Kéo tay nắm/tiêu đề xuống để đóng; thả chưa đủ thì bật về. */
function useDragToClose(drag: Animated.Value, onClose: (() => void) | undefined) {
  const close = useRef(onClose);
  close.current = onClose;
  return useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => !!close.current && g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > CLOSE_DISTANCE || g.vy > FLING) close.current?.();
        else Animated.timing(drag, { toValue: 0, duration: motion.fast, easing: easeOut, useNativeDriver: NATIVE }).start();
      },
      onPanResponderTerminate: () => {
        Animated.timing(drag, { toValue: 0, duration: motion.fast, easing: easeOut, useNativeDriver: NATIVE }).start();
      },
    }),
  ).current;
}

/** Lớp phủ tối `scrimSoft`. Khi tấm có nút X thì lớp phủ ẩn với trình đọc màn hình (tránh hai nút "Đóng"). */
function Scrim({ progress, onPress, label, hidden }: { progress: Animated.Value; onPress?: () => void; label: string; hidden: boolean }) {
  return (
    <Animated.View style={[FILL, { opacity: progress }]}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityElementsHidden={hidden || !onPress}
        importantForAccessibility={hidden || !onPress ? 'no-hide-descendants' : 'auto'}
        focusable={!hidden && !!onPress}
        style={{ flex: 1, backgroundColor: colors.scrimSoft }}
      />
    </Animated.View>
  );
}

interface PanelProps extends SheetCommon {
  progress: Animated.Value;
  drag: Animated.Value;
  distance: number;
  maxHeight: `${number}%`;
  onClose?: () => void;
  closeLabel: string;
  showClose: boolean;
  gripLabel?: string;
  alert?: boolean;
  gap: number;
}

function SheetPanel({
  progress,
  drag,
  distance,
  maxHeight,
  onClose,
  closeLabel,
  showClose,
  gripLabel,
  alert,
  gap,
  title,
  subtitle,
  eyebrow,
  header,
  children,
  scroll,
  contentStyle,
  footer,
  style,
}: PanelProps) {
  const insets = useSafeAreaInsets();
  const off = useReducedMotion();
  const titleId = useId();
  const pan = useDragToClose(drag, onClose);
  const withX = showClose && !!onClose;
  const hasHead = !!(title || subtitle || eyebrow || withX);
  const body = [{ paddingHorizontal: space[5], paddingTop: gap, gap }, contentStyle];
  return (
    <Animated.View
      role={alert ? 'alertdialog' : 'dialog'}
      aria-modal
      accessibilityViewIsModal
      aria-labelledby={title ? titleId : undefined}
      style={[
        {
          maxHeight,
          backgroundColor: colors.surface,
          borderTopLeftRadius: radius.sheetTop,
          borderTopRightRadius: radius.sheetTop,
          boxShadow: shadow.sheetUp,
          paddingTop: HANDLE.top,
          paddingBottom: Math.max(insets.bottom, space[7]),
        },
        style,
        {
          opacity: off ? progress : progress.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }),
          transform: [
            { translateY: off ? 0 : progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) },
            { translateY: drag },
          ],
        },
      ]}
    >
      {/* Nút tay nắm tràn xuống thân cuộn: nâng cả khối đầu lên trên ScrollView để vùng chạm 44 nhận chạm trên máy thật (`.rb-grip` z-index:1). */}
      <View {...pan.panHandlers} style={{ paddingHorizontal: space[5], gap, zIndex: gripLabel && onClose ? 1 : undefined }}>
        {gripLabel && onClose ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={gripLabel}
            onPress={onClose}
            style={{
              zIndex: 1,
              alignSelf: 'center',
              width: GRIP_WIDTH,
              height: HIT,
              paddingTop: HANDLE.top,
              alignItems: 'center',
              // Vùng chạm 44 tính từ mép trên tấm; trong bố cục chỉ chiếm như tay nắm tĩnh (4), phần còn lại đè lên tiêu đề hoặc hàng nội dung đầu của thân cuộn.
              marginTop: -HANDLE.top,
              marginBottom: HANDLE.top + HANDLE.height - HIT,
            }}
          >
            <SheetHandle />
          </Pressable>
        ) : (
          <SheetHandle />
        )}
        {hasHead ? (
          <SheetHeader
            eyebrow={eyebrow}
            title={title}
            subtitle={subtitle}
            titleId={titleId}
            onClose={withX ? onClose : undefined}
            closeLabel={closeLabel}
          />
        ) : null}
        {header}
      </View>
      {scroll ? (
        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={body} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={body}>{children}</View>
      )}
      {footer ? <View style={{ paddingHorizontal: space[5], paddingTop: gap, gap: space[2] }}>{footer}</View> : null}
    </Animated.View>
  );
}

function DialogSheet({
  visible,
  onClose,
  closeLabel = 'Đóng',
  showClose = true,
  dismissOnScrim = true,
  alert,
  gap = space[3],
  scroll = false,
  kind: _kind,
  ...rest
}: DialogSheetProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const drag = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    const reduce = isReducedMotion();
    if (visible) {
      setMounted(true);
      if (!mounted) {
        progress.setValue(0);
        drag.setValue(0);
      }
      const a = Animated.timing(progress, {
        toValue: 1,
        duration: reduce ? motion.fade : sheetMotion.duration,
        easing: reduce ? easeOut : sheetMotion.easing,
        useNativeDriver: NATIVE,
      });
      a.start();
      return () => a.stop();
    }
    if (!mounted) return;
    const a = Animated.timing(progress, { toValue: 0, duration: reduce ? motion.fade : motion.fast, easing: easeOut, useNativeDriver: NATIVE });
    a.start(({ finished }) => {
      if (finished) setMounted(false);
    });
    return () => a.stop();
    // Chỉ chạy theo `visible`; `mounted` đọc ở lần render đó.
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Scrim progress={progress} onPress={dismissOnScrim ? onClose : undefined} label={closeLabel} hidden={showClose} />
        <SheetPanel
          {...rest}
          progress={progress}
          drag={drag}
          distance={sheetMotion.dialogDistance}
          maxHeight="92%"
          onClose={onClose}
          closeLabel={closeLabel}
          showClose={showClose}
          alert={alert}
          gap={gap}
          scroll={scroll}
        />
      </View>
    </Modal>
  );
}

function ScreenSheet({
  backdrop,
  onClose,
  closeLabel = 'Đóng',
  showClose = true,
  gripLabel,
  alert,
  gap = space[3],
  scroll = false,
  kind: _kind,
  ...rest
}: ScreenSheetProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const drag = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const reduce = isReducedMotion();
    const a = Animated.timing(progress, {
      toValue: 1,
      duration: reduce ? motion.fade : sheetMotion.duration,
      easing: reduce ? easeOut : sheetMotion.easing,
      useNativeDriver: NATIVE,
    });
    a.start();
    return () => a.stop();
  }, [progress]);
  return (
    // Phủ toàn màn (kể cả khi đặt cạnh nội dung màn khác): không chiếm chỗ trong bố cục cột của màn cha.
    <View style={[FILL, { zIndex: 10, justifyContent: 'flex-end', backgroundColor: backdrop ? colors.bg : 'transparent' }]}>
      {backdrop ? (
        <View style={FILL} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {backdrop}
        </View>
      ) : null}
      <Scrim progress={progress} onPress={onClose} label={closeLabel} hidden={showClose} />
      <SheetPanel
        {...rest}
        progress={progress}
        drag={drag}
        distance={sheetMotion.screenDistance}
        maxHeight="95%"
        onClose={onClose}
        closeLabel={closeLabel}
        showClose={showClose}
        gripLabel={gripLabel}
        alert={alert}
        gap={gap}
        scroll={scroll}
      />
    </View>
  );
}

/* ───────────────────────── API cũ ───────────────────────── */

export interface ModalSheetProps {
  /** Nội dung tấm (sau tay nắm). */
  children?: ReactNode;
  /** Lớp nền phía sau lớp phủ (VD `<MapRoute height="100%" labels={false} />`). */
  backdrop?: ReactNode;
  /** Bấm lớp phủ tối để đóng. Không có thì lớp phủ không bấm được. */
  onDismiss?: () => void;
  /** Nhãn đọc cho lớp phủ, mặc định "Đóng". */
  dismissLabel?: string;
  /** Khoảng cách giữa các khối (MoApp: 18, BaoGia: 16). */
  gap?: number;
  /** Cho phép cuộn khi nội dung cao (BaoGia: max-height 800). */
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Hộp thoại dạng tấm trắng bo 28 từ đáy, lớp phủ tối (MoApp, MoAppGrab, BaoGia), dùng làm toàn bộ màn.
 * Không có nút X: nội dung tự dựng tiêu đề; lớp phủ là nút đóng (nhãn `dismissLabel`).
 * @deprecated Dùng `<Sheet kind="screen" title onClose backdrop>` (tiêu đề t-screen + X 24 theo bảng V32),
 * hoặc `<Sheet kind="dialog" visible onClose>` cho hộp thoại trên màn hiện tại.
 */
export function ModalSheet({ children, backdrop, onDismiss, dismissLabel = 'Đóng', gap = 18, scroll, style }: ModalSheetProps) {
  return (
    <Sheet kind="screen" backdrop={backdrop} onClose={onDismiss} closeLabel={dismissLabel} showClose={false} gap={gap} scroll={scroll} style={style}>
      {children}
    </Sheet>
  );
}
