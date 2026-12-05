import { View } from 'react-native';
import type { PublicCodeDetailView } from '@frego/core';
import { BrandLogo, Code, Hero, HeroChip, HeroPerforation, InfoNote, Object3D, T } from '@/components/ui';
import { colors, radius, space } from '@/theme/tokens';
import { GoodNote } from './StatusRow';

/** Lớp trắng mờ 12% trong ô mã trên thẻ tím. */
const CODE_TINT = 0.12;

/**
 * Thẻ tím của Chi tiết mã công khai (V32-ChiTietMa): logo hãng 44 viền trắng · tên hãng + chip "Mã công khai" · vật phiếu 56;
 * tiêu đề mã t-sec; ô xanh "Hợp với bạn…" (hoặc ô cam "Cần thẻ…"); đường xé; ô mã viền đứt trắng, mã t-code trắng.
 */
export function PublicCodeHero({ detail: d }: { detail: PublicCodeDetailView }) {
  const c = d.code;
  return (
    <Hero padded={false} contentStyle={{ gap: 0 }}>
      <View style={{ paddingTop: space[5], paddingHorizontal: space[5], paddingBottom: 14, gap: space[3] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <BrandLogo kind={c.providerId} size={44} radius={radius.small} frame="badge" />
          <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
            <T variant="card" color={colors.white}>
              {d.providerName}
            </T>
            <HeroChip text="Mã công khai" />
          </View>
          <Object3D name="coupon" size="card" style={{ marginVertical: -6, marginRight: -4 }} />
        </View>
        <T variant="sec" color={colors.white} accessibilityRole="header">
          {c.title}
        </T>
        {d.fitText ? <GoodNote text={d.fitText} /> : null}
        {d.missingText ? <InfoNote tone="deal" icon="card" text={d.missingText} /> : null}
      </View>
      <HeroPerforation />
      <View style={{ paddingTop: space[2], paddingHorizontal: space[5], paddingBottom: space[5] }}>
        <View
          style={{
            paddingVertical: 10,
            paddingHorizontal: space[2],
            borderRadius: radius.row,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: colors.onHero,
            overflow: 'hidden',
          }}
        >
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: colors.white, opacity: CODE_TINT }}
          />
          <Code code={c.code} color={colors.white} />
        </View>
      </View>
    </Hero>
  );
}
