import type { AccessibilityRole, StyleProp, ViewStyle } from 'react-native';
import type { IconName } from '@frego/core';
import { FilterChip, type FilterChipRole } from './FilterChip';

export { FilterChip, type FilterChipProps, type FilterChipRole } from './FilterChip';

export type PillState = 'default' | 'selected' | 'dashed';

export interface PillProps {
  /** Chữ. */
  label: string;
  /** Trạng thái: default (chip trắng viền) · selected (nền `ink`, có dấu tích) · dashed (viền đứt, nút "Thêm"). */
  state?: PillState;
  /** Icon 16 trước chữ (home, brief, plus, map, sliders). Ở trạng thái selected luôn hiện dấu tích. */
  icon?: IconName;
  /** Bấm để chọn/bỏ chọn hoặc điều hướng. Không có onPress thì chỉ hiển thị. */
  onPress?: () => void;
  /** Mặc định `button` (aria-pressed). Dùng `radio` cho nhóm chọn một, `tab` cho tab dạng viên. */
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Kiểu cho khung ngoài (lề, alignSelf). Viên luôn ôm vừa chữ. */
  style?: StyleProp<ViewStyle>;
}

function toRole(r: AccessibilityRole | undefined): FilterChipRole {
  return r === 'radio' || r === 'checkbox' || r === 'tab' ? r : 'button';
}

/**
 * Viên cao 44 của v3 (địa điểm đã lưu, bộ lọc, chọn sở thích). v3.2 vẽ bằng `FilterChip` (`.fchip`).
 * @deprecated Dùng `FilterChip` (chip lọc, tab dạng viên, chip điều hướng) hoặc `Button` (hành động).
 */
export function Pill({ label, state = 'default', icon, onPress, accessibilityRole, accessibilityLabel, disabled, style }: PillProps) {
  return (
    <FilterChip
      label={label}
      selected={onPress ? state === 'selected' : state === 'selected' || undefined}
      checkWhenSelected
      icon={icon}
      dashed={state === 'dashed'}
      onPress={onPress}
      role={toRole(accessibilityRole)}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      style={style}
    />
  );
}
