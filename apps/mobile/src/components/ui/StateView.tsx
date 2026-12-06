import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from './Button';
import { Halo, type HaloTone } from './Halo';
import { Icon } from './Icon';
import { Object3D, type Object3DProps } from './Object3D';
import { T } from './Text';
import { FadeIn } from '@/components/motion';
import { colors, elevation, iconSize, motion, radius, space, st } from '@/theme/tokens';

/* ───────────────────────── Khung chờ (`.st-skel`) ───────────────────────── */

export interface SkeletonProps {
  /** Bề ngang: số pt hoặc phần trăm ('80%'). Mặc định kéo hết. */
  width?: DimensionValue;
  /** Cao (pt). Mặc định 14 (dòng chữ). */
  height?: number;
  /** Bo góc. Mặc định `st.skel.radius` (8). */
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Một khối chờ tĩnh `.st-skel` (`colors.skeleton`, bo 8). Không shimmer (GC-09). Trang trí: ẩn với trình đọc màn hình. */
export function Skeleton({ width = '100%', height = 14, radius: r = st.skel.radius, style }: SkeletonProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: r, backgroundColor: st.skel.backgroundColor }, style]}
    />
  );
}

/**
 * Cổng khung chờ (GC-09): trả `true` chỉ khi `loading` kéo dài quá `delay` (mặc định `motion.skelDelay` 300ms),
 * và một khi đã hiện thì giữ ít nhất `min` (mặc định `motion.skelMin` 400ms) để không nháy.
 *
 * ```tsx
 * const showSkel = useLoadingGate(q.isLoading);
 * if (showSkel) return <StateView kind="loading" delay={0} />;
 * if (q.isLoading) return null; // chờ ngắn: không vẽ gì
 * ```
 */
export function useLoadingGate(loading: boolean, delay: number = motion.skelDelay, min: number = motion.skelMin): boolean {
  const [show, setShow] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    if (loading) {
      if (show) return;
      const t = setTimeout(() => {
        shownAt.current = Date.now();
        setShow(true);
      }, delay);
      return () => clearTimeout(t);
    }
    if (!show) return;
    const left = min - (Date.now() - shownAt.current);
    if (left <= 0) {
      setShow(false);
      return;
    }
    const t = setTimeout(() => setShow(false), left);
    return () => clearTimeout(t);
  }, [loading, show, delay, min]);
  return show;
}

/* ───────────────────────── StateView ───────────────────────── */

interface StateBase {
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface StateLoadingProps extends StateBase {
  kind: 'loading';
  /** Câu đọc cho trình đọc màn hình (bảng: chữ ẩn `role="status"`). Mặc định "Đang tải". */
  label?: string;
  /** Số hàng chờ mẫu (ô 48 + 2 dòng như bảng V32-ThanhPhan). Mặc định 2. */
  rows?: number;
  /** Bọc trong thẻ `.e0` bo 16 (mặc định có). */
  card?: boolean;
  /**
   * Chỉ hiện sau `delay` ms (mặc định `motion.skelDelay` 300). Đã gác bằng `useLoadingGate` thì truyền 0.
   */
  delay?: number;
  /** Khung chờ riêng theo bố cục màn (dựng bằng `<Skeleton>`), thay cho các hàng mẫu. */
  children?: ReactNode;
}

export interface StateEmptyProps extends StateBase {
  kind: 'empty';
  /** Tiêu đề: `sm` dùng t-card, `lg` dùng t-sec (đổi bằng `titleVariant`). Bỏ trống khi khối chỉ có một câu (V32-KhamPhaNguoiThich). */
  title?: string;
  /** Kiểu chữ tiêu đề, ghi đè mặc định theo `size`: `screen` (t-screen 20/28, V32-ViTrong). */
  titleVariant?: 'card' | 'sec' | 'screen';
  /** Lời gợi ý t-sub (rộng tối đa 320). */
  text?: string;
  /** Kiểu chữ lời gợi ý: `sub` (mặc định) · `body` (t-body màu `ink2`, V32-ViTrong, V32-KhamPhaNguoiThich). */
  textVariant?: 'sub' | 'body';
  /** Quầng sáng sau vật 3D lớn (`Halo` 136×124, V32-ViTrong). Chỉ có tác dụng với `object` cỡ `lg`. */
  halo?: boolean;
  /** Tông quầng khi có `halo`: `brand` (mặc định), `good`, `deal` (V32-MaKhongConDung `.mk-orb`). */
  haloTone?: HaloTone;
  /** Vật 3D theo khoá (`sm`: 56, `lg`: 112). Bỏ qua khi có `art`. */
  object?: Object3DProps['name'];
  /** Hình tuỳ ý thay cho `object` (VD hình vẽ cũ). */
  art?: ReactNode;
  /** `sm` trong thẻ hoặc danh sách (vật 56, t-card); `lg` cả vùng nội dung (vật 112, t-sec). Mặc định `lg`. */
  size?: 'sm' | 'lg';
  /** Nút phụ `.btn-sm .btn-2` dưới chữ (VD "So giá không mã"). */
  actionLabel?: string;
  onAction?: () => void;
  /** Phần hành động tuỳ ý, kéo hết bề ngang (VD hai nút). */
  children?: ReactNode;
  /** Bọc trong thẻ `.e1` bo 20 (như Khám phá, Lịch sử, Điểm đón). Cỡ `sm` trong thẻ dùng gap 6 như bảng (`st.empty.gapCard`). */
  card?: boolean;
  /** Đọc lại khi khối trống xuất hiện sau thao tác lọc (`aria-live="polite"`). */
  live?: boolean;
}

export interface StateErrorProps extends StateBase {
  kind: 'error';
  /** Câu lỗi 13/20/600 màu `errInk` trên nền `badSoft` (5,9:1). Nói cách sửa, VD "Kiểm tra kết nối rồi thử lại." */
  message: string;
  /** Vật 3D 40 trong ô trắng 48 bo 14 thay icon chấm than (V32-DiemDon lỗi quyền vị trí: `lock`). */
  object?: Object3DProps['name'];
  /** Có thì hiện nút "Thử lại" kiểu `.btn-2` ở cuối hàng. */
  onRetry?: () => void;
  /** Chữ nút (mặc định "Thử lại"). */
  retryLabel?: string;
  /** Đang thử lại: nút hiện vòng quay, không bấm được. */
  retrying?: boolean;
}

export type StateViewProps = StateLoadingProps | StateEmptyProps | StateErrorProps;

/**
 * Mẫu trạng thái dùng chung GC-09 (V32-ThanhPhan, mục "Trạng thái chờ, trống, lỗi"):
 * - `loading`: khung chờ tĩnh `.st-skel`, chỉ hiện khi chờ quá 300ms (`useLoadingGate` để giữ ≥ 400ms).
 * - `empty`: `.st-empty` giữa, vật 3D, tiêu đề, gợi ý, nút phụ.
 * - `error`: lỗi nội tuyến `.st-err` có icon và nút "Thử lại" `.btn-2`.
 */
export function StateView(props: StateViewProps) {
  switch (props.kind) {
    case 'loading':
      return <StateLoading {...props} />;
    case 'empty':
      return <StateEmpty {...props} />;
    case 'error':
      return <StateError {...props} />;
  }
}

/** Độ rộng 2 dòng chờ của từng hàng mẫu (bảng: 80%/50%, 70%/45%). */
const SKEL_LINES: [DimensionValue, DimensionValue][] = [
  ['80%', '50%'],
  ['70%', '45%'],
];
/** Ô vuông đầu hàng chờ: 48, bo 14 như bảng. */
const SKEL_LEAD = 48;

function StateLoading({ label = 'Đang tải', rows = 2, card = true, delay = motion.skelDelay, children, style, testID }: StateLoadingProps) {
  const [visible, setVisible] = useState(delay <= 0);
  useEffect(() => {
    if (delay <= 0) return;
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      role="status"
      aria-busy
      style={[
        card && visible
          ? { ...elevation.e0, borderRadius: radius.row, paddingVertical: space[3], paddingHorizontal: 14, gap: space[3] }
          : { gap: space[3] },
        style,
      ]}
    >
      {!visible
        ? null
        : (children ??
          Array.from({ length: rows }, (_, i) => {
            const [a, b] = SKEL_LINES[i % SKEL_LINES.length];
            return (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Skeleton width={SKEL_LEAD} height={SKEL_LEAD} radius={radius.chip} />
                <View style={{ flex: 1, gap: space[2] }}>
                  <Skeleton width={a} height={14} />
                  <Skeleton width={b} height={12} />
                </View>
              </View>
            );
          }))}
    </View>
  );
}

function StateEmpty({
  title,
  titleVariant,
  text,
  textVariant = 'sub',
  halo,
  haloTone,
  object,
  art,
  size = 'lg',
  actionLabel,
  onAction,
  children,
  card,
  live,
  style,
  testID,
}: StateEmptyProps) {
  const sm = size === 'sm';
  const obj = object ? <Object3D name={object} size={sm ? 'card' : 'hero'} /> : null;
  const pic = art ?? (obj && halo && !sm ? <Halo tone={haloTone}>{obj}</Halo> : obj);
  return (
    <View
      testID={testID}
      aria-live={live ? 'polite' : undefined}
      accessibilityLiveRegion={live ? 'polite' : undefined}
      style={[
        { alignItems: 'center', gap: card && sm ? st.empty.gapCard : st.empty.gap },
        card
          ? { ...elevation.e1, borderRadius: radius.panel, paddingVertical: space[5], paddingHorizontal: space[4] }
          : { paddingVertical: st.empty.paddingVertical, paddingHorizontal: st.empty.paddingHorizontal },
        style,
      ]}
    >
      {pic}
      {title ? (
        <T variant={titleVariant ?? (sm ? 'card' : 'sec')} align="center" accessibilityRole="header">
          {title}
        </T>
      ) : null}
      {text ? (
        <T variant={textVariant} color={textVariant === 'body' ? colors.ink2 : undefined} align="center" style={{ maxWidth: 320 }}>
          {text}
        </T>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
          block={false}
          style={sm ? undefined : { marginTop: space[2] }}
        />
      ) : null}
      {children ? <View style={{ alignSelf: 'stretch', gap: space[2], marginTop: space[2] }}>{children}</View> : null}
    </View>
  );
}

function StateError({ message, object, onRetry, retryLabel = 'Thử lại', retrying, style, testID }: StateErrorProps) {
  // iOS không có vùng đọc trực tiếp: đọc câu lỗi một lần khi hiện. Android dùng accessibilityLiveRegion, web role="alert".
  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
  return (
    <FadeIn trigger={message}>
      <View
        testID={testID}
        role="alert"
        accessibilityLiveRegion="assertive"
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: object ? space[3] : st.err.gap,
            paddingVertical: st.err.paddingVertical,
            paddingHorizontal: st.err.paddingHorizontal,
            borderRadius: st.err.radius,
            backgroundColor: st.err.backgroundColor,
          },
          style,
        ]}
      >
        {object ? (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: 48, height: 48, borderRadius: radius.chip, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}
          >
            <Object3D name={object} size="row" />
          </View>
        ) : (
          <Icon name="alert" size={iconSize.md} color={st.err.color} />
        )}
        <T variant="sub" weight={600} color={st.err.color} style={{ flex: 1, minWidth: 0 }}>
          {message}
        </T>
        {onRetry ? (
          <Button label={retryLabel} onPress={onRetry} variant="secondary" size="sm" block={false} loading={retrying} />
        ) : null}
      </View>
    </FadeIn>
  );
}
