// 3a · Ví voucher (bảng V32-ViVoucher; khách V32-ViKhach; ví lần đầu V32-ViTrong): tab Tặng bạn / Tại quán / Công khai / Đã dùng.
// Tại quán (27/11/2026): ưu đãi trên banner quán tài trợ đã xem trong ngày, mở lại để đưa nhân viên.
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, formatDiscount, POINTS_RULES, type PublicCodeCardView, type ShopOfferView, type UsedVoucherView, type WalletGiftView, type WalletView } from '@frego/core';
import { Button, FilterChip, Hero, ListCard, ListRow, Price, StateView, T } from '@/components/ui';
import { CheckList } from '@/components/screens/wallet/DetailList';
import { GiftTicket } from '@/components/screens/wallet/GiftTicket';
import { Panel } from '@/components/screens/wallet/Panel';
import { PublicCodeRow } from '@/components/screens/wallet/PublicCodeRow';
import { ShopOfferCard } from '@/components/screens/wallet/ShopOfferCard';
import { UsedVoucherRow } from '@/components/screens/wallet/UsedVoucherRow';
import { useGiftPush } from '@/components/screens/wallet/useGiftPush';
import { useApi } from '@/lib/api';
import { colors, layout } from '@/theme/tokens';

type WalletTab = 'gift' | 'shop' | 'public' | 'used';

const isTab = (v: unknown): v is WalletTab => v === 'gift' || v === 'shop' || v === 'public' || v === 'used';

const TAB_LABEL: Record<WalletTab, string> = { gift: 'Tặng bạn', shop: 'Tại quán', public: 'Công khai', used: 'Đã dùng' };
/** Thứ tự tab: khách xem Công khai trước (V32-ViKhach). */
const TAB_ORDER: Record<'user' | 'guest', WalletTab[]> = {
  user: ['gift', 'shop', 'public', 'used'],
  guest: ['public', 'gift', 'shop', 'used'],
};
/** Tiêu đề khối trống theo tab (V32-ViTrong). */
const EMPTY_TITLE: Record<Exclude<WalletTab, 'public'>, string> = {
  gift: 'Chưa có voucher tặng riêng',
  shop: 'Chưa có ưu đãi tại quán',
  used: 'Chưa dùng mã nào',
};

/**
 * Dòng phụ thẻ tiết kiệm (V32-ViVoucher "Nhờ 7 mã đã dùng · 3 mã đang chờ"): ẩn vế bằng 0. Cả hai bằng 0 thì không có dòng.
 * "N mã đang chờ" giữ liền một cụm khi xuống dòng (khoảng trắng không ngắt, như bảng).
 */
function savedSub(used: number, pending: number): string | undefined {
  const parts = [used > 0 ? `Nhờ ${used} mã đã dùng` : null, pending > 0 ? `${pending} mã đang chờ` : null];
  return parts.filter(Boolean).join(' · ') || undefined;
}

const openGift = (g: WalletGiftView) => router.push(g.link);
const openCode = (c: PublicCodeCardView) => router.push(`/ma/${c.id}`);
const openUsed = (u: UsedVoucherView) => router.push(`/voucher/${u.id}`);

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const { svc, status, guest } = useApi();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [picked, setTab] = useState<WalletTab | null>(isTab(params.tab) ? params.tab : null);
  const wallet = useQuery({ queryKey: ['wallet'], queryFn: () => svc.getWallet() });
  const shop = useQuery({ queryKey: ['shopOffers'], queryFn: () => svc.shopOffers(), enabled: !guest });
  const me = useQuery({ queryKey: ['me'], queryFn: () => svc.getMe(), enabled: status === 'signedIn' && !guest });
  const w = wallet.data;
  // Bảng: người dùng mở "Tặng bạn" (kể cả khi trống, V32-ViTrong); khách mở "Công khai" (V32-ViKhach).
  const tab: WalletTab = picked ?? (guest ? 'public' : 'gift');
  const counts: Record<WalletTab, number | undefined> = guest
    ? { public: w?.publicCodes.length, gift: 0, shop: 0, used: 0 }
    : { gift: w?.gifts.length, shop: shop.data?.length, public: w?.publicCodes.length, used: w?.used.length };
  useGiftPush();

  // Mở Ví từ nơi khác với ?tab=gift (VD sau khi đổi điểm) → chuyển đúng tab.
  useEffect(() => {
    if (isTab(params.tab)) setTab(params.tab);
  }, [params.tab]);

  const profile = me.data?.profile;
  const saved = profile?.savedAmount ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: Math.max(insets.top + 8, layout.topInset - 4), paddingHorizontal: 16, paddingBottom: 24, gap: 16 }}
      >
        {/* Đầu màn: có tiền tiết kiệm thì thẻ tím (V32-ViVoucher), chưa có thì dòng "Đã tiết kiệm 0đ" cạnh tiêu đề (V32-ViTrong). */}
        <View style={{ paddingHorizontal: 4, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          <T variant="tab" accessibilityRole="header">
            Ví voucher
          </T>
          {profile && saved <= 0 ? (
            <T variant="sub" style={{ marginBottom: 4 }}>
              {'Đã tiết kiệm '}
              <T variant="sub" weight={700} color={colors.ink}>
                {me.data?.savedText}
              </T>
            </T>
          ) : null}
        </View>
        {profile && saved > 0 ? (
          <Hero
            label="Bạn đã tiết kiệm"
            value={<Price amount={saved} size="hero" color={colors.white} />}
            sub={savedSub(profile.savedCount, w?.gifts.length ?? 0)}
            compactText
            object="wallet"
            objectSize={96}
          />
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="tablist"
          accessibilityLabel="Loại voucher"
          style={{ marginHorizontal: -16, flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {TAB_ORDER[guest ? 'guest' : 'user'].map((k) => {
            const n = counts[k];
            return (
              <FilterChip
                key={k}
                role="tab"
                label={TAB_LABEL[k]}
                selected={tab === k}
                count={n ? n : undefined}
                onPress={() => setTab(k)}
              />
            );
          })}
        </ScrollView>

        <View accessibilityLabel={`Voucher ${TAB_LABEL[tab]}`} style={{ gap: 16 }}>
          {wallet.isPending ? (
            <StateView kind="loading" label="Đang tải Ví voucher" rows={3} />
          ) : wallet.isError || !w ? (
            <StateView kind="error" message="Chưa tải được Ví voucher. Kiểm tra kết nối rồi thử lại." onRetry={() => wallet.refetch()} />
          ) : tab === 'public' ? (
            <PublicTab data={w} />
          ) : guest ? (
            <GuestLocked />
          ) : tab === 'gift' ? (
            w.gifts.length ? <GiftTab data={w} /> : <EmptyTab tab="gift" publicCount={w.publicCodes.length} onPublic={() => setTab('public')} />
          ) : tab === 'shop' ? (
            shop.isPending ? (
              <StateView kind="loading" label="Đang tải ưu đãi tại quán" />
            ) : shop.isError ? (
              <StateView kind="error" message="Chưa tải được ưu đãi tại quán. Thử lại sau ít phút." onRetry={() => shop.refetch()} />
            ) : shop.data.length ? (
              <ShopTab data={shop.data} />
            ) : (
              <EmptyTab tab="shop" publicCount={w.publicCodes.length} onPublic={() => setTab('public')} />
            )
          ) : w.used.length ? (
            <UsedTab data={w} />
          ) : (
            <EmptyTab tab="used" publicCount={w.publicCodes.length} onPublic={() => setTab('public')} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Lead({ text }: { text: string }) {
  return (
    <T variant="sub" style={{ paddingHorizontal: 4 }}>
      {text}
    </T>
  );
}

function GiftTab({ data }: { data: WalletView }) {
  return (
    <>
      <Lead text="Quán gần nơi bạn hay đến tặng riêng. Mỗi mã chỉ dùng được cho tài khoản của bạn." />
      <View accessibilityRole="list" style={{ gap: 14 }}>
        {data.gifts.map((g) => (
          <GiftTicket key={g.id} gift={g} onPress={openGift} />
        ))}
      </View>
    </>
  );
}

function ShopTab({ data }: { data: ShopOfferView[] }) {
  return (
    <>
      <Lead text="Ưu đãi quán tặng kèm chuyến xe. Tới quán, mở thẻ này và đưa cho nhân viên." />
      {data.map((o) => (
        <ShopOfferCard key={o.tripId} offer={o} />
      ))}
    </>
  );
}

function PublicTab({ data }: { data: WalletView }) {
  return (
    <>
      <Lead text="Mã các hãng đăng công khai, Frego tổng hợp và luôn kèm nguồn." />
      {data.publicCodes.length ? (
        <View accessibilityRole="list" accessibilityLabel="Mã công khai" style={{ gap: 8 }}>
          {data.publicCodes.map((c) => (
            <PublicCodeRow key={c.id} code={c} onPress={openCode} />
          ))}
        </View>
      ) : (
        <StateView kind="empty" size="sm" card object="coupon" title="Chưa có mã công khai nào đang chạy" text="Mã bị nhiều người báo lỗi sẽ tự ẩn." />
      )}
    </>
  );
}

function UsedTab({ data }: { data: WalletView }) {
  return (
    <ListCard accessibilityLabel="Mã đã dùng" style={{ borderWidth: 1, borderColor: colors.line }}>
      {data.used.map((u) => (
        <UsedVoucherRow key={u.id} item={u} onPress={openUsed} />
      ))}
    </ListCard>
  );
}

/** Hàng gợi ý `.vt-row` của V32-ViTrong: cao ≥ 68, đệm 12×14. */
const VT_ROW = { minHeight: 68, paddingVertical: 12 };

/** Tab trống của ví lần đầu (V32-ViTrong): vật phiếu 112, tiêu đề theo tab, ba gợi ý và nút chính "So giá chuyến đầu tiên". */
function EmptyTab({ tab, publicCount, onPublic }: { tab: Exclude<WalletTab, 'public'>; publicCount: number; onPublic: () => void }) {
  return (
    <>
      <StateView
        kind="empty"
        object="coupon"
        halo
        title={EMPTY_TITLE[tab]}
        titleVariant="screen"
        textVariant="body"
        text="Khi nơi bạn hay đến nằm gần quán tài trợ, mã sẽ hiện ở đây. Trong lúc chờ, bạn vẫn có thể:"
        style={{ paddingTop: 4, paddingBottom: 0, paddingHorizontal: 12 }}
      />
      <ListCard accessibilityLabel="Gợi ý" style={{ borderWidth: 1, borderColor: colors.line }}>
        <ListRow icon="ticket" title={`Xem ${publicCount} mã công khai`} sub="Mã ngân hàng, ví đang chạy, có ghi nguồn" trail="chev" onPress={onPublic} subTone="ink2" style={VT_ROW} />
        <ListRow icon="link" title="Liên kết thẻ, ví" sub="Frego tự gắn mã hợp thẻ của bạn khi so giá" trail="chev" onPress={() => router.push('/lien-ket')} subTone="ink2" style={VT_ROW} />
        <ListRow icon="gift" title="Mời bạn bè" sub={`Bạn +${POINTS_RULES.referral.referrer} điểm khi bạn ấy báo giá chuyến đầu`} trail="chev" onPress={() => router.push('/gioi-thieu')} subTone="ink2" style={VT_ROW} />
      </ListCard>
      <Button label="So giá chuyến đầu tiên" onPress={() => router.push('/tim-kiem')} />
    </>
  );
}

/** Khách mở tab không phải Công khai (V32-ViKhach): mời đăng nhập để nhận quà riêng. */
function GuestLocked() {
  return (
    <>
      <StateView
        kind="empty"
        object="gift"
        halo
        title="Đăng nhập để nhận quà riêng"
        titleVariant="screen"
        style={{ paddingTop: 4, paddingBottom: 0, paddingHorizontal: 12 }}
      />
      <Panel>
        <CheckList
          items={[
            <>
              {'Quà chào mừng '}
              <T variant="body" weight={700}>{`${brand.welcomeCode} ${formatDiscount(brand.welcomeAmount)}`}</T>
            </>,
            'Mã riêng của quán gần nơi bạn hay đến',
            'Tích điểm đổi voucher khi báo giá thật',
          ]}
        />
      </Panel>
      <View style={{ gap: 8 }}>
        <Button label="Đăng nhập bằng số điện thoại" onPress={() => router.push('/dang-nhap')} />
        <Button label="So giá với mã công khai" variant="secondary" size="md" icon="chev" iconPosition="end" onPress={() => router.push('/tim-kiem')} />
      </View>
    </>
  );
}
