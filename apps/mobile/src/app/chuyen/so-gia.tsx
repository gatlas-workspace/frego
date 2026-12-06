// Màn 2b · So giá sau voucher (bảng V32-SoGia) + tấm 2c khách cần đăng nhập (bảng V32-YeuCauDangNhap).
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { autoPromoLabel, formatDiscount, formatTime, formatVnd, selectedOffers, VEHICLE_TABS, type PriceRow, type Selection } from '@frego/core';
import {
  Button,
  Chip,
  Icon,
  ListRow,
  Price,
  Selectable,
  Sheet,
  Skeleton,
  StateView,
  T,
  Vehicle3D,
  VEHICLE_TAB_SIZE,
  VehicleTile,
  useLoadingGate,
} from '@/components/ui';
import { PriceSwap } from '@/components/motion';
import { LoginAskSheet } from '@/components/screens/flow/LoginAskSheet';
import { MapHeader } from '@/components/screens/flow/MapHeader';
import { PriceCta } from '@/components/screens/flow/PriceCta';
import { TripMeta } from '@/components/screens/flow/TripMeta';
import { useOpenProvider } from '@/components/screens/flow/useOpenProvider';
import { useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';
import { svgHidden } from '@/components/ui/a11y';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';

const NO_CODES: Selection = {};

/** Hàng rẻ nhất: chỉ khi có từ 2 hãng có giá và không hoà (bảng: `cheapest.length === 1`). */
function cheapestService(rows: PriceRow[]): string | null {
  const priced = rows.filter((r) => r.priced && r.finalApprox != null);
  if (priced.length < 2) return null;
  const min = Math.min(...priced.map((r) => r.finalApprox!));
  const best = priced.filter((r) => r.finalApprox === min);
  return best.length === 1 ? best[0]!.service : null;
}

export default function CompareScreen() {
  const { svc } = useApi();
  const { plan, selection, vehicleClass, setVehicleClass } = useTripFlow();
  const [picked, setPicked] = useState<string | null>(null);
  /** Công tắc "Dùng N mã đã gắn": tắt thì so giá gốc (gọi `compare` với lựa chọn rỗng), mã vẫn giữ để bật lại. */
  const [useCodes, setUseCodes] = useState(true);
  const opener = useOpenProvider();
  const activeSel = useCodes ? selection : NO_CODES;

  const comparison = useQuery({
    queryKey: ['compare', plan?.dest.id, plan?.at, plan?.origin.lat, plan?.origin.lng, activeSel, vehicleClass],
    queryFn: () => svc.compare(plan!, activeSel, vehicleClass),
    enabled: !!plan,
    placeholderData: keepPreviousData,
  });

  const c = comparison.data;
  // Đổi loại xe: giữ danh sách cũ (mờ) tới khi có dữ liệu; chờ lâu thì hiện khung chờ (EM-09).
  const switching = comparison.isPlaceholderData && comparison.isFetching;
  const showSkel = useLoadingGate(comparison.isPending || switching);
  const rows = useMemo(() => c?.rows ?? [], [c]);
  const cheapest = useMemo(() => (switching ? null : cheapestService(rows)), [rows, switching]);
  const sel = switching
    ? null
    : (rows.find((r) => r.service === picked) ?? rows.find((r) => r.service === cheapest) ?? rows.find((r) => r.priced) ?? null);
  const onPick = useCallback((r: PriceRow) => setPicked(r.service), []);

  if (!plan) return <Redirect href="/tim-kiem" />;

  // Luồng thẳng: quay lại luôn là bước gắn voucher (kể cả khi vào từ thẻ tài trợ ở Trang chủ).
  const toAttach = () => router.dismissTo('/chuyen/gan-voucher');
  const from = plan.title.split(' → ')[0];
  const arrive = formatTime(new Date(new Date(plan.at).getTime() + plan.minutes * 60_000));
  const km = plan.subtitle.split(' · ')[0] ?? '';
  const chosen = selectedOffers(selection, plan.evaluation);
  const chosenNames = chosen.map((e) => (e.offer.source === 'sponsor' ? e.offer.label : e.offer.code));

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <MapHeader
        from={from}
        to={plan.dest.name}
        height={260}
        backLabel="Quay lại gắn voucher"
        onBack={toAttach}
        onTripChanged={toAttach}
        vehicleClass={vehicleClass}
        focusRefIds={sel?.attached ? [sel.attached.offer.refId] : []}
        sponsorPill={{ placement: 'bottom', onPress: () => router.push('/chuyen/ban-do') }}
      />
      <Sheet
        header={
          <View style={{ gap: space[3] }}>
            <View style={{ gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] }}>
                <T variant="screen" accessibilityRole="header" style={{ flexShrink: 1 }}>
                  Giá đã trừ voucher
                </T>
                {plan.peak ? <Chip text="Giờ cao điểm" tone="deal" icon="clock" /> : null}
              </View>
              <TripMeta
                accessibilityLabel={`Quãng đường ${km}, khoảng ${plan.minutes} phút, tới nơi khoảng ${arrive}`}
                items={[
                  { icon: 'map', text: km },
                  { icon: 'clock', text: `${plan.minutes} phút` },
                  { icon: 'pinok', text: `tới nơi ~${arrive}` },
                ]}
              />
            </View>
            <View accessibilityRole="tablist" accessibilityLabel="Loại xe" style={{ flexDirection: 'row', gap: space[2], marginHorizontal: -space[1] }}>
              {(c?.tabs ?? VEHICLE_TABS).map((t) => (
                <Selectable
                  key={t.key}
                  role="tab"
                  selected={t.key === vehicleClass}
                  onPress={() => {
                    if (t.key === vehicleClass) return;
                    setPicked(null);
                    setVehicleClass(t.key);
                  }}
                  accessibilityLabel={t.label}
                  style={{ flex: 1, minWidth: 0, minHeight: 56, padding: 4, justifyContent: 'center', gap: 4 }}
                >
                  <Vehicle3D kind={t.key} size={VEHICLE_TAB_SIZE} />
                  <T variant="label" numberOfLines={1}>
                    {t.label}
                  </T>
                </Selectable>
              ))}
            </View>
          </View>
        }
        contentStyle={{ paddingTop: 14, paddingHorizontal: space[4], paddingBottom: space[3], gap: 10 }}
        footer={
          <View style={{ paddingHorizontal: space[4], paddingTop: 10, paddingBottom: space[6], gap: 10, borderTopWidth: 1, borderTopColor: colors.lineSoft, backgroundColor: colors.surface }}>
            {/* Dùng N mã đã gắn · Đổi */}
            <View style={[elevation.e0, { minHeight: 56, borderRadius: radius.row, paddingVertical: 6, paddingLeft: space[2], paddingRight: 6, flexDirection: 'row', alignItems: 'center', gap: space[2] }]}>
              {chosen.length > 0 ? (
                <ListRow
                  leading={<CodeTile />}
                  title={`Dùng ${chosen.length} mã đã gắn`}
                  sub={chosenNames.join(', ')}
                  trail="toggle"
                  checked={useCodes}
                  onPress={() => setUseCodes((u) => !u)}
                  accessibilityLabel={`Dùng ${chosen.length} mã đã gắn: ${chosenNames.join(', ')}`}
                  style={{ flex: 1, minWidth: 0, paddingHorizontal: 0, paddingVertical: 0, minHeight: 44 }}
                />
              ) : (
                <ListRow
                  leading={<CodeTile />}
                  title="Chưa gắn mã nào"
                  sub="Vẫn so giá được"
                  style={{ flex: 1, minWidth: 0, paddingHorizontal: 0, paddingVertical: 0, minHeight: 44 }}
                />
              )}
              <View style={{ alignSelf: 'stretch', width: 1, backgroundColor: colors.line }} />
              <Button
                label="Đổi"
                variant="text"
                size="xs"
                block={false}
                onPress={toAttach}
                accessibilityLabel={chosen.length ? `Đổi mã đã gắn: ${chosenNames.join(', ')}` : 'Gắn mã'}
              />
            </View>
            {sel && !comparison.isError ? (
              <PriceCta
                label={`Mở app ${sel.name}`}
                approx={sel.priced ? (sel.finalApprox ?? null) : null}
                loading={opener.open.isPending}
                onPress={() => opener.go(sel, activeSel)}
                accessibilityLabel={`Mở app ${sel.name}${sel.priced && sel.approxLabel ? `, ${sel.approxLabel}` : ''}`}
              />
            ) : (
              <View style={{ minHeight: 56, borderRadius: radius.button, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                <T variant="button" color={colors.ink2}>
                  {c && !switching ? 'Chọn một hãng có giá để đặt' : 'Đang tính giá…'}
                </T>
              </View>
            )}
          </View>
        }
      >
        {comparison.isError ? (
          // Bảng (trạng thái `loi`): `<div role="alert" class="e0 st-empty">` bo 16, đệm dưới 20.
          <View role="alert" accessibilityLiveRegion="assertive" style={{ ...elevation.e0, borderRadius: radius.row }}>
            <StateView
              kind="empty"
              card={false}
              art={<OfflineArt />}
              title="Chưa tải được bảng giá"
              text="Kiểm tra kết nối rồi thử lại. Voucher bạn đã gắn vẫn được giữ."
              actionLabel="Thử lại"
              onAction={() => comparison.refetch()}
              style={{ paddingBottom: space[5] }}
            />
          </View>
        ) : !c || (switching && showSkel) ? (
          showSkel ? (
            <StateView kind="loading" delay={0} card={false} label="Đang tính giá sau voucher">
              <View style={{ gap: space[2] }}>
                {[0, 1, 2].map((i) => (
                  <View
                    key={i}
                    style={{ minHeight: 76, paddingVertical: 10, paddingLeft: 10, paddingRight: 14, borderRadius: radius.row, borderWidth: 2, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: space[3] }}
                  >
                    <Skeleton width={64} height={56} radius={radius.row} />
                    <View style={{ flex: 1, gap: space[2] }}>
                      <Skeleton width="55%" height={14} />
                      <Skeleton width="80%" height={12} />
                    </View>
                    <Skeleton width={76} height={18} />
                  </View>
                ))}
              </View>
            </StateView>
          ) : null
        ) : (
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Chọn hãng"
            aria-busy={switching}
            style={{ gap: space[2], opacity: switching ? 0.6 : 1 }}
          >
            {rows.map((r) => (
              <PriceRowItem
                key={r.service}
                row={r}
                hadCode={!useCodes && !!selection[r.service]}
                selected={sel?.service === r.service}
                cheapest={cheapest === r.service}
                promo={r.autoNote ? autoPromoLabel(r.providerId, plan.at) : null}
                onPress={onPick}
              />
            ))}
          </View>
        )}
        {opener.open.isError ? <StateView kind="error" message="Chưa mở được app hãng. Thử lại sau giây lát." /> : null}
        <T variant="sub" color={colors.muted} style={{ marginTop: 2, marginHorizontal: space[1] }}>
          Giá là ước tính sau voucher; giá cuối cùng do app hãng hiển&nbsp;thị.
        </T>
      </Sheet>

      <LoginAskSheet row={opener.askLogin} onClose={opener.closeAskLogin} onLogin={() => opener.login('/chuyen/so-gia')} />
    </View>
  );
}

/** Một hàng hãng (bảng V32-SoGia): ô xe, tên (+ Rẻ nhất), dòng mã; bên phải giá "~" và chip số tiền giảm. */
function PriceRowItem({
  row,
  hadCode,
  selected,
  cheapest,
  promo,
  onPress,
}: {
  row: PriceRow;
  /** Công tắc mã đang tắt mà hãng này có mã đã gắn: ghi "Giá gốc, chưa trừ mã". */
  hadCode: boolean;
  selected: boolean;
  cheapest: boolean;
  /** Câu ngắn hãng tự giảm "Tự giảm 25%, không cần mã" (`autoPromoLabel`), null khi không có. */
  promo: string | null;
  onPress: (r: PriceRow) => void;
}) {
  const a = row.priced ? row.attached : null;
  const codeName = a ? (a.offer.source === 'sponsor' ? a.offer.label : a.offer.code) : null;
  const note = codeName
    ? codeName
    : hadCode
      ? 'Giá gốc, chưa trừ mã'
      : row.priced
        ? (promo ?? 'Chưa có mã hợp')
        : promo
          ? `${promo} · chưa có giá khu này`
          : 'Chưa có bảng giá khu này';
  const label = row.priced
    ? `${row.name}, ${row.approxLabel ?? row.finalText}${a ? `, đã trừ ${formatVnd(a.discount)}, mã ${codeName}` : ''}${cheapest ? ', rẻ nhất' : ''}`
    : `${row.name}, chưa có giá khu này${promo ? `, ${promo.split(',')[0]!.toLowerCase()}` : ''}, báo giá được ×2 điểm`;
  return (
    <Selectable
      wide
      dashed={!row.priced}
      selected={selected}
      onPress={() => onPress(row)}
      accessibilityLabel={label}
      style={{ minHeight: 76, paddingVertical: 10, paddingLeft: 10, paddingRight: 14, gap: space[3] }}
    >
      <VehicleTile brand={row.providerId} kind={row.vehicleClass} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <T variant="card" numberOfLines={1} style={{ flexShrink: 1 }}>
            {row.name}
          </T>
          {cheapest ? <Chip text="Rẻ nhất" tone="good" size="sm" /> : null}
        </View>
        <T variant="sub" numberOfLines={2}>
          {note}
        </T>
      </View>
      <View style={{ alignItems: 'flex-end', gap: space[1] }}>
        {row.priced && row.finalApprox != null ? (
          <PriceSwap value={row.finalApprox}>
            <Price amount={row.finalApprox} approx size={selected ? 'card' : 'row'} />
          </PriceSwap>
        ) : (
          <Chip text="Báo giá ×2" tone="brand" size="sm" />
        )}
        {a ? <Chip text={formatDiscount(a.discount)} tone="deal" size="sm" /> : null}
      </View>
    </Selectable>
  );
}

/** Ô 32 bo 10 nền `deal`, icon vé nét 16 màu `dealInk` (bảng V32-SoGia, hàng "Dùng N mã đã gắn"). */
function CodeTile() {
  return (
    <View aria-hidden style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.deal, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="ticket" size={iconSize.sm} color={colors.dealInk} />
    </View>
  );
}

/** Lỗi tải bảng giá (bảng V32-SoGia `loi`): vòng 56 nền `surfaceAlt`, icon nét "mây gạch chéo" 28 màu `ink2`. */
function OfflineArt() {
  return (
    <View aria-hidden style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
      <Svg {...svgHidden} width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={colors.ink2} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M7 18h10.5a4 4 0 0 0 1.2-7.8A6 6 0 0 0 8.4 7.6" />
        <Path d="M5.6 9.9A4.2 4.2 0 0 0 7 18" />
        <Path d="M3 3l18 18" />
      </Svg>
    </View>
  );
}
