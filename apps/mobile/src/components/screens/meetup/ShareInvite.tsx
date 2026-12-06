// Chia sẻ liên kết mời (5j3): bảng chia sẻ của hệ thống (React Native Share, P9: một nút bảng chia sẻ + chép link).
// Không chia sẻ được (web không có navigator.share) → chép bằng expo-clipboard → không được nữa thì hiện hộp chữ chọn sẵn.
import * as Clipboard from 'expo-clipboard';
import { useCallback, useState } from 'react';
import { Share, View } from 'react-native';
import type { MeetupView } from '@frego/core';
import { IconButton, T } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius, space } from '@/theme/tokens';

export type ShareResult = 'shared' | 'copied' | 'manual' | 'dismissed';

export function inviteMessage(m: Pick<MeetupView, 'place' | 'whenText' | 'note' | 'inviteUrl'>): string {
  return [m.note, `${m.place.name} · ${m.whenText}`, m.inviteUrl].filter(Boolean).join('\n');
}

/** Mở bảng chia sẻ; trả về cách đã dùng. */
export function useShareInvite(m: Pick<MeetupView, 'place' | 'whenText' | 'note' | 'inviteUrl'> | null) {
  const [manual, setManual] = useState(false);
  const share = useCallback(async (): Promise<ShareResult> => {
    if (!m) return 'dismissed';
    try {
      const r = await Share.share({ message: inviteMessage(m), url: m.inviteUrl, title: `Rủ bạn đến ${m.place.name}` });
      return r.action === Share.dismissedAction ? 'dismissed' : 'shared';
    } catch {
      try {
        const ok = await Clipboard.setStringAsync(m.inviteUrl);
        if (ok) {
          haptics.success();
          return 'copied';
        }
      } catch {
        // rơi xuống hộp chữ
      }
      setManual(true);
      return 'manual';
    }
  }, [m]);
  return { share, manual };
}

/** Nút tròn 44 nổi (`.e1 .rb-round`) chỉ có icon chia sẻ: nay dùng `IconButton` của thư viện. */
export function ShareRoundButton({ onPress, label }: { onPress: () => void; label: string }) {
  return <IconButton icon="share" variant="e1" accessibilityLabel={label} onPress={onPress} />;
}

/** Hộp dự phòng khi không chia sẻ / chép tự động được (`.rb-copybox`): chữ chọn sẵn, "Nhấn giữ để chép". */
export function ManualCopyBox({ text, hint }: { text: string; hint: string }) {
  return (
    <View
      accessibilityRole="summary"
      accessibilityLiveRegion="polite"
      style={{
        gap: 2,
        paddingVertical: space[3],
        paddingHorizontal: 14,
        borderRadius: radius.block,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: colors.primary,
        backgroundColor: colors.surface,
      }}
    >
      <T variant="label" color={colors.muted}>
        Chưa chép tự động được
      </T>
      <T variant="card" selectable>
        {text}
      </T>
      <T variant="sub">{hint}</T>
    </View>
  );
}
