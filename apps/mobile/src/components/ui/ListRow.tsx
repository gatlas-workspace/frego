import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import type { IconName, ProviderId } from '@frego/core';
import { Avatar } from './Avatar';
import { BrandLogo } from './BrandLogo';
import { Button, focusRingStyle, pressFeedback, useFocusRing } from './Button';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { T } from './Text';
import { Toggle } from './Toggle';
import { haptics } from '@/lib/haptics';
import { useReducedMotion } from '@/components/motion';
import { colors, iconSize, radius } from '@/theme/tokens';

/** Phần đầu: icon (ô 40 bo 12) · mono (ô chữ viết tắt) · logo (logo hãng) · avatar (ảnh đại diện 40) · none. */
export type ListRowLead = 'icon' | 'mono' | 'logo' | 'avatar' | 'none';
/** Phần cuối: chev (mũi tên) · external (mở trang ngoài) · toggle (công tắc) · action (nút `.btn-2` nhỏ) · done (chip `c-good`) · none. */
export type ListRowTrail = 'none' | 'chev' | 'external' | 'toggle' | 'action' | 'done';

export interface ListRowProps {
  /** Phần đầu (xem `ListRowLead`). Mặc định theo prop có mặt: `leading` → `icon` → `mono` → `logo` → `avatarName`. */
  lead?: ListRowLead;
  /** Phần đầu tuỳ ý (VD ô vật 3D 52 bo 14 ở "Giới thiệu bạn bè"). Ưu tiên hơn mọi kiểu `lead`. Phải là trang trí. */
  leading?: ReactNode;
  /** Icon 20 phần đầu (clock, pin, user, ticket, bell, link, shield, mail, receipt…). */
  icon?: IconName;
  /**
   * Tông ô icon (cùng tên với tông `Chip`): `brand` (nền `primarySoft`, icon `primary`, mặc định) | `neu` (nền `surfaceAlt`,
   * icon `ink2`, kiểu hàng Tài khoản). `tint`/`neutral` là tên cũ của `brand`/`neu` (@deprecated).
   */
  leadTone?: 'brand' | 'neu' | 'tint' | 'neutral';
  /** Chữ viết tắt khi lead = mono (VD "VP"). */
  mono?: string;
  /** Logo hãng khi lead = logo: grab | be | gsm. */
  logo?: ProviderId;
  /** Tên để vẽ ảnh đại diện 40 khi lead = avatar (V32-KhamPhaNguoiThich). */
  avatarName?: string;
  /** Tiêu đề (`.t-card`). */
  title: string;
  /**
   * Hậu tố tiêu đề, cùng dòng, đậm 600 màu `ink2` (V32-QuyenDuLieu "Ghi khám phá · Khi mở app": truyền " · Khi mở app").
   * Trình đọc màn hình đọc liền với tiêu đề.
   */
  titleSuffix?: string;
  /** Phần in đậm đứng trước tiêu đề, cho kết quả tìm kiếm: hl="Chợ Bến" title="Thành". */
  hl?: string;
  /** Dòng phụ (`.t-sub`). */
  sub?: string;
  /**
   * Màu dòng phụ: muted (mặc định) | deal (cam, đậm 600, VD "2 chuyến chưa báo giá") |
   * ink2 (`.t-sub` mặc định của canvas, V32-ViTrong `.vt-row`, V32-ChiTietMa mục Nguồn).
   */
  subTone?: 'muted' | 'deal' | 'ink2';
  /** Cho dòng phụ xuống dòng; mặc định cắt 1 dòng. */
  subWrap?: boolean;
  /** Chữ nhỏ bên phải, VD "5,8 km". */
  meta?: string;
  /** Chip bên phải (cao 24), VD "3 voucher", "+50". */
  chip?: string;
  /** Tông chip: deal | brand. `tint` là tên v3 của `brand`. */
  chipTone?: 'deal' | 'brand' | 'tint';
  /** Icon 16 trong chip bên phải (VD `ticket`). */
  chipIcon?: IconName;
  /** Cỡ ô phần đầu: 40 (mặc định, bo 12) · 44 (bo 14, V32-ChiTietMa mục Nguồn) · 48 (bo 14, V32-ThemDiaDiem, V32-TrangChuKhach). */
  leadSize?: 40 | 44 | 48;
  /** Phần cuối (xem `ListRowTrail`). */
  trail?: ListRowTrail;
  /** Trạng thái công tắc khi trail = toggle. */
  checked?: boolean;
  /** Chữ nút khi trail = action (mặc định "Liên kết"). */
  actionLabel?: string;
  /** Bấm nút khi trail = action. */
  onAction?: () => void;
  /** Chữ chip khi trail = done (mặc định "Đã liên kết"). */
  doneLabel?: string;
  /** Bấm chip "Đã liên kết" (VD mở hộp hỏi huỷ liên kết, V32-LienKet). Không có thì chip chỉ hiển thị. */
  onDone?: () => void;
  /**
   * Hàng điều hướng có trail = done (V32-LichHen "Quyền truy cập Lịch"): chip `c-good` không icon kèm mũi tên 20 (`ink2`,
   * mờ thì `muted`). Chỉ có tác dụng khi có `onPress` (cả hàng là link) và không có `onDone`.
   */
  doneChev?: boolean;
  /**
   * Bấm cả hàng: điều hướng (trail chev/external), bật/tắt (trail toggle → role switch), hoặc chọn (truyền `selected`).
   * Không có thì hàng chỉ hiển thị. Hàng có nút riêng (action, done bấm được) thì không nên truyền `onPress` (không lồng nút).
   */
  onPress?: () => void;
  /** Hàng chọn được: true/false → accessibilityState.selected. */
  selected?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  disabled?: boolean;
  /**
   * Trạng thái mờ (V32-LichHen: hàng "Lưu vào", "Quyền truy cập Lịch" khi "Tự thêm vào lịch" tắt): tiêu đề, hậu tố,
   * chữ bên phải và mũi tên màu `muted`, chip xong tông `neu`. Đổi màu chữ, không dùng opacity (giữ tương phản 4,5:1).
   * Hàng vẫn bấm được nếu có `onPress`.
   */
  dimmed?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Ô phần đầu 40, bo 12 (`.tk2-ic`, `.lk-mono`, `.lk-logo`). */
const LEAD = 40;

/**
 * Hàng danh sách v3.2 (V32-TaiKhoan `.tk2-row`, V32-LienKet `.lk-row`): cao ≥ 64, đệm 10×14, khoảng 12;
 * tiêu đề `.t-card`, dòng phụ `.t-sub` màu `muted`, mũi tên 20 `muted`. Co .985 khi nhấn (`row-press`).
 * Đặt trong ListCard (`.e0` bo 16) để có nền trắng và vạch ngăn.
 */
export function ListRow(props: ListRowProps) {
  const {
    leading,
    icon,
    leadTone = 'tint',
    mono,
    logo,
    avatarName,
    title,
    titleSuffix,
    hl,
    sub,
    subTone = 'muted',
    subWrap,
    meta,
    chip,
    chipTone = 'deal',
    chipIcon,
    leadSize = LEAD,
    trail = 'none',
    checked = false,
    actionLabel = 'Liên kết',
    onAction,
    doneLabel = 'Đã liên kết',
    onDone,
    doneChev = false,
    onPress,
    selected,
    accessibilityLabel,
    accessibilityHint,
    disabled,
    dimmed,
    style,
    testID,
  } = props;
  const reduced = useReducedMotion();
  const ring = useFocusRing();
  const lead: ListRowLead =
    props.lead ?? (icon ? 'icon' : mono ? 'mono' : logo ? 'logo' : avatarName ? 'avatar' : 'none');
  const leadNeu = leadTone === 'neu' || leadTone === 'neutral';
  const leadRadius = leadSize >= 44 ? radius.chip : radius.small;

  const leadEl = leading ? (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {leading}
    </View>
  ) : lead === 'icon' && icon ? (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: leadSize,
        height: leadSize,
        borderRadius: leadRadius,
        backgroundColor: leadNeu ? colors.surfaceAlt : colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={iconSize.md} color={leadNeu ? colors.ink2 : colors.primary} />
    </View>
  ) : lead === 'mono' && mono ? (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: leadSize,
        height: leadSize,
        borderRadius: leadRadius,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <T size={13} lineHeight={18} weight={700} color={colors.primaryDeep} numberOfLines={1}>
        {mono}
      </T>
    </View>
  ) : lead === 'logo' && logo ? (
    <BrandLogo kind={logo} size={leadSize} radius={leadRadius} />
  ) : lead === 'avatar' && avatarName ? (
    // Ảnh đại diện chỉ có cỡ 40/48: ô 44 (chỉ dùng cho icon) quy về 40.
    <Avatar name={avatarName} size={leadSize === 48 ? 48 : 40} />
  ) : null;

  const body = (
    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
      {hl ? (
        // V32-TimKiem: phần khớp đậm 700 `ink`, phần còn lại 500 `ink2`.
        <T variant="card">
          {hl}{' '}
          <T variant="card" weight={500} color={colors.ink2}>
            {title}
          </T>
        </T>
      ) : (
        <T variant="card" color={dimmed ? colors.muted : undefined}>
          {title}
          {titleSuffix ? (
            <T variant="card" weight={600} color={dimmed ? colors.muted : colors.ink2}>
              {titleSuffix}
            </T>
          ) : null}
        </T>
      )}
      {sub ? (
        <T
          variant="sub"
          weight={subTone === 'deal' ? 600 : undefined}
          color={subTone === 'deal' ? colors.dealInk : subTone === 'ink2' ? colors.ink2 : colors.muted}
          numberOfLines={subWrap ? undefined : 1}
        >
          {sub}
        </T>
      ) : null}
    </View>
  );

  const right =
    meta || chip ? (
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {meta ? (
          <T variant="sub" weight={600} color={colors.muted} numberOfLines={1} tabular>
            {meta}
          </T>
        ) : null}
        {chip ? <Chip text={chip} tone={chipTone === 'deal' ? 'deal' : 'brand'} size="sm" icon={chipIcon} /> : null}
      </View>
    ) : null;

  const doneLink = doneChev && !!onPress && !onDone;
  const doneChip = doneLink ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Chip text={doneLabel} tone={dimmed ? 'neu' : 'good'} />
      <Icon name="chev" size={iconSize.md} color={dimmed ? colors.muted : colors.ink2} />
    </View>
  ) : (
    <Chip text={doneLabel} tone={dimmed ? 'neu' : 'good'} icon="check" />
  );
  const trailEl =
    trail === 'chev' ? (
      <Icon name="chev" size={iconSize.md} color={colors.muted} />
    ) : trail === 'external' ? (
      <Icon name="external" size={iconSize.md} color={colors.muted} />
    ) : trail === 'toggle' ? (
      <Toggle checked={checked} />
    ) : trail === 'action' ? (
      <Button
        label={actionLabel}
        variant="secondary"
        size="sm"
        onPress={onAction}
        accessibilityLabel={`${actionLabel} ${title}`}
        style={{ alignSelf: 'center', minWidth: 84, paddingHorizontal: 14 }}
      />
    ) : trail === 'done' ? (
      onDone ? (
        <Pressable
          onPress={onDone}
          accessibilityRole="button"
          accessibilityLabel={`${title}, ${doneLabel}`}
          hitSlop={{ top: 8, bottom: 8 }}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          {doneChip}
        </Pressable>
      ) : (
        doneChip
      )
    ) : null;

  const rowStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 14,
  };
  const content = (
    <>
      {leadEl}
      {body}
      {right}
      {trailEl}
    </>
  );

  if (!onPress) {
    return (
      <View testID={testID} style={[rowStyle, style]}>
        {content}
      </View>
    );
  }
  const isSwitch = trail === 'toggle';
  // Hàng công tắc rung `selection` như `Toggle` đứng riêng; hàng điều hướng không rung.
  const press =
    isSwitch && onPress
      ? () => {
          haptics.selection();
          onPress();
        }
      : onPress;
  const a11yParts = [hl ? `${hl} ${title}` : `${title}${titleSuffix ?? ''}`, sub, meta, chip, trail === 'done' ? doneLabel : undefined].filter(Boolean);
  return (
    <Pressable
      testID={testID}
      onPress={press}
      disabled={disabled}
      onFocus={ring.onFocus}
      onBlur={ring.onBlur}
      accessibilityRole={isSwitch ? 'switch' : 'button'}
      accessibilityLabel={accessibilityLabel ?? a11yParts.join(', ')}
      accessibilityHint={accessibilityHint}
      accessibilityState={isSwitch ? { checked, disabled: !!disabled } : { selected, disabled: !!disabled }}
      style={({ pressed }) => [
        rowStyle,
        { opacity: disabled ? 0.5 : 1 },
        style,
        pressFeedback(pressed && !disabled, 'row', reduced),
        focusRingStyle(ring.visible),
      ]}
    >
      {content}
    </Pressable>
  );
}
