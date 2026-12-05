import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ProviderId } from '@frego/core';
import { useReducedMotion } from '@/components/motion';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';
import { BrandLogo } from './BrandLogo';
import { focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { T } from './Text';

export interface CodeCardProps {
  /** Logo hãng (design `logo`): grab | be | gsm | none. */
  logo?: ProviderId | 'none';
  /** Dòng hãng (design `brandLine`), VD "Grab · mã công khai": t-sub cạnh mã. */
  brandLine: string;
  /** Mã (design `code`); rỗng thì ẩn (ưu đãi tự áp), khi đó `title` là dòng chính. */
  code?: string;
  /** Mô tả ưu đãi (design `title`), VD "Giảm 15.000đ, chuyến từ 50.000đ · thẻ VPBank của bạn". */
  title: string;
  /** Chip xanh `good` (design `ok`; `PublicCodeCardView.okText`). */
  okText?: string;
  /** Chip cam `deal` (design `warn`; `warnText`). */
  warnText?: string;
  /** Chip xám `neu` (design `plain`, `plain2`; `plainText`, `plainText2`). */
  plainText?: string;
  plainText2?: string;
  /**
   * Dòng nguồn (design `meta`; `metaText`), VD "Nguồn: grab.com · kiểm tra 2 giờ trước".
   * v3.2 (V32-ViVoucher): hàng bấm được không hiện dòng này (nguồn ở màn Chi tiết mã), chỉ đọc trong nhãn;
   * thẻ không bấm được (ưu đãi tự áp) vẫn hiện.
   */
  metaText: string;
  /**
   * Chữ hành động (design `cta`), VD "Chi tiết ›".
   * v3.2: thay bằng mũi tên 20 bên phải; chữ chỉ còn trong nhãn đọc.
   */
  cta?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Cỡ logo hãng trong hàng mã công khai (V32-ViVoucher: 40, bo 12, viền 1 `line`). */
const LOGO = { size: 40, radius: 12 } as const;

/**
 * UiCodeCard v3.2: hàng mã công khai `.e0` (V32-ViVoucher tab "Công khai"): logo hãng 40 · mã t-card + hãng t-sub ·
 * điều kiện t-sub · chip độ tin · mũi tên 20. Hàng bấm được co .985 khi nhấn.
 * Dùng `<CodeCard {...publicCode} cta="Chi tiết ›" onPress={…} />`.
 */
export function CodeCard({
  logo = 'grab',
  brandLine,
  code,
  title,
  okText,
  warnText,
  plainText,
  plainText2,
  metaText,
  cta,
  onPress,
  style,
}: CodeCardProps) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const hasTags = !!(okText || warnText || plainText || plainText2);

  const body = (
    <>
      {logo !== 'none' ? (
        <BrandLogo
          kind={logo}
          size={LOGO.size}
          radius={LOGO.radius}
          style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.line }}
        />
      ) : null}
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: space[2] }}>
          <T variant="card" tabular={!!code} style={code ? { letterSpacing: 0.4 } : null}>
            {code || title}
          </T>
          <T variant="sub">{brandLine}</T>
        </View>
        {code ? <T variant="sub">{title}</T> : null}
        {hasTags ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {okText ? <Chip text={okText} tone="good" size="sm" /> : null}
            {warnText ? <Chip text={warnText} tone="deal" size="sm" /> : null}
            {plainText ? <Chip text={plainText} tone="neu" size="sm" /> : null}
            {plainText2 ? <Chip text={plainText2} tone="neu" size="sm" /> : null}
          </View>
        ) : null}
        {!onPress && metaText ? (
          <T variant="sub" color={colors.muted}>
            {metaText}
          </T>
        ) : null}
      </View>
      {onPress ? <Icon name="chev" size={iconSize.md} color={colors.muted} /> : null}
    </>
  );

  const box: ViewStyle = {
    ...elevation.e0,
    minHeight: 76,
    paddingVertical: space[3],
    paddingHorizontal: 14,
    borderRadius: radius.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  };
  if (!onPress) return <View style={[box, style]}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={[code ? `Mã ${code}` : '', brandLine, title, okText, warnText, plainText, plainText2, metaText, cta?.replace(/\s*›$/, '')]
        .filter(Boolean)
        .join(', ')}
      style={({ pressed }) => [box, pressFeedback(pressed, 'row', reduced), focusRingStyle(ring.visible), style]}
    >
      {body}
    </Pressable>
  );
}
