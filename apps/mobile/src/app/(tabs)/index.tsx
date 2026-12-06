// Màn 1a · Trang chủ (bảng V32-TrangChu; khách: V32-TrangChuKhach)
import { useCallback, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, formatVndSpoken, serviceShortLabel, type DealView, type VehicleClass } from '@frego/core';
import { FilterChip, Icon, ListCard, ListRow, Object3D, Selectable, StateView, T, TextLink, Ticket } from '@/components/ui';
import { pressScale } from '@/components/motion';
import { useStartTrip } from '@/components/screens/flow/useStartTrip';
import { DEAL_CARD_W, DealCard } from '@/components/screens/home/DealCard';
import { HomeHero } from '@/components/screens/home/HomeHero';
import { PickupLine, pickupLines } from '@/components/screens/home/PickupLine';
import { useApi } from '@/lib/api';
import { usePickup } from '@/lib/pickup';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, elevation, iconSize, layout, radius } from '@/theme/tokens';

const DEAL_GAP = 12;
/** Ô loại xe theo bảng (vật xe 3D tím Frego 52). */
const KINDS: { key: VehicleClass; label: string }[] = [
  { key: 'bike', label: 'Xe máy' },
  { key: 'car4', label: 'Ô tô 4 chỗ' },
  { key: 'car7', label: 'Ô tô 7 chỗ' },
];
const START_ERROR = 'Chưa mở được chuyến tới điểm này. Thử lại sau giây lát.';

export default function HomeScreen() {
  const { svc, guest } = useApi();
  const insets = useSafeAreaInsets();
  const { pickup, locateError } = usePickup();
  const home = useQuery({ queryKey: ['home'], queryFn: () => svc.getHome() });
  // Ảnh bìa ít đổi: giữ 10 phút, lỗi thì dùng tranh mặc định.
  const cover = useQuery({ queryKey: ['home-cover'], queryFn: () => svc.getHomeCover(), staleTime: 10 * 60_000 });
  const { go, goDeal, busyId, error } = useStartTrip();
  const data = home.data;

  // Loại xe chọn ở thẻ tìm chuyến: đi tới địa điểm đã lưu thì vào luồng 2a' (V32-GanVoucherXe) với loại xe này.
  const [kind, setKind] = useState<VehicleClass>('bike');
  const { start, setVehicleClass } = useTripFlow();
  const [xeBusy, setXeBusy] = useState<string | null>(null);
  const [xeError, setXeError] = useState<string | null>(null);
  const lock = useRef(false);
  const goWithKind = useCallback(
    async (placeId: string) => {
      if (lock.current) return;
      lock.current = true;
      setXeBusy(placeId);
      setXeError(null);
      try {
        await start(placeId);
        setVehicleClass(kind);
        router.push({ pathname: '/chuyen/gan-voucher', params: { xe: kind } });
      } catch {
        setXeError(START_ERROR);
      } finally {
        lock.current = false;
        setXeBusy(null);
      }
    },
    [kind, start, setVehicleClass],
  );

  // Khách bấm "Đặt xe": chưa nhận được mã của quán, chỉ mở chuyến tới gần quán (bảng: V32-GanVoucher).
  const onDeal = useCallback((d: DealView) => (guest ? go(d.destPlaceId) : goDeal(d)), [guest, go, goDeal]);
  const signIn = () => router.push('/dang-nhap');
  const where = pickupLines(pickup, data?.originLabel ?? '');
  const tripError = error ?? xeError;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <HomeHero
        topInset={Math.max(insets.top + 8, layout.headerTop + 4)}
        name={guest ? '' : (data?.greetingName ?? '')}
        chip={data?.walletChip ?? 'Ví voucher'}
        onChip={() => router.push('/vi')}
        guest={guest}
        onSignIn={signIn}
        cover={cover.data ?? null}
      />

      {/* Thẻ tìm chuyến đè lên đáy dải màu */}
      <View
        role="region"
        aria-label="Tìm chuyến đi"
        style={[elevation.e1, { marginTop: -48, marginHorizontal: 16, zIndex: 2, borderRadius: radius.feature, padding: 14, paddingBottom: 16, gap: 12 }]}
      >
        {locateError && !pickup ? (
          // Bảng `loiViTri`: thay dòng điểm đón bằng lỗi nội tuyến kèm nút phụ nhỏ sang V32-DiemDon.
          <StateView
            kind="error"
            message="Chưa lấy được vị trí"
            retryLabel="Chọn điểm đón"
            onRetry={() => router.push({ pathname: '/diem-don', params: { tu: 'trang-chu' } })}
          />
        ) : (
          <PickupLine label={where.label} value={where.value || 'Đang lấy điểm đón…'} />
        )}
        <Pressable
          onPress={() => router.push('/tim-kiem')}
          accessibilityRole="button"
          accessibilityLabel="Bạn muốn đi đâu?"
          accessibilityHint="Mở màn chọn điểm đến"
          style={({ pressed }) => [
            { minHeight: 56, paddingHorizontal: 16, borderRadius: radius.row, backgroundColor: pressed ? colors.track : colors.bg, flexDirection: 'row', alignItems: 'center', gap: 10 },
            pressScale(pressed),
          ]}
        >
          <Icon name="search" size={iconSize.md} color={colors.primary} />
          <T variant="sec" numberOfLines={1} style={{ flex: 1 }}>
            Bạn muốn đi đâu?
          </T>
        </Pressable>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="list"
          accessibilityLabel="Địa điểm đã lưu"
          style={{ marginHorizontal: -2 }}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 2 }}
        >
          {guest ? (
            <FilterChip
              label="Lưu Nhà, Công ty"
              icon="plus"
              dashed
              onPress={signIn}
              accessibilityLabel="Lưu Nhà, Công ty – cần đăng nhập"
            />
          ) : (
            <>
              {(data?.savedPlaces ?? []).map((s) => (
                <FilterChip
                  key={s.id}
                  label={s.label}
                  icon={s.icon}
                  onPress={() => goWithKind(s.placeId)}
                  disabled={xeBusy === s.placeId}
                  accessibilityLabel={`Đi tới ${s.label}`}
                />
              ))}
              <FilterChip label="" icon="plus" dashed onPress={() => router.push('/them-dia-diem')} accessibilityLabel="Thêm địa điểm đã lưu" />
            </>
          )}
        </ScrollView>
        <View accessibilityRole="radiogroup" accessibilityLabel="Loại xe" style={{ flexDirection: 'row', gap: 8 }}>
          {KINDS.map((k) => (
            <Selectable
              key={k.key}
              role="radio"
              selected={kind === k.key}
              onPress={() => setKind(k.key)}
              accessibilityLabel={k.label}
              style={{ flex: 1, minHeight: 96, paddingTop: 8, paddingBottom: 10, paddingHorizontal: 4, flexDirection: 'column', justifyContent: 'center', gap: 4 }}
            >
              <Object3D name={k.key} size={52} />
              <T variant="label" numberOfLines={1}>
                {k.label}
              </T>
            </Selectable>
          ))}
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {tripError ? <StateView kind="error" message={tripError} /> : null}
        {home.isError ? <StateView kind="error" message="Chưa tải được Trang chủ. Kiểm tra kết nối rồi thử lại." onRetry={() => home.refetch()} retrying={home.isFetching} /> : null}

        {/* Quà chào mừng */}
        {home.isPending ? (
          <StateView kind="loading" rows={1} label="Đang tải Trang chủ" />
        ) : guest ? (
          <Ticket
            tone="deal"
            object="gift"
            amount={brand.welcomeAmount}
            showVehicle={false}
            title="Quà chào mừng cho người mới"
            serviceText={null}
            sub={`Đăng nhập bằng số điện thoại để nhận ${brand.welcomeCode} · khoảng 30 giây`}
            onPress={signIn}
            accessibilityLabel={`Quà chào mừng cho người mới, giảm ${formatVndSpoken(brand.welcomeAmount)}. Đăng nhập nhận quà`}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <T variant="meta" weight={800} color={colors.primary}>
                Đăng nhập nhận quà
              </T>
              <Icon name="chev" size={iconSize.sm} color={colors.primary} />
            </View>
          </Ticket>
        ) : data?.banner ? (
          <Ticket
            tone="deal"
            object="gift"
            amount={data.banner.amount}
            showVehicle={false}
            chip={{ text: data.banner.chip }}
            title={`${data.banner.code} · ${serviceShortLabel(data.banner.providerId, data.banner.vehicleClass)}`}
            serviceText={null}
            sub={`Tự gắn khi so giá · ${data.banner.expiresText}`}
            onPress={() => router.push('/vi')}
          />
        ) : null}
      </View>

      {/* Quán tài trợ: thẻ cuộn ngang, dừng đúng mép thẻ */}
      {data && data.deals.length > 0 ? (
        <View role="region" aria-label="Đi tới quán này, được tặng mã" style={{ paddingTop: 24, paddingBottom: 8, gap: 12 }}>
          <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <T variant="sec" accessibilityRole="header" style={{ flex: 1 }}>
              Đi tới quán này, được tặng mã
            </T>
            <TextLink label="Xem hết" weight={700} onPress={() => router.push('/kham-pha')} />
          </View>
          <FlatList
            horizontal
            data={data.deals}
            keyExtractor={(d) => d.campaignId}
            renderItem={({ item }) => (
              <DealCard deal={item} guest={guest} busy={busyId === item.campaignId || busyId === item.destPlaceId} onPress={onDeal} />
            )}
            ItemSeparatorComponent={DealGap}
            showsHorizontalScrollIndicator={false}
            snapToInterval={DEAL_CARD_W + DEAL_GAP}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
            accessibilityRole="list"
          />
        </View>
      ) : null}

      {/* Đi lại: tìm gần đây */}
      {data && (data.recent.length > 0 || guest) ? (
        <View style={{ paddingHorizontal: 16, paddingTop: data.deals.length > 0 ? 0 : 24, gap: 12 }}>
          <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
            Đi lại
          </T>
          {data.recent.length > 0 ? (
            <ListCard accessibilityLabel="Đi lại">
              {data.recent.map((p) => (
                <ListRow
                  key={p.id}
                  icon="clock"
                  leadTone="neu"
                  title={p.name}
                  sub={p.address}
                  chip={p.voucherChip || undefined}
                  onPress={() => go(p.id)}
                  disabled={busyId === p.id}
                />
              ))}
            </ListCard>
          ) : (
            <View style={[elevation.e0, { minHeight: 68, paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius.row, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
              <Object3D name="hourglass" size="row" tile="brand" />
              <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
                Chuyến bạn tìm sẽ hiện ở đây, chỉ lưu trên máy này.
              </T>
            </View>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

function DealGap() {
  return <View style={{ width: DEAL_GAP }} />;
}
