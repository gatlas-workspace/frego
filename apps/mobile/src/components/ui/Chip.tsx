import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { Icon } from './Icon';
import { T } from './Text';
import { chip, colors, iconSize } from '@/theme/tokens';

/**
 * Tông chip trạng thái v3.2 (`.chip` + `c-*` trong V32-ThanhPhan):
 * - `good` `c-good`: "Rẻ nhất", "Đã liên kết" (6,8:1).
 * - `deal` `c-deal`: số tiền giảm, quán tặng.
 * - `brand` `c-brand`: "Quà chào mừng", Frego tặng.
 * - `neu` `c-neu`: "Còn 3 ngày", HSD.
 * Tên v3: `tint` (= `brand`), `neutral` (= `neu`); `outline`, `solid`, `dark` không có trên bảng v3.2.
 */
export type ChipTone =
  | 'good'
  | 'deal'
  | 'brand'
  | 'neu'
  /** @deprecated Dùng `brand` (`c-brand`); vẽ như `brand`. */
  | 'tint'
  /** @deprecated Dùng `neu` (`c-neu`); vẽ như `neu`. */
  | 'neutral'
  /** @deprecated Không có trên bảng v3.2 (nhãn "Tài trợ" viền). */
  | 'outline'
  /** @deprecated Không có trên bảng v3.2. */
  | 'solid'
  /** @deprecated Không có trên bảng v3.2. */
  | 'dark';

export interface ChipProps {
  /** Chữ, VD "Rẻ nhất", "−20.000đ" (tiền đã qua `formatDiscount`/`formatVnd`). */
  text: string;
  /** Tông (xem `ChipTone`). Mặc định `deal`. */
  tone?: ChipTone;
  /** Cỡ: `md` cao 28 (mặc định), `sm` cao 24 (chip trong thẻ, trên thân vé). Chữ luôn `t-label` 12/16/600. */
  size?: 'sm' | 'md';
  /** Icon 16 nét 2 đứng trước chữ (VD `check` cho "Đã liên kết"). */
  icon?: IconName;
  /** Bo góc 6 thay vì tròn (nhãn "Tài trợ" của v3). */
  square?: boolean;
  /** Kiểu cho khung ngoài (lề, alignSelf). Chip luôn ôm vừa chữ, kể cả trong cột. */
  style?: StyleProp<ViewStyle>;
}

const TONES: Record<ChipTone, { bg: string; fg: string; border?: string }> = {
  good: { bg: chip.tone.good.backgroundColor, fg: chip.tone.good.color },
  deal: { bg: chip.tone.deal.backgroundColor, fg: chip.tone.deal.color },
  brand: { bg: chip.tone.brand.backgroundColor, fg: chip.tone.brand.color },
  neu: { bg: chip.tone.neu.backgroundColor, fg: chip.tone.neu.color },
  tint: { bg: chip.tone.brand.backgroundColor, fg: chip.tone.brand.color },
  neutral: { bg: chip.tone.neu.backgroundColor, fg: chip.tone.neu.color },
  outline: { bg: 'transparent', fg: colors.ink2, border: colors.dash },
  solid: { bg: colors.primary, fg: colors.white },
  dark: { bg: colors.ink, fg: colors.white },
};

/** Chip trạng thái `.chip` (không bấm được): cao 28 (24 trong thẻ), bo 14, chữ 12/16/600, số đều độ rộng. */
export function Chip({ text, tone = 'deal', size = 'md', icon, square, style }: ChipProps) {
  const t = TONES[tone];
  const sm = size === 'sm';
  return (
    <View style={[{ flexDirection: 'row' }, style]}>
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: chip.gap,
            minHeight: sm ? chip.heightSm : chip.height,
            borderRadius: square ? 6 : chip.radius,
            paddingHorizontal: sm ? chip.paddingHorizontalSm : chip.paddingHorizontal,
            backgroundColor: t.bg,
          },
          t.border ? { borderWidth: 1, borderColor: t.border } : null,
        ]}
      >
        {icon ? <Icon name={icon} size={iconSize.sm} color={t.fg} /> : null}
        <T variant="label" color={t.fg} numberOfLines={1} tabular>
          {text}
        </T>
      </View>
    </View>
  );
}
