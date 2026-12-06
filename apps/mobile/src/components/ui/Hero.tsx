import type { ReactNode } from 'react';
import { Pressable, View, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Object3DKey } from '@frego/core';
import { useReducedMotion } from '@/components/motion';
import { colors, gradient, radius, shadow, space } from '@/theme/tokens';
import { Button, focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { DashLine } from './Dash';
import { Object3D, type Object3DSize } from './Object3D';
import { T } from './Text';

/* ───────────────────────── Dải màu (dùng chung với Ticket) ───────────────────────── */

/** Một dải màu theo token `gradient` (góc CSS: 0° lên trên, 90° sang phải). */
export interface GradientSpec {
  readonly colors: readonly [string, string, ...string[]];
  readonly locations: readonly [number, number, ...number[]];
  readonly angle: number;
}

/** Đổi góc CSS sang điểm đầu, điểm cuối (0–1) của `expo-linear-gradient`. Trên web thư viện chỉ dùng góc. */
function anglePoints(angle: number) {
  const r = (angle * Math.PI) / 180;
  const dx = Math.sin(r) / 2;
  const dy = -Math.cos(r) / 2;
  return { start: { x: 0.5 - dx, y: 0.5 - dy }, end: { x: 0.5 + dx, y: 0.5 + dy } };
}

export interface GradientFillProps {
  /** Dải màu, VD `gradient.hero`, `gradient.stubDeal`. */
  spec: GradientSpec;
  style?: StyleProp<ViewStyle>;
}

/** Lớp nền dải màu phủ kín khung cha (đặt đầu tiên trong khung, khung cha cần `overflow: 'hidden'` và bo góc). */
export function GradientFill({ spec, style }: GradientFillProps) {
  const p = anglePoints(spec.angle);
  return (
    <View pointerEvents="none" accessible={false} aria-hidden style={[{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }, style]}>
      <LinearGradient colors={spec.colors} locations={spec.locations} start={p.start} end={p.end} style={{ flex: 1 }} />
    </View>
  );
}

/* ───────────────────────── Phần phụ trên thẻ tím ───────────────────────── */

/** Độ mờ của lớp trắng trên thẻ tím (bảng V32-ChiTietVoucher: chip trắng 16%, nét đứt trắng 35%). */
const HERO_TINT = { chip: 0.16, dash: 0.35 } as const;

export interface HeroChipProps {
  /** Chữ, VD "Tài trợ", "HSD 31/12/2026". */
  text: string;
  /** `tint` (mặc định): nền trắng 16%, chữ trắng · `white`: nền trắng đặc, chữ `primary` (V32-MoApp "Quà của Cà phê Mây"). */
  tone?: 'tint' | 'white';
  style?: StyleProp<ViewStyle>;
}

/** Chip trên thẻ tím (`.chip` cao 24, t-label): trắng mờ 16% chữ trắng, hoặc trắng đặc chữ tím. */
export function HeroChip({ text, tone = 'tint', style }: HeroChipProps) {
  const solid = tone === 'white';
  return (
    <View style={[{ flexDirection: 'row' }, style]}>
      <View
        style={{
          minHeight: 24,
          paddingHorizontal: space[2],
          borderRadius: radius.chip,
          justifyContent: 'center',
          overflow: 'hidden',
          backgroundColor: solid ? colors.white : undefined,
        }}
      >
        {solid ? null : (
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: colors.white, opacity: HERO_TINT.chip }}
          />
        )}
        <T variant="label" color={solid ? colors.primary : colors.white} numberOfLines={1} tabular>
          {text}
        </T>
      </View>
    </View>
  );
}

export interface HeroPerforationProps {
  /** Màu hai khuyết bán nguyệt hai bên = màu nền phía sau thẻ (mặc định nền trang `bg`). */
  notchColor?: string;
}

/**
 * Đường xé ngang trên thẻ tím (vé ở màn Chi tiết voucher): nét đứt trắng 35% cách mép 18, hai khuyết bán nguyệt 9×18 hai bên.
 * Trang trí, ẩn với trình đọc màn hình.
 */
export function HeroPerforation({ notchColor = colors.bg }: HeroPerforationProps) {
  const notch = { position: 'absolute', top: 0, width: 9, height: 18, backgroundColor: notchColor } as const;
  return (
    <View accessible={false} aria-hidden pointerEvents="none" style={{ height: 18 }}>
      <View style={{ position: 'absolute', left: 18, right: 18, top: 8, opacity: HERO_TINT.dash }}>
        <DashLine direction="horizontal" color={colors.white} />
      </View>
      <View style={[notch, { left: 0, borderTopRightRadius: 9, borderBottomRightRadius: 9 }]} />
      <View style={[notch, { right: 0, borderTopLeftRadius: 9, borderBottomLeftRadius: 9 }]} />
    </View>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

/** Dòng 18 của nhãn và chữ phụ 13 khi `compactText` (V32-ViVoucher `font-size:13px;line-height:18px`). */
const HERO_COMPACT_LINE = 18;

export interface HeroAction {
  label: string;
  onPress: () => void;
  accessibilityLabel?: string;
}

export interface HeroProps {
  /** Nhãn nhỏ trên cùng (t-label, màu `onHero`), VD "Điểm của bạn", "Bạn đã tiết kiệm". */
  label?: string;
  /** Số chính dạng chữ (t-hero 36/46 · 800, trắng, số đều), VD "1.240". Tiền dùng `value={<Price … color={colors.white} />}`. */
  valueText?: string;
  /** Đơn vị sau số chính (20/28 · 700), VD "điểm". */
  unit?: string;
  /** Số chính tuỳ ý (thay `valueText`), VD `<Price amount={95000} size="hero" color={colors.white} />`. */
  value?: ReactNode;
  /**
   * Chữ phụ (t-sub, màu `onHero`). Có `progress` thì nằm dưới thanh tiến độ (V32-DiemThuong),
   * không thì nằm dưới số chính (V32-ViVoucher).
   */
  sub?: string;
  /**
   * Nhãn và chữ phụ cỡ 13/18 (nhãn đậm 600, không giãn chữ), như thẻ tiết kiệm ở V32-ViVoucher.
   * Mặc định: nhãn t-label 12/16, chữ phụ t-sub 13/20.
   */
  compactText?: boolean;
  /** Vật 3D bên phải (trang trí), VD `coins` (Điểm thưởng), `wallet` (Ví). */
  object?: Object3DKey;
  /** Cỡ vật: mặc định `card` (56). V32-ViVoucher dùng 96. */
  objectSize?: Object3DSize | number;
  /** Tiến độ 0–1: thanh trắng cao 8 trên rãnh trắng 28% (trang trí; số liệu phải có ở `sub`). */
  progress?: number;
  /** Nút trắng trên thẻ tím (Button `onHero`, cỡ `sm`). */
  action?: HeroAction;
  /** Cả thẻ bấm được (VD ô "Điểm thưởng" ở Tài khoản). Không dùng cùng `action` (không lồng nút trong nút). */
  onPress?: () => void;
  /** Vai trò khi `onPress` (mặc định `button`; điều hướng sang màn khác có thể dùng `link`). */
  accessibilityRole?: AccessibilityRole;
  /**
   * Nhãn đọc cả thẻ. Có nhãn thì thẻ được đọc như một khối (không bấm được bên trong); không có thì đọc lần lượt chữ bên trong.
   * Bắt buộc khi `onPress`.
   */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Báo cho trình đọc màn hình khi nội dung đổi (VD số điểm sau khi đổi quà). */
  live?: boolean;
  /** Đệm trong 18×20 (mặc định). `false`: không đệm, phần con tự lo (vé ở Chi tiết voucher). */
  padded?: boolean;
  /** Nội dung thêm, nằm dưới phần nhãn và số (hoặc là toàn bộ nội dung khi không truyền các prop trên). */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Kiểu cho khung nội dung bên trong (khoảng cách, đệm). */
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Thẻ tím nổi bật `.hero` v3.2 (RECIPE32 "Giữ thẻ tím"): dải màu 140° `gradient.hero`, bo 24, bóng `shadow.hero`, chữ trắng.
 * Nhãn t-label và chữ phụ t-sub màu `onHero`; nút trên thẻ là nút trắng (`onHero`). Tối đa một thẻ mỗi màn.
 *
 * Ví dụ (V32-DiemThuong): `<Hero label="Điểm của bạn" valueText="1.240" unit="điểm" object="coins" progress={0.6} sub="Còn 260 điểm…" />`.
 */
export function Hero({
  label,
  valueText,
  unit,
  value,
  sub,
  compactText = false,
  object,
  objectSize = 'card',
  progress,
  action,
  onPress,
  accessibilityRole = 'button',
  accessibilityLabel,
  accessibilityHint,
  live,
  padded = true,
  children,
  style,
  contentStyle,
  testID,
}: HeroProps) {
  const ring = useFocusRing();
  const reduced = useReducedMotion();
  const hasProgress = typeof progress === 'number';
  const hasHead = !!(label || valueText || value || object);
  const pct = hasProgress ? Math.max(0, Math.min(1, progress)) * 100 : 0;

  const head = hasHead ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {label ? (
          compactText ? (
            <T variant="sub" weight={600} lineHeight={HERO_COMPACT_LINE} color={colors.onHero}>
              {label}
            </T>
          ) : (
            <T variant="label" color={colors.onHero}>
              {label}
            </T>
          )
        ) : null}
        {value ??
          (valueText ? (
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <T variant="hero" color={colors.white} tabular numberOfLines={1} style={{ flexShrink: 1 }}>
                {valueText}
              </T>
              {unit ? (
                <T variant="screen" color={colors.white} numberOfLines={1}>
                  {unit}
                </T>
              ) : null}
            </View>
          ) : null)}
        {sub && !hasProgress ? (
          <T variant="sub" lineHeight={compactText ? HERO_COMPACT_LINE : undefined} color={colors.onHero}>
            {sub}
          </T>
        ) : null}
      </View>
      {object ? <Object3D name={object} size={objectSize} /> : null}
    </View>
  ) : null;

  const progressBlock = hasProgress ? (
    <View style={{ gap: space[2] }}>
      <View
        accessible={false}
        aria-hidden
        style={{ height: 8, borderRadius: 4, backgroundColor: colors.onPrimaryTrack, overflow: 'hidden' }}
      >
        <View style={{ height: 8, width: `${pct}%`, borderRadius: 4, backgroundColor: colors.white }} />
      </View>
      {sub ? (
        <T variant="sub" lineHeight={compactText ? HERO_COMPACT_LINE : undefined} color={colors.onHero}>
          {sub}
        </T>
      ) : null}
    </View>
  ) : null;

  const body = (
    <>
      <GradientFill spec={gradient.hero} />
      <View
        style={[
          padded ? { paddingVertical: 18, paddingHorizontal: space[5] } : null,
          { gap: 14 },
          contentStyle,
        ]}
      >
        {head}
        {progressBlock}
        {children}
        {action ? (
          <Button
            label={action.label}
            variant="onHero"
            size="sm"
            block={false}
            onPress={action.onPress}
            accessibilityLabel={action.accessibilityLabel}
          />
        ) : null}
      </View>
    </>
  );

  const box: ViewStyle = {
    position: 'relative',
    borderRadius: radius.feature,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    boxShadow: shadow.hero,
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        onFocus={ring.onFocus}
        onBlur={ring.onBlur}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityLiveRegion={live ? 'polite' : undefined}
        testID={testID}
        style={({ pressed }) => [box, pressFeedback(pressed, 'row', reduced), focusRingStyle(ring.visible, true, shadow.hero), style]}
      >
        {body}
      </Pressable>
    );
  }
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityLiveRegion={live ? 'polite' : undefined}
      testID={testID}
      style={[box, style]}
    >
      {body}
    </View>
  );
}
