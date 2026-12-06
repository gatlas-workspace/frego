import { useEffect, useState } from 'react';
import { Easing } from 'react-native';
import { pointAlong, sliceAlong, type LatLng, type TripRouteLine } from '@frego/core';
import { useReducedMotion } from '@/components/motion';

/** Thời gian avatar chạy hết tuyến (bảng 5k1: 2,4 s; ngoại lệ có chủ ý của nhịp chuyển động v3.2, DECISIONS #20). */
export const TRAVEL_MS = 2400;
/** Nhịp cập nhật tối đa (lần/giây): đủ mượt cho avatar, nhẹ cho `Polyline` gốc (iOS gỡ rồi thêm lại lớp tuyến mỗi lần đổi). */
const TRAVEL_FPS = 30;
/** cubic-bezier(.65,0,.35,1): chậm dần đầu và cuối, như `cdRun0` / `cdLine0` của bảng 5k1. */
const travelEase = Easing.bezier(0.65, 0, 0.35, 1);

export interface TravelProgress {
  /** Tỷ lệ quãng đường của đường đã vẽ (0..1). */
  lineT: number;
  /** Tỷ lệ quãng đường của avatar (0..1). Chạy bình thường thì bằng `lineT`; giảm chuyển động thì 0. */
  avatarT: number;
  /** Đã chạy xong (hoặc giảm chuyển động): hiện nhãn "Đường ước tính". */
  done: boolean;
}

const IDLE: TravelProgress = { lineT: 0, avatarT: 0, done: false };
const REDUCED: TravelProgress = { lineT: 1, avatarT: 0, done: true };

/**
 * Một tiến độ t (0 → 1, 2,4 s, chậm dần đầu và cuối) điều khiển cả đường vẽ dần và avatar chạy (bảng 5k1, câu 8 đổi
 * 06/12/2026): avatar luôn ở đầu đường. Chạy 1 lần mỗi khi `runKey` đổi (tuyến mới); tới đích thì đứng lại, không chạy lại.
 * `runKey` null: chưa có tuyến. Giảm chuyển động: đường vẽ sẵn cả tuyến, avatar đứng ở điểm xuất phát.
 * Chạy bằng requestAnimationFrame trên JS (bản đồ gốc nhận toạ độ mới qua props), giới hạn `TRAVEL_FPS`.
 */
export function useTravel(runKey: string | null): TravelProgress {
  const reduced = useReducedMotion();
  // Tiến độ gắn với khoá tuyến: lần vẽ đầu sau khi đổi tuyến không còn hiện tuyến cũ đã vẽ xong.
  const [p, setP] = useState<TravelProgress & { key: string | null }>({ ...IDLE, key: null });

  useEffect(() => {
    // Hết tuyến (thoát chỉ đường): quên tiến độ, lần sau vào lại cùng tuyến thì chạy lại từ đầu, không nháy tuyến đã vẽ xong.
    if (!runKey) {
      setP({ ...IDLE, key: null });
      return;
    }
    if (reduced) return;
    let raf = 0;
    let start: number | null = null;
    let last = -Infinity;
    const step = (now: number) => {
      if (start === null) start = now;
      const x = Math.min(1, (now - start) / TRAVEL_MS);
      if (x >= 1) {
        setP({ lineT: 1, avatarT: 1, done: true, key: runKey });
        return;
      }
      if (now - last >= 1000 / TRAVEL_FPS) {
        last = now;
        const t = travelEase(x);
        setP({ lineT: t, avatarT: t, done: false, key: runKey });
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [runKey, reduced]);

  if (!runKey) return IDLE;
  if (reduced) return REDUCED;
  return p.key === runKey ? p : IDLE;
}

/** Khoá "tuyến mới" theo nội dung tuyến (không theo object): đổi từ đường ước tính sang đường phố, hay đổi điểm, mới chạy lại. */
export function routeRunKey(route: TripRouteLine | null | undefined): string | null {
  if (!route || route.coords.length === 0) return null;
  const a = route.coords[0]!;
  const b = route.coords[route.coords.length - 1]!;
  return `${route.source}:${route.coords.length}:${a.lat.toFixed(5)},${a.lng.toFixed(5)}>${b.lat.toFixed(5)},${b.lng.toFixed(5)}`;
}

/** Phần tuyến đã vẽ và chỗ avatar theo tiến độ. */
export function travelShape(coords: readonly LatLng[], p: TravelProgress): { line: LatLng[]; at: LatLng | null } {
  if (coords.length === 0) return { line: [], at: null };
  return { line: p.lineT >= 1 ? [...coords] : sliceAlong(coords, p.lineT), at: pointAlong(coords, p.avatarT) };
}
