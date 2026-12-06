// Màn 2a · Gắn voucher theo hãng (bảng V32-GanVoucher) và chế độ `?xe=` chọn hãng theo một loại xe (bảng V32-GanVoucherXe).
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import {
  OFFER_PRIORITIES,
  autoPromoChip,
  formatDiscount,
  formatVnd,
  serviceFullLabel,
  toggleSelection,
  VEHICLE_TABS,
  type AttachGroupView,
  type AttachPricedItemView,
  type PriceRow,
  type VehicleClass,
} from '@frego/core';
import {
  BottomBar,
  Button,
  Chip,
  Field,
  FilterChip,
  Icon,
  InfoNote,
  Price,
  RadioMark,
  Selectable,
  Sheet,
  StateView,
  T,
  Ticket,
  Toast,
  VehicleTile,
  pressFeedback,
  useLoadingGate,
  useToast,
} from '@/components/ui';
import { PriceSwap, Shake } from '@/components/motion';
import { LoginAskSheet } from '@/components/screens/flow/LoginAskSheet';
import { MapHeader } from '@/components/screens/flow/MapHeader';
import { PriceCta } from '@/components/screens/flow/PriceCta';
import { TripMeta, tripMetaItems } from '@/components/screens/flow/TripMeta';
import { useOpenProvider } from '@/components/screens/flow/useOpenProvider';
import { useApi } from '@/lib/api';
import { useTripFlow } from '@/lib/trip-flow';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';

/** Thanh đáy (tóm tắt + nút 56) cao khoảng 116; toast nổi ngay trên (bảng: `bottom:132px`). */
const TOAST_BOTTOM = 132;

function isVehicleClass(v: unknown): v is VehicleClass {
  return v === 'bike' || v === 'car4' || v === 'car7';
}

export default function AttachRoute() {
  const { xe } = useLocalSearchParams<{ xe?: string }>();
  return isVehicleClass(xe) ? <AttachByVehicle vehicleClass={xe} /> : <AttachScreen />;
}

/* ───────────────────────── V32-GanVoucher ───────────────────────── */

type CodeNote = { kind: 'ok' | 'bad' | 'unknown'; text: string };

function AttachScreen() {
  const { svc } = useApi();
  const { plan, selection, setSelection, priority, setPriority } = useTripFlow();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [note, setNote] = useState<CodeNote | null>(null);
  const [badTries, setBadTries] = useState(0);
  /** Mã đã nhập mà Frego chưa có dữ liệu: giữ để người dùng nhớ nhập trong app hãng (không tính vào giá). */
  const [unknownCodes, setUnknownCodes] = useState<string[]>([]);
  const [showIneligible, setShowIneligible] = useState(false);

  const view = useQuery({
    queryKey: ['attach-view', plan?.dest.id, plan?.at, plan?.origin.lat, plan?.origin.lng, selection, priority],
    queryFn: () => svc.attachView(plan!, selection, priority),
    enabled: !!plan,
    placeholderData: keepPreviousData,
  });
  const showSkel = useLoadingGate(view.isPending);

  const addCode = useMutation({
    mutationFn: (input: string) => svc.addCustomCode(plan!, input),
    onSuccess: ({ matched, message, unknown }) => {
      if (matched) {
        setSelection({ ...selection, [matched.service]: matched.offer.refId });
        setNote({ kind: 'ok', text: message });
      } else if (unknown) {
        setUnknownCodes((list) => (list.includes(unknown) ? list : [...list, unknown]));
        setNote({ kind: 'unknown', text: message });
      } else {
        setNote({ kind: 'bad', text: message });
        setBadTries((n) => n + 1);
      }
      // Ô nhập luôn còn để thử mã khác; chỉ xóa chữ khi mã đã được ghi nhận.
      if (matched || unknown) setCode('');
    },
    onError: () => setNote({ kind: 'bad', text: 'Chưa kiểm tra được mã. Thử lại sau giây lát.' }),
  });

  if (!plan) return <Redirect href="/tim-kiem" />;

  const from = plan.title.split(' → ')[0];
  const v = view.data;
  const submit = () => {
    const s = code.trim();
    if (!s || addCode.isPending) return;
    addCode.mutate(s);
  };
  const onToggle = (g: AttachGroupView, it: AttachPricedItemView) => {
    const offer = plan.evaluation.eligible.find((e) => e.offer.refId === it.refId && e.service === it.service);
    if (!offer) return;
    setSelection(toggleSelection(selection, offer));
    if (it.attached) toast.hide();
    else toast.show(`Đã gắn ${it.name} cho ${g.title}`);
  };
  const compareWithout = () => {
    setSelection({});
    router.push('/chuyen/so-gia');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.surface }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <MapHeader
        from={from}
        to={plan.dest.name}
        height={214}
        routeCard={false}
        backLabel="Quay lại chọn điểm đến"
        // Luôn về màn chọn điểm đến (kể cả khi vào thẳng từ thẻ quán ở Trang chủ), tránh vòng lặp So giá ⇄ Gắn voucher.
        onBack={() => router.dismissTo('/tim-kiem')}
        focusRefIds={Object.values(selection).filter((r): r is string => !!r)}
        sponsorPill={{ placement: 'top', onPress: () => router.push('/chuyen/ban-do') }}
      />
      <Sheet
        title={plan.title}
        header={
          <View style={{ gap: space[3] }}>
            <View style={{ gap: 2 }}>
              <TripMeta items={tripMetaItems(plan.subtitle)} />
              <T variant="sub">Voucher không đổi điểm đến.</T>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -space[5] }}
              contentContainerStyle={{ paddingHorizontal: space[5], gap: space[2] }}
            >
              <View accessibilityRole="radiogroup" accessibilityLabel="Ưu tiên mã" style={{ flexDirection: 'row', gap: space[2] }}>
                {OFFER_PRIORITIES.map((p) => (
                  <FilterChip
                    key={p.key}
                    role="radio"
                    label={p.label}
                    selected={p.key === priority}
                    onPress={() => p.key !== priority && setPriority(p.key)}
                    accessibilityHint={p.hint}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        }
        contentStyle={{ paddingTop: space[4], paddingBottom: space[6], gap: space[6] }}
        footer={
          <BottomBar flat>
            <T variant="sub" align="center" accessibilityLiveRegion="polite">
              {v?.summaryText ?? ' '}
            </T>
            <Button label="So giá sau voucher" onPress={() => router.push('/chuyen/so-gia')} />
          </BottomBar>
        }
      >
        {view.isError ? (
          <StateView kind="error" message="Chưa tải được danh sách mã. Kiểm tra kết nối rồi thử lại." onRetry={() => view.refetch()} retrying={view.isFetching} />
        ) : !v ? (
          showSkel ? <StateView kind="loading" delay={0} label="Đang tải mã dùng được" rows={3} /> : null
        ) : v.groups.length === 0 ? (
          <StateView
            kind="empty"
            object="coupon"
            title="Chưa có mã cho tuyến này"
            text="Bạn vẫn so giá được, hoặc nhập mã khác bên dưới."
            actionLabel="So giá không mã"
            onAction={compareWithout}
          />
        ) : (
          v.groups.map((g) => <AttachGroup key={g.service} g={g} onToggle={onToggle} />)
        )}

        {/* Có mã khác? */}
        <View style={{ gap: space[2] }}>
          <T variant="sec" nativeID="ma-khac" accessibilityRole="header">
            Có mã khác?
          </T>
          <Shake trigger={badTries}>
            <Field
              accessibilityLabel="Có mã khác? Nhập mã Grab, Be, Green SM"
              placeholder="Mã Grab, Be, Green SM"
              value={code}
              onChangeText={(s) => {
                setCode(s);
                if (note?.kind === 'bad') setNote(null);
              }}
              code
              autoCapitalize="characters"
              autoCorrect={false}
              autoComplete="off"
              returnKeyType="done"
              onSubmitEditing={submit}
              action="Thêm"
              onAction={submit}
              actionDisabled={!code.trim()}
              actionLoading={addCode.isPending}
              error={note?.kind === 'bad' ? note.text : undefined}
            />
          </Shake>
          <View role="status" accessibilityLiveRegion="polite" style={{ gap: space[2] }}>
            {note?.kind === 'ok' ? <InfoNote tone="good" icon="check" text={note.text} /> : null}
            {note?.kind === 'unknown' ? <InfoNote tone="neutral" icon="info" text={note.text} /> : null}
          </View>
          {unknownCodes.length > 0 ? (
            <View style={{ gap: 6 }}>
              <T variant="label" color={colors.ink2} nativeID="ma-ban-nhap">
                Mã bạn nhập (chưa xác minh)
              </T>
              <View accessibilityRole="list" aria-labelledby="ma-ban-nhap" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {unknownCodes.map((c) => (
                  <View key={c} accessibilityRole="listitem" role="listitem">
                    <FilterChip
                      dashed
                      label={c}
                      removeLabel={`Bỏ mã ${c}`}
                      onRemove={() => setUnknownCodes((list) => list.filter((x) => x !== c))}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : null}
          <T variant="sub" color={colors.muted}>
            Frego báo ngay mã hợp hãng nào; mã chưa biết vẫn được giữ trong danh sách để bạn thử mã khác.
          </T>
        </View>

        {/* Mã không hợp chuyến này (gập): nút `.e0` có aria-expanded, chevron xuống/lên; mỗi dòng mã bên trái, lý do bên phải. */}
        {plan.evaluation.ineligible.length > 0 ? (
          <View>
            <Pressable
              onPress={() => setShowIneligible((o) => !o)}
              accessibilityRole="button"
              accessibilityState={{ expanded: showIneligible }}
              accessibilityHint={showIneligible ? 'Bấm để thu gọn' : 'Bấm để xem lý do từng mã'}
              style={({ pressed }) => [
                elevation.e0,
                {
                  minHeight: 52,
                  paddingHorizontal: space[4],
                  borderRadius: radius.row,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                },
                showIneligible ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } : null,
                pressed ? { backgroundColor: colors.surfaceAlt } : null,
                pressFeedback(pressed, 'row'),
              ]}
            >
              <T variant="buttonSm" color={colors.ink2} style={{ flex: 1, minWidth: 0 }}>
                {`${plan.evaluation.ineligible.length} mã không hợp chuyến này`}
              </T>
              <View style={{ transform: [{ rotate: showIneligible ? '-90deg' : '90deg' }] }}>
                <Icon name="chev" size={iconSize.md} color={colors.ink2} />
              </View>
            </Pressable>
            {showIneligible ? (
              <View
                accessibilityRole="list"
                style={[elevation.e0, { borderTopWidth: 0, borderBottomLeftRadius: radius.row, borderBottomRightRadius: radius.row }]}
              >
                {plan.evaluation.ineligible.map((e, i) => {
                  const codeName = e.offer.code || e.offer.label;
                  const reason = e.line.split(' · ').slice(1).join(' · ') || e.line;
                  return (
                    <View
                      key={e.offer.refId}
                      role="listitem"
                      accessible
                      accessibilityLabel={`${codeName}: ${reason}`}
                      style={{
                        paddingVertical: space[3],
                        paddingHorizontal: space[4],
                        borderTopWidth: i === 0 ? 0 : 1,
                        borderTopColor: colors.lineSoft,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        gap: space[3],
                      }}
                    >
                      <T variant="sub" weight={700} color={colors.ink2}>
                        {codeName}
                      </T>
                      <T variant="sub" color={colors.muted} align="right" style={{ flexShrink: 1 }}>
                        {reason}
                      </T>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </View>
        ) : null}
      </Sheet>
      <Toast {...toast.props} bottom={TOAST_BOTTOM} />
    </KeyboardAvoidingView>
  );
}

/** Một nhóm hãng + loại xe: ô xe, tên hãng, giá sau mã đang gắn (gạch giá cũ), rồi các vé Gắn / Đã gắn. */
function AttachGroup({ g, onToggle }: { g: AttachGroupView; onToggle: (g: AttachGroupView, it: AttachPricedItemView) => void }) {
  return (
    <View role="region" aria-label={g.title} style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <VehicleTile brand={g.providerId} kind={g.vehicleClass} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space[2] }}>
            {/* Bảng: chỉ tên hãng; ô xe đã cho biết loại xe. Trình đọc màn hình đọc tên đầy đủ (bảng: `<section aria-label>`). */}
            <T variant="card" accessibilityRole="header" accessibilityLabel={g.title} numberOfLines={1} style={{ flexShrink: 1 }}>
              {g.brand}
            </T>
            <T variant="label" color={colors.muted}>
              1 mã mỗi chuyến
            </T>
          </View>
          <View
            accessible
            accessibilityLabel={g.priceLabel}
            accessibilityLiveRegion="polite"
            style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: space[2] }}
          >
            {g.approx !== null ? (
              <PriceSwap value={g.approx}>
                <Price amount={g.approx} approx size="row" />
              </PriceSwap>
            ) : (
              <T variant="label" color={colors.muted}>
                Chưa có giá khu này
              </T>
            )}
            {g.hasCode && g.baseApproxText ? (
              <T variant="sub" weight={500} color={colors.muted} tabular style={{ textDecorationLine: 'line-through' }}>
                {g.baseApproxText}
              </T>
            ) : g.approx !== null ? (
              <T variant="label" color={colors.muted}>
                chưa trừ mã
              </T>
            ) : null}
          </View>
        </View>
      </View>
      <View accessibilityRole="list" style={{ gap: space[3] }}>
        {g.items.map((it) => (
          <Ticket
            key={`${it.refId}:${it.service}`}
            tone={it.tag === 'sponsor' ? 'deal' : 'brand'}
            amount={it.amount}
            amountText={it.amount === undefined ? it.amountText : undefined}
            object={it.obj3d && it.obj3d !== 'bike' && it.obj3d !== 'car4' && it.obj3d !== 'car7' ? it.obj3d : undefined}
            providerId={g.providerId}
            vehicleClass={g.vehicleClass}
            sourceLabel={it.sourceLabel}
            title={it.name}
            serviceText={null}
            sub={it.shortLine ?? ([it.conditionLine, it.metaText].filter(Boolean).join(' · ') || undefined)}
            notchColor={colors.surface}
            attach={{ attached: it.attached, onToggle: () => onToggle(g, it), name: it.name }}
          />
        ))}
      </View>
    </View>
  );
}

/* ───────────────────────── V32-GanVoucherXe (?xe=) ───────────────────────── */

/** Hàng có giá thấp nhất (chỉ đánh dấu khi có từ 2 hãng có giá và không hoà). */
function cheapestService(rows: PriceRow[]): string | null {
  const priced = rows.filter((r) => r.priced && r.finalApprox != null);
  if (priced.length < 2) return null;
  const min = Math.min(...priced.map((r) => r.finalApprox!));
  const best = priced.filter((r) => r.finalApprox === min);
  return best.length === 1 ? best[0]!.service : null;
}

/** Dòng mã trong dải cam: mã của quán "Quán bún Ngõ Nhỏ tặng"; mã khác "FREGO20 · quà chào mừng". */
function codeLineOf(row: PriceRow): string {
  const o = row.attached!.offer;
  if (o.source === 'sponsor') return `${o.label} tặng`;
  return o.origin === 'welcome' ? `${o.code} · quà chào mừng` : o.code;
}

function AttachByVehicle({ vehicleClass }: { vehicleClass: VehicleClass }) {
  const { svc } = useApi();
  const { plan, selection } = useTripFlow();
  const [picked, setPicked] = useState<string | null>(null);
  const opener = useOpenProvider();

  const comparison = useQuery({
    queryKey: ['compare', plan?.dest.id, plan?.at, plan?.origin.lat, plan?.origin.lng, selection, vehicleClass],
    queryFn: () => svc.compare(plan!, selection, vehicleClass),
    enabled: !!plan,
  });
  const showSkel = useLoadingGate(comparison.isPending);
  const rows = useMemo(() => comparison.data?.rows ?? [], [comparison.data]);
  const cheapest = useMemo(() => cheapestService(rows), [rows]);

  if (!plan) return <Redirect href="/tim-kiem" />;

  const kindLabel = VEHICLE_TABS.find((t) => t.key === vehicleClass)?.label ?? '';
  const sel = rows.find((r) => r.service === picked) ?? rows.find((r) => r.service === cheapest) ?? rows.find((r) => r.priced) ?? rows[0] ?? null;
  const fullName = sel ? serviceFullLabel(sel.providerId, sel.vehicleClass) : '';
  const summary = !sel ? ' ' : sel.attached ? `Đã gắn ${formatDiscount(sel.attached.discount).replace('−', 'giảm ')} cho ${fullName}` : `Chưa có mã cho ${fullName}`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <MapHeader
        from={plan.title.split(' → ')[0]}
        to={plan.dest.name}
        height={214}
        routeCard={false}
        vehicleClass={vehicleClass}
        backLabel="Quay lại Trang chủ"
        onBack={() => router.dismissTo('/')}
        focusRefIds={sel?.attached ? [sel.attached.offer.refId] : []}
      />
      <Sheet
        title={plan.title}
        header={<TripMeta lead={<Chip text={kindLabel} tone="brand" size="sm" icon={vehicleClass === 'bike' ? 'bike' : undefined} />} items={tripMetaItems(plan.subtitle)} />}
        contentStyle={{ paddingTop: space[4], paddingHorizontal: space[4], paddingBottom: space[6], gap: space[3] }}
        footer={
          <BottomBar flat>
            <T variant="sub" align="center" accessibilityLiveRegion="polite">
              {summary}
            </T>
            {sel ? (
              <PriceCta
                label={`Mở app ${sel.name}`}
                approx={sel.priced ? (sel.finalApprox ?? null) : null}
                noPriceText="xem giá trong app"
                loading={opener.open.isPending}
                onPress={() => opener.go(sel, selection)}
                accessibilityLabel={`Mở app ${sel.name}${sel.priced && sel.approxLabel ? `, ${sel.approxLabel}` : ''}`}
              />
            ) : null}
          </BottomBar>
        }
      >
        <T variant="sec" accessibilityRole="header" style={{ paddingHorizontal: space[1] }}>
          Chọn hãng · giá đã trừ mã
        </T>
        {comparison.isError ? (
          <StateView kind="error" message="Chưa tải được bảng giá. Kiểm tra kết nối rồi thử lại." onRetry={() => comparison.refetch()} />
        ) : !comparison.data ? (
          showSkel ? <StateView kind="loading" delay={0} label="Đang tính giá sau voucher" rows={3} /> : null
        ) : (
          <View accessibilityRole="radiogroup" accessibilityLabel={`Hãng ${kindLabel.toLowerCase()}`} style={{ gap: 10 }}>
            {rows.map((r) => (
              <VehicleRow
                key={r.service}
                row={r}
                selected={sel?.service === r.service}
                cheapest={cheapest === r.service}
                promo={r.autoNote ? autoPromoChip(r.providerId, plan.at) : null}
                onPress={() => setPicked(r.service)}
              />
            ))}
          </View>
        )}
        {opener.open.isError ? <StateView kind="error" message="Chưa mở được app hãng. Thử lại sau giây lát." /> : null}
        <T variant="sub" color={colors.muted} style={{ paddingHorizontal: space[1] }}>
          Mỗi hãng tự gắn mã giảm nhiều nhất hợp chuyến; bấm “Đổi mã” để chọn mã khác. Giá là ước tính, giá thật hiện trong app hãng.
        </T>
        <Button
          label="Đổi loại xe hoặc xem mọi loại xe"
          variant="text"
          size="sm"
          block={false}
          onPress={() => router.push('/chuyen/gan-voucher')}
          style={{ alignSelf: 'flex-start' }}
        />
      </Sheet>
      <LoginAskSheet row={opener.askLogin} onClose={opener.closeAskLogin} onLogin={() => opener.login(`/chuyen/gan-voucher?xe=${vehicleClass}`)} />
    </View>
  );
}

/** Hàng hãng ở V32-GanVoucherXe: ô xe, tên (+ Rẻ nhất), giá sau mã gạch giá cũ, chấm radio; dải cam mã đã gắn và nút "Đổi mã". */
function VehicleRow({
  row,
  selected,
  cheapest,
  promo,
  onPress,
}: {
  row: PriceRow;
  selected: boolean;
  cheapest: boolean;
  /** Chip hãng tự giảm "Tự giảm 25%" (`autoPromoChip`), null khi không có. */
  promo: string | null;
  onPress: () => void;
}) {
  const a = row.attached;
  const label = row.priced
    ? a
      ? `${row.name}, giá cũ ${row.baseApproxText?.replace('~', 'khoảng ')}, sau giảm ${row.approxLabel}, đã trừ ${formatVnd(a.discount)}, mã ${codeLineOf(row)}${cheapest ? ', rẻ nhất' : ''}`
      : `${row.name}, ${row.approxLabel}${promo ? `, ${promo.toLowerCase()}` : ''}, chưa có mã${cheapest ? ', rẻ nhất' : ''}`
    : `${row.name}, xem giá trong app${promo ? `, ${promo.toLowerCase()}` : ''}, chưa có mã`;
  return (
    <View style={{ position: 'relative' }}>
      <Selectable
        wide
        selected={selected}
        onPress={onPress}
        accessibilityLabel={label}
        style={{ flexDirection: 'column', alignItems: 'stretch', paddingVertical: space[3], paddingLeft: 10, paddingRight: 14, gap: 6 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <VehicleTile brand={row.providerId} kind={row.vehicleClass} />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <T variant="card" numberOfLines={1} style={{ flexShrink: 1 }}>
                {row.name}
              </T>
              {cheapest ? <Chip text="Rẻ nhất" tone="good" size="sm" /> : null}
            </View>
            {/* Dòng "Xe tới sau N phút" cần API hãng (để sau): ẩn. */}
            {row.priced && a && row.finalApprox != null ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space[2], marginTop: 2 }}>
                <PriceSwap value={row.finalApprox}>
                  <Price amount={row.finalApprox} approx size="row" />
                </PriceSwap>
                {row.baseApproxText ? (
                  <T variant="sub" weight={500} color={colors.muted} tabular style={{ textDecorationLine: 'line-through' }}>
                    {row.baseApproxText}
                  </T>
                ) : null}
              </View>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2], marginTop: 2 }}>
                {row.priced && row.finalApprox != null ? (
                  <Price amount={row.finalApprox} approx size="row" />
                ) : (
                  <T variant="meta">Xem giá trong app</T>
                )}
                {promo ? <Chip text={promo} tone="good" size="sm" /> : null}
              </View>
            )}
          </View>
          {/* Chấm radio `.gx-dot` 22 ở góc phải hàng trên (hàng xếp dọc nên không dùng prop `radio` của Selectable). */}
          <RadioMark selected={selected} size={22} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
        </View>
        {a ? (
          <View
            style={{
              minHeight: 44,
              paddingVertical: 6,
              paddingLeft: 10,
              // Chừa chỗ cho nút "Đổi mã" nằm đè bên phải.
              paddingRight: 66,
              borderRadius: radius.small,
              backgroundColor: colors.deal,
              flexDirection: 'row',
              alignItems: 'center',
              gap: space[2],
            }}
          >
            <Icon name="ticket" size={iconSize.sm} color={colors.dealInk} strokeWidth={iconSize.stroke} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Price amount={a.discount} discount size="row" color={colors.dealInk} />
              <T variant="sub" numberOfLines={1}>
                {codeLineOf(row)}
              </T>
            </View>
          </View>
        ) : (
          <T variant="sub" color={colors.muted}>
            Chưa có mã cho chuyến này · giá ước tính của hãng
          </T>
        )}
      </Selectable>
      {a ? (
        <Button
          label="Đổi mã"
          variant="text"
          size="xs"
          block={false}
          accessibilityLabel={`Đổi mã cho ${serviceFullLabel(row.providerId, row.vehicleClass)}`}
          onPress={() => router.push('/chuyen/gan-voucher')}
          style={{ position: 'absolute', right: 15, bottom: 19 }}
        />
      ) : null}
    </View>
  );
}
