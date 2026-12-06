import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { Icon } from './Icon';
import { T } from './Text';
import { colors, iconSize, radius, shadow } from '@/theme/tokens';

export type InfoNoteTone = 'tint' | 'neutral' | 'deal' | 'white' | 'good';

export interface InfoNoteProps {
  /** Tông (design `tone`): tint (tím nhạt) · neutral (xám) · deal (cam) · white (thẻ trắng) · good (xanh `goodBg`, chữ `goodInk`: mã hợp lệ, đã lưu). Mặc định tint. */
  tone?: InfoNoteTone;
  /** Icon (design `icon`: pinok, spark, check, clock, bell, link, ticket, info, gift). Mặc định pinok. */
  icon?: IconName;
  /** Dòng đậm phía trên (design `title`). */
  title?: string;
  /** Nội dung (design `text`). Không có title thì chữ đậm 600. */
  text?: string;
  /**
   * Nội dung tuỳ ý thay cho `text`, VD câu có liên kết ở giữa (`<T>… <T onPress accessibilityRole="link">Lịch sử so giá</T></T>`).
   * Khi dùng `children`, nên truyền `accessibilityLabel` nếu khối không có phần tử bấm được bên trong.
   */
  children?: ReactNode;
  /** Nhãn đọc cho cả khối (mặc định = tiêu đề + text). */
  accessibilityLabel?: string;
  /** Đọc lại khi nội dung đổi (`role="status"` của thiết kế), VD "Đã thêm…", "Cảm ơn bạn!…". */
  live?: boolean;
  /**
   * Cỡ: `md` (mặc định) đệm 12/14, bo 16, icon 18, khoảng 10 ·
   * `sm` ô xác nhận gọn `.cm-ok` (V32-ChiTietMa): đệm 10/12, bo 14, icon 16, khoảng 8, chữ 13/20 (`t-sub`).
   */
  size?: 'md' | 'sm';
  /** Cỡ icon riêng (px) thay cỡ theo `size`, VD 20 cho ghi chú `.cd-note` (V32-KhamPhaChiDuongUocTinh). */
  iconPx?: number;
  style?: StyleProp<ViewStyle>;
}

const TONES: Record<InfoNoteTone, { bg: string; icon: string; title: string; text: string }> = {
  tint: { bg: colors.primarySoft, icon: colors.primaryDeep, title: colors.primaryDeep, text: colors.primaryDeep },
  neutral: { bg: colors.surfaceAlt, icon: colors.ink2, title: colors.ink, text: colors.ink2 },
  deal: { bg: colors.deal, icon: colors.dealInk, title: colors.dealInk, text: colors.dealInk },
  white: { bg: colors.surface, icon: colors.primary, title: colors.ink, text: colors.ink2 },
  good: { bg: colors.goodBg, icon: colors.goodInk, title: colors.goodInk, text: colors.goodInk },
};

/** UiInfoNote: khối ghi chú có icon, bo 16. */
export function InfoNote({ tone = 'tint', icon = 'pinok', title, text, children, live, size = 'md', iconPx, accessibilityLabel, style }: InfoNoteProps) {
  const t = TONES[tone];
  const sm = size === 'sm';
  // Có `children` (có thể chứa liên kết) thì không gộp khối thành một phần tử đọc, để liên kết bên trong vẫn bấm được.
  const merged = children == null;
  return (
    <View
      accessible={merged || !!accessibilityLabel}
      accessibilityLiveRegion={live ? 'polite' : undefined}
      role={live ? 'status' : undefined}
      accessibilityLabel={accessibilityLabel ?? (merged ? (title ? `${title}. ${text ?? ''}` : text) : undefined)}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: sm ? 8 : 10,
          paddingVertical: sm ? 10 : 12,
          paddingHorizontal: sm ? 12 : 14,
          borderRadius: sm ? radius.buttonSm : radius.block,
          backgroundColor: t.bg,
        },
        tone === 'white' && { boxShadow: shadow.card },
        style,
      ]}
    >
      {/* Icon ngang dòng chữ đầu (cao 20 ở `sm`, 19 ở `md`): icon càng lớn càng đẩy lên ít. */}
      <View style={{ marginTop: iconPx ? Math.max(0, ((sm ? 20 : 19) - iconPx) / 2) : sm ? 2 : 1 }}>
        <Icon name={icon} size={iconPx ?? (sm ? iconSize.sm : 18)} color={t.icon} strokeWidth={2} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        {title ? (
          <T weight={700} size={14} lineHeight={20} color={t.title}>
            {title}
          </T>
        ) : null}
        {children ?? (
          <T weight={title ? 400 : 600} size={13} lineHeight={sm ? 20 : 19} color={t.text}>
            {text}
          </T>
        )}
      </View>
    </View>
  );
}
