import { forwardRef, useState } from 'react';
import { Pressable, TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type ViewStyle } from 'react-native';
import { Icon } from './Icon';
import { colors, fontFamily, radius, shadow } from '@/theme/tokens';

export interface SearchFieldProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  /** Nhãn đọc (bắt buộc vì ô không có nhãn hiện), VD "Điểm đến", "Tìm địa chỉ". */
  accessibilityLabel: string;
  /**
   * Nền: alt (xám #F1F2F8, chữ 16/700 — ô "Bạn muốn đi đâu?" màn Tìm kiếm) ·
   * surface (trắng có bóng thẻ, chữ 16/600) ·
   * outline (`.e0 td-in` của V32-ThemDiaDiem: trắng, viền 1,5 `handle`, không bóng, icon `ink2`, chữ 16/600;
   * khi focus viền `primary` + vòng 3 `primarySoft`).
   */
  tone?: 'alt' | 'surface' | 'outline';
  /** Cỡ chữ: md (16, mặc định) · lg (`.tk31-in` của V32-TimKiem: 18/24 · 700 · −0,01em). */
  size?: 'md' | 'lg';
  /** Bấm nút X xóa (chỉ hiện khi có `value`). */
  onClear?: () => void;
  /** Nhãn nút xóa, mặc định "Xóa" (thiết kế: "Xóa điểm đến"). */
  clearLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Ô tìm kiếm cao 52, icon kính lúp tím, nút X xóa 44×44 (màn Tìm kiếm, Thêm địa điểm). */
export const SearchField = forwardRef<TextInputInstance, SearchFieldProps>(function SearchField(
  { accessibilityLabel, tone = 'alt', size = 'md', onClear, clearLabel = 'Xóa', style, value, onFocus, onBlur, ...input },
  ref,
) {
  const alt = tone === 'alt';
  const outline = tone === 'outline';
  const lg = size === 'lg';
  const canClear = !!onClear && !!value;
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[
        {
          height: 52,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingLeft: 14,
          paddingRight: canClear ? 4 : 14,
          borderRadius: radius.block,
          backgroundColor: alt ? colors.surfaceAlt : colors.surface,
        },
        tone === 'surface' && { boxShadow: shadow.card },
        outline && {
          borderWidth: 1.5,
          borderColor: focused ? colors.primary : colors.handle,
          boxShadow: focused ? `0 0 0 3px ${colors.primarySoft}` : undefined,
        },
        style,
      ]}
    >
      <Icon name="search" size={20} color={outline ? colors.ink2 : colors.primary} strokeWidth={2} />
      <TextInput
        ref={ref}
        {...input}
        value={value}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        accessibilityLabel={accessibilityLabel}
        placeholderTextColor={colors.muted}
        autoComplete={input.autoComplete ?? 'off'}
        style={{
          flex: 1,
          minWidth: 0,
          height: '100%',
          paddingVertical: 0,
          fontFamily: fontFamily[alt || lg ? 700 : 600],
          fontSize: lg ? 18 : 16,
          ...(lg ? { lineHeight: 24, letterSpacing: -0.18 } : null),
          color: colors.ink,
          outlineWidth: 0,
          // Web: bỏ viền focus mặc định của trình duyệt (khung ô nhập đã có trạng thái focus riêng).
          ...({ outlineStyle: 'none' } as object),
        }}
      />
      {canClear ? (
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? colors.track : 'transparent',
          })}
        >
          <Icon name="x" size={20} color={colors.ink2} strokeWidth={2} />
        </Pressable>
      ) : null}
    </View>
  );
});
