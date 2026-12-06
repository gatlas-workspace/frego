/**
 * Vị trí cho Khám phá (5f) và ghi ô khám phá "Khi mở app" (5e, 5g).
 * - Chỉ quyền vị trí khi dùng app (foreground). Không xin quyền nền, không chạy nền (đợt 4: không thêm quyền nền).
 * - Ghi ô chỉ khi người dùng đã đồng ý riêng `exploreTracking` (5g) và đã cho quyền vị trí; lấy mẫu mỗi ~15 m, chính xác
 *   cao (ô 10 m từ 06/12/2026), bỏ lần định vị sai số > 30 m.
 */
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { cellsAlong, distanceM, type LatLng } from '@frego/core';
import { useOnAppActive } from '@/lib/device/access';
import { cellStore } from './cellStore';
import { requestWebCompass, watchWebHeading } from './webCompass';

export type LocationStatus = 'checking' | 'undetermined' | 'granted' | 'denied';

const toLatLng = (p: Location.LocationObject): LatLng => ({ lat: p.coords.latitude, lng: p.coords.longitude });
/** Ô 10 m (DECISIONS #37): lấy vị trí chính xác cao mỗi ~15 m; lần định vị sai số > 30 m không mở ô. */
const WATCH_STEP_M = 15;
const FIX_MAX_ERROR_M = 30;
/** Hai lần định vị chính xác cách nhau hơn mức này (mất tín hiệu) thì không nối đường thẳng qua các ô ở giữa. */
const MAX_GAP_M = 200;
const preciseFix = (p: Location.LocationObject) => p.coords.accuracy != null && p.coords.accuracy <= FIX_MAX_ERROR_M;
/**
 * Bản web: expo-location chuyển thẳng tuỳ chọn của `watchPositionAsync` cho `navigator.geolocation.watchPosition` (không đổi
 * `accuracy` ra `enableHighAccuracy`), nên phải tự thêm khoá của trình duyệt; không có thì iPhone/Zalo trả sai số ≥ 65 m.
 */
const WEB_PRECISE = Platform.OS === 'web' ? { enableHighAccuracy: true, maximumAge: 0 } : {};
/** Chờ một lần định vị tối đa ngần này (ms) rồi coi là chưa lấy được vị trí (tắt dịch vụ vị trí, trong nhà sâu). */
const FIX_TIMEOUT_MS = 10_000;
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
  const lastAcc = useRef(0);

  // Đọc quyền lúc mở, và mỗi lần quay lại app (VD từ Cài đặt sau thẻ 5f/5k4 "bật vị trí … rồi quay lại").
  const mounted = useRef(true);
  const readPermission = useCallback((fallback: boolean) => {
    Location.getForegroundPermissionsAsync()
      .then((p) => {
        if (!mounted.current) return;
        setStatus(p.status === 'granted' ? 'granted' : p.status === 'denied' ? 'denied' : 'undetermined');
      })
      .catch(() => {
        if (mounted.current && fallback) setStatus('undetermined');
      });
  }, []);
  useEffect(() => {
    mounted.current = true;
    readPermission(true);
    return () => {
      mounted.current = false;
    };
  }, [readPermission]);
  // Bản web bỏ: trình duyệt (Safari, WebView của Zalo/Facebook) có thể báo "chưa hỏi" dù vừa cho phép, sẽ hạ trạng thái
  // đúng; bản web đã có nút "Thử lại" (hỏi lại) trên thẻ 5k4.
  useOnAppActive(() => {
    if (Platform.OS !== 'web') readPermission(false);
  });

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

  /**
   * Mở ô từ một lần định vị. Bỏ lần sai số > 30 m (trong nhà, mới bật GPS); đoạn sau nối từ lần chính xác gần nhất.
   * Đứng yên thì GPS dao động 15–30 m: chỉ nhận khi đã dời xa hơn cả bước lấy mẫu lẫn sai số hai lần đo (không mở ô ảo).
   */
  const record = useCallback((p: Location.LocationObject) => {
    if (!preciseFix(p)) return;
    const here = toLatLng(p);
    const acc = p.coords.accuracy ?? 0;
    const prev = last.current;
    if (prev && distanceM(prev, here) < Math.max(WATCH_STEP_M, acc, lastAcc.current)) return;
    last.current = here;
    lastAcc.current = acc;
    void cellStore.add(cellsAlong(prev ?? here, here, undefined, MAX_GAP_M));
  }, []);

  // Có quyền: lấy vị trí một lần (chấm "Vị trí của bạn", vòng 1 km). Đang ghi thì xin chính xác cao để mở ô ngay.
  useEffect(() => {
    if (status !== 'granted') return;
    let alive = true;
    Location.getCurrentPositionAsync({ accuracy: tracking ? Location.Accuracy.High : Location.Accuracy.Balanced })
      .then((p) => {
        if (!alive) return;
        setMe(toLatLng(p));
        if (tracking) record(p);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [status, tracking, record]);

  /**
   * Lấy lại vị trí ngay (Chỉ đường: điểm xuất phát phải là chỗ đang đứng, không phải lần định vị cũ lúc mở màn).
   * Trả vị trí mới, hoặc null khi chưa có quyền, định vị hỏng hay quá `FIX_TIMEOUT_MS`.
   */
  const refresh = useCallback(async (): Promise<LatLng | null> => {
    if (status !== 'granted') return null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const p = await Promise.race([
        // Bản web: expo-location mặc định cho trình duyệt trả vị trí đã nhớ (maximumAge vô hạn); bắt lấy vị trí mới.
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced, ...WEB_PRECISE } as Location.LocationOptions),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('timeout')), FIX_TIMEOUT_MS);
        }),
      ]);
      const here = toLatLng(p);
      if (mounted.current) setMe(here);
      return here;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }, [status]);

  // Ghi khám phá "Khi mở app": theo dõi khi màn đang mở, mở các ô trên đoạn vừa đi.
  useEffect(() => {
    if (status !== 'granted' || !tracking) return;
    // Bật ghi lại: không nối từ chỗ cuối lần ghi trước (đoạn đi lúc tắt ghi không được mở).
    last.current = null;
    lastAcc.current = 0;
    let sub: Location.LocationSubscription | null = null;
    let alive = true;
    const opts = { accuracy: Location.Accuracy.High, distanceInterval: WATCH_STEP_M, ...WEB_PRECISE } as Location.LocationOptions;
    Location.watchPositionAsync(opts, (p) => {
      setMe(toLatLng(p));
      record(p);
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
  }, [status, tracking, record]);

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

  return { status, me, heading, request, refresh, enableCompass };
}
