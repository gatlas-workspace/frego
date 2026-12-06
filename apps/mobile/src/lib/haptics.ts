/**
 * Phản hồi rung dùng chung cho cả app. Màn và thành phần gọi các hàm ở đây, không gọi thẳng expo-haptics,
 * để giữ một mức rung thống nhất và tắt gọn trên web.
 *
 * Dùng khi nào:
 * - `selection`: đổi lựa chọn (nút "Chọn" trên vé, chọn xe, bật công tắc, thích).
 * - `success`: xong một việc người dùng chờ (đã chép mã, đã lưu).
 * - `warning`: báo sai cần sửa (mã không hợp lệ, OTP sai), đi cùng rung ngang `Shake`.
 * Không rung khi cuộn, mở màn, hay bấm nút điều hướng thường.
 *
 * Trên web không làm gì. Lỗi từ máy (máy không có bộ rung) bị bỏ qua: rung chỉ là phụ.
 */
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

function run(fn: () => Promise<void>) {
  if (!enabled) return;
  fn().catch(() => undefined);
}

export const haptics = {
  selection: () => run(() => Haptics.selectionAsync()),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
