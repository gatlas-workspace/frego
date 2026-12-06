/**
 * Vị trí cho Khám phá (5f) và ghi ô khám phá "Khi mở app" (5e, 5g).
 * - Chỉ quyền vị trí khi dùng app (foreground). Không xin quyền nền, không chạy nền (đợt 4: không thêm quyền nền).
 * - Ghi ô chỉ khi người dùng đã đồng ý riêng `exploreTracking` (5g) và đã cho quyền vị trí; lấy mẫu mỗi ~50 m.
 */
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { cellsAlong, type LatLng } from '@frego/core';
import { cellStore } from './cellStore';
import { requestWebCompass, watchWebHeading } from './webCompass';

export type LocationStatus = 'checking' | 'undetermined' | 'granted' | 'denied';

const toLatLng = (p: Location.LocationObject): LatLng => ({ lat: p.coords.latitude, lng: p.coords.longitude });
/** Hướng la bàn làm tròn theo bước này (độ): nón hướng của chấm vị trí chỉ vẽ lại khi đổi bước, không vẽ lại liên tục. */
const HEADING_STEP = 10;

/** Hướng làm tròn theo bước `HEADING_STEP`; null giữ null. */
const stepHeading = (deg: number | null) => (deg == null ? null : (Math.round(deg / HEADING_STEP) * HEADING_STEP) % 360);

/**
 * `opts.heading`: theo dõi la bàn cho nón hướng của chấm vị trí (`.kp-me`, V32-KhamPha), khi đã có quyền vị trí khi dùng app.
 * - Bản app: không xin thêm quyền; la bàn chưa hiệu chỉnh trả `heading` null (không vẽ nón).
 * - Bản web (06/12/2026): đọc la bàn của trình duyệt (`webCompass.ts`). iPhone phải bấm nút vị trí một lần để xin quyền
 *   "chuyển động và hướng" (`enableCompass`); trình duyệt không có la bàn thì chỉ có chấm.
 */
export function useExploreLocation(tracking: boolean, opts?: { heading?: boolean }) {
  const [status, setStatus] = useState<LocationStatus>('checking');
  const [me, setMe] = useState<LatLng | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const withHeading = !!opts?.heading;
  const last = useRef<LatLng | null>(null);

  useEffect(() => {
    let alive = true;
    Location.getForegroundPermissionsAsync()
      .then((p) => {
        if (!alive) return;
        setStatus(p.status === 'granted' ? 'granted' : p.status === 'denied' ? 'denied' : 'undetermined');
      })
      .catch(() => alive && setStatus('undetermined'));
    return () => {
      alive = false;
    };
  }, []);

  /** Nút "Bật vị trí khi dùng app": hộp hỏi của hệ điều hành. Trả true nếu được cho phép. */
  const request = useCallback(async () => {
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      const ok = p.status === 'granted';
      setStatus(ok ? 'granted' : 'denied');
      return ok;
    } catch {
      setStatus('denied');
      return false;
    }
  }, []);

  // Có quyền: lấy vị trí một lần (chấm "Vị trí của bạn", vòng 1 km).
  useEffect(() => {
    if (status !== 'granted') return;
    let alive = true;
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
      .then((p) => {
        if (!alive) return;
        const here = toLatLng(p);
        setMe(here);
        last.current = here;
        if (tracking) void cellStore.add(cellsAlong(here, here));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [status, tracking]);

  // Ghi khám phá "Khi mở app": theo dõi khi màn đang mở, mở các ô trên đoạn vừa đi.
  useEffect(() => {
    if (status !== 'granted' || !tracking) return;
    let sub: Location.LocationSubscription | null = null;
    let alive = true;
    Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 50 }, (p) => {
      const here = toLatLng(p);
      const prev = last.current ?? here;
      last.current = here;
      setMe(here);
      void cellStore.add(cellsAlong(prev, here));
    })
      .then((s) => {
        if (alive) sub = s;
        else s.remove();
      })
      .catch(() => {});
    return () => {
      alive = false;
      sub?.remove();
    };
  }, [status, tracking]);

  // Hướng la bàn (chỉ khi được yêu cầu, ví dụ màn Khám phá đang hiện). Ưu tiên bắc thật; độ chính xác 0 (sai > 50°) thì ẩn nón.
  useEffect(() => {
    if (!withHeading || status !== 'granted') {
      setHeading(null);
      return;
    }
    if (Platform.OS === 'web') return watchWebHeading((deg) => setHeading(stepHeading(deg)));
    let sub: Location.LocationSubscription | null = null;
    let alive = true;
    Location.watchHeadingAsync((h) => {
      if (!alive) return;
      const deg = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
      setHeading(h.accuracy > 0 && Number.isFinite(deg) && deg >= 0 ? stepHeading(deg) : null);
    })
      .then((s) => {
        if (alive) sub = s;
        else s.remove();
      })
      .catch(() => {});
    return () => {
      alive = false;
      sub?.remove();
    };
  }, [withHeading, status]);

  /** Bản web trên iPhone: xin quyền la bàn. Gọi ngay trong lần bấm nút vị trí; nơi khác không làm gì. */
  const enableCompass = useCallback(() => {
    if (Platform.OS === 'web') requestWebCompass();
  }, []);

  return { status, me, heading, request, enableCompass };
}
