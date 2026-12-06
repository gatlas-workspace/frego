// 4j · Cài đặt nhắc hẹn: lưu trên máy (nhắc cục bộ theo P5). Chưa có bảng trên máy chủ (chờ M9).
// Mốc nhắc, "Nhắc đặt xe", "Giờ yên lặng" được dùng để lên lịch tin cục bộ (`useMeetupDeviceSync`, lib/device/reminders).
// "Khi bạn bè trả lời", "Khi hẹn đổi giờ hoặc bị hủy" là tin từ máy chủ (chờ M9 + tin đẩy): hiện chỉ lưu lựa chọn.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_MEETUP_REMINDER_PREFS, type MeetupReminderPrefs } from '@frego/core';

const KEY = 'frego.meetup.reminders.v1';

export function useReminderPrefs() {
  const [prefs, setPrefs] = useState<MeetupReminderPrefs>(DEFAULT_MEETUP_REMINDER_PREFS);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const alive = useRef(true);

  /**
   * Đọc lại cài đặt đã lưu trên máy (VD tab Tài khoản quay về sau khi đổi mốc nhắc ở V32-LichHen: tab không bị gỡ
   * nên không tự đọc lại). Giữ giá trị đang có cho tới khi đọc xong.
   */
  const reload = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (!alive.current) return;
      const saved = raw ? (JSON.parse(raw) as Partial<MeetupReminderPrefs>) : {};
      setPrefs({ ...DEFAULT_MEETUP_REMINDER_PREFS, ...saved });
    } catch {
      // Không đọc được thì giữ giá trị đang có.
    } finally {
      if (alive.current) setLoaded(true);
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    reload();
    return () => {
      alive.current = false;
    };
  }, [reload]);

  const update = useCallback((patch: Partial<MeetupReminderPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next))
        .then(() => setSaveError(false))
        .catch(() => {
          // Không lưu được thì trả lại lựa chọn cũ và báo, không giả là đã lưu.
          setPrefs(prev);
          setSaveError(true);
        });
      return next;
    });
  }, []);

  return { prefs, loaded, update, saveError, reload };
}
