import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';
import { brand } from '@frego/core';

/** Trang điều khoản và chính sách dữ liệu trên web (V32-DangNhap, V32-QuyenRiengTu, V32-QuyenDuLieu, V32-TaiKhoan). */
export const TERMS_URL = `https://${brand.web.domain}/dieu-khoan`;
export const POLICY_URL = `https://${brand.web.domain}/quyen-rieng-tu`;

/** Mở trang web trong trình duyệt của app; không được thì mở bằng trình duyệt của máy. */
export function openUrl(url: string) {
  WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url).catch(() => {}));
}

/** Gọi hoặc gửi email (tel:, mailto:). Máy không mở được thì bỏ qua (số và email vẫn hiện trên màn để chép tay). */
export function openLink(url: string) {
  Linking.openURL(url).catch(() => {});
}
