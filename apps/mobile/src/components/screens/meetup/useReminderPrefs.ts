// 4j · Cài đặt nhắc hẹn: lưu trên máy (nhắc cục bộ theo P5). Chưa có bảng trên máy chủ (chờ M9).
// Chỉ lưu lựa chọn; việc lên lịch thông báo cần expo-notifications (chưa duyệt) nên chưa chạy.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_MEETUP_REMINDER_PREFS, type MeetupReminderPrefs } from '@frego/core';

const KEY = 'frego.meetup.reminders.v1';

export function useReminderPrefs() {
  const [prefs, setPrefs] = useState<MeetupReminderPrefs>(DEFAULT_MEETUP_REMINDER_PREFS);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const saved = JSON.parse(raw) as Partial<MeetupReminderPrefs>;
        setPrefs({ ...DEFAULT_MEETUP_REMINDER_PREFS, ...saved });
      })
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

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

  return { prefs, loaded, update, saveError };
}
