// 5j2 · V32-RuBanChonBan: bước 2/2 chọn giờ và bạn bè cho nơi đã chọn ở 5j1.
// Chờ M9 (lệnh tạo hẹn, liên kết /r chưa có) và P6 (danh bạ), nên ẨN: nút "Gửi lời mời cho n bạn" và mục
// "Mời người chưa dùng Frego" (Zalo, Messenger, Chép liên kết: liên kết chỉ có sau khi tạo hẹn).
// "Từ danh bạ của bạn": chưa cấp quyền Danh bạ thì hiện thẻ xin quyền (Frego chỉ đọc trên máy, lib/device/contacts);
// đã cấp thì hiện danh sách bạn. KHÔNG giả lập việc ghép danh bạ với tài khoản Frego: việc đó cần máy chủ và đồng ý
// riêng (P6, cột `consents.contacts` chưa có, M9). Danh sách hiện là dữ liệu mẫu DEMO; bản Supabase trả rỗng.
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { formatDate, stripDiacritics, weekdayName } from '@frego/core';
import { Button, Card, CheckRow, Field, FilterChip, ListCard, Object3D, SearchField, StateView, T } from '@/components/ui';
import { DevicePermissionNote, MeetupFrame, MeetupSection } from '@/components/screens/meetup/MeetupParts';
import { useMeetupFriends, useMeetupPlaces, useMeetupService } from '@/components/screens/meetup/useMeetup';
import { useContactsAccess } from '@/lib/device/useDeviceAccess';
import { useApi } from '@/lib/api';
import { openDeviceSettings } from '@/lib/device/access';
import { haptics } from '@/lib/haptics';
import { colors, elevation, radius, space } from '@/theme/tokens';

const TIMES = ['Bây giờ', '15:00', '17:00', '19:00', 'Giờ khác'] as const;
const NOTE_SAMPLE = 'Cà phê chiều nay nhé? Mình đặt bàn tầng 2.';
const fold = (s: string) => stripDiacritics(s).toLowerCase().trim();

export default function RuBanChonBanScreen() {
  const { status } = useApi();
  const { noi } = useLocalSearchParams<{ noi?: string }>();
  const svc = useMeetupService();
  const places = useMeetupPlaces();
  const friends = useMeetupFriends();
  const contacts = useContactsAccess();
  const [time, setTime] = useState<(typeof TIMES)[number]>('15:00');
  const [otherTime, setOtherTime] = useState('15:30');
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState<Record<string, boolean> | null>(null);
  const [note, setNote] = useState('');

  const list = friends.data ?? [];
  // Bảng chọn sẵn hai bạn đầu (Lan N., Hà P.).
  const selected = sel ?? Object.fromEntries(list.slice(0, 2).map((f) => [f.id, true]));
  const shown = useMemo(() => {
    const f = fold(query);
    return f ? list.filter((x) => fold(x.name).includes(f)) : list;
  }, [list, query]);
  const n = list.filter((f) => selected[f.id]).length;
  const place = (places.data ?? []).find((o) => o.key === noi) ?? places.data?.[0] ?? null;
  const today = svc.now();
  // Web không có danh bạ: hiện thẳng danh sách như trước.
  const contactsReady = contacts.access === 'granted' || contacts.access === 'unsupported';

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/ru-ban'));

  return (
    <MeetupFrame
      backLabel="Quay lại chọn nơi"
      onBack={back}
      title={
        <View style={{ gap: 2, paddingTop: space[2] }}>
          <T variant="screen" accessibilityRole="header">
            {place ? `Rủ bạn đến ${place.place.name}` : 'Rủ bạn cùng đến'}
          </T>
          <T variant="sub">Bước 2/2 · Chọn giờ và bạn bè</T>
        </View>
      }
    >
      {places.isLoading ? (
        <StateView kind="loading" label="Đang tải nơi hẹn" rows={1} />
      ) : place ? (
        <Card padding={space[3]} gap={space[3]} style={{ flexDirection: 'row', alignItems: 'center' }} accessibilityLabel="Nơi hẹn">
          <Object3D name={place.place.object3d} size="row" tile={place.deal ? 'deal' : 'neu'} />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <T variant="card" numberOfLines={1}>
              {place.place.name}
            </T>
            <T variant="sub" numberOfLines={1}>
              {place.place.addressShort}
            </T>
          </View>
          <Button label="Đổi nơi" variant="text" size="sm" block={false} accessibilityLabel="Đổi nơi hẹn" onPress={back} />
        </Card>
      ) : null}

      <MeetupSection title={`Giờ hẹn · ${weekdayName(today)}, ${formatDate(today)}`}>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {TIMES.map((t) => (
            <FilterChip
              key={t}
              role="radio"
              label={t}
              selected={time === t}
              onPress={() => {
                if (time !== t) haptics.selection();
                setTime(t);
              }}
            />
          ))}
        </View>
        {time === 'Giờ khác' ? (
          <Field
            label="Chọn giờ khác"
            value={otherTime}
            onChangeText={setOtherTime}
            placeholder="15:30"
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            tabular
          />
        ) : null}
      </MeetupSection>

      {contacts.access && !contactsReady ? (
        <MeetupSection title="Bạn trên Frego">
          <T variant="sub" style={{ paddingHorizontal: space[1], marginTop: -6 }}>
            Từ danh bạ của bạn
          </T>
          <DevicePermissionNote
            tone="tint"
            title="Tìm bạn trong danh bạ"
            text="Frego chỉ đọc danh bạ trên điện thoại này để tìm bạn đang dùng Frego. Danh bạ không được tải lên khi bạn chưa đồng ý."
            actionLabel={contacts.access === 'blocked' ? 'Mở Cài đặt điện thoại' : 'Cho phép đọc danh bạ'}
            onAction={contacts.access === 'blocked' ? openDeviceSettings : () => contacts.ask()}
          />
        </MeetupSection>
      ) : contactsReady && (list.length || friends.isLoading) ? (
        <View style={{ gap: space[2] }}>
          <View style={{ paddingHorizontal: space[1], gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space[3] }}>
              <T variant="sec" accessibilityRole="header">
                Bạn trên Frego
              </T>
              <T variant="sub" weight={600} color={colors.ink} accessibilityLiveRegion="polite">
                {n > 0 ? `Đã chọn ${n}` : 'Chưa chọn ai'}
              </T>
            </View>
            <T variant="sub">Từ danh bạ của bạn</T>
          </View>
          <SearchField
            accessibilityLabel="Tìm bạn theo tên"
            placeholder="Tìm bạn"
            value={query}
            onChangeText={setQuery}
            onClear={() => setQuery('')}
            clearLabel="Xóa chữ tìm"
          />
          {friends.isLoading ? (
            <StateView kind="loading" label="Đang tải bạn bè" rows={3} />
          ) : shown.length ? (
            <ListCard accessibilityLabel="Chọn bạn để rủ">
              {shown.map((f) => (
                <CheckRow
                  key={f.id}
                  title={f.name}
                  avatarName={f.name}
                  checked={!!selected[f.id]}
                  onChange={(next) => {
                    haptics.selection();
                    setSel({ ...selected, [f.id]: next });
                  }}
                />
              ))}
            </ListCard>
          ) : (
            <View style={[elevation.e0, { borderRadius: radius.block, paddingVertical: 14, paddingHorizontal: space[4] }]}>
              <T variant="sub" accessibilityLiveRegion="polite">{`Không thấy bạn nào tên “${query}”.`}</T>
            </View>
          )}
        </View>
      ) : contactsReady && friends.isError ? (
        <StateView kind="error" message="Chưa tải được bạn bè. Kiểm tra kết nối rồi thử lại." onRetry={() => friends.refetch()} />
      ) : null}

      <Field
        label="Lời nhắn (không bắt buộc)"
        value={note}
        onChangeText={setNote}
        placeholder={NOTE_SAMPLE}
        multiline
        numberOfLines={2}
        maxLength={160}
      />

      {/* Bảng: dòng t-sub không icon (đệm ngang 4). */}
      <T variant="sub" style={{ paddingHorizontal: space[1] }}>
        Bạn bè chỉ thấy nơi, giờ hẹn và lời nhắn. Frego không chia sẻ vị trí của bạn.
      </T>
    </MeetupFrame>
  );
}
