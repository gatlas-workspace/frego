import type L from 'leaflet';
import { useEffect, useState } from 'react';

/** Bản đồ đứng yên ngần này (ms) sau lần kéo/phóng cuối mới coi là canh khung xong. */
const QUIET_MS = 220;
/**
 * Lúc vừa có tuyến mà bản đồ chưa động: chờ lâu hơn, vì màn gọi `fitRoute` sau một nhịp gom (Khám phá: 150 ms, cộng
 * lần đo chiều cao tấm). Hết chờ mà bản đồ vẫn chưa động thì coi như không cần canh khung.
 */
const FIRST_QUIET_MS = 450;

/**
 * Chỉ bản web (Leaflet): trả `key` khi bản đồ đã đứng yên sau lúc có tuyến mới, trước đó trả null.
 * Leaflet đóng băng lớp đường trong lúc phóng/canh khung có hiệu ứng (đường không dài thêm rồi nhảy), nên đường vẽ dần
 * cùng avatar (`useTravel`) chỉ bắt đầu khi bản đồ đã canh khung theo tuyến xong. Đã nhả một khoá thì giữ, kéo bản đồ
 * sau đó không chạy lại.
 */
export function useLeafletIdleKey(map: L.Map | null, key: string | null): string | null {
  const [ready, setReady] = useState<string | null>(null);

  useEffect(() => {
    // Hết tuyến: quên khoá, lần sau vào lại cùng tuyến cũng chờ canh khung xong.
    if (!key) {
      setReady(null);
      return;
    }
    if (!map || ready === key) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = (ms = QUIET_MS) => {
      clearTimeout(timer);
      timer = setTimeout(() => setReady(key), ms);
    };
    const busy = () => clearTimeout(timer);
    const settle = () => arm();
    arm(FIRST_QUIET_MS);
    map.on('movestart zoomstart move zoom', busy);
    map.on('moveend zoomend', settle);
    return () => {
      clearTimeout(timer);
      map.off('movestart zoomstart move zoom', busy);
      map.off('moveend zoomend', settle);
    };
  }, [map, key, ready]);

  return key && ready === key ? key : null;
}
