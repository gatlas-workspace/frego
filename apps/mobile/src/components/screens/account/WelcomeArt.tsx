import { View } from 'react-native';
import { brand, MINUS } from '@frego/core';
import { GradientFill, Object3D, Price, T } from '@/components/ui';
import { colors, elevation, gradient, radius, shadow, space } from '@/theme/tokens';

/**
 * Chữ "Fre" + "go" không kèm biểu tượng (V32-ChaoMung trên thẻ tím, V32-QuyenRiengTu trên nền trắng).
 * `onHero`: chữ trắng, "go" tím rất nhạt; mặc định: chữ `ink`, "go" tím.
 */
export function TextWordmark({ onHero }: { onHero?: boolean }) {
  const [a, b] = brand.logoParts;
  return (
    <T
      weight={800}
      size={24}
      lineHeight={31}
      color={onHero ? colors.white : colors.ink}
      accessibilityRole="image"
      accessibilityLabel={brand.name}
      style={{ letterSpacing: -0.5 }}
    >
      {a}
      <T weight={800} size={24} lineHeight={31} color={onHero ? colors.primarySoft : colors.primary} style={{ letterSpacing: -0.5 }}>
        {b}
      </T>
    </T>
  );
}

/** Vé mini trên thẻ tím Chào mừng (`.cm-mt`): cuống 86 dải màu + nét đứt, thân trắng hai dòng. Trang trí. */
function MiniTicket({ tone, amount, percent, title, sub }: { tone: 'deal' | 'brand'; amount?: number; percent?: number; title: string; sub: string }) {
  const ink = tone === 'deal' ? colors.dealInk : colors.primaryDeep;
  return (
    <View
      style={{
        flexDirection: 'row',
        width: 206,
        minHeight: 50,
        borderRadius: radius.chip,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        boxShadow: shadow.illoTicket,
      }}
    >
      <View
        style={{
          width: 86,
          alignItems: 'center',
          justifyContent: 'center',
          borderRightWidth: 2,
          borderStyle: 'dashed',
          borderRightColor: tone === 'deal' ? colors.stubDealDash : colors.stubBrandDash,
        }}
      >
        <GradientFill spec={tone === 'deal' ? gradient.stubDeal : gradient.stubBrand} />
        {amount != null ? (
          <Price amount={amount} discount size="row" color={ink} />
        ) : (
          <T weight={800} size={15} lineHeight={20} color={ink} tabular>
            {`${MINUS}${percent}%`}
          </T>
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0, paddingVertical: 7, paddingHorizontal: 10, justifyContent: 'center', gap: 1 }}>
        <T weight={700} size={13} lineHeight={18} numberOfLines={1}>
          {title}
        </T>
        <T variant="label" color={colors.ink2} numberOfLines={1}>
          {sub}
        </T>
      </View>
    </View>
  );
}

/**
 * Hình minh hoạ trên thẻ tím V32-ChaoMung: hộp quà 3D 112 trong quầng sáng, thẻ "Sau voucher 11.000đ · Be xe máy",
 * ba vé mini (quán tặng riêng, FREGO20, Green SM tự giảm). Số liệu là ví dụ minh hoạ của bảng, ẩn với trình đọc màn hình.
 */
export function WelcomeArt() {
  return (
    <View aria-hidden accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'relative', height: 176 }}>
      <View
        style={{
          position: 'absolute',
          left: -6,
          top: -18,
          width: 144,
          height: 144,
          borderRadius: 72,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ position: 'absolute', width: 144, height: 144, borderRadius: 72, backgroundColor: colors.white, opacity: 0.12 }} />
        <Object3D name="gift" size="hero" />
      </View>
      <View
        style={[
          elevation.e1,
          { position: 'absolute', left: 8, bottom: 0, width: 118, paddingTop: 7, paddingBottom: 8, paddingHorizontal: space[3], borderRadius: radius.row },
        ]}
      >
        <T variant="label" color={colors.ink2}>
          Sau voucher
        </T>
        <Price amount={11000} size="row" />
        <T variant="label" color={colors.ink2}>
          Be xe máy
        </T>
      </View>
      <View style={{ position: 'absolute', right: 0, top: 4, gap: space[2] }}>
        <MiniTicket tone="deal" amount={20000} title="Grab ô tô" sub="Quán tặng riêng" />
        <MiniTicket tone="brand" amount={brand.welcomeAmount} title="Be xe máy" sub={`Mã ${brand.welcomeCode}`} />
        <MiniTicket tone="brand" percent={25} title="Green SM" sub="Tự giảm sẵn" />
      </View>
    </View>
  );
}
