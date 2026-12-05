// Thành phần UI dùng chung (trang "Thành phần UI" của thiết kế). Xuất tất cả từ đây.
// Màn hình chỉ dựng từ các thành phần này + T (chữ) + Icon; màu/bóng/bo góc lấy từ '@/theme/tokens'.
// Xem mọi biến thể: route /dev/thanh-phan.

/* Nền tảng */
export { T, type TProps } from './Text';
export { Icon, type IconProps, type IconSize } from './Icon';
export { Price, type PriceProps } from './Price';
export { Code, type CodeProps } from './Code';
export { Object3D, OBJECT3D_SIZE, type Object3DProps, type Object3DSize } from './Object3D';
export {
  BrandLogo,
  MonoLogo,
  Wordmark,
  isProvider,
  isCategoryTile,
  type BrandLogoProps,
  type BrandLogoKind,
  type CategoryTileKey,
  type MonoLogoProps,
  type WordmarkProps,
} from './BrandLogo';
export { DashLine, type DashLineProps } from './Dash';

/* Thành phần (UiX) */
export {
  Button,
  useFocusRing,
  focusRingStyle,
  pressFeedback,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from './Button';
export { Chip, type ChipProps, type ChipTone } from './Chip';
export { FilterChip, type FilterChipProps, type FilterChipRole } from './FilterChip';
/** @deprecated v3.2 dùng FilterChip. */
export { Pill, type PillProps, type PillState } from './Pill';
export { Selectable, type SelectableProps, type SelectableRole } from './Selectable';
export { CheckRow, type CheckRowProps } from './CheckRow';
export { Avatar, avatarInitials, type AvatarProps, type AvatarSize, type AvatarTone } from './Avatar';
export { AvatarStack, type AvatarStackProps } from './AvatarStack';
export { BackButton, type BackButtonProps } from './BackButton';
export { IconButton, type IconButtonProps, type IconButtonVariant } from './IconButton';
export { TextLink, type TextLinkProps } from './TextLink';
export { MapCard, type MapCardProps } from './MapCard';
export { MapSquareButton, type MapSquareButtonProps } from './MapSquareButton';
export { ZoomButtons, type ZoomButtonsProps } from './ZoomButtons';
export { RadioMark, type RadioMarkProps } from './RadioMark';
export { Halo, type HaloProps } from './Halo';
export { Toggle, type ToggleProps } from './Toggle';
export { Tabs, type TabsProps, type TabItem } from './Tabs';
export { UnderlineTabs, type UnderlineTabsProps, type UnderlineTabItem } from './UnderlineTabs';
/** @deprecated v3.2 dùng StateView kind="empty". */
export { EmptyState } from './EmptyState';
export {
  StateView,
  Skeleton,
  useLoadingGate,
  type StateViewProps,
  type StateLoadingProps,
  type StateEmptyProps,
  type StateErrorProps,
  type SkeletonProps,
} from './StateView';
export { Toast, useToast, type ToastProps, type UseToast } from './Toast';
export { Field, type FieldProps } from './Field';
export { SearchField, type SearchFieldProps } from './SearchField';
export { SectionTitle, type SectionTitleProps } from './SectionTitle';
export { ListRow, type ListRowProps, type ListRowLead, type ListRowTrail } from './ListRow';
export { InfoNote, type InfoNoteProps, type InfoNoteTone } from './InfoNote';
export { ObjectNote, type ObjectNoteProps, type ObjectNoteTone } from './ObjectNote';
export { Shortcut, type ShortcutProps } from './Shortcut';
export { NavBar, type NavKey, type NavBarProps } from './NavBar';
export { Banner, type BannerProps } from './Banner';
export { DealRow, type DealRowProps } from './DealRow';
export {
  Ticket,
  type TicketProps,
  type TicketTone,
  type TicketChip,
  type TicketChipTone,
  type TicketAction,
  type TicketAttach,
} from './Ticket';
export {
  Hero,
  HeroChip,
  HeroPerforation,
  GradientFill,
  type HeroProps,
  type HeroAction,
  type HeroChipProps,
  type HeroPerforationProps,
  type GradientSpec,
  type GradientFillProps,
} from './Hero';
/** @deprecated v3.2 dùng Ticket. */
export { VoucherTicket, type VoucherTicketProps, type VoucherTag } from './VoucherTicket';
export { CodeCard, type CodeCardProps } from './CodeCard';
export { PriceRowCard, type PriceRowCardProps } from './PriceRow';
export { MapRoute, type MapRouteProps } from './MapRoute';
export { PushNotif, type PushNotifProps } from './PushNotif';
export { NotifItem, type NotifItemProps } from './NotifItem';
export {
  VehicleTile,
  Vehicle3D,
  VEHICLE_TAB_SIZE,
  type Vehicle3DProps,
  VehicleBox,
  VehicleArt,
  vehicleKind,
  VEHICLE_COLOR,
  type VehicleTileProps,
  type VehicleBoxProps,
  type VehicleArtProps,
  type VehicleKind,
  type VehicleBrand,
} from './VehicleTile';

/* Bố cục */
export { Card, type CardProps } from './Card';
export { ListCard, Divider, type ListCardProps, type DividerProps, type DividerInset } from './ListCard';
export { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';
export { BottomBar, type BottomBarProps } from './BottomBar';
export {
  Sheet,
  ModalSheet,
  SheetHandle,
  SheetHeader,
  SheetCloseButton,
  type SheetProps,
  type MapSheetProps,
  type DialogSheetProps,
  type ScreenSheetProps,
  type SheetHeaderProps,
  type SheetCloseButtonProps,
  type ModalSheetProps,
} from './Sheet';
