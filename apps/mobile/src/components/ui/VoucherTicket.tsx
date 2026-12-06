import type { StyleProp, ViewStyle } from 'react-native';
import { placeObject3D, type CategoryKey, type Obj3DKey, type Object3DKey, type ProviderId, type VehicleClass } from '@frego/core';
import { type BrandLogoKind } from './BrandLogo';
import { Ticket } from './Ticket';

export type VoucherTag = 'sponsor' | 'frego' | 'public';

export interface VoucherTicketProps {
  /** Logo cuống vé (design `logo`: cup, f, bowl, lotus, gr, gym, book, cake). Nhận `CategoryKey | 'frego' | ProviderId` của core; `gr` = grab. */
  logo: BrandLogoKind | 'gr';
  /** Số tiền giảm (design `amount`; core `amountText`). */
  amountText: string;
  /** Dịch vụ (design `service`; core `serviceText`). v3.2: thành dòng "Dùng cho …" trên thân vé. Rỗng thì ẩn. */
  serviceText?: string;
  /** Loại mã (design `tag`): sponsor cuống cam "Quán tài trợ" · frego cuống tím "Frego" · public cuống tím "Công khai". */
  tag: VoucherTag;
  /** Chữ chip đầu thân vé (design `tagText`), VD "Quà chào mừng". */
  tagText?: string;
  /** Tên mã/quán (design `title`; `WalletGiftView.title`). */
  title?: string;
  /** Bí danh của `title` cho `AttachItemView.name`. */
  name?: string;
  /** Dòng điều kiện (design `line`; `WalletGiftView.line`). */
  line?: string;
  /** Bí danh của `line` cho `AttachItemView.conditionLine`. */
  conditionLine?: string;
  /**
   * Icon trước dòng điều kiện (design `lineIcon`).
   * @deprecated Thân vé v3.2 không có icon trước dòng phụ; bỏ qua.
   */
  lineIcon?: 'spark' | 'none';
  /** Dòng nhỏ cuối (design `meta`; core `metaText`). Hạn dùng ("HSD 30/11/2026", "Còn 3 ngày") thành chip cuối vé; câu khác thành dòng phụ. */
  metaText?: string;
  /**
   * Kiểu (design `mode`):
   * - link: cả vé bấm được, cuối vé có hình nút `action` (Ví voucher)
   * - attach: nút "Chọn" bật/tắt (bước gắn voucher, quyết định 29); không ghi "Dùng cho …" vì nhóm đã ghi hãng, loại xe
   * - static: chỉ hiển thị
   */
  mode?: 'link' | 'attach' | 'static';
  /** Đã gắn (design `attached`) khi mode = attach. */
  attached?: boolean;
  /** Bấm nút "Chọn" (design `onToggle`). */
  onToggle?: () => void;
  /** Chữ hành động khi mode = link (design `action`), VD "Xem mã ›", "Dùng ›". */
  action?: string;
  /** Bấm cả vé (mode = link). */
  onPress?: () => void;
  /** Màu hai khuyết = màu nền phía sau vé (mặc định nền trang; nền trắng thì truyền colors.surface). */
  notchColor?: string;
  style?: StyleProp<ViewStyle>;

  /*
   * Trường v3.2 của services (đợt 0g). Có sẵn khi truyền thẳng `{...gift}` (`WalletGiftView`) hay `{...item}` (`AttachItemView`).
   */
  /** Số tiền giảm (đ) cho `<Price discount>`. */
  amount?: number;
  /** Vật 3D trên cuống (ngành quán, `gift`, `coupon`). Mặc định suy từ `logo`. */
  obj3d?: Obj3DKey;
  /** Hãng, loại xe: dòng "Dùng cho …" và ô xe trên cuống cam. */
  providerId?: ProviderId;
  vehicleClass?: VehicleClass;
  /** Nhãn nguồn dưới số tiền. Mặc định theo `tag`. */
  sourceLabel?: string;
  /** Địa chỉ ngắn của quán. */
  address?: string | null;
  /** Dòng ngắn của màn Gắn voucher (đã gồm HSD): thay `line` và chip hạn. */
  shortLine?: string;
}

const SOURCE_LABEL: Record<VoucherTag, string> = { sponsor: 'Quán tài trợ', frego: 'Frego', public: 'Công khai' };

/** Vật 3D trên cuống suy từ logo cũ: ngành quán → vật ngành; Frego → hộp quà; logo hãng (mã công khai) → phiếu giảm giá. */
function objectFromLogo(logo: BrandLogoKind | 'gr'): Object3DKey {
  switch (logo) {
    case 'frego':
    case 'f':
      return 'gift';
    case 'grab':
    case 'gr':
    case 'be':
    case 'gsm':
      return 'coupon';
    case 'cup':
      return 'cafe';
    case 'lotus':
      return 'tea';
    default:
      return placeObject3D(logo as CategoryKey);
  }
}

/** Vật 3D của services có thể là loại xe (`bike`/`car4`/`car7`): trên cuống vé chỉ nhận vật, không nhận xe rời. */
function asObject(k: Obj3DKey | undefined): Object3DKey | undefined {
  if (!k || k === 'bike' || k === 'car4' || k === 'car7') return undefined;
  return k as Object3DKey;
}

/**
 * UiVoucherTicket: vé voucher (giữ API v3), nay vẽ bằng `Ticket` v3.2: cuống cam (quán tặng) hoặc tím (Frego, công khai),
 * số tiền + nhãn nguồn trên cuống, khuyết bán nguyệt, thân vé có chip, tên, "Dùng cho …", dòng phụ, chip hạn và nút `.btn-2`.
 * Truyền thẳng `WalletGiftView` (`{...gift}`) hoặc `AttachItemView` (`{...item}`).
 * @deprecated Màn mới dùng `Ticket` (props rõ hơn: `tone`, `amount`, `object`, `status`, `action`, `attach`).
 */
export function VoucherTicket(props: VoucherTicketProps) {
  const {
    logo,
    amountText,
    serviceText,
    tag,
    tagText,
    metaText,
    mode = 'link',
    attached = false,
    onToggle,
    action = 'Xem mã ›',
    onPress,
    notchColor,
    style,
    amount,
    obj3d,
    providerId,
    vehicleClass,
    sourceLabel,
    address,
    shortLine,
  } = props;
  const title = props.title ?? props.name ?? '';
  const line = shortLine || props.line || props.conditionLine || '';
  const actionLabel = action.replace(/\s*›$/, '');
  const hasVehicle = !!(providerId && vehicleClass);
  // Hạn dùng ngắn ("HSD 30/11/2026", "Còn 3 ngày", "Hết hạn hôm nay") thành chip cuối vé; câu dài (nguồn, trạng thái) thành dòng phụ.
  const metaChip = !!metaText && !shortLine && /^(HSD|Còn|Hết)/.test(metaText);
  const subs = [line, !metaChip && !shortLine ? metaText : ''].filter((x): x is string => !!x);

  return (
    <Ticket
      tone={tag === 'sponsor' ? 'deal' : 'brand'}
      amount={amount}
      amountText={amount === undefined ? amountText : undefined}
      object={asObject(obj3d) ?? objectFromLogo(logo)}
      providerId={providerId}
      vehicleClass={vehicleClass}
      sourceLabel={sourceLabel ?? SOURCE_LABEL[tag]}
      chip={tagText ? { text: tagText } : undefined}
      title={title}
      serviceText={mode === 'attach' ? null : hasVehicle ? undefined : serviceText ? serviceText : null}
      sub={subs.length ? subs : undefined}
      address={address}
      status={metaChip ? { text: metaText! } : undefined}
      action={mode === 'link' ? { label: actionLabel } : undefined}
      attach={mode === 'attach' && onToggle ? { attached, onToggle, name: title } : undefined}
      onPress={mode === 'link' ? onPress : undefined}
      notchColor={notchColor}
      style={style}
    />
  );
}
