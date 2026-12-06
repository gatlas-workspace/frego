/**
 * Nội dung tấm chi tiết trên bản đồ Khám phá:
 * - 5b V32-KhamPhaQuan: quán đang tặng mã: chip lượt đến + người thích, "Quán đang tặng", vé từng mã.
 * - 5c V32-KhamPhaDiaDiem: địa điểm: chip lượt đến + người thích, vé mã của quán gần đó (nếu nơi này trong vùng tặng).
 * Nút tim chỉ có icon + nút chia sẻ (plan Khám phá, 5b/5c). Cặp Chỉ đường / Đặt xe cao 56 (quyết định 26).
 * Vé "Quà riêng cho bạn" (G08, phát mã khách quen) chưa có lệnh tin cậy nên KHÔNG vẽ.
 */
import { Pressable, View } from 'react-native';
import type { ExploreDealTicket, ExplorePlaceDetail, Object3DKey } from '@frego/core';
import { Button, Chip, focusRingStyle, Icon, IconButton, Object3D, T, Ticket, useFocusRing } from '@/components/ui';
import { pressScale } from '@/components/motion';
import { colors, HIT, iconSize } from '@/theme/tokens';

export interface PlaceDetailProps {
  detail: ExplorePlaceDetail;
  titleId: string;
  onToggleLike: () => void;
  onShare: () => void;
  onLikers: () => void;
  onDirections: () => void;
  onBook: () => void;
  booking: boolean;
  /** Bấm vé mã của quán gần đó → mở tấm quán. */
  onOpenShop: (ref: string) => void;
  /** Báo vị trí (px từ đầu nội dung) nơi nấc gọn của tấm dừng: hết đầu tấm và hàng chip. */
  onPeekAt?: (y: number) => void;
}

/** Chấm 8 trước dòng giờ mở cửa / "từ bạn" (`.kq-head`, `.kd-info`, `.kq-dist`). */
function Dot({ color }: { color: string }) {
  return <View aria-hidden style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />;
}

/**
 * Vé mã quán (`.tk` trong `.kq-sheet`): cảnh báo ngoài giờ (12/17 · 700, đệm 6/8), rồi MỘT hàng gồm chip trạng thái +
 * "HSD …" (t-label 600 `muted`). Vé mã của quán gần đó (`nearby`, V32-KhamPhaDiaDiem `.kd-tk`): vật 3D quán 20 trước tên,
 * giờ tặng là dòng t-label (cam ngoài giờ, xanh trong giờ) và HSD dòng riêng, không chip.
 */
function DealTicket({
  t,
  title,
  sub,
  onPress,
  a11y,
  nearby,
  object,
}: {
  t: ExploreDealTicket;
  title: string;
  sub: string;
  onPress?: () => void;
  a11y?: string;
  nearby?: boolean;
  object?: Object3DKey;
}) {
  const expiry = (
    <T variant="label" weight={600} color={colors.muted}>
      {t.expiryText}
    </T>
  );
  return (
    <Ticket
      tone="deal"
      amount={t.amount}
      providerId={t.providerId}
      vehicleClass={t.vehicleClass}
      showVehicle
      object={object}
      title={title}
      serviceText={null}
      sub={sub}
      onPress={onPress}
      accessibilityLabel={a11y ?? t.a11yLabel}
      notchColor={colors.surface}
    >
      {t.warnText ? (
        <View style={{ marginLeft: -8, marginRight: -6, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 10, backgroundColor: colors.deal }}>
          <T size={12} lineHeight={17} weight={700} color={colors.dealInk}>
            {t.warnText}
          </T>
        </View>
      ) : null}
      {nearby ? (
        <>
          <T variant="label" color={t.offeringNow ? colors.goodInk : colors.dealInk}>
            {t.statusText}
          </T>
          {expiry}
        </>
      ) : (
        <View style={{ paddingTop: 4, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 4, columnGap: 8 }}>
          <Chip text={t.statusText} tone={t.offeringNow ? 'good' : 'deal'} size="sm" />
          {expiry}
        </View>
      )}
    </Ticket>
  );
}

export function PlaceDetail({ detail: d, titleId, onToggleLike, onShare, onLikers, onOpenShop, onPeekAt }: Omit<PlaceDetailProps, 'onDirections' | 'onBook' | 'booking'>) {
  const likesRing = useFocusRing();
  const open = d.openText.startsWith('Đang mở');
  const title = (
    <T variant="screen" accessibilityRole="header" nativeID={titleId}>
      {d.name}
    </T>
  );
  const info = (
    <>
      <T variant="sub">{d.infoText}</T>
      {d.openText ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: d.isDeal ? 2 : 0 }}>
          {open ? <Dot color={colors.good} /> : null}
          <T variant="label" color={open ? colors.goodInk : colors.ink2} style={{ flexShrink: 1 }}>
            {d.openText}
          </T>
        </View>
      ) : null}
    </>
  );
  const buttons = (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {/* `.kq-ic`: 44 bo 14, icon 20; đã thích thì nền `badSoft`, tim đặc `bad`, không viền. */}
      <IconButton like={d.liked} likeTarget={d.name} onPress={onToggleLike} variant="e0" shape="rounded" iconSize={iconSize.md} />
      <IconButton icon="share" accessibilityLabel={`Chia sẻ ${d.name}`} onPress={onShare} variant="e0" shape="rounded" iconSize={iconSize.md} />
    </View>
  );
  return (
    // Quán `.kq-sheet`: gap 8. Địa điểm `.kd-sheet`: gap 10. Cặp nút và đệm dưới nằm ở `PlaceDetailActions` (ghim đáy tấm).
    <View style={{ paddingHorizontal: 20, paddingTop: 8, gap: d.isDeal ? 8 : 10 }}>
      {/* Nấc gọn của tấm (DECISIONS #42): đầu tấm + hàng chip. */}
      <View
        style={{ gap: d.isDeal ? 8 : 10 }}
        onLayout={(e) => onPeekAt?.(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}
      >
        {/* Đầu tấm: ô vật 48, tên, loại · địa chỉ, giờ mở cửa; nút tim + chia sẻ */}
        {d.isDeal ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <Object3D name={d.obj3d} size="row" tile={d.tileTone} />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              {title}
              {info}
            </View>
            {buttons}
          </View>
        ) : (
          // `.kd-head` dạng lưới: ô vật chiếm 2 hàng; tên + nút cùng hàng 1; địa chỉ, giờ mở chạy hết bề ngang dưới nút.
          // Thứ tự đọc như bảng (tên, địa chỉ/giờ, rồi nút): nút đặt cuối cây, ghim góc trên phải; hàng tên chừa chỗ 2 nút 44 + gap 6 + 12.
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <Object3D name={d.obj3d} size="row" tile={d.tileTone} />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <View style={{ minHeight: HIT, justifyContent: 'center', paddingRight: HIT * 2 + 6 + 12 }}>{title}</View>
              <View style={{ gap: 2 }}>{info}</View>
              <View style={{ position: 'absolute', top: 0, right: 0 }}>{buttons}</View>
            </View>
          </View>
        )}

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
          nearby
          object={d.nearbyTicket.shopObj3d}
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
    </View>
  );
}

/**
 * Cặp Chỉ đường / Đặt xe cao 56 (quyết định 26), ghim ở đáy tấm chi tiết nên thấy được cả ở nấc gọn.
 * Chỉ đường vẽ tuyến ngay trong app (tấm chỉ đường 5k1, plan 19), không mở Google Maps.
 * Đệm trên = khoảng cách giữa các khối của tấm; đệm dưới như bảng (quán 28, địa điểm 40).
 */
export function PlaceDetailActions({
  detail: d,
  onDirections,
  onBook,
  booking,
}: Pick<PlaceDetailProps, 'detail' | 'onDirections' | 'onBook' | 'booking'>) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: d.isDeal ? 8 : 10, paddingBottom: d.isDeal ? 28 : 40, backgroundColor: colors.surface }}>
      <Button
        label="Chỉ đường"
        variant="outline"
        size="lg"
        accessibilityLabel={`Chỉ đường tới ${d.name}`}
        onPress={onDirections}
        style={{ flex: 1 }}
      />
      <Button label="Đặt xe" size="lg" accessibilityLabel={`Đặt xe tới ${d.name}`} onPress={onBook} loading={booking} style={{ flex: 1 }} />
    </View>
  );
}
