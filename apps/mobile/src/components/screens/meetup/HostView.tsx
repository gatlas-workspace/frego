// 5j3 · V32-RuBanDaGui: người rủ xem hẹn đã gửi (ai đồng ý, ai chưa trả lời), quán đang tặng, Chỉ đường / Đặt xe.
// Chờ M9 (lệnh tin cậy chưa có), nên ẨN: "Nhắc lại", "Mời thêm bạn", "Hủy hẹn".
// Dòng "Đã thêm vào lịch · nhắc lúc …" (FLOW5J_LICH mục C) hiện khi hẹn đã có trong lịch máy ("Tự thêm vào lịch" ở 4j).
import { router } from 'expo-router';
import { View } from 'react-native';
import type { MeetupView } from '@frego/core';
import { ListCard, Object3D, T, Toast, useToast } from '@/components/ui';
import { colors, radius, space } from '@/theme/tokens';
import { CalendarAddedLine, DirectionsPair, MeetupDealTicket, MeetupFrame, MeetupSection, MemberRow, PrivacyNote } from './MeetupParts';
import { useMeetupOnDevice } from './useMeetupDevice';
import { ManualCopyBox, ShareRoundButton, useShareInvite } from './ShareInvite';

function backToMap() {
  if (router.canGoBack()) router.back();
  else router.replace('/kham-pha');
}

export function HostView({ meetup: m }: { meetup: MeetupView }) {
  const toast = useToast();
  const { share, manual } = useShareInvite(m);
  const device = useMeetupOnDevice(m);
  const onShare = async () => {
    const r = await share();
    if (r === 'copied') toast.show('Đã chép liên kết mời');
  };
  return (
    <View style={{ flex: 1 }}>
      <MeetupFrame
        backLabel="Về bản đồ"
        onBack={backToMap}
        right={<ShareRoundButton onPress={onShare} label="Chia sẻ liên kết mời" />}
        contentStyle={{ paddingTop: 0 }}
      >
        {manual ? <ManualCopyBox text={m.inviteLabel} hint="Nhấn giữ để chép, rồi gửi cho bạn muốn mời thêm" /> : null}

        <View style={{ alignItems: 'center', gap: space[1] }}>
          <Object3D name="invite" size="hero" />
          <T variant="tab" accessibilityRole="header" align="center" style={{ marginTop: space[1] }}>
            {`Đã rủ ${m.invitedCount} bạn`}
          </T>
          <T variant="body" weight={600} align="center">
            {`${m.place.name} · ${m.whenText}`}
          </T>
          <T variant="sub" align="center">
            {m.place.address}
          </T>
          {device.inCalendar ? (
            <CalendarAddedLine
              text={device.remindShort ? `Đã thêm vào lịch · ${device.remindShort}` : 'Đã thêm vào lịch'}
              onPress={() => router.push('/lich-hen')}
            />
          ) : null}
        </View>

        {m.note ? (
          <View style={{ backgroundColor: colors.primarySoft, borderRadius: radius.block, paddingVertical: 14, paddingHorizontal: space[4], gap: space[1] }}>
            <T variant="label" color={colors.primary} accessibilityRole="header">
              Lời nhắn của bạn
            </T>
            <T variant="body" color={colors.ink}>{`“${m.note}”`}</T>
          </View>
        ) : null}

        <MeetupSection title="Bạn bè">
          <ListCard accessibilityLabel="Bạn bè đã rủ">
            {m.invitees.map((x) => (
              <MemberRow key={x.id} member={x} />
            ))}
          </ListCard>
        </MeetupSection>

        {m.deal ? (
          <MeetupSection title="Quán đang tặng bạn">
            <MeetupDealTicket deal={m.deal} />
          </MeetupSection>
        ) : null}

        <DirectionsPair meetup={m} />

        <PrivacyNote text="Bạn bè chỉ thấy ai đồng ý, ai từ chối. Không ai thấy vị trí của nhau." />
      </MeetupFrame>
      <Toast {...toast.props} />
    </View>
  );
}
