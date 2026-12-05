// 5j4 · V32-RuBanNhan (lời mời chưa trả lời) và 5j5 · V32-RuBanDongY (đã đồng ý).
// Chờ M9 (lệnh trả lời hẹn chưa có), nên ẨN: cặp nút "Từ chối" / "Đồng ý", "Đổi ý: từ chối".
// 5j5: hàng "Đã tự thêm vào lịch" (FLOW5J_LICH mục B) hiện khi hẹn đã có trong lịch máy ("Tự thêm vào lịch" ở 4j).
import { router } from 'expo-router';
import { View } from 'react-native';
import type { MeetupView } from '@frego/core';
import { Avatar, AvatarStack, Card, Icon, Object3D, T } from '@/components/ui';
import { Pop } from '@/components/motion';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';
import { CalendarStatusRow, DirectionsPair, MeetupDealTicket, MeetupFrame, MeetupSection, PrivacyNote } from './MeetupParts';
import { useMeetupOnDevice } from './useMeetupDevice';

function backTo(path: '/thong-bao' | '/') {
  if (router.canGoBack()) router.back();
  else router.replace(path);
}

/** Thẻ lời mời `.e1` bo 24 (5j4): người rủ, lời nhắn, nơi, giờ. */
function InviteCard({ m }: { m: MeetupView }) {
  return (
    <Card padding={space[4]} gap={space[3]} style={{ borderRadius: radius.feature }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <Avatar name={m.hostName} size={48} tone="brand" />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="card" accessibilityRole="header">
            {m.inviteTitle}
          </T>
          <T variant="sub">{m.sentText}</T>
        </View>
      </View>
      {m.note ? (
        <View style={{ backgroundColor: colors.bg, borderRadius: radius.block, paddingVertical: 10, paddingHorizontal: 14 }}>
          <T variant="body" accessibilityLabel={`Lời nhắn của ${m.hostName}: ${m.note}`}>
            {m.note}
          </T>
        </View>
      ) : null}
      <View style={{ height: 1, backgroundColor: colors.lineSoft }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Object3D name={m.place.object3d} size="card" tile="deal" />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="sec">{m.place.name}</T>
          {/* "cách bạn 1,2 km" cần vị trí của chính người xem: chưa nối (chỉ tính trên máy). */}
          <T variant="sub">{m.place.addressShort}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }} accessible accessibilityLabel={`Giờ hẹn: ${m.whenText}`}>
        <Icon name="clock" size={iconSize.md} color={colors.ink2} />
        <T variant="body" weight={700} style={{ flex: 1, minWidth: 0 }}>
          {m.whenText}
        </T>
      </View>
    </Card>
  );
}

export function InviteView({ meetup: m }: { meetup: MeetupView }) {
  const declined = m.myStatus === 'declined';
  return (
    <MeetupFrame
      backLabel="Về Thông báo"
      onBack={() => backTo('/thong-bao')}
      title={
        <T variant="label" color={colors.muted}>
          Lời mời từ bạn bè
        </T>
      }
      contentStyle={{ paddingTop: space[2], gap: 14 }}
    >
      <InviteCard m={m} />

      {m.goingNames.length ? (
        <MeetupSection title="Ai sẽ đi">
          <View
            style={[
              elevation.e0,
              { borderRadius: radius.block, minHeight: 56, paddingVertical: space[2], paddingLeft: space[3], paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: space[3] },
            ]}
          >
            <AvatarStack names={m.goingNames} size={36} />
            <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
              {m.goingText}
            </T>
          </View>
        </MeetupSection>
      ) : null}

      {m.deal ? (
        <MeetupSection title="Quán đang tặng bạn">
          <MeetupDealTicket deal={m.deal} />
        </MeetupSection>
      ) : null}

      {declined ? (
        <View style={[elevation.e0, { borderRadius: radius.block, padding: space[3], flexDirection: 'row', alignItems: 'center', gap: space[3] }]}>
          <Icon name="check" size={iconSize.md} color={colors.ink2} />
          <T variant="sub" style={{ flex: 1, minWidth: 0 }} accessibilityLiveRegion="polite">
            {`Đã báo bận cho ${m.hostName}`}
          </T>
        </View>
      ) : null}

      <PrivacyNote text="Người trong hẹn chỉ thấy ai đồng ý, ai từ chối. Frego không chia sẻ vị trí của bạn." />
    </MeetupFrame>
  );
}

export function AcceptedView({ meetup: m }: { meetup: MeetupView }) {
  const device = useMeetupOnDevice(m);
  return (
    <MeetupFrame backLabel={`Quay lại lời mời của ${m.hostName}`} onBack={() => backTo('/')} glow contentStyle={{ paddingTop: space[4], gap: space[4] }}>
      <View style={{ alignItems: 'center', gap: space[1] }}>
        {/* Vật "pháo giấy" (popper) nảy 1 lần; giảm chuyển động thì hiện ngay. */}
        <Pop from={0.92} duration={320}>
          <Object3D name="popper" size="hero" />
        </Pop>
        <T variant="tab" align="center" accessibilityRole="header">
          {`Bạn sẽ đi cùng ${m.hostName}`}
        </T>
        <T variant="body" align="center">
          {`${m.place.name} · ${m.whenText}`}
        </T>
      </View>

      <Card padding={space[4]} gap={space[3]} style={{ borderRadius: radius.feature }}>
        <View style={{ gap: 2 }}>
          <T variant="sec" accessibilityRole="header">
            Đi tới quán
          </T>
          <T variant="sub">{m.place.address}</T>
        </View>
        {m.deal ? (
          <>
            <MeetupDealTicket deal={m.deal} notchColor={colors.surface} />
            <T variant="sub">Mã gắn sẵn khi bạn đặt xe tới quán</T>
          </>
        ) : null}
      </Card>

      <DirectionsPair meetup={m} />

      {device.inCalendar ? (
        <CalendarStatusRow title="Đã tự thêm vào lịch" sub={device.remindText} onChange={() => router.push('/lich-hen')} />
      ) : null}

      <PrivacyNote text={`${m.hostName} chỉ thấy bạn đồng ý hay từ chối. Frego không chia sẻ vị trí của bạn.`} />
    </MeetupFrame>
  );
}
