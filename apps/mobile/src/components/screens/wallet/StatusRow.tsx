import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Object3DKey } from '@frego/core';
import { Icon, Object3D, T } from '@/components/ui';
import { Celebrate } from '@/components/motion';
import { colors, HIT, iconSize, radius } from '@/theme/tokens';

export interface StatusRowProps {
  text: string;
  /** Liên kết bên phải (VD "Mở Ví"). */
  actionLabel?: string;
  onAction?: () => void;
  /** Vật 3D 40 đầu dòng (V32-DiemThuong: quà). Mặc định `gift`. */
  object?: Object3DKey;
  /** Bắn pháo giấy mỗi khi giá trị này đổi (đổi điểm thành công). */
  celebrate?: unknown;
  style?: StyleProp<ViewStyle>;
}

/** iOS không có vùng đọc lại (live region): đọc thông báo một lần khi chữ đổi. Android/web dùng accessibilityLiveRegion. */
function useAnnounce(text: string) {
  useEffect(() => {
    if (Platform.OS === 'ios' && text) AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}

/**
 * Dòng xác nhận tím nhạt (V32-DiemThuong sau khi đổi điểm): vật 3D 40 · chữ t-sub 600 `primary` · liên kết "Mở Ví" gạch chân.
 * `role="status"`, đọc lại khi xuất hiện; có pháo giấy khi truyền `celebrate`.
 */
export function StatusRow({ text, actionLabel, onAction, object = 'gift', celebrate, style }: StatusRowProps) {
  useAnnounce(text);
  return (
    <View
      role="status"
      accessibilityLiveRegion="polite"
      style={[
        {
          position: 'relative',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingVertical: 8,
          paddingRight: 8,
          paddingLeft: 12,
          minHeight: 64,
          borderRadius: radius.row,
          backgroundColor: colors.primarySoft,
        },
        style,
      ]}
    >
      <Object3D name={object} size="row" />
      <T variant="sub" weight={600} color={colors.primary} style={{ flex: 1, minWidth: 0 }}>
        {text}
      </T>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="link"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => ({
            minHeight: HIT,
            minWidth: HIT,
            paddingHorizontal: 10,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: radius.small,
            backgroundColor: pressed ? colors.onPrimarySoft : 'transparent',
          })}
        >
          <T variant="meta" weight={700} color={colors.primary} style={{ textDecorationLine: 'underline' }}>
            {actionLabel}
          </T>
        </Pressable>
      ) : null}
      {celebrate !== undefined ? <Celebrate trigger={celebrate} origin={{ x: 0, y: 0 }} /> : null}
    </View>
  );
}

/** Ô xác nhận xanh `.cm-ok` (V32-ChiTietMa: "Hợp với bạn…", "Cảm ơn bạn…"): nền `goodBg`, chữ t-sub 600 `goodInk`, dấu tích 16. */
export function GoodNote({ text, live, style }: { text: string; live?: boolean; style?: StyleProp<ViewStyle> }) {
  useAnnounce(live ? text : '');
  return (
    <View
      role={live ? 'status' : undefined}
      accessibilityLiveRegion={live ? 'polite' : undefined}
      style={[
        {
          paddingVertical: 10,
          paddingHorizontal: 12,
          borderRadius: radius.buttonSm,
          backgroundColor: colors.goodBg,
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 8,
        },
        style,
      ]}
    >
      <View style={{ marginTop: 2 }}>
        <Icon name="check" size={iconSize.sm} color={colors.goodInk} />
      </View>
      <T variant="sub" weight={600} color={colors.goodInk} style={{ flex: 1, minWidth: 0 }}>
        {text}
      </T>
    </View>
  );
}

/** Khối trạng thái cao 56 thay cho nút chính sau khi bấm (VD "Đã chép mã, đang mở Grab"): nền `primarySoft`, chữ 16/700 `primary`. */
export function ButtonStatus({ text, icon = 'check' }: { text: string; icon?: 'check' | 'info' }) {
  useAnnounce(text);
  return (
    <View
      role="status"
      accessibilityLiveRegion="polite"
      style={{
        minHeight: 56,
        paddingHorizontal: 16,
        borderRadius: radius.block,
        backgroundColor: colors.primarySoft,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      <Icon name={icon} size={iconSize.md} color={colors.primary} />
      <T weight={700} size={16} lineHeight={22} color={colors.primary} style={{ flexShrink: 1 }}>
        {text}
      </T>
    </View>
  );
}
