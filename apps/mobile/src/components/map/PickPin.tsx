// Ghim cố định giữa màn chọn trên bản đồ (V32-ChonTrenBanDo, V32-ChonDiemDonBanDo): "ghim cuống vé" 64×60 bo 18,
// dải tím cuống vé 165°, viền trắng 3, vật 3D ghim 40, đuôi tam giác trắng. Chọn điểm đón: thêm chấm vị trí dưới đuôi.
import { View } from 'react-native';
import { GradientFill, Object3D, type GradientSpec } from '@/components/ui';
import { colors, gradient, shadow } from '@/theme/tokens';

/** Toạ độ đầu đuôi ghim trong khung 64×80 (trùng tâm bản đồ). */
const TIP = { x: 32, y: 70 } as const;

export interface PickPinProps {
  /** Chọn điểm đón: chấm vị trí 16 dưới đuôi (viền xanh `pickupDot`). */
  pickup?: boolean;
  /** Đang kéo bản đồ: ghim nhấc lên 14, chỉ còn bóng nhỏ dưới chân. */
  lifted?: boolean;
}

/** Trang trí (vị trí được nói bằng chữ ở tấm dưới), không nhận chạm. */
export function PickPin({ pickup, lifted }: PickPinProps) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ position: 'absolute', left: '50%', top: '50%', width: 64, height: 80, transform: [{ translateX: -TIP.x }, { translateY: -TIP.y }] }}
    >
      {pickup && !lifted ? (
        <View
          style={{
            position: 'absolute',
            left: 24,
            top: 64,
            width: 16,
            height: 16,
            borderRadius: 8,
            borderWidth: 4,
            borderColor: colors.pickupDot,
            backgroundColor: colors.white,
            boxShadow: shadow.knob,
          }}
        />
      ) : (
        <View
          style={{
            position: 'absolute',
            left: pickup ? 26 : 27,
            top: pickup ? 68 : 69,
            width: pickup ? 12 : 10,
            height: pickup ? 6 : 5,
            borderRadius: 6,
            backgroundColor: colors.ink,
            opacity: 0.25,
          }}
        />
      )}
      <View style={{ position: 'absolute', left: 0, top: 0, width: 64, height: 72, transform: [{ translateY: lifted ? -14 : 0 }] }}>
        <View
          style={{
            width: 64,
            height: 60,
            borderRadius: 18,
            borderWidth: 3,
            borderColor: colors.white,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: shadow.floatButton,
          }}
        >
          <GradientFill spec={gradient.stubBrand as GradientSpec} />
          <Object3D name="pin" size="row" />
        </View>
        <View
          style={{
            position: 'absolute',
            left: 24,
            top: 57,
            width: 0,
            height: 0,
            borderLeftWidth: 8,
            borderRightWidth: 8,
            borderTopWidth: 12,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderTopColor: colors.white,
          }}
        />
      </View>
    </View>
  );
}
