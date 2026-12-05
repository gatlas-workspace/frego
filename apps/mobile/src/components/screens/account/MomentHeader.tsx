import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Object3DKey } from '@frego/core';
import { Object3D, T } from '@/components/ui';
import { Pop, FadeIn } from '@/components/motion';
import { colors } from '@/theme/tokens';

/**
 * Đầu khoảnh khắc sau đăng nhập (V32-QuaChaoMung, V32-XacNhan "Đăng nhập lại"): vật 3D 112 trong quầng tròn 156,
 * tiêu đề display căn giữa (`role="status"`), câu dẫn. Vật bật nhẹ, chữ hiện dần.
 */
export function MomentHeader({
  object,
  tone = 'brand',
  title,
  children,
}: {
  object: Object3DKey;
  /** Màu quầng: `brand` tím nhạt (quà), `good` xanh nhạt (chào trở lại). */
  tone?: 'brand' | 'good';
  title: string;
  /** Câu dẫn t-body màu `ink2` (có thể chứa chữ đậm). */
  children?: ReactNode;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 14, alignSelf: 'stretch' }}>
      <Pop from={0.6} duration={360}>
        <View
          aria-hidden
          style={{
            marginTop: 4,
            width: 156,
            height: 156,
            borderRadius: 78,
            backgroundColor: tone === 'good' ? colors.goodBg : colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Object3D name={object} size="hero" />
        </View>
      </Pop>
      <FadeIn delay={120} style={{ alignSelf: 'stretch' }}>
        <View role="status" accessibilityLiveRegion="polite" style={{ gap: 6 }}>
          <T variant="display" align="center" accessibilityRole="header">
            {title}
          </T>
          {children ? (
            <T variant="body" color={colors.ink2} align="center">
              {children}
            </T>
          ) : null}
        </View>
      </FadeIn>
    </View>
  );
}

/** Chữ đậm màu `ink` trong câu dẫn (số điện thoại đã che), không ngắt dòng giữa số. */
export function Strong({ children }: { children: string }) {
  return (
    <T variant="body" weight={700} color={colors.ink}>
      {children.replace(/ /g, '\u00A0')}
    </T>
  );
}

