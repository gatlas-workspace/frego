// 4j · V32-LichHen: Lịch hẹn và nhắc (mở từ Tài khoản). Hẹn sắp tới (DEMO, chờ M9) + cài đặt nhắc lưu trên máy (P5).
// ẨN mục "Lịch" (Tự thêm vào lịch, Lưu vào, Quyền truy cập Lịch) và chip "Đã thêm vào lịch": cần expo-calendar, chưa duyệt.
// Các mốc nhắc và công tắc chỉ lưu lựa chọn trên máy; việc gửi nhắc cần expo-notifications (chưa duyệt).
import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { brand, MEETUP_REMIND_MARKS, meetupReminderPlan, type MeetupRemindMark, type MeetupView } from '@frego/core';
import { Button, FilterChip, ListCard, ListRow, Object3D, StateView, T } from '@/components/ui';
import { MeetupFrame, MeetupSection, PrivacyNote } from '@/components/screens/meetup/MeetupParts';
import { useMeetupService, useUpcomingMeetups } from '@/components/screens/meetup/useMeetup';
import { useReminderPrefs } from '@/components/screens/meetup/useReminderPrefs';
import { useApi } from '@/lib/api';
import { space } from '@/theme/tokens';

function withText(m: MeetupView): string {
  const names = (m.role === 'host' ? m.invitees : m.others).filter((x) => x.status !== 'declined').map((x) => x.name);
  return names.length ? `${m.dateText} · với ${names.join(', ')}` : m.dateText;
}

export default function LichHenScreen() {
  const { status } = useApi();
  const svc = useMeetupService();
  const upcoming = useUpcomingMeetups();
  const { prefs, update, saveError } = useReminderPrefs();

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const list = upcoming.data ?? [];
  const next = list[0] ?? null;
  const plan = next ? meetupReminderPlan(next.startsAt, prefs.marks, svc.now()) : null;
  const markText = prefs.marks.length === 0 ? 'Bạn sẽ không được nhắc trước giờ hẹn.' : plan?.text;
  const toggleMark = (k: MeetupRemindMark) =>
    update({ marks: prefs.marks.includes(k) ? prefs.marks.filter((x) => x !== k) : [...prefs.marks, k] });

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
          <ListCard accessibilityLabel="Hẹn sắp tới">
            {list.map((m) => (
              <ListRow
                key={m.id}
                leading={<Object3D name={m.place.object3d} size="row" tile="deal" />}
                title={`${m.place.name} · ${m.timeText}`}
                sub={withText(m)}
                subWrap
                trail="chev"
                onPress={() => router.push(`/ru-ban/${m.code}`)}
              />
            ))}
          </ListCard>
        </MeetupSection>
      ) : null}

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
      </MeetupSection>

      <MeetupSection title="Thông báo về hẹn">
        <ListCard divider="sides" accessibilityLabel="Thông báo về hẹn">
          <ListRow lead="none" title="Khi bạn bè trả lời" sub="Ai đồng ý, ai từ chối." subWrap trail="toggle" checked={prefs.reply} onPress={() => update({ reply: !prefs.reply })} />
          <ListRow lead="none" title="Khi hẹn đổi giờ hoặc bị hủy" trail="toggle" checked={prefs.change} onPress={() => update({ change: !prefs.change })} />
          <ListRow
            lead="none"
            title="Nhắc đặt xe trước giờ đi"
            sub="Trước giờ hẹn 30 phút, kèm mã quán đang tặng nếu có."
            subWrap
            trail="toggle"
            checked={prefs.ride}
            onPress={() => update({ ride: !prefs.ride })}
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
            onPress={() => update({ quiet: !prefs.quiet })}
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
