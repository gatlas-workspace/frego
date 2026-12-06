// 5j4 · V32-RuBanNhan (lời mời chưa trả lời) và 5j5 · V32-RuBanDongY (đã đồng ý).
// Chờ M9 (lệnh trả lời hẹn chưa có), nên ẨN: cặp nút "Từ chối" / "Đồng ý", "Đổi ý: từ chối".
// 5j5: hàng "Đã tự thêm vào lịch" (FLOW5J_LICH mục B) hiện khi hẹn đã có trong lịch máy ("Tự thêm vào lịch" ở 4j).
import { router } from 'expo-router';
import { View } from 'react-native';
import { distanceM, formatMeters, type MeetupView } from '@frego/core';
import { Avatar, AvatarStack, Card, Halo, Icon, Object3D, T } from '@/components/ui';
import { Pop } from '@/components/motion';
import { useExploreLocation } from '@/components/explore/useExploreLocation';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';
import { CalendarStatusRow, DirectionsPair, MeetupDealTicket, MeetupFrame, MeetupSection, PrivacyNote } from './MeetupParts';
import { useMeetupOnDevice } from './useMeetupDevice';

function backTo(path: '/thong-bao' | '/') {
  if (router.canGoBack()) router.back();
  else router.replace(path);
}

/** Thẻ lời mời `.e1` bo 24 (5j4): người rủ, lời nhắn, nơi, giờ. */
function InviteCard({ m }: { m: MeetupView }) {
  // "cách bạn 1,2 km" (FLOW5J 5j4): chỉ khi máy đã cho quyền vị trí (không hỏi quyền ở đây), tính tại chỗ, không gửi đi.
  const { me } = useExploreLocation(false);
  const away = me ? ` · cách bạn ${formatMeters(distanceM(me, m.place))}` : '';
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
        <View style={{ backgroundColor: colors.bg, borderRadius: radius.block, borderTopLeftRadius: 4, paddingVertical: 10, paddingHorizontal: 14 }}>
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
          <T variant="sub">{`${m.place.addressShort}${away}`}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }} accessible accessibilityLabel={`Giờ hẹn: ${m.whenText}`}>
        <Icon name="clock" size={iconSize.md} color={colors.primary} />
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
        <View style={[elevation.e0, { borderRadius: radius.block, minHeight: 56, padding: space[2], paddingRight: space[3], flexDirection: 'row', alignItems: 'center', gap: space[3] }]}>
          {/* `.rb-done-ic`: tích trong ô tròn 40 nền surfaceAlt. */}
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="check" size={iconSize.md} color={colors.ink2} />
          </View>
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
    // 5j4 và 5j5 cùng route: nút quay lại về màn trước (thường là Thông báo), không về lời mời.
    <MeetupFrame backLabel="Quay lại" onBack={() => backTo('/thong-bao')} glow contentStyle={{ paddingTop: space[4], gap: space[4] }}>
      <View style={{ alignItems: 'center', gap: space[1] }}>
        {/* Vật "pháo giấy" (popper) trong quầng `.rb-halo` 148 nảy 1 lần; giảm chuyển động thì hiện ngay. */}
        <Pop from={0.92} duration={320}>
          <Halo width={148} height={148} centerY={0.45} mid={0.62} style={{ borderRadius: 74, overflow: 'hidden' }}>
            <Object3D name="popper" size="hero" />
          </Halo>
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
