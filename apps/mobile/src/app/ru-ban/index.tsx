// 5j1 · V32-RuBanChonNoi: tấm "Rủ bạn cùng đến" trên bản đồ, bước 1/2 chọn nơi. Không có nút X (góp ý 04/12/2026):
// đóng bằng tay nắm hoặc bấm nền tối. Nút "Mời bạn bè" (bảng ghi "Tiếp: chọn bạn", đổi theo DECISIONS #33) chỉ chuyển màn (không ghi gì).
// Bảng vẽ tấm nổi trên màn trước (bản đồ Khám phá): route này mở dạng `transparentModal` (khai báo ở app/_layout.tsx,
// kèm `contentStyle` trong suốt), nên tấm không vẽ nền bản đồ giả nữa; nền là màn trước + lớp phủ tối.
import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { stripDiacritics, type MeetupPlaceOption } from '@frego/core';
import { Button, Chip, Object3D, SearchField, Selectable, Sheet, StateView, T } from '@/components/ui';
import { MeetupSection, PrivacyNote } from '@/components/screens/meetup/MeetupParts';
import { useMeetupPlaces } from '@/components/screens/meetup/useMeetup';
import { useApi } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { radius, space } from '@/theme/tokens';

const fold = (s: string) => stripDiacritics(s).toLowerCase().trim();

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/kham-pha');
}

function PlaceRow({ o, selected, onPick }: { o: MeetupPlaceOption; selected: boolean; onPick: () => void }) {
  return (
    <Selectable
      wide
      radio
      selected={selected}
      onPress={onPick}
      accessibilityLabel={[o.place.name, o.sub, o.deal?.chipText].filter(Boolean).join(', ')}
      style={{ minHeight: 64, paddingVertical: space[2], paddingLeft: space[2], paddingRight: 14, gap: space[3] }}
    >
      <Object3D name={o.place.object3d} size="row" tile={o.deal ? 'deal' : 'neu'} />
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start' }}>
        <T variant="card" numberOfLines={1}>
          {o.place.name}
        </T>
        <T variant="sub" numberOfLines={1}>
          {o.sub}
        </T>
        {o.deal ? <Chip text={o.deal.chipText} tone="deal" size="sm" style={{ marginTop: 4 }} /> : null}
      </View>
    </Selectable>
  );
}

export default function RuBanChonNoiScreen() {
  const { status } = useApi();
  const q = useMeetupPlaces();
  const [query, setQuery] = useState('');
  const [pick, setPick] = useState<string | null>(null);

  const all = q.data ?? [];
  const shown = useMemo(() => {
    const f = fold(query);
    return f ? all.filter((o) => fold(o.place.name).includes(f)) : all;
  }, [all, query]);
  const picked = all.find((o) => o.key === (pick ?? all[0]?.key)) ?? null;

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const group = (g: 'deal' | 'fav', title: string) => {
    const rows = shown.filter((o) => o.group === g);
    if (!rows.length) return null;
    return (
      <MeetupSection title={title}>
        <View accessibilityRole="radiogroup" accessibilityLabel={title} style={{ gap: space[2] }}>
          {rows.map((o) => (
            <PlaceRow
              key={o.key}
              o={o}
              selected={picked?.key === o.key}
              onPick={() => {
                if (picked?.key !== o.key) haptics.selection();
                setPick(o.key);
              }}
            />
          ))}
        </View>
      </MeetupSection>
    );
  };

  return (
    <Sheet
      kind="screen"
      onClose={close}
      closeLabel="Đóng, về bản đồ"
      showClose={false}
      gripLabel="Kéo xuống để đóng"
      scroll
      gap={space[4]}
      footer={
        <View style={{ gap: space[3] }}>
          <PrivacyNote text="Frego không chia sẻ vị trí của bạn với bạn bè." />
          <Button
            label="Mời bạn bè"
            icon="chev"
            disabled={!picked}
            accessibilityLabel={picked ? `Mời bạn bè cùng đến ${picked.place.name}` : 'Mời bạn bè'}
            onPress={() => picked && router.push({ pathname: '/ru-ban/chon-ban', params: { noi: picked.key } })}
          />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        {/* `.rb-tile` 52 bo 12 (ô hàng nơi vẫn 48). */}
        <Object3D name="buddy" size="row" tile="brand" style={{ width: 52, height: 52, borderRadius: radius.small }} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T variant="screen" accessibilityRole="header">
            Rủ bạn cùng đến
          </T>
          <T variant="sub">Bước 1/2 · Chọn nơi muốn đi</T>
        </View>
      </View>
      <SearchField
        accessibilityLabel="Tìm quán, địa điểm"
        placeholder="Tìm quán, địa điểm"
        value={query}
        onChangeText={setQuery}
        onClear={() => setQuery('')}
        clearLabel="Xóa chữ tìm"
      />
      {q.isLoading ? (
        <StateView kind="loading" label="Đang tải nơi gợi ý" rows={3} />
      ) : q.isError ? (
        <StateView kind="error" message="Chưa tải được nơi gợi ý. Kiểm tra kết nối rồi thử lại." onRetry={() => q.refetch()} retrying={q.isRefetching} />
      ) : shown.length ? (
        <>
          {group('deal', 'Gần bạn · đang tặng mã')}
          {group('fav', 'Nơi bạn thích')}
        </>
      ) : (
        <StateView
          kind="empty"
          size="sm"
          card
          object="pin"
          title={query ? `Không thấy nơi nào tên “${query}”` : 'Chưa có nơi gợi ý gần bạn'}
        />
      )}
    </Sheet>
  );
}
