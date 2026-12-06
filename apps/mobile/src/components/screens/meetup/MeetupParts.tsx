// Phần dùng chung của nhóm màn Rủ bạn (5j1–5j5) và Lịch hẹn (4j). Chỉ ghép từ components/ui.
import type { ReactNode } from 'react';
import { Linking, Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MeetupDealView, MeetupMemberView, MeetupView } from '@frego/core';
import {
  Avatar,
  BackButton,
  Button,
  Card,
  Chip,
  focusRingStyle,
  GradientFill,
  Icon,
  InfoNote,
  Object3D,
  pressFeedback,
  RadioMark as UiRadioMark,
  StateView,
  T,
  Ticket,
  useFocusRing,
  type GradientSpec,
} from '@/components/ui';
import { useReducedMotion } from '@/components/motion';
import { useStartTrip } from '@/components/screens/flow/useStartTrip';
import { colors, elevation, iconSize, layout, radius, space } from '@/theme/tokens';

/** Nền tím nhạt phía trên của 5j5 (dải `stubBrandFrom` → `bg` ở 40%, như bảng). */
export const MEETUP_GLOW: GradientSpec = { colors: [colors.stubBrandFrom, colors.bg], locations: [0, 0.4], angle: 180 };

export interface MeetupFrameProps {
  /** Nhãn nút quay lại, VD "Về bản đồ". */
  backLabel: string;
  onBack?: () => void;
  /** Phần giữa đầu màn (tiêu đề + dòng phụ, hoặc nhãn). */
  title?: ReactNode;
  /** Nút tròn bên phải đầu màn. */
  right?: ReactNode;
  /** Thanh dính đáy (nút chính). */
  footer?: ReactNode;
  /** Nền dải màu (5j5). */
  glow?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Khung màn con của luồng Rủ bạn: nút quay lại tròn 44 (`.e1`), nội dung cuộn, thanh đáy tùy chọn. Không có thanh 5 tab. */
export function MeetupFrame({ backLabel, onBack, title, right, footer, glow, contentStyle, children }: MeetupFrameProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, overflow: 'hidden' }}>
      {glow ? <GradientFill spec={MEETUP_GLOW} /> : null}
      <View
        style={{
          paddingTop: Math.max(insets.top + 4, layout.headerTop),
          paddingHorizontal: space[4],
          paddingBottom: space[3],
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: space[3],
        }}
      >
        <BackButton variant="e1" onPress={onBack} accessibilityLabel={backLabel} />
        <View style={{ flex: 1, minWidth: 0, justifyContent: 'center', minHeight: 44 }}>{title}</View>
        {right}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[{ paddingTop: space[1], paddingHorizontal: space[4], paddingBottom: space[7], gap: space[5] }, contentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {footer ? (
        <View style={{ paddingTop: space[3], paddingHorizontal: space[4], paddingBottom: Math.max(insets.bottom, space[4]), backgroundColor: colors.bg }}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

/** Trạng thái chờ / lỗi / không thấy hẹn dùng chung cho 5j3–5j5. */
export function MeetupQueryState({
  isLoading,
  isError,
  onRetry,
  retrying,
}: {
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  retrying?: boolean;
}) {
  if (isLoading) return <StateView kind="loading" label="Đang tải hẹn" rows={3} />;
  if (isError) return <StateView kind="error" message="Chưa tải được hẹn. Kiểm tra kết nối rồi thử lại." onRetry={onRetry} retrying={retrying} />;
  return (
    <StateView
      kind="empty"
      object="envelope"
      title="Không tìm thấy hẹn này"
      text="Hẹn có thể đã bị hủy, hoặc bạn không có trong danh sách được mời."
    />
  );
}

/** Mục có tiêu đề t-sec (đệm trái 4 như bảng). */
export function MeetupSection({ title, nativeID, children, gap = space[2] }: { title: string; nativeID?: string; children: ReactNode; gap?: number }) {
  return (
    <View style={{ gap }}>
      <T variant="sec" accessibilityRole="header" nativeID={nativeID} style={{ paddingHorizontal: space[1] }}>
        {title}
      </T>
      {children}
    </View>
  );
}

/** Dòng riêng tư t-sub có icon (khoá chưa có trong bộ icon: tạm dùng khiên). */
export function PrivacyNote({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-start', gap: space[2], paddingHorizontal: space[1] }, style]}>
      <View style={{ marginTop: 2 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Icon name="lock" size={iconSize.sm} color={colors.muted} />
      </View>
      <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
        {text}
      </T>
    </View>
  );
}

/** Thẻ vé "Đặt xe tới quán" của quán tặng (cuống cam, ô xe kèm logo), hàng cuối: chip "Đang tặng…" + HSD. */
export function MeetupDealTicket({ deal, notchColor }: { deal: MeetupDealView; notchColor?: string }) {
  return (
    <Ticket
      tone="deal"
      amount={deal.amount}
      providerId={deal.providerId}
      vehicleClass={deal.vehicleClass}
      serviceText={null}
      title={deal.title}
      sub={deal.conditionText}
      notchColor={notchColor}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space[2], rowGap: space[1] }}>
        <Chip text={deal.offerText} tone="good" size="sm" />
        <T variant="label" color={colors.muted}>
          {deal.expiresText}
        </T>
      </View>
    </Ticket>
  );
}

/** Cặp nút Chỉ đường / Đặt xe cao 56 (quyết định 26): Chỉ đường mở Google Maps, Đặt xe vào luồng chính tới nơi hẹn. */
export function DirectionsPair({ meetup }: { meetup: Pick<MeetupView, 'place'> }) {
  const { go, busyId, error } = useStartTrip();
  const p = meetup.place;
  return (
    <View style={{ gap: space[2] }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Button
            label="Chỉ đường"
            variant="outline"
            size="lg"
            accessibilityLabel={`Chỉ đường tới ${p.name} (mở Google Maps)`}
            onPress={() => Linking.openURL(p.mapsUrl).catch(() => {})}
          />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Button
            label="Đặt xe"
            size="lg"
            loading={busyId === p.ref}
            accessibilityLabel={`Đặt xe tới ${p.name}`}
            onPress={() => go(p.ref)}
          />
        </View>
      </View>
      {error ? <StateView kind="error" message={error} /> : null}
    </View>
  );
}

/** Hàng thành viên 5j3: ảnh chữ cái 40, tên, chip trả lời dưới tên. */
export function MemberRow({ member }: { member: MeetupMemberView }) {
  const tone = member.status === 'accepted' ? 'good' : 'neu';
  return (
    <View
      accessible
      accessibilityLabel={`${member.name}, ${member.statusText}`}
      style={{
        minHeight: 64,
        paddingVertical: 10,
        paddingLeft: space[3],
        paddingRight: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
      }}
    >
      <Avatar name={member.name} size={40} />
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
        <T variant="card" numberOfLines={1}>
          {member.name}
        </T>
        <Chip text={member.statusText} tone={tone} size="sm" />
      </View>
    </View>
  );
}

/** Vòng chọn một (`.rb-radio` 22, viền 2; chọn thì có chấm `primary`). Trang trí: trạng thái đọc từ hàng `role="radio"`. */
/** Vòng chọn của hàng nơi (5j1): nay dùng `RadioMark` của thư viện (giữ tên để màn đang trỏ tới khỏi đổi). */
export function RadioMark({ selected }: { selected: boolean }) {
  return <UiRadioMark selected={selected} />;
}

/* ───────────────────────── Lịch và nhắc trên máy (FLOW5J_LICH) ───────────────────────── */

/** Thẻ hẹn sắp tới ở 4j (`.e1 .lh-appt`): vật 40 trong ô cam 48, tên · giờ, ngày · người đi cùng, chip "Đã thêm vào lịch". */
export function UpcomingMeetupCard({ m, sub, inCalendar, onPress }: { m: MeetupView; sub: string; inCalendar: boolean; onPress: () => void }) {
  return (
    <Card
      tone="e1"
      padding={space[3]}
      gap={space[3]}
      onPress={onPress}
      accessibilityLabel={[`${m.place.name} · ${m.timeText}`, sub, inCalendar ? 'Đã thêm vào lịch' : null].filter(Boolean).join(', ')}
      style={{ flexDirection: 'row', alignItems: 'center' }}
    >
      <Object3D name={m.place.object3d} size="row" tile="deal" />
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
        <T variant="card">{`${m.place.name} · ${m.timeText}`}</T>
        <T variant="sub">{sub}</T>
        {inCalendar ? <Chip text="Đã thêm vào lịch" tone="good" size="sm" icon="calendar" style={{ marginTop: 4 }} /> : null}
      </View>
      <Icon name="chev" size={iconSize.md} color={colors.muted} />
    </Card>
  );
}

/** Dòng t-sub xanh dưới địa chỉ ở 5j3: "Đã thêm vào lịch · nhắc lúc 14:30", cả dòng mở 4j; vùng chạm 44 nhưng nhìn gọn. */
export function CalendarAddedLine({ text, onPress }: { text: string; onPress: () => void }) {
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  return (
    <Pressable
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="link"
      accessibilityLabel={`${text}. Đổi lịch nhắc`}
      style={({ pressed }) => [
        {
          alignSelf: 'center',
          minHeight: 44,
          marginTop: -10,
          marginBottom: -12,
          paddingHorizontal: 10,
          borderRadius: radius.buttonSm,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
        },
        pressFeedback(pressed, 'row', reduced),
        focusRingStyle(ring.visible),
      ]}
    >
      <Icon name="calendar" size={iconSize.sm} color={colors.goodInk} />
      <T variant="sub" weight={600} color={colors.goodInk}>
        {text}
      </T>
    </Pressable>
  );
}

/** Hàng trạng thái lịch ở 5j5 (`.e0 .rb-cal`): icon lịch có tích trong vòng xanh 36, "Đã tự thêm vào lịch", nút "Đổi" mở 4j. */
export function CalendarStatusRow({ title, sub, onChange }: { title: string; sub: string; onChange?: () => void }) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        elevation.e0,
        {
          borderRadius: radius.row,
          paddingVertical: space[3],
          paddingLeft: 14,
          paddingRight: onChange ? space[1] : 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: space[3],
        },
      ]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.goodBg, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="calendarCheck" size={iconSize.md} color={colors.goodInk} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }} accessible accessibilityLabel={`${title}. ${sub}`}>
        <T variant="card">{title}</T>
        <T variant="sub">{sub}</T>
      </View>
      {onChange ? <Button label="Đổi" variant="text" size="sm" block={false} accessibilityLabel="Đổi lịch nhắc" onPress={onChange} /> : null}
    </View>
  );
}

/**
 * Thẻ quyền trên máy chưa bật (Lịch, Danh bạ, Thông báo): câu giải thích + nút thường (không phải nút tím đặc).
 * `blocked` (đã từ chối, không hỏi lại được) thì nút mở Cài đặt điện thoại.
 */
export function DevicePermissionNote({
  title,
  text,
  actionLabel,
  onAction,
  tone = 'deal',
}: {
  title?: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
  /** `deal` (cam): quyền đang tắt làm tính năng không chạy. `tint` (tím nhạt): lời mời cho phép lần đầu. */
  tone?: 'deal' | 'tint';
}) {
  return (
    <InfoNote tone={tone} icon={tone === 'deal' ? 'info' : 'lock'} title={title} live>
      <View style={{ gap: space[3] }}>
        <T variant="sub" color={tone === 'deal' ? colors.dealInk : colors.primaryDeep}>
          {text}
        </T>
        <Button label={actionLabel} variant="surface" size="sm" onPress={onAction} />
      </View>
    </InfoNote>
  );
}
