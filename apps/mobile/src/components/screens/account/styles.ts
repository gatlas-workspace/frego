import type { ViewStyle } from 'react-native';
import type { GradientSpec } from '@/components/ui';
import { colors, elevation, radius } from '@/theme/tokens';

/**
 * Thẻ `.e1` bo 20 của nhóm màn tài khoản (V32-TaiKhoan thẻ hồ sơ, V32-LienKet, V32-QuyenDuLieu, V32-SuaThongTin, V32-GioiThieu)
 * cho các khối bố cục tự do (`View`). Thẻ thường dùng `<Card tone="e1">` của thư viện.
 */
export const panel: ViewStyle = { ...elevation.e1, borderRadius: radius.panel };

/** @deprecated Dùng `<ListCard tone="e0">` của thư viện. Danh sách `.e0` bo 16 (viền `line`, không bóng). */
export const listE0: ViewStyle = { ...elevation.e0, borderRadius: radius.row, boxShadow: undefined };

/** Nền trang của khoảnh khắc chào mừng (V32-QuaChaoMung, V32-XacNhan): tím rất nhạt ở trên, trắng từ 46%. */
export const momentBrand: GradientSpec = { colors: [colors.stubBrandFrom, colors.surface], locations: [0, 0.46], angle: 180 };

/** Nền trang "Chào mừng bạn trở lại" (V32-XacNhan bước Đăng nhập lại): xanh nhạt ở trên, trắng từ 46%. */
export const momentGood: GradientSpec = { colors: [colors.goodBg, colors.surface], locations: [0, 0.46], angle: 180 };

/** Kiểm `returnTo` (đường dẫn trong app để quay lại sau khi đăng nhập): chỉ nhận đường dẫn nội bộ bắt đầu bằng một "/". */
export function safeReturnTo(v: string | string[] | undefined): string | null {
  const s = Array.isArray(v) ? v[0] : v;
  if (!s || !s.startsWith('/') || s.startsWith('//')) return null;
  return s;
}
