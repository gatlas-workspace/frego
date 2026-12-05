import { memo } from 'react';
import { View } from 'react-native';
import { formatVndSpoken, type DealView } from '@frego/core';
import { Button, Chip, Object3D, Price, T } from '@/components/ui';
import { categoryBandColor, colors, elevation, radius } from '@/theme/tokens';

export const DEAL_CARD_W = 252;

/**
 * Thẻ quán tài trợ trong hàng cuộn ngang ở Trang chủ (V32-TrangChu, V32-TrangChuKhach):
 * thẻ `.e1` bo 20, dải màu 64 theo ngành quán, vật 3D 56 đè mép dải, chip hạn "Còn N ngày", tên quán, khu,
 * số giảm `p-mid` màu `dealInk`, dịch vụ, nút phụ "Đặt xe". Thẻ không bấm được, chỉ nút "Đặt xe" (không lồng nút).
 * Khách: thêm dòng "Cần đăng nhập để nhận mã của quán".
 */
export const DealCard = memo(function DealCard({
  deal,
  busy,
  guest,
  onPress,
}: {
  deal: DealView;
  busy?: boolean;
  guest?: boolean;
  onPress: (d: DealView) => void;
}) {
  const amount = deal.amount ?? 0;
  return (
    <View style={[elevation.e1, { width: DEAL_CARD_W, height: '100%', borderRadius: radius.panel, overflow: 'hidden' }]}>
      <View style={{ height: 64, backgroundColor: categoryBandColor(deal.category) }}>
        <Object3D name={deal.obj3d ?? deal.category} size="card" style={{ position: 'absolute', left: 14, bottom: -22 }} />
        <Chip text={deal.endsInText} tone="neu" size="sm" style={{ position: 'absolute', right: 12, top: 12, backgroundColor: colors.surface }} />
      </View>
      <View style={{ flex: 1, paddingTop: 28, paddingHorizontal: 14, paddingBottom: 14, gap: 10 }}>
        <View>
          <T variant="card" numberOfLines={1}>
            {deal.brand}
          </T>
          <T variant="sub" numberOfLines={1}>
            {deal.area}
          </T>
        </View>
        <View style={{ marginTop: 'auto', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flexShrink: 1, minWidth: 0 }}>
            {amount > 0 ? <Price amount={amount} discount size="mid" color={colors.dealInk} numberOfLines={1} /> : null}
            <T variant="sub" numberOfLines={1}>
              {deal.serviceText}
            </T>
          </View>
          <Button
            label="Đặt xe"
            variant="secondary"
            size="sm"
            block={false}
            loading={busy}
            disabled={busy}
            onPress={() => onPress(deal)}
            accessibilityLabel={`Đặt xe tới ${deal.brand}, giảm ${formatVndSpoken(amount)}`}
          />
        </View>
        {guest ? (
          <T variant="label" color={colors.muted} numberOfLines={1} style={{ paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.lineSoft, letterSpacing: 0 }}>
            Cần đăng nhập để nhận mã của quán
          </T>
        ) : null}
      </View>
    </View>
  );
});
