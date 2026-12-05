// Ghim cố định giữa màn chọn trên bản đồ (V32-ChonTrenBanDo, V32-ChonDiemDonBanDo): "ghim cuống vé" 64×60 bo 18,
// dải tím cuống vé 165°, viền trắng 3, vật 3D ghim 40, đuôi tam giác trắng. Chọn điểm đón: thêm chấm vị trí dưới đuôi.
// Chuyển động (GUIDE: không lặp vô hạn): rơi vào chỗ một lần khi mở màn (`.drop`); nhấc/hạ 180ms khi kéo bản đồ;
// chọn điểm đón: mỗi lần thả ghim, sóng xanh lan 2 nhịp rồi dừng (`.cd-wave`). Giảm chuyển động: không rơi, không sóng,
// nhấc/hạ tức thì.
import { useEffect, useRef } from 'react';
import { Animated, Platform, View } from 'react-native';
import { GradientFill, Object3D, type GradientSpec } from '@/components/ui';
import { easeOut, isReducedMotion } from '@/components/motion';
import { colors, gradient, motion, shadow } from '@/theme/tokens';
import { Drop, Wave } from './markers';

const NATIVE = Platform.OS !== 'web';
/** Ghim nhấc lên khi kéo bản đồ. */
const LIFT = 14;
/** `.cd-wave`: chờ ghim rơi xong (500ms) rồi mới lan sóng. */
const WAVE_DELAY = 500;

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
  const lift = useRef(new Animated.Value(lifted ? 1 : 0)).current;
  useEffect(() => {
    if (isReducedMotion()) {
      lift.setValue(lifted ? 1 : 0);
      return;
    }
    const a = Animated.timing(lift, { toValue: lifted ? 1 : 0, duration: motion.fast, easing: easeOut, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [lifted, lift]);

  return (
    <Drop
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ position: 'absolute', left: '50%', top: '50%', width: 64, height: 80, marginLeft: -TIP.x, marginTop: -TIP.y }}
    >
      {pickup && !lifted ? (
        <>
          {/* Gắn lại mỗi lần thả ghim (khối này ẩn khi đang kéo) → sóng chạy đúng một lượt 2 nhịp. */}
          <Wave size={20} color={colors.pickupDot} from={0.45} scaleTo={3} delay={WAVE_DELAY} style={{ left: 22, top: 62 }} />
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
        </>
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
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 64,
          height: 72,
          transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -LIFT] }) }],
        }}
      >
        {/* Bóng ở lớp ngoài, cắt góc ở lớp trong (iOS: overflow hidden cắt mất bóng). Kéo bản đồ: bóng xa, nhạt hơn. */}
        <View style={{ width: 64, height: 60, borderRadius: 18, boxShadow: lifted ? shadow.pickPinLifted : shadow.pickPin }}>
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
            }}
          >
            <GradientFill spec={gradient.stubBrand as GradientSpec} />
            <Object3D name="pin" size="row" />
          </View>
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
      </Animated.View>
    </Drop>
  );
}
