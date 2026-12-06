import { View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { brand, MINUS } from '@frego/core';
import { DashLine, GradientFill, Object3D, OBJECT3D_SIZE, Price, T, type TicketTone } from '@/components/ui';
import { colors, elevation, gradient, radius, shadow, space, ticket } from '@/theme/tokens';

/**
 * Chữ "Fre" + "go" không kèm biểu tượng (V32-ChaoMung trên thẻ tím, V32-QuyenRiengTu trên nền trắng).
 * Bảng không vẽ ô logo nên không dùng `Wordmark` (có `BrandLogo`) của thư viện.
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

/** Chữ số tiền trên cuống vé mini `.cm-mt-stub` (15/20, 800; chữ "đ" 12 giữ theo `Price`). */
const MINI_STUB_TEXT = { fontSize: 15, lineHeight: 20, letterSpacing: -0.2 } as const;
/** Khung vé mini `.cm-mt`: rộng 206, cao tối thiểu 50, cuống 86. */
const MINI = { width: 206, minHeight: 50, stub: 86 } as const;
/**
 * Quầng sáng sau hộp quà: 144, `radial-gradient(circle at 50% 50%, trắng .26 → .08 ở 52% → trong suốt ở 70%)`.
 * CSS không ghi cỡ nên vòng tròn lấy `farthest-corner`: bán kính = nửa cạnh × √2 (≈ 102), không phải nửa cạnh (72);
 * lấy 72 thì quầng co còn ~50 và bị hộp quà 112 che gần hết.
 */
const GLOW = 144;
const GLOW_R = (GLOW / 2) * Math.SQRT2;

/**
 * Vé mini trên thẻ tím Chào mừng (`.cm-mt`): cuống 86 dải màu (`stub-deal` / `stub-brand`) + nét đứt ngăn (DashLine,
 * vì Android không vẽ `border-right: dashed`), thân trắng hai dòng. Trang trí.
 */
function MiniTicket({ tone, amount, percent, title, sub }: { tone: TicketTone; amount?: number; percent?: number; title: string; sub: string }) {
  const look = ticket[tone];
  return (
    <View
      style={{
        flexDirection: 'row',
        width: MINI.width,
        minHeight: MINI.minHeight,
        borderRadius: radius.chip,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        boxShadow: shadow.miniTicket,
      }}
    >
      <View style={{ width: MINI.stub, alignItems: 'center', justifyContent: 'center' }}>
        <GradientFill spec={tone === 'deal' ? gradient.stubDeal : gradient.stubBrand} />
        {amount != null ? (
          <Price amount={amount} discount size="row" color={look.color} style={MINI_STUB_TEXT} />
        ) : (
          <T weight={800} size={MINI_STUB_TEXT.fontSize} lineHeight={MINI_STUB_TEXT.lineHeight} color={look.color} tabular>
            {`${MINUS}${percent}%`}
          </T>
        )}
      </View>
      <DashLine color={look.dashColor} thickness={ticket.dashWidth} />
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
 * Hình minh hoạ trên thẻ tím V32-ChaoMung: hộp quà 3D 112 trong quầng sáng trắng mờ, thẻ `.e1` "Sau voucher 11.000đ · Be xe máy",
 * ba vé mini (quán tặng riêng, mã chào mừng, Green SM tự giảm). Số liệu là ví dụ minh hoạ của bảng, ẩn với trình đọc màn hình.
 */
export function WelcomeArt() {
  return (
    <View aria-hidden accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: 'relative', height: 176 }}>
      <View style={{ position: 'absolute', left: -6, top: -18, width: GLOW, height: GLOW, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={GLOW} height={GLOW} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
          <Defs>
            <RadialGradient id="cm-glow" cx={GLOW / 2} cy={GLOW / 2} r={GLOW_R} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.white} stopOpacity={0.26} />
              <Stop offset="0.52" stopColor={colors.white} stopOpacity={0.08} />
              <Stop offset="0.7" stopColor={colors.white} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={GLOW} height={GLOW} fill="url(#cm-glow)" />
        </Svg>
        <Object3D name="gift" size={OBJECT3D_SIZE.hero} />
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
        <Price amount={11000} size="row" numberOfLines={1} />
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
