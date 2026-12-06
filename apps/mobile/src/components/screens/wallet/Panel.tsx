import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Card } from '@/components/ui';

export interface PanelProps {
  children?: ReactNode;
  /** Đệm trong (mặc định 16 như bảng). */
  padding?: number;
  gap?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Thẻ nội dung `.e1` bo 20 của các bảng Ví (V32-ChiTietVoucher, V32-ChiTietMa, V32-ViKhach…).
 * Nay là lối tắt của `<Card tone="e1">` trong thư viện (giữ tên để các màn đang trỏ tới khỏi đổi).
 */
export function Panel({ children, padding = 16, gap = 12, accessibilityLabel, style }: PanelProps) {
  return (
    <Card tone="e1" padding={padding} gap={gap} accessibilityLabel={accessibilityLabel} style={style}>
      {children}
    </Card>
  );
}
