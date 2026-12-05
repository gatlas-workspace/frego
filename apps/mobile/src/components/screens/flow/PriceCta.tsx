import { Button } from '@/components/ui';

export interface PriceCtaProps {
  /** Chữ bên trái, VD "Mở app Be". */
  label: string;
  /** Giá trung bình (đ) hiện "~7.000đ" bên phải; null thì hiện `noPriceText`. */
  approx: number | null;
  /** Chữ bên phải khi chưa có giá, VD "Xem giá trong app". */
  noPriceText?: string;
  onPress: () => void;
  loading?: boolean;
  /** Mặc định: "<label>, khoảng 7.000 đồng". */
  accessibilityLabel?: string;
}

/**
 * Nút tím đặc cao 56 có giá bên phải (V32-SoGia, V32-GanVoucherXe).
 * Nay là lối tắt của `<Button price>` trong thư viện (giữ tên để các màn đang trỏ tới khỏi đổi).
 */
export function PriceCta({ label, approx, noPriceText = 'Xem giá trong app', onPress, loading = false, accessibilityLabel }: PriceCtaProps) {
  return (
    <Button
      label={label}
      price={approx}
      priceFallback={noPriceText}
      onPress={onPress}
      loading={loading}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
