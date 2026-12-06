/**
 * Đầu màn phụ của Khám phá (5d `.ds-head`, 5e, 5i `.nt-head`): nút quay lại tròn trắng 44 (`.e1`) + tiêu đề t-screen
 * căn trái, dòng phụ t-sub (5d: `role="status"`). Ghép từ `ScreenHeader` + `BackButton` như các nhóm khác.
 */
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { BackButton, ScreenHeader, T } from '@/components/ui';

export interface ExploreHeaderProps {
  title: string;
  backLabel: string;
  onBack?: () => void;
  sub?: string;
  /** Dòng phụ đọc lại khi đổi (đếm số nơi theo tab). */
  subLive?: boolean;
  /** Tiêu đề dài được xuống tối đa 2 dòng, hàng căn đỉnh, khối chữ đệm trên 8 (`.nt-head` của 5i). Mặc định 1 dòng. */
  wrapTitle?: boolean;
  children?: ReactNode;
}

export function ExploreHeader({ title, backLabel, onBack, sub, subLive, wrapTitle, children }: ExploreHeaderProps) {
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/kham-pha')));
  return (
    <ScreenHeader hideBack align="start" style={{ backgroundColor: 'transparent', borderBottomWidth: 0, paddingBottom: 8, flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: wrapTitle ? 'flex-start' : 'center', gap: 12 }}>
        <BackButton variant="e1" onPress={back} accessibilityLabel={backLabel} />
        <View style={{ flex: 1, minWidth: 0, ...(wrapTitle ? { paddingTop: 8, gap: 2 } : null) }}>
          <T variant="screen" accessibilityRole="header" numberOfLines={wrapTitle ? 2 : 1}>
            {title}
          </T>
          {sub ? (
            <T variant="sub" numberOfLines={1} accessibilityLiveRegion={subLive ? 'polite' : undefined} aria-live={subLive ? 'polite' : undefined}>
              {sub}
            </T>
          ) : null}
        </View>
      </View>
      {children}
    </ScreenHeader>
  );
}
