/**
 * La bàn cho bản web (nón hướng của chấm vị trí, `.kp-me` V32-KhamPha; chủ sản phẩm 06/12/2026).
 * - Android Chrome: sự kiện `deviceorientationabsolute` (alpha tính từ bắc, ngược chiều kim đồng hồ).
 * - iPhone Safari: `deviceorientation` có `webkitCompassHeading`; phải xin quyền bằng `DeviceOrientationEvent.requestPermission`
 *   trong một lần bấm (nút "Về vị trí của tôi").
 * - Trình duyệt không có la bàn (máy tính, một số trình duyệt trong Zalo/Facebook) không bắn sự kiện: chỉ có chấm, không lỗi.
 */

type OrientationEvt = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type PermissionApi = { requestPermission?: () => Promise<'granted' | 'denied'> };

const norm = (deg: number) => ((deg % 360) + 360) % 360;
/** Màn đang xoay ngang thì cộng góc xoay (hướng tính theo đầu máy). */
const screenAngle = () => {
  if (typeof window === 'undefined') return 0;
  const a = window.screen?.orientation?.angle ?? (window as { orientation?: number }).orientation;
  return typeof a === 'number' ? a : 0;
};
/** Sai số la bàn iPhone lớn hơn mức này (độ) thì ẩn nón, như bản app ẩn khi độ chính xác thấp. */
const MAX_ERROR_DEG = 50;

/** Theo dõi hướng (độ, 0 = bắc, theo chiều kim đồng hồ). Trả hàm huỷ. `null`: la bàn đang sai nhiều. */
export function watchWebHeading(cb: (deg: number | null) => void): () => void {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return () => {};
  let absolute = false;
  const onAbsolute = (e: DeviceOrientationEvent) => {
    if (e.alpha == null) return;
    absolute = true;
    cb(norm(360 - e.alpha + screenAngle()));
  };
  const onOrientation = (e: OrientationEvt) => {
    if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) {
      const acc = e.webkitCompassAccuracy;
      cb(acc == null || (acc >= 0 && acc <= MAX_ERROR_DEG) ? norm(e.webkitCompassHeading + screenAngle()) : null);
      return;
    }
    // Trình duyệt chỉ có sự kiện thường nhưng báo hướng tuyệt đối (một số bản Firefox, Samsung Internet).
    if (!absolute && e.absolute && e.alpha != null) cb(norm(360 - e.alpha + screenAngle()));
  };
  window.addEventListener('deviceorientationabsolute', onAbsolute as EventListener);
  window.addEventListener('deviceorientation', onOrientation as EventListener);
  return () => {
    window.removeEventListener('deviceorientationabsolute', onAbsolute as EventListener);
    window.removeEventListener('deviceorientation', onOrientation as EventListener);
  };
}

/**
 * iPhone: xin quyền "chuyển động và hướng". Phải gọi ngay trong hàm xử lý lần bấm (không sau `await`).
 * Máy không cần xin (Android, máy tính) hoặc trình duyệt từ chối thì không làm gì.
 */
export function requestWebCompass(): void {
  if (typeof DeviceOrientationEvent === 'undefined') return;
  const api = DeviceOrientationEvent as unknown as PermissionApi;
  if (typeof api.requestPermission !== 'function') return;
  api.requestPermission().catch(() => 'denied');
}
