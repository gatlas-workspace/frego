// 7 · Điểm thưởng (bảng V32-DiemThuong): điểm cộng khi báo giá, đổi thành voucher.
import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { formatNumber, POINTS_RULES, type Object3DKey, type Object3DTone, type RewardView } from '@frego/core';
import { Button, ListCard, ListRow, Object3D, Sheet, StateView, T } from '@/components/ui';
import { PointsHero } from '@/components/screens/wallet/PointsHero';
import { RewardTicket } from '@/components/screens/wallet/RewardTicket';
import { StatusRow } from '@/components/screens/wallet/StatusRow';
import { WalletHeader } from '@/components/screens/wallet/WalletHeader';
import { refreshAll, useApi } from '@/lib/api';
import { colors, layout, radius } from '@/theme/tokens';

/** Cách kiếm điểm (bảng V32-DiemThuong); số điểm lấy từ POINTS_RULES. */
const EARN: { key: string; title: string; sub: string; chip: string; object: Object3DKey; tone: Object3DTone; link?: string }[] = [
  {
    key: 'quick',
    title: 'Trả lời nhanh giá thật sau chuyến',
    sub: 'Một chạm: rẻ hơn, đúng khoảng hay đắt hơn',
    chip: `+${POINTS_RULES.tap}`,
    object: 'within',
    tone: 'brand',
  },
  {
    key: 'photo',
    title: 'Chụp ảnh khi ghé quán tài trợ',
    sub: 'Ảnh chụp tại quán, khớp vị trí và giờ',
    chip: `+${POINTS_RULES.shopPhoto}`,
    object: 'shop',
    tone: 'deal',
  },
  {
    key: 'new',
    title: 'Báo giá ở nơi chưa có dữ liệu',
    sub: 'Ví dụ Green SM khi chưa có bảng giá',
    chip: `×${POINTS_RULES.noDataMultiplier}`,
    object: 'compass',
    tone: 'good',
  },
  {
    key: 'referral',
    title: 'Giới thiệu bạn bè',
    sub: 'Khi bạn bè báo giá thật chuyến đầu tiên',
    chip: `+${POINTS_RULES.referral.referrer}`,
    object: 'gift',
    tone: 'deal',
    link: '/gioi-thieu',
  },
];

export default function PointsScreen() {
  const { svc } = useApi();
  const q = useQuery({ queryKey: ['points'], queryFn: () => svc.getPoints() });
  /** Quà đã đổi trong lần mở màn này (hiện chip "Đã đổi") và lời xác nhận gần nhất. */
  const [redeemed, setRedeemed] = useState<string[]>([]);
  const [confirmText, setConfirmText] = useState<string | null>(null);
  /** Hỏi lại trước khi trừ điểm (27/11/2026): điểm đã đổi không hoàn lại. */
  const [ask, setAsk] = useState<RewardView | null>(null);
  const redeem = useMutation({
    mutationFn: (r: RewardView) => svc.redeemReward(r.id),
    onSuccess: (_res, r) => {
      setRedeemed((ids) => (ids.includes(r.id) ? ids : [...ids, r.id]));
      setConfirmText(`Đã thêm voucher ${r.serviceText} ${r.amountText} vào Ví.`);
      setAsk(null);
      refreshAll();
    },
  });
  const openAsk = (r: RewardView) => {
    redeem.reset();
    setAsk(r);
  };
  const closeAsk = () => {
    if (redeem.isPending) return;
    setAsk(null);
    redeem.reset();
  };
  const points = q.data?.points ?? 0;
  const failed = redeem.isError;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <WalletHeader title="Điểm thưởng" backLabel="Quay lại Tài khoản" />
      {q.isPending ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }}>
          <StateView kind="loading" label="Đang tải điểm thưởng" rows={3} />
        </View>
      ) : q.isError ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }}>
          <StateView kind="error" message="Chưa tải được điểm thưởng. Kiểm tra kết nối rồi thử lại." onRetry={() => q.refetch()} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: 28, gap: 16 }}>
          <PointsHero pointsText={q.data.pointsText} progress={q.data.progress} progressText={q.data.progressText} />

          {confirmText ? (
            <StatusRow text={confirmText} actionLabel="Mở Ví" onAction={() => router.dismissTo('/vi?tab=gift')} celebrate={confirmText} />
          ) : null}

          <View style={{ gap: 12, marginTop: 8 }}>
            <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
              Đổi điểm lấy voucher
            </T>
            <View accessibilityRole="list" style={{ gap: 12 }}>
              {q.data.rewards.map((r) => (
                <RewardTicket
                  key={r.id}
                  reward={r}
                  redeemed={redeemed.includes(r.id)}
                  busy={redeem.isPending}
                  onRedeem={() => openAsk(r)}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 12, marginTop: 8 }}>
            <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
              Cách kiếm điểm
            </T>
            <View accessibilityRole="list" accessibilityLabel="Cách kiếm điểm" style={{ gap: 8 }}>
              {EARN.map((e) => (
                <ListCard key={e.key} style={{ borderWidth: 1, borderColor: colors.line, borderRadius: radius.row }}>
                  <ListRow
                    leading={<Object3D name={e.object} size="row" tile={e.tone} />}
                    title={e.title}
                    sub={e.sub}
                    subWrap
                    chip={e.chip}
                    chipTone="brand"
                    trail={e.link ? 'chev' : 'none'}
                    onPress={e.link ? () => router.push(e.link!) : undefined}
                    style={{ minHeight: 72, paddingVertical: 12, paddingLeft: 12, paddingRight: e.link ? 10 : 14 }}
                  />
                </ListCard>
              ))}
            </View>
          </View>

          <T variant="sub" style={{ marginHorizontal: 4 }}>
            Điểm không đổi ra tiền mặt. Voucher đổi từ điểm do Frego tài trợ, dùng như mã thường.
          </T>
        </ScrollView>
      )}
      <Sheet
        kind="dialog"
        alert
        visible={!!ask}
        onClose={closeAsk}
        closeLabel="Để sau, đóng hộp đổi điểm"
        dismissOnScrim={!redeem.isPending}
        title={ask ? `Đổi ${ask.costText} lấy voucher ${ask.serviceText} ${ask.amountText}?` : ''}
        gap={14}
        footer={
          <View style={{ gap: 8 }}>
            {failed ? null : (
              <Button label="Đổi điểm" loading={redeem.isPending} onPress={() => ask && redeem.mutate(ask)} />
            )}
            <Button label="Để sau" variant="secondary" size="md" disabled={redeem.isPending} onPress={closeAsk} />
          </View>
        }
      >
        <T variant="body" color={colors.ink2}>
          Voucher vào Ví ngay. Điểm đã đổi không hoàn lại được.
        </T>
        {ask ? (
          <View
            style={{
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: radius.row,
              backgroundColor: colors.bg,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <T variant="sub">{failed ? 'Điểm hiện có' : 'Sau khi đổi còn'}</T>
            <T weight={800} size={17} lineHeight={22} tabular>
              {`${formatNumber(failed ? points : Math.max(0, points - ask.cost))} điểm`}
            </T>
          </View>
        ) : null}
        {failed ? (
          <StateView
            kind="error"
            message="Chưa đổi được, điểm vẫn giữ nguyên."
            onRetry={() => ask && redeem.mutate(ask)}
            retrying={redeem.isPending}
          />
        ) : null}
      </Sheet>
    </View>
  );
}
