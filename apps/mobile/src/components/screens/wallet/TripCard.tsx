import { View } from 'react-native';
import { POINTS_RULES, PROVIDER_ORDER, type TripHistoryItem } from '@frego/core';
import { BrandLogo, Button, Chip, Price, T, VehicleTile, type ChipTone } from '@/components/ui';
import { colors, elevation, radius, shadow } from '@/theme/tokens';

const CHIP_TONE: Record<TripHistoryItem['status'], ChipTone> = {
  pending: 'deal',
  viewed: 'neu',
  opened: 'neu',
  reported: 'brand',
};

/** Vị trí 3 logo hãng trong ô "chỉ xem giá" (bảng V32-LichSu `.ls-lg`). */
const LOGO_SPOTS = [
  { left: 5, top: 6 },
  { left: 28, top: 6 },
  { left: 16, top: 26 },
] as const;

/** Ô 64×62 của lần chỉ xem giá: ô trắng lùi (6,6) như ô xe, ba logo hãng 24 đã so. Trang trí. */
function ComparedTile() {
  return (
    <View accessible={false} aria-hidden style={{ width: 64, height: 62 }}>
      <View
        style={{
          position: 'absolute',
          left: 6,
          top: 6,
          right: 0,
          bottom: 0,
          borderRadius: radius.row,
          ...elevation.e0,
          boxShadow: shadow.vtile,
        }}
      >
        {PROVIDER_ORDER.slice(0, 3).map((p, i) => (
          <View key={p} style={{ position: 'absolute', ...LOGO_SPOTS[i] }}>
            <BrandLogo kind={p} size={24} radius={8} frame="badge" />
          </View>
        ))}
      </View>
    </View>
  );
}

export interface TripCardProps {
  trip: TripHistoryItem;
  /** Bấm "Báo giá thật" (chỉ chuyến chưa báo giá). */
  onReport?: () => void;
  /** Hàng đầu trong nhóm (không kẻ vạch phía trên). */
  first?: boolean;
}

/**
 * Một chuyến trong Lịch sử so giá (V32-LichSu; các chuyến cùng ngày chung một khung `.e0`, kẻ vạch giữa):
 * ô xe 3D có logo hãng (hoặc ba logo khi chỉ xem giá) · giờ + chip trạng thái · tuyến t-card · dòng hãng, mã;
 * chân thẻ: chip số giảm, chip điểm (kèm kết quả báo một chạm), nhãn giá + giá ("~" khi ước tính); chuyến chưa báo giá có nút "Báo giá thật".
 */
export function TripCard({ trip: t, onReport, first }: TripCardProps) {
  const pending = t.status === 'pending';
  const points = t.status === 'reported' && t.pointsText ? [t.pointsText, t.quickReportText].filter(Boolean).join(' · ') : null;
  const hasFoot = t.price !== null;
  return (
    <View
      accessible={!pending}
      accessibilityLabel={t.a11yLabel}
      style={{ paddingVertical: 14, paddingRight: 14, paddingLeft: 12, gap: 10, borderTopWidth: first ? 0 : 1, borderTopColor: colors.line }}
    >
      <View accessible={pending} accessibilityLabel={pending ? t.a11yLabel : undefined} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        {t.providerId && t.vehicleClass ? (
          <View accessible={false} aria-hidden>
            <VehicleTile brand={t.providerId} kind={t.vehicleClass} />
          </View>
        ) : (
          <ComparedTile />
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <T variant="label" color={colors.muted} tabular>
              {t.time}
            </T>
            <Chip text={t.chip} tone={CHIP_TONE[t.status]} size="sm" />
          </View>
          <T variant="card" accessibilityRole="header">
            {t.title}
          </T>
          <T variant="sub">{t.lineShort}</T>
        </View>
      </View>
      {hasFoot ? (
        <View
          style={{
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: colors.line,
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {t.discountText ? <Chip text={t.discountText} tone="good" size="sm" /> : null}
            {points ? <Chip text={points} tone="brand" size="sm" /> : null}
          </View>
          <View style={{ flexShrink: 0, alignItems: 'flex-end' }}>
            <T variant="label" color={colors.ink2}>
              {t.priceLabel}
            </T>
            <Price amount={t.price!} approx={t.approx} size="row" />
          </View>
        </View>
      ) : null}
      {pending && onReport ? (
        <Button
          label="Báo giá thật"
          badge={`+${POINTS_RULES.tap} điểm`}
          badgeTone="solid"
          variant="secondary"
          size="md"
          onPress={onReport}
          accessibilityLabel={`Báo giá thật chuyến ${t.title}, được cộng ${POINTS_RULES.tap} điểm`}
        />
      ) : null}
    </View>
  );
}
