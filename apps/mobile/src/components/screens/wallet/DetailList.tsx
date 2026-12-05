import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { IconName, Object3DKey } from '@frego/core';
import { Icon, Object3D, T } from '@/components/ui';
import { colors, iconSize, radius } from '@/theme/tokens';

/** Danh sách chấm tròn tím 6, chữ t-body (mục "Vì sao bạn được tặng", V32-ChiTietVoucher). */
export function BulletList({ items }: { items: string[] }) {
  return (
    <View accessibilityRole="list" style={{ gap: 8 }}>
      {items.map((text, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: 6, height: 6, marginTop: 8, borderRadius: 3, backgroundColor: colors.primary }}
          />
          <T variant="body" style={{ flex: 1, minWidth: 0 }}>
            {text}
          </T>
        </View>
      ))}
    </View>
  );
}

/** Danh sách điều kiện có icon tím 20 (dấu check, thẻ…), chữ t-body (V32-ChiTietVoucher, V32-ChiTietMa). */
export function IconList({ items }: { items: { text: string; icon: IconName }[] }) {
  return (
    <View accessibilityRole="list" style={{ gap: 10 }}>
      {items.map((it, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ marginTop: 1 }}>
            <Icon name={it.icon} size={iconSize.md} color={colors.primary} />
          </View>
          <T variant="body" style={{ flex: 1, minWidth: 0 }}>
            {it.text}
          </T>
        </View>
      ))}
    </View>
  );
}

/** Danh sách lợi ích có dấu tích trong ô tròn xanh 22 (V32-ViKhach "Đăng nhập để nhận quà riêng"). */
export function CheckList({ items }: { items: ReactNode[] }) {
  return (
    <View accessibilityRole="list" style={{ gap: 12 }}>
      {items.map((text, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.goodBg, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="check" size={14} color={colors.goodInk} />
          </View>
          <T variant="body" style={{ flex: 1, minWidth: 0 }}>
            {text}
          </T>
        </View>
      ))}
    </View>
  );
}

/** Ghi chú nền xám bo 16 có vật 3D 40 trong ô tím 48 (V32-ChiTietMa "Hạn dùng: chưa rõ ngày kết thúc…"). */
export function ObjectNote({ object, text }: { object: Object3DKey; text: string }) {
  return (
    <View
      style={{
        paddingVertical: 10,
        paddingLeft: 10,
        paddingRight: 12,
        borderRadius: radius.row,
        backgroundColor: colors.surfaceAlt,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <Object3D name={object} size="row" tile="brand" />
      <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
        {text}
      </T>
    </View>
  );
}
