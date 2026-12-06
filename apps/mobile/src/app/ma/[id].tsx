// 5c · Chi tiết mã công khai (bảng V32-ChiTietMa); mã đang tạm ẩn: V32-MaKhongConDung.
import { useMutation, useQuery } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform, ScrollView, View } from 'react-native';
import { PROVIDERS, type IconName, type ProviderId } from '@frego/core';
import { BottomBar, Button, ListRow, ObjectNote, StateView, T } from '@/components/ui';
import { IconList } from '@/components/screens/wallet/DetailList';
import { Panel } from '@/components/screens/wallet/Panel';
import { ProgressBar } from '@/components/screens/wallet/ProgressBar';
import { PublicCodeHero } from '@/components/screens/wallet/PublicCodeHero';
import { ButtonStatus, GoodNote } from '@/components/screens/wallet/StatusRow';
import { publicCodeUnavailable, UnavailableCode } from '@/components/screens/wallet/UnavailableCode';
import { WalletHeader } from '@/components/screens/wallet/WalletHeader';
import { refreshAll, useApi } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { colors, layout } from '@/theme/tokens';

const backToWallet = () => router.dismissTo('/vi');

/** Hai nút báo lại chia đều bề ngang (bảng: lưới 2 cột). */
const VOTE_BUTTON = { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 } as const;

/** Điều kiện về thẻ/thanh toán dùng icon thẻ, còn lại dấu check (như bài gốc). */
const conditionIcon = (text: string): IconName => (/thẻ|thanh toán/i.test(text) ? 'card' : 'check');

/** Mở app hãng; không mở được (chưa cài, hoặc đang chạy trên web) thì mở trang tải app. Không bao giờ ném lỗi. */
async function openProviderApp(providerId: ProviderId) {
  const p = PROVIDERS[providerId];
  if (Platform.OS !== 'web') {
    try {
      await Linking.openURL(p.appUrl);
      return;
    } catch {
      /* chưa cài app → mở trang tải */
    }
  }
  try {
    await Linking.openURL(p.storeUrl);
  } catch {
    /* bỏ qua */
  }
}

async function copyCode(code: string): Promise<boolean> {
  try {
    return await Clipboard.setStringAsync(code);
  } catch {
    return false;
  }
}

export default function PublicCodeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const codeId = String(id ?? '');
  const { svc } = useApi();
  const q = useQuery({ queryKey: ['public-code', codeId], queryFn: () => svc.getPublicCode(codeId), enabled: !!codeId });
  const [opened, setOpened] = useState<'copied' | 'manual' | null>(null);
  const [justVoted, setJustVoted] = useState(false);
  const vote = useMutation({
    mutationFn: (works: boolean) => svc.votePublicCode(codeId, works),
    onSuccess: () => {
      setJustVoted(true);
      refreshAll();
    },
  });
  const d = q.data;

  if (d && publicCodeUnavailable(d)) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <WalletHeader title="Chi tiết mã" backLabel="Quay lại Ví voucher" onBack={backToWallet} />
        <UnavailableCode kind="hidden" code={d} />
      </View>
    );
  }

  if (!d) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <WalletHeader title="Chi tiết mã" backLabel="Quay lại Ví voucher" onBack={backToWallet} />
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: 8 }}>
          {q.isPending ? (
            <StateView kind="loading" label="Đang tải mã" rows={3} />
          ) : q.isError ? (
            <StateView kind="error" message="Chưa tải được mã. Kiểm tra kết nối rồi thử lại." onRetry={() => q.refetch()} />
          ) : (
            <StateView
              kind="empty"
              object="coupon"
              title="Không tìm thấy mã này"
              text="Mã có thể đã hết hoặc bị ẩn do nhiều người báo lỗi."
              actionLabel="Về Ví voucher"
              onAction={backToWallet}
            />
          )}
        </View>
      </View>
    );
  }

  const c = d.code;
  const provider = d.providerName;
  const total = c.okReports24h + c.badReports24h;
  const okShare = total ? c.okReports24h / total : 0;
  const voted = justVoted || d.myVote !== null;

  const onOpen = async () => {
    const ok = await copyCode(c.code);
    if (ok) haptics.success();
    setOpened(ok ? 'copied' : 'manual');
    await openProviderApp(c.providerId);
  };
  const onSource = () => {
    WebBrowser.openBrowserAsync(c.sourceUrl).catch(() => Linking.openURL(c.sourceUrl).catch(() => {}));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <WalletHeader title="Chi tiết mã" backLabel="Quay lại Ví voucher" onBack={backToWallet} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}>
        <PublicCodeHero detail={d} />

        <Panel>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
            <T variant="sec" accessibilityRole="header">
              Điều kiện
            </T>
            <T variant="label" color={colors.muted} style={{ flexShrink: 1 }}>
              {`Chép từ bài gốc của ${provider}`}
            </T>
          </View>
          {d.conditions.length ? <IconList items={d.conditions.map((text) => ({ text, icon: conditionIcon(text) }))} /> : null}
          <ObjectNote tone="alt" object="hourglass" text={d.expiryNote} />
        </Panel>

        <Panel>
          <T variant="sec" accessibilityRole="header">
            Nguồn
          </T>
          <ListRow
            icon="globe"
            leadSize={44}
            title={d.sourceHost}
            sub={`${d.sourceTitle}\n${d.checkedText}`}
            subWrap
            subTone="ink2"
            style={{ paddingVertical: 0, paddingHorizontal: 0, minHeight: 0 }}
          />
          <Button
            label="Xem bài gốc"
            variant="secondary"
            size="sm"
            icon="external"
            iconPosition="end"
            block={false}
            onPress={onSource}
            accessibilityLabel={`Xem bài gốc trên ${d.sourceHost}`}
            style={{ alignSelf: 'flex-start' }}
          />
          <T variant="sub">{`Frego chỉ tổng hợp mã ${provider} đăng công khai, không phải đối tác của ${provider} trong chương trình này.`}</T>
        </Panel>

        <Panel>
          <T variant="sec" accessibilityRole="header">
            Người dùng Frego báo lại
          </T>
          <View style={{ gap: 8 }}>
            <T variant="sub">
              <T variant="card" color={colors.goodInk}>
                {d.reportsText}
              </T>
              {d.reportsSub}
            </T>
            <ProgressBar value={okShare} track={colors.line} fill={colors.good} />
          </View>
          {voted ? (
            <GoodNote text="Cảm ơn bạn. Mã bị nhiều người báo lỗi sẽ tự ẩn khỏi Ví voucher." live />
          ) : (
            <View style={{ gap: 8 }}>
              <T variant="card">Bạn đã thử mã này chưa?</T>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button
                  label="Dùng được"
                  variant="secondary"
                  size="sm"
                  icon="check"
                  iconColor={colors.goodInk}
                  disabled={vote.isPending}
                  onPress={() => vote.mutate(true)}
                  accessibilityLabel={`Mã ${c.code} dùng được`}
                  style={VOTE_BUTTON}
                />
                <Button
                  label="Không dùng được"
                  variant="secondary"
                  size="sm"
                  icon="x"
                  iconColor={colors.dealInk}
                  disabled={vote.isPending}
                  onPress={() => vote.mutate(false)}
                  accessibilityLabel={`Mã ${c.code} không dùng được`}
                  style={VOTE_BUTTON}
                />
              </View>
              {vote.isError ? <StateView kind="error" message="Chưa gửi được. Thử lại sau ít phút." /> : null}
            </View>
          )}
        </Panel>
      </ScrollView>
      <BottomBar flat gap={4}>
        {opened ? (
          <ButtonStatus
            text={opened === 'copied' ? `Đã chép mã, đang mở ${provider}` : `Chưa chép được, hãy nhập ${c.code} trong ${provider}`}
            icon={opened === 'copied' ? 'check' : 'info'}
          />
        ) : (
          <Button
            label={`Chép mã và mở ${provider}`}
            icon="external"
            iconPosition="end"
            onPress={onOpen}
            accessibilityHint={`Chép mã ${c.code} rồi mở app ${provider}`}
          />
        )}
        <Button label="So giá trước khi đặt" variant="text" size="sm" onPress={() => router.push('/tim-kiem')} />
      </BottomBar>
    </View>
  );
}
