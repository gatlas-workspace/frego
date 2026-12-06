// 4j · V32-LichHen: Lịch hẹn và nhắc (mở từ Tài khoản). Theo docs/design/v32/FLOW5J_LICH.md mục A.
// Hẹn sắp tới: DEMO (chờ M9). Lịch và nhắc chạy trên máy (lib/device): "Tự thêm vào lịch" ghi vào lịch điện thoại
// (xin quyền khi bật), các mốc nhắc lên lịch thông báo cục bộ (dời khỏi giờ yên lặng). Lựa chọn lưu trên máy (AsyncStorage).
// "Khi bạn bè trả lời", "Khi hẹn đổi giờ hoặc bị hủy" là tin từ máy chủ (chờ M9 + tin đẩy): chỉ lưu lựa chọn.
// Hàng "Lưu vào": bảng cho xoay vòng "Lịch trên điện thoại" / "Lịch Google" để minh hoạ (tấm chọn lịch chưa vẽ);
// app ghi tên lịch thật đang dùng (chưa có quyền Lịch thì ghi "Lịch trên điện thoại"), không cho đổi.
// Hai hàng "Lưu vào", "Quyền truy cập Lịch" luôn hiện; công tắc tắt thì mờ (chữ `muted`) như bảng.
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { brand, MEETUP_REMIND_MARKS, meetupCompanionNames, meetupReminderPlan, type MeetupRemindMark, type MeetupView } from '@frego/core';
import { Button, FilterChip, InfoNote, ListCard, ListRow, StateView, T } from '@/components/ui';
import {
  DevicePermissionNote,
  MeetupFrame,
  MeetupSection,
  PrivacyNote,
  UpcomingMeetupCard,
} from '@/components/screens/meetup/MeetupParts';
import { useMeetupService, useUpcomingMeetups } from '@/components/screens/meetup/useMeetup';
import { useMeetupCalendar, useMeetupDeviceSync } from '@/components/screens/meetup/useMeetupDevice';
import { useNotificationAccess } from '@/lib/device/useDeviceAccess';
import { useReminderPrefs } from '@/components/screens/meetup/useReminderPrefs';
import { useApi } from '@/lib/api';
import { deviceSupported, openDeviceSettings, type DeviceAccess } from '@/lib/device/access';
import { haptics } from '@/lib/haptics';
import { space } from '@/theme/tokens';

function withText(m: MeetupView): string {
  const names = meetupCompanionNames(m);
  return names.length ? `${m.dateText} · với ${names.join(', ')}` : m.dateText;
}

export default function LichHenScreen() {
  const { status } = useApi();
  const svc = useMeetupService();
  const upcoming = useUpcomingMeetups();
  const { prefs, loaded, update, saveError } = useReminderPrefs();
  const cal = useMeetupCalendar();
  const notif = useNotificationAccess();
  const [calAsked, setCalAsked] = useState<DeviceAccess | null>(null);
  const [calBusy, setCalBusy] = useState(false);
  const sync = useMeetupDeviceSync(upcoming.data, prefs, {
    ready: loaded && !!upcoming.data,
    complete: true,
    notifications: notif.access,
    calendarOn: cal.on,
  });

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const list = upcoming.data ?? [];
  const next = list[0] ?? null;
  const plan = next ? meetupReminderPlan(next.startsAt, prefs.marks, svc.now()) : null;
  const markText = prefs.marks.length === 0 ? 'Bạn sẽ không được nhắc trước giờ hẹn.' : plan?.text;
  // Web: biết ngay là không có (không chờ đọc quyền rồi mới đổi khung). Máy thiếu mô-đun lịch: quyền đọc ra `unsupported`.
  const onDevice = deviceSupported && cal.access !== 'unsupported';

  const toggleMark = (k: MeetupRemindMark) => {
    haptics.selection();
    const on = prefs.marks.includes(k);
    update({ marks: on ? prefs.marks.filter((x) => x !== k) : [...prefs.marks, k] });
    // Chọn thêm mốc là lúc người dùng muốn được nhắc: hỏi quyền thông báo nếu chưa hỏi lần nào.
    if (!on && notif.access === 'undetermined') notif.ask();
  };
  // Hàng công tắc (ListRow trail="toggle") tự rung `selection`; chip mốc thì rung ở đây.
  const toggle = (key: 'reply' | 'change' | 'ride' | 'quiet') => {
    update({ [key]: !prefs[key] });
  };
  const toggleCalendar = async () => {
    if (calBusy) return;
    setCalBusy(true);
    try {
      if (cal.on) {
        await cal.disable();
        setCalAsked(null);
      } else {
        // Bị từ chối thì công tắc tự tắt lại (`enable` lưu auto = false) và hiện dòng giải thích.
        setCalAsked(await cal.enable());
      }
    } finally {
      setCalBusy(false);
    }
  };

  // Quyền Lịch thiếu: vừa bị từ chối khi bật, hoặc đã bật trước đó rồi bị thu hồi trong Cài đặt điện thoại.
  const calMissing: DeviceAccess | null =
    calAsked && calAsked !== 'granted' && cal.access !== 'granted'
      ? (cal.access ?? calAsked)
      : cal.state.auto && cal.access && cal.access !== 'granted' && cal.access !== 'unsupported'
        ? cal.access
        : null;
  const notifMissing = prefs.marks.length > 0 && onDevice && notif.access && notif.access !== 'granted' && notif.access !== 'unsupported';

  return (
    <MeetupFrame
      backLabel="Quay lại Tài khoản"
      title={
        <T variant="screen" accessibilityRole="header">
          Lịch hẹn và nhắc
        </T>
      }
    >
      <T variant="sub" style={{ paddingHorizontal: space[1] }}>
        Hẹn rủ bạn bè tự vào lịch của bạn. Frego nhắc theo các mốc bạn chọn.
      </T>

      {upcoming.isLoading ? (
        <StateView kind="loading" label="Đang tải hẹn sắp tới" rows={1} />
      ) : upcoming.isError ? (
        <StateView kind="error" message="Chưa tải được hẹn sắp tới. Kiểm tra kết nối rồi thử lại." onRetry={() => upcoming.refetch()} retrying={upcoming.isRefetching} />
      ) : list.length ? (
        <MeetupSection title="Hẹn sắp tới">
          {list.map((m) => (
            <UpcomingMeetupCard key={m.id} m={m} sub={withText(m)} inCalendar={cal.inCalendar(m.id)} onPress={() => router.push(`/ru-ban/${m.code}`)} />
          ))}
        </MeetupSection>
      ) : null}

      <MeetupSection title="Lịch">
        {onDevice ? (
          <ListCard divider="sides" accessibilityLabel="Lịch">
            <ListRow
              lead="none"
              title="Tự thêm vào lịch"
              sub="Khi bạn tạo hẹn hoặc nhận lời. Hủy hẹn hay từ chối thì tự xóa khỏi lịch."
              subWrap
              trail="toggle"
              checked={cal.on}
              disabled={cal.loading || calBusy}
              onPress={toggleCalendar}
            />
            <ListRow lead="none" title="Lưu vào" meta={cal.calendarName ?? 'Lịch trên điện thoại'} dimmed={!cal.on} style={{ minHeight: 60 }} />
            {cal.access === 'granted' ? (
              <ListRow
                lead="none"
                title="Quyền truy cập Lịch"
                trail="done"
                doneLabel="Đã cho phép"
                doneChev
                dimmed={!cal.on}
                onPress={() => router.push('/quyen-du-lieu')}
                style={{ minHeight: 60 }}
              />
            ) : (
              <ListRow
                lead="none"
                title="Quyền truy cập Lịch"
                meta={cal.access === 'undetermined' ? 'Chưa hỏi' : 'Chưa cho phép'}
                trail="chev"
                dimmed={!cal.on}
                onPress={() => router.push('/quyen-du-lieu')}
                style={{ minHeight: 60 }}
              />
            )}
          </ListCard>
        ) : (
          <InfoNote tone="neutral" icon="info" text="Tự thêm vào lịch và nhắc trước giờ hẹn chỉ có trong app Frego trên điện thoại." />
        )}
        {calMissing ? (
          <DevicePermissionNote
            text="Frego chưa được phép ghi vào Lịch nên chưa tự thêm hẹn. Bạn bật quyền Lịch cho Frego rồi bật lại công tắc."
            actionLabel={calMissing === 'blocked' ? 'Mở Cài đặt điện thoại' : 'Cho phép truy cập Lịch'}
            onAction={calMissing === 'blocked' ? openDeviceSettings : toggleCalendar}
          />
        ) : null}
        {cal.on && sync.calendarFailed ? (
          <InfoNote tone="neutral" icon="info" text="Chưa ghi được hẹn vào lịch: điện thoại chưa có lịch nào cho phép thêm sự kiện." />
        ) : null}
      </MeetupSection>

      <MeetupSection title="Nhắc tôi trước giờ hẹn">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {MEETUP_REMIND_MARKS.map((m) => (
            <FilterChip
              key={m.key}
              role="checkbox"
              label={m.label}
              selected={prefs.marks.includes(m.key)}
              onPress={() => toggleMark(m.key)}
              accessibilityLabel={`Nhắc trước ${m.label}`}
            />
          ))}
        </View>
        {markText ? (
          <T variant="sub" accessibilityLiveRegion="polite" style={{ paddingHorizontal: space[1] }}>
            {markText}
          </T>
        ) : null}
        {notifMissing ? (
          <DevicePermissionNote
            text={
              notif.access === 'undetermined'
                ? 'Cho phép Frego gửi thông báo để được nhắc theo các mốc này.'
                : 'Thông báo của Frego đang tắt trên điện thoại nên Frego chưa nhắc được.'
            }
            actionLabel={notif.access === 'blocked' ? 'Mở Cài đặt điện thoại' : 'Bật thông báo'}
            onAction={notif.access === 'blocked' ? openDeviceSettings : () => notif.ask()}
          />
        ) : null}
      </MeetupSection>

      <MeetupSection title="Thông báo về hẹn">
        <ListCard divider="sides" accessibilityLabel="Thông báo về hẹn">
          <ListRow lead="none" title="Khi bạn bè trả lời" sub="Ai đồng ý, ai từ chối." subWrap trail="toggle" checked={prefs.reply} onPress={() => toggle('reply')} />
          <ListRow lead="none" title="Khi hẹn đổi giờ hoặc bị hủy" trail="toggle" checked={prefs.change} onPress={() => toggle('change')} />
          <ListRow
            lead="none"
            title="Nhắc đặt xe trước giờ đi"
            sub="Trước giờ hẹn 30 phút, kèm mã quán đang tặng nếu có."
            subWrap
            trail="toggle"
            checked={prefs.ride}
            onPress={() => toggle('ride')}
          />
        </ListCard>
      </MeetupSection>

      <MeetupSection title="Giờ yên lặng">
        <ListCard accessibilityLabel="Giờ yên lặng">
          <ListRow
            lead="none"
            title={`Không nhắc từ ${brand.quietHours.from} đến ${brand.quietHours.to}`}
            sub={`Tin nhắc trong giờ này sẽ gửi lúc ${brand.quietHours.to}.`}
            subWrap
            trail="toggle"
            checked={prefs.quiet}
            onPress={() => toggle('quiet')}
          />
        </ListCard>
      </MeetupSection>

      {saveError ? <StateView kind="error" message="Chưa lưu được thay đổi trên máy. Thử lại sau giây lát." /> : null}

      <View style={{ gap: space[1] }}>
        <PrivacyNote text="Frego chỉ ghi vào lịch nơi, giờ và người đi cùng. Frego không đọc các sự kiện khác trong lịch của bạn." />
        <Button
          label="Các loại thông báo khác ở Cài đặt thông báo"
          variant="text"
          size="sm"
          icon="chev"
          block={false}
          onPress={() => router.push('/cai-dat-thong-bao')}
        />
      </View>
    </MeetupFrame>
  );
}
