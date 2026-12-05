/**
 * 5i · Người thích địa điểm (V32-KhamPhaNguoiThich): tiêu đề "Bạn và N người khác thích", tên đã che (chỉ người tự bật
 * hiện tên), mới nhất trước; dòng cuối "và N người khác". Thẻ "Tên bạn đang ẩn" dẫn tới Bản đồ khám phá (5e) để bật.
 * Không có thanh điều hướng (bảng không vẽ).
 */
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { Avatar, Card, focusRingStyle, Icon, ListCard, Object3D, StateView, T, useFocusRing } from '@/components/ui';
import { pressScale } from '@/components/motion';
import { ExploreHeader } from '@/components/explore/ExploreHeader';
import { EXPLORE_QK, useExplore } from '@/components/explore/useExplore';
import { colors, HIT, iconSize } from '@/theme/tokens';

function LikerRow({ name, first }: { name: string; first: boolean }) {
  return (
    <View
      style={{
        minHeight: 60,
        paddingVertical: 10,
        paddingLeft: 12,
        paddingRight: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.lineSoft,
      }}
    >
      <Avatar name={name} size={40} tone="brand" />
      <T variant="card" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
        {name}
      </T>
    </View>
  );
}

export default function ExploreLikersScreen() {
  const ex = useExplore();
  const { ref, name } = useLocalSearchParams<{ ref?: string; name?: string }>();
  const placeName = name ?? '';
  const likers = useQuery({ queryKey: [EXPLORE_QK, 'likers', ref], queryFn: () => ex.likers(ref!), enabled: !!ref });
  const settings = useQuery({ queryKey: [EXPLORE_QK, 'settings'], queryFn: () => ex.settings() });
  const linkRing = useFocusRing();

  const d = likers.data;
  const empty = !!d && d.names.length === 0 && !d.othersText && !d.likedByMe;
  const hasRows = !!d && (d.names.length > 0 || !!d.othersText);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ExploreHeader title={d?.title ?? 'Người thích'} sub={placeName} backLabel={placeName ? `Quay lại ${placeName}` : 'Quay lại'} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 28, gap: 14 }}>
        {!ref || likers.isError ? (
          <StateView kind="error" message="Chưa tải được danh sách người thích. Kiểm tra kết nối rồi thử lại." onRetry={ref ? () => likers.refetch() : undefined} retrying={likers.isFetching} />
        ) : likers.isPending ? (
          <StateView kind="loading" rows={4} label="Đang tải người thích" />
        ) : empty ? (
          <StateView kind="empty" size="sm" card object="pin" textVariant="body" text="Chưa ai thích nơi này. Thêm vào bản đồ của bạn để là người đầu tiên." />
        ) : hasRows ? (
          <View style={{ gap: 8 }} accessibilityLabel={`Người thích ${placeName}, mới nhất trước`}>
            <T variant="label" color={colors.ink2} accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
              Mới nhất trước
            </T>
            <ListCard>
              {d.names.map((n, i) => (
                <LikerRow key={`${n}-${i}`} name={n} first={i === 0} />
              ))}
              {d.othersText ? (
                <View
                  style={{
                    minHeight: 60,
                    paddingVertical: 10,
                    paddingLeft: 12,
                    paddingRight: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    borderTopWidth: d.names.length ? 1 : 0,
                    borderTopColor: colors.lineSoft,
                  }}
                >
                  <Avatar icon="users" size={40} tone="brand" />
                  <T style={{ flex: 1 }}>{d.othersText}</T>
                </View>
              ) : null}
            </ListCard>
          </View>
        ) : null}

        <T variant="sub" style={{ paddingHorizontal: 4 }}>
          Chỉ hiện tên người đã bật “Hiện tên tôi khi thích địa điểm”. Frego không cho biết ai ở đâu, lúc nào.
        </T>

        {settings.data && !settings.data.publicLikes ? (
          <Card padding={16} gap={12} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Object3D name="lock" size="row" tile="brand" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <T variant="card" accessibilityRole="header">
                Tên bạn đang ẩn với người khác
              </T>
              <Pressable
                onPress={() => router.push('/kham-pha/hanh-trinh')}
                onFocus={linkRing.onFocus}
                onBlur={linkRing.onBlur}
                accessibilityRole="link"
                accessibilityLabel="Bật hiện tên ở Bản đồ khám phá"
                style={({ pressed }) => [
                  { alignSelf: 'flex-start', minHeight: HIT, minWidth: HIT, flexDirection: 'row', alignItems: 'center', gap: 4 },
                  pressScale(pressed),
                  focusRingStyle(linkRing.visible),
                ]}
              >
                <T variant="meta" color={colors.primary}>
                  Bật hiện tên
                </T>
                <Icon name="chev" size={iconSize.sm} color={colors.primary} />
              </Pressable>
            </View>
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}
