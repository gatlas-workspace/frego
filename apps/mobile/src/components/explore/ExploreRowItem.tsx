/**
 * Hàng địa điểm của Khám phá:
 * - `suggest` / `recent` / `frequent`: tấm "Quanh đây" (V32-KhamPhaDeXuat, …GanDay, …HayDen `.kp-row`). Bấm phần tên mở
 *   chi tiết; nút tim 44 đứng riêng (không lồng nút). Đề xuất: viền nét đứt, khoảng cách dưới ô vật.
 * - `list`: màn "Địa điểm của bạn" (V32-KhamPhaDanhSach `.ds-row`): cả hàng là một liên kết, mũi tên cuối.
 */
import { Pressable, View } from 'react-native';
import type { ExploreRow } from '@frego/core';
import { Chip, focusRingStyle, Icon, Object3D, T, useFocusRing } from '@/components/ui';
import { Pop, pressScale } from '@/components/motion';
import { colors, HIT, iconSize, radius } from '@/theme/tokens';
import { HeartBadge } from './pins';

export type ExploreRowVariant = 'suggest' | 'recent' | 'frequent' | 'list';

export interface ExploreRowItemProps {
  row: ExploreRow;
  variant: ExploreRowVariant;
  onPress: () => void;
  /** Thả tim / bỏ tim (tab Đề xuất, Gần đây). */
  onToggleLike?: () => void;
  /** Nhãn "Mới" (vừa thêm ở phiên này, tab Gần đây). */
  isNew?: boolean;
  /** Vừa thả tim: icon bật 0.85 → 1 trong 160 ms. */
  popKey?: number;
}

function Tile({ row }: { row: ExploreRow }) {
  return (
    <View>
      <Object3D name={row.obj3d} size="row" tile={row.tileTone} />
      {row.liked ? <HeartBadge /> : null}
    </View>
  );
}

export function ExploreRowItem({ row, variant, onPress, onToggleLike, isNew, popKey }: ExploreRowItemProps) {
  const ring = useFocusRing();
  const heartRing = useFocusRing();
  if (variant === 'list') {
    return (
      <Pressable
        onPress={onPress}
        onFocus={ring.onFocus}
        onBlur={ring.onBlur}
        accessibilityRole="link"
        accessibilityLabel={row.a11yLabel}
        style={({ pressed }) => [
          {
            minHeight: 76,
            padding: 12,
            borderRadius: radius.row,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          },
          pressScale(pressed, 'row'),
          focusRingStyle(ring.visible),
        ]}
      >
        <Tile row={row} />
        <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 2 }}>
          <T variant="card" numberOfLines={1}>
            {row.name}
          </T>
          <T variant="sub" numberOfLines={1}>
            {row.metaText}
          </T>
          {row.dealText ? <Chip text={row.dealText} tone="deal" /> : null}
        </View>
        <Icon name="chev" size={iconSize.md} color={colors.muted} />
      </Pressable>
    );
  }

  const suggest = variant === 'suggest';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        borderRadius: radius.row,
        backgroundColor: colors.surface,
        paddingLeft: 12,
        paddingRight: 6,
        borderWidth: suggest ? 1.5 : 1,
        borderStyle: suggest ? 'dashed' : 'solid',
        borderColor: suggest ? colors.handle : colors.line,
      }}
    >
      <Pressable
        onPress={onPress}
        onFocus={ring.onFocus}
        onBlur={ring.onBlur}
        accessibilityRole="link"
        accessibilityLabel={row.a11yLabel}
        style={({ pressed }) => [
          { flex: 1, minWidth: 0, minHeight: 76, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
          pressScale(pressed, 'row'),
          focusRingStyle(ring.visible),
        ]}
      >
        <View style={{ width: 48, alignItems: 'center', gap: 4 }}>
          <Tile row={row} />
          {suggest && row.distanceText ? (
            <T variant="label" color={colors.ink2} numberOfLines={1}>
              {row.distanceText}
            </T>
          ) : null}
        </View>
        <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 2 }}>
          <T variant="card" numberOfLines={1}>
            {row.name}
          </T>
          <T variant="sub" numberOfLines={1}>
            {row.address}
          </T>
          {row.dealText ? <Chip text={row.dealText} tone="deal" /> : null}
        </View>
      </Pressable>
      {isNew ? <Chip text="Mới" tone="brand" /> : null}
      {variant === 'frequent' ? (
        <T variant="sec" weight={800} tabular align="right" style={{ minWidth: 52, paddingRight: 8 }}>
          {row.countText}
        </T>
      ) : onToggleLike ? (
        <Pressable
          onPress={onToggleLike}
          onFocus={heartRing.onFocus}
          onBlur={heartRing.onBlur}
          accessibilityRole="button"
          accessibilityLabel={row.liked ? `Bỏ ${row.name} khỏi bản đồ của bạn` : `Thêm ${row.name} vào bản đồ của bạn`}
          accessibilityState={{ selected: row.liked }}
          aria-pressed={row.liked}
          style={({ pressed }) => [
            { width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: 'center', justifyContent: 'center' },
            pressScale(pressed),
            focusRingStyle(heartRing.visible),
          ]}
        >
          <Pop from={0.85} duration={160} trigger={popKey} skipMount fade={false}>
            <Icon name="heart" size={iconSize.lg} color={row.liked ? colors.bad : colors.muted} />
          </Pop>
        </Pressable>
      ) : null}
    </View>
  );
}
