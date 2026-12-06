import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Platform } from 'react-native';
import { brand, parseDateVn, vnParts } from '@frego/core';

/** Gõ số, tự chèn dấu "/" thành dd/mm/yyyy (V32-ThongTin, V32-SuaThongTin). */
export function maskBirthday(input: string) {
  const d = input.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/**
 * Kiểm ngày sinh dd/mm/yyyy. Trống → `{ iso: null }` (không bắt buộc).
 * Hợp lệ → `{ iso: 'yyyy-mm-dd' }` theo lịch Việt Nam (cột `date`). Sai → `{ error }` đúng câu của bảng.
 */
export function checkBirthday(text: string): { iso: string | null; error?: undefined } | { error: string; iso?: undefined } {
  const t = text.trim();
  if (!t) return { iso: null };
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(t)) return { error: 'Ngày sinh chưa đúng. Nhập theo dạng dd/mm/yyyy, ví dụ 20/05/1998.' };
  const d = parseDateVn(t);
  if (!d) return { error: 'Ngày này không có trên lịch (VD 31/02). Kiểm tra lại ngày sinh.' };
  if (d.getTime() > Date.now()) return { error: 'Ngày sinh không thể sau hôm nay.' };
  const v = vnParts(d);
  return { iso: `${v.year}-${String(v.month).padStart(2, '0')}-${String(v.day).padStart(2, '0')}` };
}

/**
 * Chụp hoặc chọn ảnh đại diện (xin quyền máy ảnh/thư viện). Trả uri hoặc null khi huỷ; báo lỗi qua `error`.
 * Dùng chung cho V32-ThongTin và V32-SuaThongTin.
 */
export function useAvatarPick() {
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (source: 'camera' | 'library'): Promise<string | null> => {
    setPicking(true);
    setError(null);
    try {
      // iOS không mở được trình chọn ảnh khi tấm chọn còn đang đóng.
      if (Platform.OS === 'ios') await new Promise((r) => setTimeout(r, 450));
      const perm =
        source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError(
          source === 'camera'
            ? `Chưa có quyền dùng máy ảnh. Bật quyền cho ${brand.name} trong Cài đặt của điện thoại.`
            : `Chưa có quyền mở thư viện ảnh. Bật quyền cho ${brand.name} trong Cài đặt của điện thoại.`,
        );
        return null;
      }
      const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 };
      const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
      return !res.canceled ? (res.assets[0]?.uri ?? null) : null;
    } catch {
      setError('Chưa thêm được ảnh. Thử lại sau ít phút.');
      return null;
    } finally {
      setPicking(false);
    }
  };

  return { pick, picking, error, setError };
}
