/**
 * Nội dung tấm chi tiết trên bản đồ Khám phá:
 * - 5b V32-KhamPhaQuan: quán đang tặng mã: chip lượt đến + người thích, "Quán đang tặng", vé từng mã.
 * - 5c V32-KhamPhaDiaDiem: địa điểm: chip lượt đến + người thích, vé mã của quán gần đó (nếu nơi này trong vùng tặng).
 * Nút tim chỉ có icon + nút chia sẻ (plan Khám phá, 5b/5c). Cặp Chỉ đường / Đặt xe cao 56 (quyết định 26).
 * Vé "Quà riêng cho bạn" (G08, phát mã khách quen) chưa có lệnh tin cậy nên KHÔNG vẽ.
 */
import { Pressable, View } from 'react-native';
import type { ExploreDealTicket, ExplorePlaceDetail } from '@frego/core';
import { Button, Chip, focusRingStyle, Icon, Object3D, T, Ticket, useFocusRing } from '@/components/ui';
import { Pop, pressScale } from '@/components/motion';
import { colors, HIT, iconSize, radius } from '@/theme/tokens';

export interface PlaceDetailProps {
  detail: ExplorePlaceDetail;
  titleId: string;
  onToggleLike: () => void;
  likePopKey?: number;
  onShare: () => void;
  onLikers: () => void;
  onDirections: () => void;
  onBook: () => void;
  booking: boolean;
  /** Bấm vé mã của quán gần đó → mở tấm quán. */
  onOpenShop: (ref: string) => void;
}

function SquareIconButton({ icon, label, onPress, on, pressed, popKey }: { icon: 'heart' | 'share'; label: string; onPress: () => void; on?: boolean; pressed?: boolean; popKey?: number }) {
  const ring = useFocusRing();
  return (
    <Pressable
      onPress={onPress}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={pressed === undefined ? undefined : { selected: pressed }}
      aria-pressed={pressed}
      style={({ pressed: p }) => [
        {
          width: HIT,
          height: HIT,
          borderRadius: radius.chip,
          alignItems: 'center',
          justifyContent: 'center',
          // Đã thích: không viền (`.kq-ic` không `.e0`); còn lại thẻ `.e0` viền 1 `line`.
          borderWidth: on ? 0 : 1,
          borderColor: colors.line,
          backgroundColor: colors.surface,
        },
        pressScale(p),
        focusRingStyle(ring.visible),
      ]}
    >
      <Pop from={0.85} duration={160} trigger={popKey} skipMount fade={false}>
        <Icon name={icon} size={iconSize.lg} color={on ? colors.bad : colors.ink} filled={on} />
      </Pop>
    </Pressable>
  );
}

function DealTicket({ t, title, sub, onPress, a11y }: { t: ExploreDealTicket; title: string; sub: string; onPress?: () => void; a11y?: string }) {
  return (
    <Ticket
      tone="deal"
      amount={t.amount}
      providerId={t.providerId}
      vehicleClass={t.vehicleClass}
      showVehicle
      title={title}
      serviceText={null}
      sub={sub}
      status={{ text: t.statusText, tone: t.offeringNow ? 'good' : 'deal' }}
      onPress={onPress}
      accessibilityLabel={a11y ?? t.a11yLabel}
      notchColor={colors.surface}
    >
      {t.warnText ? (
        <View style={{ marginHorizontal: -6, paddingVertical: 4, paddingHorizontal: 6, borderRadius: 10, backgroundColor: colors.deal }}>
          <T size={13} lineHeight={18} weight={600} color={colors.dealInk}>
            {t.warnText}
          </T>
        </View>
      ) : null}
      <T variant="label" color={colors.ink2}>
        {t.expiryText}
      </T>
    </Ticket>
  );
}

export function PlaceDetail({ detail: d, titleId, onToggleLike, likePopKey, onShare, onLikers, onDirections, onBook, booking, onOpenShop }: PlaceDetailProps) {
  const likesRing = useFocusRing();
  const open = d.openText.startsWith('Đang mở');
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28, gap: 10 }}>
      {/* Đầu tấm: ô vật 48, tên, loại · địa chỉ, giờ mở cửa; nút tim + chia sẻ */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <Object3D name={d.obj3d} size="row" tile={d.tileTone} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="screen" accessibilityRole="header" nativeID={titleId}>
            {d.name}
          </T>
          <T variant="sub">{d.infoText}</T>
          {d.openText ? (
            <T variant="label" color={open ? colors.goodInk : colors.ink2}>
              {d.openText}
            </T>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <SquareIconButton
            icon="heart"
            on={d.liked}
            pressed={d.liked}
            popKey={likePopKey}
            label={d.liked ? `Bỏ thích ${d.name}` : `Thích ${d.name}`}
            onPress={onToggleLike}
          />
          <SquareIconButton icon="share" label={`Chia sẻ ${d.name}`} onPress={onShare} />
        </View>
      </View>

      {/* Chip lượt đến + số người thích (bấm mở danh sách người thích, 5i) */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 8 }}>
        <Chip text={d.visitChip} tone={d.visits > 0 ? 'brand' : 'neu'} />
        {d.likeCount > 0 ? (
          <Pressable
            onPress={onLikers}
            onFocus={likesRing.onFocus}
            onBlur={likesRing.onBlur}
            accessibilityRole="link"
            accessibilityLabel={d.likersA11y}
            style={({ pressed }) => [{ minHeight: HIT, marginVertical: -8, justifyContent: 'center' }, pressScale(pressed), focusRingStyle(likesRing.visible)]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, height: 28, paddingLeft: 10, paddingRight: 6, borderRadius: 14, backgroundColor: colors.badSoft }}>
              <T variant="label" color={colors.errInk}>
                {d.likeText}
              </T>
              <Icon name="chev" size={iconSize.sm} color={colors.errInk} />
            </View>
          </Pressable>
        ) : (
          <Chip text={d.likeText} tone="neu" />
        )}
      </View>

      {d.isDeal ? (
        <View style={{ gap: 8 }}>
          <T variant="sec" accessibilityRole="header">
            {d.dealHeading}
          </T>
          {d.dealTickets.map((t) => (
            <DealTicket key={t.campaignId} t={t} title="Đặt xe tới quán" sub={t.ruleText} />
          ))}
        </View>
      ) : d.nearbyTicket ? (
        <DealTicket
          t={d.nearbyTicket}
          title={`Mã của ${d.nearbyTicket.shopName}`}
          sub={d.nearbyTicket.note}
          onPress={() => onOpenShop(d.nearbyTicket!.shopRef)}
          a11y={`Mã của ${d.nearbyTicket.shopName}: ${d.nearbyTicket.a11yLabel.replace('Đặt xe tới quán: ', '')}. ${d.nearbyTicket.note}. Xem quán`}
        />
      ) : null}

      <T variant="sub">
        {d.isDeal
          ? '“Đã đến” tính từ chuyến bạn đặt qua Frego.'
          : d.nearbyTicket
            ? 'Thích để lưu nơi này và thấy nó nổi bật trên bản đồ của bạn. Đặt xe tới đây vẫn được mã của quán gần đó.'
            : 'Thích để lưu nơi này và thấy nó nổi bật trên bản đồ của bạn.'}
      </T>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Button
          label="Chỉ đường"
          variant="outline"
          size="lg"
          accessibilityLabel={`Chỉ đường tới ${d.name} (mở Google Maps)`}
          onPress={onDirections}
          style={{ flex: 1 }}
        />
        <Button label="Đặt xe" size="lg" accessibilityLabel={`Đặt xe tới ${d.name}`} onPress={onBook} loading={booking} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
