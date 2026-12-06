// V32-GioiThieu · Giới thiệu bạn bè: mã của bạn, cách nhận thưởng, bạn bè đã mời, nhập mã của bạn bè (7 ngày đầu),
// hộp "Tin nhắn sẽ gửi" và hộp "Thể lệ giới thiệu".
import { useMutation, useQuery } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Share, View } from 'react-native';
import { brand, type ReferralFriendView } from '@frego/core';
import { Avatar, BottomBar, Button, Chip, Code, Field, Hero, Icon, Object3D, ObjectNote, ScreenHeader, Sheet, StateView, T, type ChipTone } from '@/components/ui';
import { Pop, Shake } from '@/components/motion';
import { cleanReferralCode, referralNotFoundMessage } from '@/components/screens/account/ReferralCodeInput';
import { panel } from '@/components/screens/account/styles';
import { copyText } from '@/components/screens/flow/openProviderApp';
import { refreshAll, useApi } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';

const STATUS: Record<ReferralFriendView['status'], { text: (f: ReferralFriendView) => string; tone: ChipTone }> = {
  rewarded: { text: (f) => `+${f.points} điểm`, tone: 'good' },
  pending: { text: () => 'Chờ chuyến đầu', tone: 'deal' },
  held: { text: () => 'Đang kiểm tra', tone: 'brand' },
  expired: { text: () => 'Hết hạn', tone: 'neu' },
  rejected: { text: () => 'Không hợp lệ', tone: 'neu' },
};

/** Chép chữ; chép được thì rung báo xong (`haptics.success`). */
async function copyWithHaptic(text: string): Promise<boolean> {
  const ok = await copyText(text);
  if (ok) haptics.success();
  return ok;
}

/** Ô số điểm trên thẻ tím: nền trắng 14% (như HeroChip), nhãn trắng, số `p-card`. */
function RewardTile({ label, points }: { label: string; points: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label} ${points} điểm`}
      style={{ flex: 1, minWidth: 0, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.row, overflow: 'hidden', gap: 2 }}
    >
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: colors.white, opacity: 0.14 }} />
      <T variant="label" color={colors.white}>
        {label}
      </T>
      <T variant="card" size={20} lineHeight={26} weight={800} color={colors.white} tabular numberOfLines={1}>
        +{points} điểm
      </T>
    </View>
  );
}

export default function GioiThieuScreen() {
  const { svc, status, guest } = useApi();
  const q = useQuery({ queryKey: ['referral'], queryFn: () => svc.getReferral(), enabled: status === 'signedIn' && !guest });
  const [copied, setCopied] = useState(false);
  const [sheet, setSheet] = useState<'share' | 'rules' | null>(null);
  const [msgCopied, setMsgCopied] = useState<boolean | null>(null);
  const [entry, setEntry] = useState('');
  const [entryError, setEntryError] = useState<string | null>(null);
  const [shakes, setShakes] = useState(0);
  const apply = useMutation({
    mutationFn: () => svc.applyReferralCode(entry),
    onSuccess: () => {
      refreshAll();
      q.refetch();
    },
    onError: (e) => {
      // Bảng V32-GioiThieu: mã không tìm thấy thì gợi ý dạng mã ("ví dụ LAN7QX").
      setEntryError(e instanceof Error && e.message ? referralNotFoundMessage(e.message, 'ví dụ LAN7QX') : 'Chưa áp dụng được mã. Thử lại sau ít phút.');
      setShakes((n) => n + 1);
    },
  });

  if (status === 'signedOut' || guest) return <Redirect href={{ pathname: '/dang-nhap', params: { returnTo: '/gioi-thieu' } }} />;

  const r = q.data;
  const message = r
    ? `Mình dùng ${brand.name} để so giá Grab, Be, Green SM sau khi trừ voucher. Tải app và nhập mã ${r.code} để được ${r.rewardReferee} điểm đổi voucher: ${r.link.replace(/^https?:\/\//, '')}`
    : '';

  const submitEntry = () => {
    if (apply.isPending) return;
    if (!entry) {
      setEntryError('Nhập mã giới thiệu của bạn bè.');
      setShakes((n) => n + 1);
      return;
    }
    setEntryError(null);
    apply.mutate();
  };

  /** Bảng chia sẻ của máy (Zalo, Messenger…). Không mở được (trình duyệt cũ) thì chép tin nhắn. */
  const shareNow = async () => {
    try {
      await Share.share({ message });
      setSheet(null);
    } catch {
      setMsgCopied(await copyWithHaptic(message));
    }
  };

  const back = () => (router.canGoBack() ? router.back() : router.replace('/tai-khoan'));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        variant="clear"
        style={{ paddingBottom: 8 }}
        title="Giới thiệu bạn bè"
        backLabel="Quay lại Tài khoản"
        onBack={back}
        right={<Button label="Thể lệ" variant="text" size="sm" block={false} onPress={() => setSheet('rules')} />}
      />
      {q.isPending ? (
        <View style={{ padding: space[4] }}>
          <StateView kind="loading" label="Đang tải mã giới thiệu" />
        </View>
      ) : q.isError || !r ? (
        <View style={{ padding: space[4] }}>
          <StateView kind="error" message="Chưa tải được mã giới thiệu. Kiểm tra kết nối rồi thử lại." onRetry={() => q.refetch()} />
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: space[2], paddingHorizontal: space[4], paddingBottom: 24, gap: 16 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <Hero contentStyle={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                <T variant="screen" color={colors.white} accessibilityRole="header">
                  Rủ bạn đi xe rẻ hơn, cả hai cùng có điểm
                </T>
                <T variant="sub" color={colors.onHero}>
                  Điểm cộng khi bạn ấy báo giá thật chuyến đầu tiên.
                </T>
              </View>
              <Object3D name="gift" size="hero" style={{ margin: -10, marginLeft: 0 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <RewardTile label="Bạn nhận" points={r.rewardReferrer} />
              <RewardTile label="Bạn bè nhận" points={r.rewardReferee} />
            </View>
          </Hero>

          <View style={[panel, { padding: space[4], gap: space[2] }]}>
            <T variant="label" color={colors.muted} nativeID="gt-ma">
              Mã giới thiệu của bạn
            </T>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Code code={r.code} spokenPrefix="Mã" />
              </View>
              <View accessibilityLiveRegion="polite" style={{ minWidth: 108 }}>
                {copied ? (
                  <Pop>
                    <View
                      role="status"
                      style={{
                        minWidth: 108,
                        minHeight: 44,
                        paddingHorizontal: 14,
                        borderRadius: radius.buttonSm,
                        backgroundColor: colors.goodBg,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <Icon name="check" size={iconSize.md} color={colors.goodInk} />
                      <T variant="meta" weight={700} color={colors.goodInk}>
                        Đã chép
                      </T>
                    </View>
                  </Pop>
                ) : (
                  <Button
                    label="Chép mã"
                    variant="secondary"
                    size="sm"
                    icon="copy"
                    accessibilityLabel={`Chép mã ${r.code}`}
                    onPress={async () => setCopied(await copyWithHaptic(r.code))}
                  />
                )}
              </View>
            </View>
            <T variant="sub">
              Hoặc gửi link:{' '}
              <T variant="sub" weight={700} color={colors.ink} selectable>
                {r.link.replace(/^https?:\/\//, '')}
              </T>
            </T>
          </View>

          <View style={{ gap: 10 }}>
            <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
              Cách nhận thưởng
            </T>
            <View role="list" style={[panel, { padding: space[4], gap: 14 }]}>
              {[
                <>Gửi mã hoặc link cho bạn bè.</>,
                <>
                  Bạn ấy tải {brand.name}, đăng nhập bằng số điện thoại và nhập mã{' '}
                  <T variant="body" weight={700}>
                    {'trong 7 ngày đầu'}
                  </T>
                  .
                </>,
                <>Khi bạn ấy báo giá thật chuyến đầu tiên trong 30 ngày, cả hai được cộng điểm để đổi voucher.</>,
              ].map((t, i) => (
                <View key={i} role="listitem" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                  <View aria-hidden style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                    <T variant="meta" size={13} lineHeight={20} weight={700} color={colors.primary}>
                      {i + 1}
                    </T>
                  </View>
                  <T variant="body" style={{ flex: 1, minWidth: 0 }}>
                    {t}
                  </T>
                </View>
              ))}
            </View>
          </View>

          <View style={{ gap: 10 }}>
            <View style={{ paddingHorizontal: 4, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <T variant="sec" accessibilityRole="header">
                Bạn bè đã mời
              </T>
              <T variant="sub">
                Đã nhận{' '}
                <T variant="sub" weight={700} color={colors.ink} tabular>
                  {r.pointsEarned} điểm
                </T>
              </T>
            </View>
            <View
              accessible
              accessibilityLabel={`Lượt được thưởng tháng này: ${r.monthRewarded} trên ${r.monthlyCap}`}
              style={[elevation.e0, { paddingVertical: 12, paddingHorizontal: 16, borderRadius: radius.row, gap: 8 }]}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <T variant="sub" weight={600} color={colors.ink}>
                  Lượt được thưởng tháng này
                </T>
                <T variant="sub" weight={700} color={colors.ink} tabular>
                  {r.monthRewarded}/{r.monthlyCap}
                </T>
              </View>
              <View aria-hidden style={{ height: 6, borderRadius: 3, backgroundColor: colors.line, overflow: 'hidden' }}>
                <View
                  style={{
                    width: `${Math.min(100, Math.round((r.monthRewarded / Math.max(1, r.monthlyCap)) * 100))}%`,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: colors.primary,
                  }}
                />
              </View>
            </View>
            {r.friends.length ? (
              <View role="list" style={[elevation.e0, { borderRadius: radius.row, overflow: 'hidden' }]}>
                {r.friends.map((f, i) => {
                  const st = STATUS[f.status];
                  return (
                    <View
                      key={f.id}
                      role="listitem"
                      accessible
                      accessibilityLabel={`${f.name}, ${f.sub}, ${st.text(f)}`}
                      style={{
                        minHeight: 64,
                        paddingVertical: 10,
                        paddingHorizontal: 14,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        borderTopWidth: i ? 1 : 0,
                        borderTopColor: colors.lineSoft,
                      }}
                    >
                      <Avatar size={40} tone="deep" name={f.name} initials={f.initial} />
                      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                        <T variant="card">{f.name}</T>
                        <T variant="sub">{f.sub}</T>
                      </View>
                      <Chip text={st.text(f)} tone={st.tone} />
                    </View>
                  );
                })}
              </View>
            ) : (
              <T variant="sub" style={{ paddingHorizontal: 4 }}>
                Chưa mời ai. Gửi mã cho bạn bè để cả hai cùng có điểm.
              </T>
            )}
          </View>

          {r.enteredBy || r.canEnter ? (
            <View style={[panel, { padding: space[4], gap: 12 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <T variant="card" accessibilityRole="header" nativeID="gt-nhap">
                  Có mã của bạn bè?
                </T>
                {!r.enteredBy && r.enterDaysLeft !== null ? <Chip text={`Còn ${r.enterDaysLeft} ngày để nhập`} tone="deal" /> : null}
              </View>
              {r.enteredBy ? (
                <Pop>
                  <ObjectNote
                    tone="goodCard"
                    object="check"
                    live
                    text={`Đã nhận mã của ${r.enteredBy.name.replace(/\.$/, '')}. Báo giá thật chuyến đầu tiên trong 30 ngày để nhận ${r.rewardReferee} điểm.`}
                  />
                </Pop>
              ) : (
                <View style={{ gap: space[2] }}>
                  <Shake trigger={shakes}>
                    <Field
                      accessibilityLabel="Mã giới thiệu của bạn bè"
                      code
                      value={entry}
                      onChangeText={(t) => {
                        setEntry(cleanReferralCode(t));
                        if (entryError) setEntryError(null);
                      }}
                      placeholder="VD: LAN7QX"
                      autoCapitalize="characters"
                      autoCorrect={false}
                      autoComplete="off"
                      maxLength={10}
                      returnKeyType="done"
                      onSubmitEditing={submitEntry}
                      action="Áp dụng"
                      onAction={submitEntry}
                      actionLoading={apply.isPending}
                      error={entryError ?? undefined}
                    />
                  </Shake>
                  <T variant="sub" style={{ paddingHorizontal: 4 }}>
                    {'Mỗi tài khoản nhập được một mã, không đổi lại được.'}
                  </T>
                </View>
              )}
            </View>
          ) : null}

          <T variant="sub" style={{ paddingHorizontal: 4 }}>
            Chỉ thưởng một tầng: bạn không nhận điểm khi bạn của bạn mời thêm người khác. Điểm không đổi ra tiền mặt.
          </T>
        </ScrollView>
      )}
      <BottomBar flat>
        <Button
          label="Chia sẻ mã cho bạn bè"
          icon="share"
          iconPosition="start"
          disabled={!r}
          onPress={() => {
            setMsgCopied(null);
            setSheet('share');
          }}
        />
      </BottomBar>

      <Sheet
        kind="dialog"
        visible={sheet === 'share' && !!r}
        onClose={() => setSheet(null)}
        title="Tin nhắn sẽ gửi"
        closeLabel="Đóng hộp chia sẻ"
        gap={14}
        footer={
          <View style={{ gap: space[2] }}>
            <Button label="Chọn ứng dụng để gửi" onPress={shareNow} />
            <Button
              label={msgCopied ? 'Đã chép tin nhắn' : 'Chép tin nhắn'}
              variant="secondary"
              icon={msgCopied ? 'check' : 'copy'}
              onPress={async () => setMsgCopied(await copyWithHaptic(message))}
            />
          </View>
        }
      >
        <View style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.row, backgroundColor: colors.bg }}>
          <T variant="body" color={colors.ink} selectable>
            {message}
          </T>
        </View>
        <T variant="sub" accessibilityLiveRegion="polite">
          {msgCopied === false
            ? 'Trình duyệt này không cho chép tự động. Giữ ngón tay lên tin nhắn ở trên để chọn và chép.'
            : 'Mở bảng chia sẻ của điện thoại (Zalo, Messenger, Tin nhắn…). Nếu không chép được, giữ ngón tay lên tin nhắn ở trên để chọn và chép.'}
        </T>
      </Sheet>

      <Sheet
        kind="dialog"
        visible={sheet === 'rules'}
        onClose={() => setSheet(null)}
        title="Thể lệ giới thiệu"
        closeLabel="Đóng thể lệ"
        scroll
        footer={<Button label="Đã hiểu" onPress={() => setSheet(null)} />}
      >
        <View role="list" style={{ gap: space[2] }}>
          {[
            `Bạn nhận ${r?.rewardReferrer ?? 200} điểm, bạn bè nhận ${r?.rewardReferee ?? 100} điểm khi bạn bè báo giá thật chuyến đầu tiên trong 30 ngày kể từ lúc nhập mã.`,
            'Bạn bè phải là tài khoản mới đăng nhập bằng số điện thoại và nhập mã trong 7 ngày đầu. Không tự nhập mã của mình.',
            `Tối đa ${r?.monthlyCap ?? 10} lượt được thưởng mỗi tháng. Lượt vượt mức hoặc có dấu hiệu bất thường được giữ lại để ${brand.name} kiểm tra.`,
            'Tạo nhiều tài khoản, mua bán mã hay dùng công cụ tự động sẽ bị thu hồi điểm và khóa tài khoản.',
            `${brand.name} có thể điều chỉnh hoặc dừng chương trình và sẽ báo trước trong app.`,
          ].map((t) => (
            <View key={t} role="listitem" style={{ flexDirection: 'row', gap: space[2] }}>
              <T variant="body" aria-hidden>
                •
              </T>
              <T variant="body" style={{ flex: 1, minWidth: 0 }}>
                {t}
              </T>
            </View>
          ))}
        </View>
      </Sheet>
    </View>
  );
}
