import { Pressable, View } from 'react-native';
import { Avatar, Button, Icon, ListCard, ListRow, Sheet, T } from '@/components/ui';
import { colors, space } from '@/theme/tokens';
import { panel } from './styles';

export interface AvatarPickerProps {
  /** Ảnh đã chọn (uri trên máy). */
  uri: string | null;
  /** Tên để vẽ chữ viết tắt khi chưa có ảnh thật (VD "Minh Anh" → "MA"). */
  name?: string;
  /** Mở tấm chọn chụp/chọn ảnh. */
  onPick: () => void;
  busy?: boolean;
  /**
   * `onboarding` (V32-ThongTin): chưa có ảnh thì ô tròn viền đứt có dấu cộng; có ảnh thì ảnh 76 + "Đã thêm ảnh đại diện" + "Đổi ảnh".
   * `edit` (V32-SuaThongTin): thẻ `.e1` có ảnh hoặc chữ viết tắt 76 + "Ảnh đại diện" + "Đổi ảnh".
   */
  variant?: 'onboarding' | 'edit';
}

const SIZE = 76;

/** Ô ảnh đại diện của màn Thông tin và Sửa thông tin. */
export function AvatarPicker({ uri, name, onPick, busy, variant = 'onboarding' }: AvatarPickerProps) {
  const changeButton = (
    <Button label="Đổi ảnh" variant="secondary" size="sm" block={false} onPress={onPick} disabled={busy} accessibilityLabel="Đổi ảnh đại diện" />
  );
  const avatar = <Avatar name={name} source={uri ? { uri } : undefined} size={SIZE} />;

  if (variant === 'edit') {
    return (
      <View style={[panel, { padding: space[4], flexDirection: 'row', alignItems: 'center', gap: space[4] }]}>
        {avatar}
        <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 6 }}>
          <T variant="card">Ảnh đại diện</T>
          {changeButton}
        </View>
      </View>
    );
  }

  if (!uri) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4] }}>
        <Pressable
          onPress={onPick}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Thêm ảnh đại diện"
          accessibilityHint="Chụp mới hoặc chọn từ thư viện ảnh."
          style={({ pressed }) => ({
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE / 2,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: colors.muted,
            backgroundColor: pressed ? colors.track : colors.bg,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: busy ? 0.6 : 1,
          })}
        >
          <Icon name="camera" size={24} color={colors.ink2} />
          <View
            style={{
              position: 'absolute',
              right: -2,
              bottom: -2,
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: colors.primary,
              borderWidth: 2,
              borderColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="plus" size={14} color={colors.white} strokeWidth={2.6} />
          </View>
        </Pressable>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="card">Ảnh đại diện</T>
          <T variant="sub">Chụp mới hoặc chọn từ thư viện ảnh.</T>
        </View>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[4] }}>
      {avatar}
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 6 }}>
        <T variant="card" accessibilityLiveRegion="polite" role="status">
          Đã thêm ảnh đại diện
        </T>
        {changeButton}
      </View>
    </View>
  );
}

/** Tấm "Ảnh đại diện": Chụp ảnh mới, Chọn từ thư viện ảnh, nút Đóng (V32-ThongTin, V32-SuaThongTin). */
export function AvatarSheet({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (source: 'camera' | 'library') => void;
}) {
  return (
    <Sheet
      kind="dialog"
      visible={visible}
      onClose={onClose}
      title="Ảnh đại diện"
      footer={<Button label="Đóng" variant="secondary" onPress={onClose} />}
    >
      <ListCard divider="full" tone="e0">
        <ListRow icon="camera" title="Chụp ảnh mới" trail="chev" onPress={() => onPick('camera')} />
        <ListRow icon="user" title="Chọn từ thư viện ảnh" trail="chev" onPress={() => onPick('library')} />
      </ListCard>
    </Sheet>
  );
}
