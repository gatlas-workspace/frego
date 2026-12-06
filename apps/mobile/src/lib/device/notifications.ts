/**
 * Thông báo trên máy (expo-notifications, L6): đọc / xin quyền thông báo của hệ điều hành, cách hiện tin khi app đang
 * mở, kênh Android "Nhắc hẹn", và mở đúng màn khi bấm tin. Chỉ thông báo CỤC BỘ (P5): tin đẩy từ máy chủ chưa làm
 * (app.json tắt `enableRemoteNotifications`).
 *
 * Trên web không nạp thư viện (tránh cảnh báo token đẩy của expo-notifications), mọi hàm trả `unsupported` / không làm gì.
 */
import { deviceSupported, readAccess, type DeviceAccess } from './access';

type NotificationsModule = typeof import('expo-notifications');

export const Notifications: NotificationsModule | null = deviceSupported ? require('expo-notifications') : null;

/** Kênh Android cho tin nhắc hẹn (người dùng tắt riêng được trong Cài đặt điện thoại). */
export const MEETUP_CHANNEL_ID = 'nhac-hen';

/** Quyền thông báo của hệ điều hành (L6: hàng trạng thái ở Cài đặt thông báo, dòng cảnh báo ở 4j). */
export function notificationAccess(): Promise<DeviceAccess> {
  const N = Notifications;
  if (!N) return Promise.resolve('unsupported');
  return readAccess(() => N.getPermissionsAsync());
}

/** Hộp thoại xin quyền thông báo. Chỉ gọi sau một thao tác của người dùng (chọn mốc nhắc, bấm "Bật thông báo"). */
export function requestNotificationAccess(): Promise<DeviceAccess> {
  const N = Notifications;
  if (!N) return Promise.resolve('unsupported');
  return readAccess(() => N.requestPermissionsAsync());
}

let channelReady: Promise<void> | null = null;
/** Tạo kênh "Nhắc hẹn" trên Android (bắt buộc từ Android 8 trước khi lên lịch). */
export function ensureMeetupChannel(): Promise<void> {
  const N = Notifications;
  if (!N || !deviceSupported) return Promise.resolve();
  channelReady ??= N.setNotificationChannelAsync(MEETUP_CHANNEL_ID, {
    name: 'Nhắc hẹn',
    description: 'Nhắc trước giờ hẹn rủ bạn theo các mốc bạn chọn.',
    importance: N.AndroidImportance.HIGH,
  })
    .then(() => undefined)
    .catch(() => {
      channelReady = null;
    });
  return channelReady;
}

let handlerSet = false;
/** Tin cục bộ đến lúc app đang mở: vẫn hiện banner và nằm trong trung tâm thông báo. Gọi một lần. */
export function setupNotificationHandler() {
  const N = Notifications;
  if (!N || handlerSet) return;
  handlerSet = true;
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Chỉ mở các đường dẫn Frego tự đặt vào tin nhắc (VD "/ru-ban/7KQ2M"). */
export function linkFromNotificationData(data: unknown): string | null {
  const link = (data as { link?: unknown } | null | undefined)?.link;
  return typeof link === 'string' && /^\/ru-ban\/[A-Z0-9]{1,12}$/.test(link) ? link : null;
}
