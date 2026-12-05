// Thêm địa điểm đã lưu (bảng V32-ThemDiaDiem)
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SAVED_PLACE_KINDS, type SavedPlaceKind } from '@frego/core';
import { BottomBar, Button, Chip, FilterChip, Field, InfoNote, ListRow, Object3D, SearchField, Selectable, StateView, T } from '@/components/ui';
import { TopBar } from '@/components/screens/home/TopBar';
import { refreshAll, useApi } from '@/lib/api';
import { colors, radius } from '@/theme/tokens';

interface PlaceOption {
  id: string;
  name: string;
  address: string;
}

export default function AddPlaceScreen() {
  const { svc } = useApi();
  const [kind, setKind] = useState<SavedPlaceKind>('other');
  const [label, setLabel] = useState('');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<PlaceOption | null>(null);
  const [mapNote, setMapNote] = useState(false);
  const q = useDeferredValue(query.trim());
  const typed = q.length > 0;

  const suggestions = useQuery({ queryKey: ['savedPlaceSuggestions'], queryFn: () => svc.savedPlaceSuggestions() });
  const results = useQuery({
    queryKey: ['searchPlaces', q],
    queryFn: () => svc.searchPlaces(q),
    enabled: typed,
    placeholderData: keepPreviousData,
  });

  const save = useMutation({
    mutationFn: (place: PlaceOption) => {
      const kl = SAVED_PLACE_KINDS.find((k) => k.key === kind)?.label ?? '';
      const name = label.trim() || (kind === 'other' ? place.name : kl);
      return svc.addSavedPlace({ kind, label: name, placeId: place.id });
    },
    onSuccess: () => {
      refreshAll();
      if (router.canGoBack()) router.back();
      else router.replace('/');
    },
  });

  const list: PlaceOption[] | undefined = typed ? results.data : suggestions.data;
  const listQuery = typed ? results : suggestions;
  const kindLabel = SAVED_PLACE_KINDS.find((k) => k.key === kind)?.label ?? '';
  const saveName = picked ? label.trim() || (kind === 'other' ? picked.name : kindLabel) : '';
  const saveNote = picked ? (saveName === picked.name ? `Sẽ lưu “${picked.name}”` : `Sẽ lưu “${saveName}” · ${picked.name}`) : 'Chọn một địa chỉ để lưu.';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar title="Thêm địa điểm" backLabel="Quay lại trang chủ" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 24, gap: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 10 }}>
          <T variant="label" color={colors.muted} accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
            Loại địa điểm
          </T>
          <View accessibilityRole="radiogroup" accessibilityLabel="Loại địa điểm" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SAVED_PLACE_KINDS.map((k) => (
              <FilterChip key={k.key} role="radio" label={k.label} selected={kind === k.key} checkWhenSelected onPress={() => setKind(k.key)} />
            ))}
          </View>
        </View>

        <Field
          label="Tên gọi"
          placeholder="VD: Nhà ba mẹ, Trường của bé"
          value={label}
          onChangeText={setLabel}
          autoComplete="off"
          maxLength={40}
        />

        <View style={{ gap: 10 }}>
          <T variant="label" color={colors.muted} accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
            Địa chỉ
          </T>
          <SearchField
            tone="surface"
            accessibilityLabel="Tìm địa chỉ"
            placeholder="Tìm địa chỉ, tên đường, toà nhà"
            value={query}
            onChangeText={setQuery}
            onClear={() => setQuery('')}
            clearLabel="Xóa ô tìm địa chỉ"
            autoCorrect={false}
            style={{ borderRadius: radius.row, borderWidth: 1.5, borderColor: colors.handle }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingLeft: 4 }}>
            <T variant="sub" numberOfLines={1} style={{ flexShrink: 1, minWidth: 0 }}>
              {typed ? `Kết quả cho “${q}”` : 'Gợi ý từ chuyến gần đây'}
            </T>
            <Button label="Chọn trên bản đồ" variant="text" size="sm" icon="map" block={false} onPress={() => setMapNote(true)} style={{ paddingHorizontal: 4 }} />
          </View>
          {mapNote ? (
            <InfoNote tone="white" icon="info" text="Chọn trên bản đồ chưa có trong bản này. Gõ tên địa chỉ để tìm." live />
          ) : null}
          {listQuery.isError ? (
            <StateView kind="error" message="Chưa tải được gợi ý địa chỉ. Kiểm tra mạng rồi thử lại." onRetry={() => listQuery.refetch()} retrying={listQuery.isFetching} />
          ) : !list ? (
            <StateView kind="loading" rows={2} label="Đang tải gợi ý địa chỉ" />
          ) : list.length === 0 ? (
            <StateView kind="empty" size="sm" card live object="compass" title="Chưa thấy địa chỉ nào khớp" text="Thử gõ tên đường hoặc tên toà nhà." />
          ) : (
            <View accessibilityRole="list" accessibilityLabel="Gợi ý địa chỉ" style={{ gap: 8 }}>
              {list.map((p) => {
                const on = picked?.id === p.id;
                return (
                  <Selectable
                    key={p.id}
                    role="button"
                    wide
                    selected={on}
                    onPress={() => setPicked(on ? null : { id: p.id, name: p.name, address: p.address })}
                    accessibilityLabel={on ? `${p.name}, ${p.address}, đã chọn` : `${p.name}, ${p.address}`}
                    style={{ minHeight: 72, paddingVertical: 10, paddingLeft: 10, paddingRight: 12, gap: 12 }}
                  >
                    <ListRow
                      leading={on ? <Object3D name="pin" size="row" tile="plain" /> : undefined}
                      icon={on ? undefined : typed ? 'pin' : 'clock'}
                      leadTone="neu"
                      leadSize={48}
                      title={p.name}
                      sub={p.address}
                      style={{ flex: 1, minHeight: 0, paddingVertical: 0, paddingHorizontal: 0 }}
                    />
                    {on ? <Chip text="Đã chọn" tone="brand" icon="check" size="sm" style={{ backgroundColor: colors.surface }} /> : null}
                  </Selectable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <BottomBar flat style={{ paddingTop: 10, paddingHorizontal: 16 }}>
        <Button
          label="Lưu địa điểm"
          disabled={!picked || save.isPending}
          loading={save.isPending}
          onPress={() => picked && save.mutate(picked)}
          accessibilityHint={picked ? saveNote : undefined}
        />
        {save.isError ? (
          <T variant="sub" color={colors.errInk} align="center" accessibilityLiveRegion="polite">
            Chưa lưu được địa điểm. Thử lại sau giây lát.
          </T>
        ) : (
          <T variant="sub" align="center" accessibilityLiveRegion="polite">
            {saveNote}
          </T>
        )}
      </BottomBar>
    </KeyboardAvoidingView>
  );
}
