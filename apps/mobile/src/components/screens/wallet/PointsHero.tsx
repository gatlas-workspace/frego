import { Hero } from '@/components/ui/Hero';

export interface PointsHeroProps {
  pointsText: string;
  /** 0–1: tiến độ tới quà đắt nhất. */
  progress: number;
  progressText: string;
}

/**
 * Thẻ tím "Điểm của bạn" (V32-DiemThuong DT-3): nhãn t-label, số điểm t-hero, vật 3D đồng xu, thanh tiến độ trắng, chữ phụ t-sub.
 * Bọc `Hero` v3.2; giữ API cũ.
 */
export function PointsHero({ pointsText, progress, progressText }: PointsHeroProps) {
  return (
    <Hero
      label="Điểm của bạn"
      valueText={pointsText}
      unit="điểm"
      object="coins"
      progress={progress}
      sub={progressText || undefined}
      accessibilityLabel={`Điểm của bạn: ${pointsText} điểm. ${progressText}`}
      live
    />
  );
}
