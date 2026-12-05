/**
 * Thông báo đẩy hiển thị trong app (3b, 5a). Trên máy thật, tin đẩy hệ thống do server gửi
 * (expo-notifications + Supabase, chưa làm); khi app đang mở, tin hiện dạng banner trên cùng này.
 *
 * Tin CỤC BỘ (nhắc hẹn 4j, `lib/device/reminders.ts`): provider cài cách hiện tin khi app đang mở và mở đúng màn khi
 * người dùng bấm tin (`data.link`, chỉ nhận đường dẫn Frego tự đặt).
 */
import { router } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { linkFromNotificationData, Notifications, setupNotificationHandler } from '@/lib/device/notifications';

export interface PushMessage {
  id: string;
  title: string;
  body: string;
  time: string;
  /** Đường dẫn expo-router khi bấm */
  link: string;
}

interface PushValue {
  current: PushMessage | null;
  show(msg: Omit<PushMessage, 'id'>): void;
  dismiss(): void;
}

const Ctx = createContext<PushValue | null>(null);

export function PushProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<PushMessage | null>(null);
  const show = useCallback((msg: Omit<PushMessage, 'id'>) => setCurrent({ ...msg, id: String(Date.now()) }), []);
  const dismiss = useCallback(() => setCurrent(null), []);
  useNotificationTaps();
  return <Ctx.Provider value={{ current, show, dismiss }}>{children}</Ctx.Provider>;
}

/** Bấm tin nhắc hẹn (app đang chạy hoặc vừa được mở bằng tin) → mở màn hẹn. */
function useNotificationTaps() {
  useEffect(() => {
    const N = Notifications;
    if (!N) return;
    setupNotificationHandler();
    const open = (data: unknown) => {
      const link = linkFromNotificationData(data);
      if (!link) return;
      try {
        router.push(link);
      } catch {
        // Điều hướng chưa sẵn sàng: bỏ qua, người dùng vẫn mở được hẹn từ Lịch hẹn.
      }
    };
    const last = N.getLastNotificationResponse();
    if (last) {
      open(last.notification.request.content.data);
      N.clearLastNotificationResponse();
    }
    const sub = N.addNotificationResponseReceivedListener((r) => open(r.notification.request.content.data));
    return () => sub.remove();
  }, []);
}

export function usePush() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePush phải nằm trong <PushProvider>');
  return v;
}
