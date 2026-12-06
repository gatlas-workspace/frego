/**
 * Quyền trên máy (Lịch, Danh bạ, Thông báo) quy về một kiểu cho màn hình.
 * Mọi thứ trong `lib/device` chạy hoàn toàn trên máy người dùng: không gửi dữ liệu lịch, danh bạ lên máy chủ.
 * Trên web các tính năng này không có: hàm trả `unsupported`, không ném lỗi.
 */
import { useEffect, useRef } from 'react';
import { AppState, Linking, Platform } from 'react-native';

/**
 * - `granted`: đã cho phép (kể cả iOS "giới hạn" với danh bạ, "tạm thời" với thông báo).
 * - `undetermined`: chưa hỏi; xin được bằng hộp thoại của hệ điều hành.
 * - `blocked`: đã từ chối và hệ điều hành không cho hỏi lại; chỉ bật lại được trong Cài đặt điện thoại.
 * - `denied`: đã từ chối nhưng còn hỏi lại được (Android).
 * - `unsupported`: web, hoặc máy không có tính năng.
 */
export type DeviceAccess = 'granted' | 'undetermined' | 'denied' | 'blocked' | 'unsupported';

export const deviceSupported = Platform.OS === 'ios' || Platform.OS === 'android';

/** Đổi kết quả quyền của expo (`PermissionResponse`) sang `DeviceAccess`. */
export function toAccess(r: { granted: boolean; status: string; canAskAgain: boolean }): DeviceAccess {
  if (r.granted) return 'granted';
  if (r.status === 'undetermined') return 'undetermined';
  return r.canAskAgain ? 'denied' : 'blocked';
}

/** Chạy hàm quyền của expo; lỗi (máy không hỗ trợ, Expo Go thiếu mô-đun) → `unsupported`. */
export async function readAccess(fn: () => Promise<{ granted: boolean; status: string; canAskAgain: boolean }>): Promise<DeviceAccess> {
  if (!deviceSupported) return 'unsupported';
  try {
    return toAccess(await fn());
  } catch {
    return 'unsupported';
  }
}

/** Mở trang của Frego trong Cài đặt điện thoại (bật lại quyền đã chặn). */
export function openDeviceSettings() {
  Linking.openSettings().catch(() => {});
}

/** Gọi lại khi app trở lại từ nền (VD người dùng vừa bật quyền trong Cài đặt điện thoại). */
export function useOnAppActive(cb: () => void) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') ref.current();
    });
    return () => sub.remove();
  }, []);
}
