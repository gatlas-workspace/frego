import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { formatVndSpoken, MINUS, serviceShortLabel, type Object3DKey, type ProviderId, type VehicleClass } from '@frego/core';
import { easeOut, isReducedMotion, Pop, useReducedMotion } from '@/components/motion';
import { haptics } from '@/lib/haptics';
import { button, colors, elevation, gradient, iconSize, motion, price, priceWeight, sel, shadow, ticket } from '@/theme/tokens';
import { Button, focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { Chip } from './Chip';
import { DashLine } from './Dash';
import { GradientFill, type GradientSpec } from './Hero';
import { Icon } from './Icon';
import { Object3D } from './Object3D';
import { Price } from './Price';
import { T } from './Text';
import { VehicleTile } from './VehicleTile';

/** Tông cuống vé: `brand` tím = Frego tặng (quà chào mừng, FREGO20, đổi điểm, mã công khai); `deal` cam = quán, nhãn hàng tặng. */
export type TicketTone = 'brand' | 'deal';

/** Tông chip trên thân vé (`.chip` cao 24). */
export type TicketChipTone = 'good' | 'deal' | 'brand' | 'neu';

export interface TicketChip {
  text: string;
  /** Mặc định: chip đầu thân vé `brand`, chip hạn dùng `neu`. */
  tone?: TicketChipTone;
}

export interface TicketAction {
  /** Chữ nút (không có "›"), VD "Xem mã", "Đặt xe", "Đổi". */
  label: string;
  /**
   * Bấm nút. Bỏ trống khi cả vé đã bấm được (`onPress` của vé): nút chỉ để nhìn, không lồng nút trong nút.
   */
  onPress?: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  loading?: boolean;
}

export interface TicketAttach {
  /** Đã chọn: viền 2 `primary`, nét ngăn cuống liền, nút "Chọn" nền tím nhạt có dấu tích (quyết định 29). */
  attached: boolean;
  onToggle: () => void;
  /** Tên mã đọc trong nhãn nút ("Chọn FREGO20", trạng thái chọn đọc qua `selected`). Mặc định `title`. */
  name?: string;
}

export interface TicketProps {
  /** Tông cuống (xem `TicketTone`). */
  tone: TicketTone;
  /** Mã hết hạn hoặc đã dùng: cuống xám (dải `bg` → `line`, chữ `ink2`, nét `handle`), như V32-MaKhongConDung. */
  inactive?: boolean;

  /* ── Cuống ── */
  /** Số tiền giảm (đ): `<Price discount size="stub">` "−20.000đ", đọc "giảm 20.000 đồng". */
  amount?: number;
  /** Số tiền đã định dạng (khi chưa có `amount`), VD "−20.000đ". Chỉ dùng cho dữ liệu cũ. */
  amountText?: string;
  /**
   * Vật 3D (khoá `obj3d` của services): ngành quán (`cafe`…), `gift` (quà Frego), `coins` (đổi điểm), `coupon` (mã công khai).
   * Cuống có ô xe thì vật này thành icon 20 trước tên (V32-GanVoucher, V32-ThanhPhan), không thì là vật 56 trên cuống.
   */
  object?: Object3DKey;
  /** Hãng của mã: cùng `vehicleClass` cho dòng "Dùng cho <hãng> <loại xe>" và ô xe trên cuống cam. */
  providerId?: ProviderId;
  vehicleClass?: VehicleClass;
  /**
   * Cuống có ô xe kèm logo hãng (mã quán tặng). Mặc định: bật với cuống cam khi biết hãng và loại xe.
   * Có logo thì không ghi tên hãng dưới số tiền (quyết định 19).
   */
  showVehicle?: boolean;
  /** Nhãn nguồn dưới số tiền (t-label): "Frego", "Quán tài trợ", "Đổi điểm", "Công khai" (`sourceLabel` của services). */
  sourceLabel?: string;
  /** Thay toàn bộ hình trên cuống (hiếm dùng; VD logo hãng 48 của mã công khai đang tạm ẩn). */
  stubArt?: ReactNode;
  /**
   * Vé vừa xé (V32-QuaChaoMung): lỗ bấm tròn 14 trên cuống (màu `notchColor`, bóng trong) hiện ở 640ms, rồi cuống dịch −4
   * ở 720ms. Giảm chuyển động: vẽ ngay trạng thái cuối, không chuyển động.
   */
  punched?: boolean;

  /* ── Thân ── */
  /** Chip đầu thân vé, VD `{ text: 'Quà chào mừng' }` (V32-XacNhan, V32-TrangChu). */
  chip?: TicketChip;
  /** Tên mã hoặc tên quán (t-card), VD "FREGO20", "Cà phê Mây", "Đổi từ 500 điểm". */
  title: string;
  /**
   * Phần bên phải hàng tên, căn trên (V32-MaKhongConDung "Tạm ẩn": chip trạng thái cùng hàng với tên hãng).
   * Có `titleAside` hoặc `titleBelow` thì tên nằm trong cột trái, khoảng 8 với phần bên phải.
   */
  titleAside?: ReactNode;
  /** Nội dung dưới tên, trong cột trái của hàng tên, khoảng 4 (V32-MaKhongConDung: chip "Mã công khai"). */
  titleBelow?: ReactNode;
  /**
   * Thân vé chỉ là một câu (V32-QuangCao "Vé quà"): `title` vẽ 14/20/600 (`meta`), thân căn giữa theo chiều dọc, khoảng 8.
   */
  note?: boolean;
  /**
   * Dòng "Dùng cho …" (t-sub) ngay dưới tên. Mặc định tự ghép từ `providerId` + `vehicleClass` ("Dùng cho Grab ô tô").
   * Truyền chuỗi để thay phần sau "Dùng cho"; `null` để ẩn.
   */
  serviceText?: string | null;
  /** Dòng phụ (t-sub), một hoặc nhiều dòng, VD "Quà chào mừng khi bạn tham gia Frego". */
  sub?: string | readonly string[];
  /** Địa chỉ ngắn của quán (t-sub), VD "Lê Thánh Tôn, gần Chợ Bến Thành". */
  address?: string | null;
  /** Thêm icon ghim 16 trước địa chỉ (V32-ViVoucher). Mặc định tắt như V32-ThanhPhan. */
  addressIcon?: boolean;
  /**
   * Chữ phụ gọn 12/17 (dòng "Dùng cho …", dòng phụ, địa chỉ; ghim địa chỉ 14), như vé trong V32-ViVoucher
   * (`.t-sub` `font-size:12px;line-height:17px`). Mặc định `.t-sub` 13 với dòng 19 của vé.
   */
  compactSub?: boolean;
  /** Chip cuối vé bên trái (hạn dùng): `{ text: 'HSD 27/12/2026' }` (neu) hoặc `{ text: 'Còn 3 ngày', tone: 'deal' }`. */
  status?: TicketChip;
  /** Nút cuối vé bên phải: `.btn-2` cỡ nhỏ. */
  action?: TicketAction;
  /** Nút "Chọn" bật/tắt (bước gắn voucher, quyết định 29). Không dùng cùng `action`. */
  attach?: TicketAttach;
  /** Nội dung thêm trong thân vé, trước hàng cuối. */
  children?: ReactNode;

  /* ── Chung ── */
  /** Cả vé bấm được (co .985 khi nhấn). Khi đó `action` chỉ để nhìn. Không dùng cùng `attach`. */
  onPress?: () => void;
  /** Nhãn đọc khi cả vé bấm được (mặc định ghép từ nguồn, tên, số tiền, dòng dịch vụ, dòng phụ, hạn dùng, chữ nút). */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Màu hai khuyết bán nguyệt = màu nền phía sau vé (mặc định `bg`; vé trên nền trắng truyền `colors.surface`). */
  notchColor?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Cuống xám (hết hạn, đã dùng): chỉ ghép từ token màu có sẵn. */
const STUB_MUTED: GradientSpec = { colors: [colors.bg, colors.line], locations: [0, 1], angle: gradient.stubDeal.angle };

/** Bề rộng tối thiểu nút "Chọn" để dấu tích hiện/ẩn không làm xô vé (V32-GanVoucher `min-width:104px`). */
const ATTACH_MIN_WIDTH = 104;

function stubLook(tone: TicketTone, inactive: boolean) {
  if (inactive) return { spec: STUB_MUTED, color: colors.ink2, dash: colors.handle };
  return tone === 'brand'
    ? { spec: gradient.stubBrand as GradientSpec, color: ticket.brand.color, dash: ticket.brand.dashColor }
    : { spec: gradient.stubDeal as GradientSpec, color: ticket.deal.color, dash: ticket.deal.dashColor };
}

/**
 * Thẻ vé v3.2 `.tk` (V32-ThanhPhan "Thẻ vé", V32-ViVoucher, V32-DiemThuong, V32-GanVoucher):
 * cuống 108 (dải màu 165°, nét đứt ngăn) với 3 tầng vật 3D 56 hoặc ô xe → số tiền → nhãn nguồn;
 * hai khuyết bán nguyệt 18×9 nằm trong thẻ; thân vé: chip, tên t-card, "Dùng cho …", dòng phụ, hàng cuối (chip hạn + nút `.btn-2`).
 * Thẻ `.e1` bo 20; có `attach` thì viền 2 (`sel-off` / `sel-on`, thân vẫn trắng).
 */
export function Ticket(props: TicketProps) {
  const {
    tone,
    inactive = false,
    amount,
    amountText,
    object,
    providerId,
    vehicleClass,
    sourceLabel,
    stubArt,
    punched = false,
    chip: topChip,
    title,
    titleAside,
    titleBelow,
    note = false,
    serviceText,
    sub,
    address,
    addressIcon = false,
    compactSub = false,
    status,
    action,
    attach,
    children,
    onPress,
    accessibilityLabel,
    accessibilityHint,
    notchColor = colors.bg,
    style,
    testID,
  } = props;
  const reduced = useReducedMotion();
  const ring = useFocusRing();

  // Vé vừa xé: cuống dịch −4 (q31Tear 180ms, trễ 720ms). Giảm chuyển động: đứng yên ở trạng thái cuối.
  const tear = useRef(new Animated.Value(punched && !isReducedMotion() ? 0 : 1)).current;
  useEffect(() => {
    if (!punched) return;
    if (isReducedMotion()) {
      tear.setValue(1);
      return;
    }
    tear.setValue(0);
    const a = Animated.timing(tear, {
      toValue: 1,
      duration: motion.fast,
      delay: PUNCH.tearDelay,
      easing: easeOut,
      useNativeDriver: Platform.OS !== 'web',
    });
    a.start();
    return () => a.stop();
  }, [punched, tear]);
  useEffect(() => {
    if (punched && reduced) tear.setValue(1);
  }, [punched, reduced, tear]);

  // Bật nhẹ cuống mỗi lần vừa gắn (gvPunch .96 → 1, 180ms); bỏ gắn thì không.
  const punch = useRef({ last: attach?.attached ?? false, n: 0 });
  if (attach && attach.attached !== punch.current.last) {
    if (attach.attached) punch.current.n += 1;
    punch.current.last = attach.attached;
  }

  const hasVehicle = !!(providerId && vehicleClass);
  const showVehicle = props.showVehicle ?? (tone === 'deal' && hasVehicle);
  const look = stubLook(tone, inactive);
  const attached = attach?.attached === true;
  const bw = attach ? sel.on.borderWidth : elevation.e1.borderWidth;
  const service =
    serviceText === null ? null : serviceText ? serviceText : hasVehicle ? serviceShortLabel(providerId!, vehicleClass!) : null;
  const subs: readonly string[] = sub == null ? [] : typeof sub === 'string' ? [sub] : sub;
  const spokenAmount =
    typeof amount === 'number' ? `giảm ${formatVndSpoken(Math.abs(amount))}` : amountText ? amountText.replace(MINUS, 'giảm ') : '';

  /* ── Cuống ── */
  const art =
    stubArt ??
    (showVehicle && hasVehicle ? (
      <VehicleTile brand={providerId!} kind={vehicleClass!} />
    ) : object ? (
      <Object3D name={object} size="card" />
    ) : null);

  const stubInner = (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: ticket.stubGap,
        paddingVertical: ticket.stubPaddingVertical,
        paddingHorizontal: ticket.stubPaddingHorizontal,
      }}
    >
      {punched && art ? <View style={{ marginTop: PUNCH.artOffset }}>{art}</View> : art}
      {typeof amount === 'number' ? (
        <Price amount={amount} discount size="stub" color={look.color} align="center" numberOfLines={1} adjustsFontSizeToFit />
      ) : amountText ? (
        <T
          weight={priceWeight.amount}
          size={price.stub.fontSize}
          lineHeight={price.stub.lineHeight}
          color={look.color}
          align="center"
          tabular
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ letterSpacing: price.stub.letterSpacing }}
        >
          {amountText}
        </T>
      ) : null}
      {sourceLabel ? (
        <T variant="label" color={look.color} align="center" numberOfLines={2}>
          {sourceLabel}
        </T>
      ) : null}
    </View>
  );

  const stubStyle: ViewStyle = {
    width: ticket.stubWidth,
    flexDirection: 'row',
    overflow: 'hidden',
    borderTopLeftRadius: ticket.radius - bw,
    borderBottomLeftRadius: ticket.radius - bw,
  };
  // Lỗ bấm 14 giữa cuống, cách mép trên 10 (q31Hole: hiện dần và nở từ .9, 120ms, trễ 640ms).
  const hole = punched ? (
    <Pop
      from={0.9}
      duration={motion.press}
      delay={PUNCH.holeDelay}
      style={{
        position: 'absolute',
        top: PUNCH.holeTop,
        left: (ticket.stubWidth - ticket.dashWidth - PUNCH.hole) / 2,
      }}
    >
      <View
        accessible={false}
        aria-hidden
        pointerEvents="none"
        style={{
          width: PUNCH.hole,
          height: PUNCH.hole,
          borderRadius: PUNCH.hole / 2,
          backgroundColor: notchColor,
          boxShadow: shadow.hole,
        }}
      />
    </Pop>
  ) : null;
  const stubContent = (
    <>
      <GradientFill spec={look.spec} />
      {attach ? (
        <Pop from={0.96} fade={false} duration={motion.fast} skipMount trigger={punch.current.n} style={{ flex: 1 }}>
          {stubInner}
        </Pop>
      ) : (
        stubInner
      )}
      {attached ? (
        <View accessible={false} aria-hidden style={{ width: ticket.dashWidth, alignSelf: 'stretch', backgroundColor: colors.primary }} />
      ) : (
        <DashLine color={look.dash} thickness={ticket.dashWidth} />
      )}
      {hole}
    </>
  );
  const stub = punched ? (
    <Animated.View
      style={[stubStyle, { transform: [{ translateX: tear.interpolate({ inputRange: [0, 1], outputRange: [0, PUNCH.tear] }) }] }]}
    >
      {stubContent}
    </Animated.View>
  ) : (
    <View style={stubStyle}>{stubContent}</View>
  );

  const notch = (pos: 'top' | 'bottom') => (
    <View
      accessible={false}
      aria-hidden
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: ticket.stubWidth - ticket.notchWidth / 2,
        // Vé có viền 2 (gắn mã): khuyết cắt qua viền như V32-ThanhPhan; vé `.e1`: nằm ngay dưới viền 1.
        [pos]: attach ? -bw : 0,
        width: ticket.notchWidth,
        height: ticket.notchHeight,
        backgroundColor: notchColor,
        ...(pos === 'top'
          ? { borderBottomLeftRadius: ticket.notchHeight, borderBottomRightRadius: ticket.notchHeight }
          : { borderTopLeftRadius: ticket.notchHeight, borderTopRightRadius: ticket.notchHeight }),
      }}
    />
  );

  /* ── Thân ── */
  const titleObject = showVehicle && hasVehicle && object && !stubArt ? object : null;

  let footerRight: ReactNode = null;
  if (attach) {
    const name = attach.name ?? title;
    footerRight = (
      <View style={{ minWidth: ATTACH_MIN_WIDTH }}>
        <Button
          label="Chọn"
          variant={attached ? 'secondary' : 'outline'}
          size="xs"
          icon={attached ? 'check' : undefined}
          pressed={attached}
          onPress={() => {
            haptics.selection();
            attach.onToggle();
          }}
          accessibilityLabel={`Chọn ${name}`}
        />
      </View>
    );
  } else if (action) {
    footerRight =
      onPress || !action.onPress ? (
        // Cả vé là nút: chỉ vẽ hình nút `.btn-2` (không lồng nút trong nút).
        <View
          accessible={false}
          aria-hidden
          style={{
            minHeight: button.heightSm,
            paddingHorizontal: button.paddingHorizontalSm,
            borderRadius: button.radiusSm,
            backgroundColor: button.secondary.backgroundColor,
            justifyContent: 'center',
          }}
        >
          <T variant="buttonSm" color={button.secondary.color} numberOfLines={1}>
            {action.label}
          </T>
        </View>
      ) : (
        <Button
          label={action.label}
          variant="secondary"
          size="sm"
          block={false}
          disabled={action.disabled}
          loading={action.loading}
          onPress={action.onPress}
          accessibilityLabel={action.accessibilityLabel}
        />
      );
  }
  const hasFooter = !!(status || footerRight);
  const subSize = compactSub
    ? { size: TICKET_SUB_COMPACT.size, lineHeight: TICKET_SUB_COMPACT.lineHeight }
    : { lineHeight: TICKET_LINE.sub };

  const titleRow = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      {titleObject ? <Object3D name={titleObject} size="inline" /> : null}
      {note ? (
        <T variant="meta" style={{ flexShrink: 1 }}>
          {title}
        </T>
      ) : (
        <T variant="card" lineHeight={TICKET_LINE.card} style={{ flexShrink: 1 }}>
          {title}
        </T>
      )}
    </View>
  );

  const body = (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        paddingTop: ticket.bodyPadding.top,
        paddingRight: ticket.bodyPadding.right,
        paddingBottom: ticket.bodyPadding.bottom,
        paddingLeft: ticket.bodyPadding.left,
        gap: note ? TICKET_NOTE_GAP : ticket.bodyGap,
        justifyContent: note ? 'center' : undefined,
      }}
    >
      {topChip ? <Chip text={topChip.text} tone={topChip.tone ?? 'brand'} size="sm" /> : null}
      {titleAside || titleBelow ? (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flexShrink: 1, minWidth: 0, alignItems: 'flex-start', gap: 4 }}>
            {titleRow}
            {titleBelow}
          </View>
          {titleAside ? <View style={{ flexShrink: 0 }}>{titleAside}</View> : null}
        </View>
      ) : (
        titleRow
      )}
      {service ? (
        <T variant="sub" {...subSize}>
          {`Dùng cho ${service}`}
        </T>
      ) : null}
      {subs.map((s, i) => (
        <T key={i} variant="sub" {...subSize}>
          {s}
        </T>
      ))}
      {address ? (
        addressIcon ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <View style={{ marginTop: compactSub ? 1 : 2 }}>
              <Icon name="pin" size={compactSub ? TICKET_SUB_COMPACT.icon : iconSize.sm} color={colors.ink2} />
            </View>
            <T variant="sub" {...subSize} style={{ flex: 1, minWidth: 0 }}>
              {address}
            </T>
          </View>
        ) : (
          <T variant="sub" {...subSize}>
            {address}
          </T>
        )
      ) : null}
      {children}
      {hasFooter ? (
        <View
          style={{
            marginTop: 'auto',
            paddingTop: 4,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {status ? <Chip text={status.text} tone={status.tone ?? 'neu'} size="sm" /> : null}
          {/* Chật thì nút xuống dòng, vẫn sát phải; không chồng lên chip. */}
          {footerRight ? <View style={{ marginLeft: 'auto' }}>{footerRight}</View> : null}
        </View>
      ) : null}
    </View>
  );

  /* ── Khung ── */
  const frame: ViewStyle = attach
    ? { ...(attached ? sel.on : sel.off), backgroundColor: colors.surface, boxShadow: shadow.e1 }
    : { ...elevation.e1 };
  const box: ViewStyle = { position: 'relative', flexDirection: 'row', borderRadius: ticket.radius, ...frame };

  const content = (
    <>
      {stub}
      {body}
      {notch('top')}
      {notch('bottom')}
    </>
  );

  if (onPress && !attach) {
    const label =
      accessibilityLabel ??
      [topChip?.text ?? sourceLabel, title, spokenAmount, service ? `dùng cho ${service}` : '', ...subs, address, status?.text, action?.label]
        .filter(Boolean)
        .join(', ');
    return (
      <Pressable
        onPress={onPress}
        onFocus={ring.onFocus}
        onBlur={ring.onBlur}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        testID={testID}
        style={({ pressed }) => [box, pressFeedback(pressed, 'row', reduced), focusRingStyle(ring.visible, false, shadow.e1), style]}
      >
        {content}
      </Pressable>
    );
  }
  return (
    <View testID={testID} style={[box, style]}>
      {content}
    </View>
  );
}

/** Thẻ vé giữ cỡ gọn của v3.1 (góp ý 05/12/2026 trên các bảng V32: `.tk .t-card` 20, `.tk .t-sub` 19). */
const TICKET_LINE = { card: 20, sub: 19 } as const;
/** Chữ phụ gọn trên vé (`compactSub`, V32-ViVoucher): 12/17, ghim 14. */
const TICKET_SUB_COMPACT = { size: 12, lineHeight: 17, icon: 14 } as const;
/** Thân vé một câu (`note`, V32-QuangCao `.tk-body` `gap:8px`). */
const TICKET_NOTE_GAP = 8;
/**
 * Vé vừa xé (`punched`, V32-QuaChaoMung `.hole`, `.tear`): lỗ 14 cách mép trên 10, vật 3D lùi xuống 10;
 * lỗ hiện ở 640ms, cuống dịch −4 ở 720ms (sau khi vé trồi lên).
 */
const PUNCH = { hole: 14, holeTop: 10, artOffset: 10, holeDelay: 640, tearDelay: 720, tear: -4 } as const;
