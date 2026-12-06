// Màn 2e · Mở app hãng kèm mã (bảng V32-MoApp; hãng không nhận điểm đến V32-MoAppBe; chưa gắn mã V32-MoAppKhongMa).
import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { autoPromoChip, formatVnd, PROVIDERS, SERVICES, serviceKey } from '@frego/core';
import {
  Button,
  Code,
  HeroChip,
  HeroPerforation,
  Hero,
  Icon,
  ListCard,
  ListRow,
  Object3D,
  Price,
  Sheet,
  T,
  VehicleTile,

} from '@/components/ui';
import { copyText, openProviderApp, scheduleCodeUsed } from '@/components/screens/flow/openProviderApp';
import { Steps, Strong } from '@/components/screens/flow/Steps';
import { TripMapBackdrop } from '@/components/screens/flow/TripMapBackdrop';
import { useApi } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { usePush } from '@/lib/push';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, elevation, iconSize, radius, space, srOnly } from '@/theme/tokens';

/** "Đã chép" đứng 2 giây rồi về "Chép mã" (bảng). */
const COPIED_MS = 2000;

export default function OpenAppScreen() {
  const { svc } = useApi();
  const { show } = usePush();
  const { plan, openView: view, sponsorAd } = useTripFlow();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  /** Hãng không nhận điểm đến: chép địa chỉ không được thì đổi lời bước 1 sang "gõ điểm đến". */
  const [destCopyFailed, setDestCopyFailed] = useState(false);
  const [opening, setOpening] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => (copiedTimer.current ? clearTimeout(copiedTimer.current) : undefined), []);

  if (!plan) return <Redirect href="/tim-kiem" />;
  if (!view) return <Redirect href="/chuyen/so-gia" />;

  const provider = PROVIDERS[view.providerId];
  const name = provider.name;
  const kindName = SERVICES[serviceKey(view.providerId, view.vehicleClass)].name;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/chuyen/so-gia'));
  /** "Tự giảm 25%" khi hãng đang tự giảm (bảng V32-MoAppKhongMa: "Green SM tự giảm 25% trong app, không cần mã."). */
  const promo = autoPromoChip(provider);

  const copyCode = async () => {
    if (!view.code) return;
    const ok = await copyText(view.code);
    if (ok) haptics.success();
    setCopied(ok);
    setCopyFailed(!ok);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    if (ok) copiedTimer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  const openApp = async () => {
    if (opening) return;
    setOpening(true);
    // Hãng không nhận điểm đến qua link (Be): chép sẵn địa chỉ để dán; mã ngắn để tự nhập.
    if (!view.prefillsDestination) setDestCopyFailed(!(await copyText(view.destAddress)));
    await openProviderApp(view);
    // Mốc tính phí giữ nguyên như trước (DEMO giả lập hãng báo mã đã dùng); `mark_opened` là việc backend (M3, P1).
    scheduleCodeUsed(svc, view.trip.id, show);
    setOpening(false);
  };

  const step1 = view.prefillsDestination ? (
    view.code ? (
      <>
        {name} mở sẵn <Strong>điểm đến</Strong>, chọn <Strong>{kindName}</Strong>.
      </>
    ) : (
      <>
        {name} mở sẵn điểm đến <Strong>{plan.dest.name}</Strong>.
      </>
    )
  ) : destCopyFailed ? (
    <>
      {name} chưa nhận điểm đến từ Frego. Trong app {name}, gõ điểm đến <Strong>{plan.dest.name}</Strong> vào ô Điểm đến.
    </>
  ) : (
    <>
      {name} chưa nhận điểm đến từ Frego. Khi bấm Mở app {name}, địa chỉ <Strong>{plan.dest.name}</Strong> được chép sẵn, dán vào ô
      Điểm đến.
    </>
  );
  const step2 = view.code ? (
    view.prefillsDestination ? (
      <>
        Ở mục ưu đãi, dán mã <Strong>{view.code}</Strong> rồi đặt&nbsp;xe.
      </>
    ) : (
      <>
        Ở bước chọn ưu đãi, nhập mã <Strong>{view.code}</Strong>.
      </>
    )
  ) : (
    <>Chọn loại xe và đặt như bình thường trong app {name}.</>
  );

  return (
    <Sheet
      kind="screen"
      backdrop={<TripMapBackdrop vehicleClass={view.vehicleClass} sponsorId={sponsorAd?.businessId ?? null} />}
      onClose={close}
      closeLabel="Đóng, quay lại chọn hãng xe"
      eyebrow="Bước cuối"
      title={view.title}
      scroll
      footer={
        <View style={{ gap: space[2] }}>
          <Button label={`Mở app ${name}`} icon="external" onPress={openApp} loading={opening} />
          <T variant="sub" align="center">
            Frego không đặt xe thay bạn. Giá cuối cùng do app {name} hiển thị.
          </T>
        </View>
      }
    >
      {/* Thẻ chuyến: hãng + tuyến, rồi giá ước tính */}
      <View accessibilityLabel={`Chuyến đi ${name} ${kindName.toLowerCase()}`} style={[elevation.e1, { borderRadius: radius.panel, overflow: 'hidden' }]}>
        <View style={{ paddingVertical: space[3], paddingLeft: space[3], paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <VehicleTile brand={view.providerId} kind={view.vehicleClass} />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <T variant="card" accessibilityLabel={`${name}, ${kindName}`}>
              {name}
            </T>
            <T variant="sub" numberOfLines={1}>
              {plan.title}
            </T>
          </View>
        </View>
        <View
          style={{
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderTopWidth: 1,
            borderTopColor: colors.lineSoft,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: space[3],
          }}
        >
          <T variant="sub" weight={600}>
            {view.estimateApprox !== null ? (view.code ? 'Ước tính sau mã' : 'Ước tính') : 'Giá chuyến'}
          </T>
          {view.estimateApprox !== null ? (
            <Price amount={view.estimateApprox} approx size="row" />
          ) : (
            <T variant="card" numberOfLines={1} style={{ flexShrink: 1 }}>
              {`Xem trong app ${name}`}
            </T>
          )}
        </View>
      </View>

      {view.code ? (
        <Hero
          padded={false}
          style={{ borderRadius: radius.panel }}
          contentStyle={{ paddingTop: 14, paddingHorizontal: space[4], paddingBottom: space[4], gap: 6 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] }}>
            <T variant="label" color={colors.onHero}>
              Mã của bạn
            </T>
            {view.codeSourceText ? <HeroChip tone="white" text={view.codeSourceText} /> : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] }}>
            <Code code={view.code} color={colors.white} align="left" style={{ flexShrink: 1, minWidth: 0 }} />
            <View style={{ minWidth: 112 }}>
              <Button
                label={copied ? 'Đã chép' : copyFailed ? 'Chép lại' : 'Chép mã'}
                icon={copied ? 'check' : 'copy'}
                variant={copied ? 'good' : 'onHero'}
                size="sm"
                onPress={copyCode}
                accessibilityLabel={copied ? `Đã chép mã ${view.code}` : `Chép mã ${view.code}`}
              />
            </View>
          </View>
          <View style={{ marginHorizontal: -space[4] }}>
            <HeroPerforation notchColor={colors.surface} />
          </View>
          <T variant="sub" weight={600} color={colors.onHero}>
            {`Giảm ${formatVnd(view.codeAmount ?? 0)} · chỉ dùng cho chuyến này`}
          </T>
          <View accessibilityLiveRegion="polite">
            {copied ? <T style={srOnly}>{`Đã chép mã ${view.code}`}</T> : null}
            {copyFailed ? (
              <View
                style={{
                  marginTop: 2,
                  paddingVertical: space[2],
                  paddingHorizontal: 10,
                  borderRadius: radius.small,
                  backgroundColor: colors.onHeroSoft,
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  gap: 6,
                }}
              >
                <Icon name="info" size={iconSize.sm} color={colors.white} strokeWidth={iconSize.stroke} />
                <T variant="sub" weight={600} color={colors.white} style={{ flex: 1, minWidth: 0 }}>
                  {`Chưa chép được mã. Bạn nhập tay mã ${view.code} trong app ${name} nhé.`}
                </T>
              </View>
            ) : null}
          </View>
        </Hero>
      ) : (
        <View
          role="note"
          style={[elevation.e0, { paddingVertical: space[3], paddingLeft: space[3], paddingRight: 14, borderRadius: radius.row, flexDirection: 'row', alignItems: 'center', gap: space[3] }]}
        >
          <Object3D name="coupon" size="row" tile="brand" />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <T variant="card">{`Chuyến này chưa gắn mã ${name}.`}</T>
            <T variant="sub">{promo ? `${name} ${promo.toLowerCase()} trong app, không cần mã.` : 'Giá trong app là giá chưa giảm.'}</T>
          </View>
        </View>
      )}

      <Steps accessibilityLabel="Các bước đặt xe" items={[step1, step2]} />

      {sponsorAd?.banner ? (
        <ListCard>
          <ListRow
            leading={<Object3D name={sponsorAd.category} size="row" tile="deal" />}
            title="Đã lưu ưu đãi tại quán"
            sub={`${sponsorAd.banner.title} · mở ở Ví khi tới quán`}
            subWrap
            trail="chev"
            onPress={() => router.push('/vi?tab=shop')}
          />
        </ListCard>
      ) : null}
    </Sheet>
  );
}
