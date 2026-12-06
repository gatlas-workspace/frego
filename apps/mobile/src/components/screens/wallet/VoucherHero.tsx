import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { formatVndSpoken, MINUS, placeObject3D, type CategoryKey, type ProviderId, type VehicleClass } from '@frego/core';
import { Chip, Icon, T } from '@/components/ui';
import { Code } from '@/components/ui/Code';
import { Hero, HeroChip, HeroPerforation } from '@/components/ui/Hero';
import { Object3D } from '@/components/ui/Object3D';
import { Price } from '@/components/ui/Price';
import { focusRingStyle, pressFeedback, useFocusRing } from '@/components/ui/Button';
import { Pop, useReducedMotion } from '@/components/motion';
import { copyText } from '@/components/screens/flow/openProviderApp';
import { haptics } from '@/lib/haptics';
import { button, chip, colors, iconSize, price, priceWeight, radius, space, typeScale } from '@/theme/tokens';

export interface VoucherHeroProps {
  businessName: string;
  businessAddress: string;
  category: CategoryKey | 'frego';
  sponsor: boolean;
  amountText: string;
  /** Đọc cho trình đọc màn hình (bảng V32-ChiTietVoucher không vẽ loại xe trên thẻ; màn ghi ở phần hướng dẫn) */
  serviceText: string;
  /** Hạn dùng: "HSD 31/12/2026" (chip trắng mờ). Dữ liệu cũ "Còn 3 ngày" vẫn nhận (chip cam). */
  expiresText: string;
  /** Giữ để tương thích; bảng v3.2 không vẽ ô xe trên thẻ tím. */
  providerId: ProviderId;
  /** Giữ để tương thích; bảng v3.2 không vẽ ô xe trên thẻ tím. */
  vehicleClass: VehicleClass;
  code: string;
  /* ── v3.2 (tuỳ chọn) ── */
  /** Số tiền giảm (đ) cho `<Price size="mid">`; không có thì hiện `amountText`. */
  amount?: number;
  /** Đếm ngày (`VoucherDetailView.endsText`), VD "Còn 26 ngày": chip cam cạnh chip HSD. */
  endsText?: string;
  /** Màu hai khuyết của đường xé = màu nền phía sau (mặc định `bg`). */
  notchColor?: string;
}

/** Ô nền vật 3D trên thẻ tím (V32-ChiTietVoucher: 68, bo 20, vật 56). */
const OBJECT_BOX = 68;
/** Nút Chép trên thẻ tím (V32-ChiTietVoucher `.cv-cbtn`: rộng tối thiểu 112, cao 48, bo 14). */
const COPY_BTN = { minWidth: 112, height: button.height, radius: radius.buttonSm } as const;

/**
 * Vé voucher tặng riêng trên thẻ tím `.hero` (V32-ChiTietVoucher): vật ngành trong ô cam · chip nguồn · tên quán t-screen ·
 * địa chỉ t-sub; số tiền p-mid + "Giảm cho chuyến này" và chip hạn; đường xé có hai khuyết; mã t-code + nút Chép trắng.
 * Bọc `Hero` v3.2; giữ API cũ.
 */
export function VoucherHero({
  businessName,
  businessAddress,
  category,
  sponsor,
  amountText,
  serviceText,
  expiresText,
  code,
  amount,
  endsText,
  notchColor = colors.bg,
}: VoucherHeroProps) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const object = category === 'frego' ? 'gift' : placeObject3D(category);
  const isCountdown = !endsText && !/^HSD/.test(expiresText);
  const deadline = endsText ?? (isCountdown ? expiresText : null);
  const hsd = isCountdown ? null : expiresText;
  const spokenAmount = typeof amount === 'number' ? `giảm ${formatVndSpoken(Math.abs(amount))}` : amountText.replace(MINUS, 'giảm ');

  return (
    <Hero padded={false} contentStyle={{ gap: 0 }}>
      <View style={{ paddingTop: space[5], paddingHorizontal: space[5], paddingBottom: 14, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View
            accessible={false}
            aria-hidden
            style={{
              width: OBJECT_BOX,
              height: OBJECT_BOX,
              borderRadius: radius.panel,
              backgroundColor: sponsor ? chip.tone.deal.backgroundColor : chip.tone.brand.backgroundColor,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Object3D name={object} size="card" />
          </View>
          <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
            <HeroChip text={sponsor ? 'Tài trợ' : 'Frego'} />
            <T variant="screen" color={colors.white} accessibilityRole="header">
              {businessName}
            </T>
            {businessAddress ? (
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
                <View style={{ marginTop: 2 }}>
                  <Icon name="pin" size={iconSize.sm} color={colors.onHero} />
                </View>
                <T variant="sub" color={colors.onHero} style={{ flex: 1, minWidth: 0 }}>
                  {businessAddress}
                </T>
              </View>
            ) : null}
          </View>
        </View>
        <View
          accessible
          accessibilityLabel={[spokenAmount, `cho chuyến ${serviceText}`, deadline, hsd?.replace('HSD', 'hạn dùng')].filter(Boolean).join(', ')}
          style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space[3] }}
        >
          <View style={{ flexShrink: 1, minWidth: 0 }}>
            {typeof amount === 'number' ? (
              <Price amount={amount} discount size="mid" color={colors.white} numberOfLines={1} />
            ) : (
              <T
                weight={priceWeight.amount}
                size={price.mid.fontSize}
                lineHeight={price.mid.lineHeight}
                color={colors.white}
                tabular
                numberOfLines={1}
                style={{ letterSpacing: price.mid.letterSpacing }}
              >
                {amountText}
              </T>
            )}
            <T variant="sub" weight={600} color={colors.onHero}>
              Giảm cho chuyến này
            </T>
          </View>
          <View style={{ flexShrink: 0, alignItems: 'flex-end', gap: 6, paddingBottom: 2 }}>
            {deadline ? <Chip text={deadline} tone="deal" /> : null}
            {hsd ? <HeroChip text={hsd} /> : null}
          </View>
        </View>
      </View>
      <HeroPerforation notchColor={notchColor} />
      <View style={{ paddingTop: space[2], paddingHorizontal: space[5], paddingBottom: space[5], flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="label" color={colors.onHero}>
            Mã riêng của bạn · dùng 1 lần
          </T>
          <Code code={code} color={colors.white} align="left" />
        </View>
        <Pressable
          onPress={async () => {
            const ok = await copyText(code);
            if (ok) haptics.success();
            setCopied(ok);
          }}
          onFocus={ring.onFocus}
          onBlur={ring.onBlur}
          accessibilityRole="button"
          accessibilityLabel={copied ? `Đã chép mã ${code}` : `Chép mã ${code}`}
          style={({ pressed }) => [
            {
              flexShrink: 0,
              minWidth: COPY_BTN.minWidth,
              minHeight: COPY_BTN.height,
              paddingHorizontal: 14,
              borderRadius: COPY_BTN.radius,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: copied ? chip.tone.good.backgroundColor : pressed ? colors.primarySoft : button.onHero.backgroundColor,
            },
            pressFeedback(pressed, 'button', reduced),
            focusRingStyle(ring.visible, true),
          ]}
        >
          {copied ? (
            <Pop trigger={copied}>
              <Icon name="check" size={iconSize.sm} color={chip.tone.good.color} />
            </Pop>
          ) : (
            <Icon name="copy" size={iconSize.sm} color={button.onHero.color} />
          )}
          <T variant="buttonSm" lineHeight={typeScale.meta.lineHeight} color={copied ? chip.tone.good.color : button.onHero.color}>
            {copied ? 'Đã chép' : 'Chép'}
          </T>
        </Pressable>
      </View>
      <T variant="sub" color={colors.onHero} accessibilityLiveRegion="polite" style={{ paddingHorizontal: space[5], paddingBottom: copied === false ? 14 : 0 }}>
        {copied === false ? 'Chưa chép được. Giữ ngón tay lên mã để chọn và chép.' : ''}
      </T>
    </Hero>
  );
}
