// Màn 2f · Báo giá thật (bảng V32-BaoGia). Mở từ thông báo "mã vừa được dùng" (3b) hoặc Lịch sử so giá.
import { useMutation, useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { formatVnd, parseVnd, POINTS_RULES, type PriceVerdict } from '@frego/core';
import { Button, Chip, Field, Icon, Object3D, Price, Sheet, SheetCloseButton, StateView, T, VehicleTile } from '@/components/ui';
import { Pop } from '@/components/motion';
import { ShopPhotoCard } from '@/components/screens/flow/ShopPhotoCard';
import { SkeletonBackdrop } from '@/components/screens/flow/SkeletonBackdrop';
import { VerdictTiles } from '@/components/screens/flow/VerdictTiles';
import { refreshAll, useApi } from '@/lib/api';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';

const VERDICT_TEXT: Record<PriceVerdict, string> = {
  cheaper: 'rẻ hơn ước tính',
  within: 'đúng khoảng ước tính',
  pricier: 'đắt hơn ước tính',
};

/** Khối xác nhận nền xanh (bảng: `#DCFCE7`, chữ `#166534`), đọc lại cho trình đọc màn hình. */
function Done({ title, text, object }: { title?: string; text: string; object?: boolean }) {
  return (
    <View
      role="status"
      accessibilityLiveRegion="polite"
      style={{ paddingVertical: space[3], paddingLeft: object ? space[3] : 14, paddingRight: 14, borderRadius: radius.row, backgroundColor: colors.goodBg, flexDirection: 'row', alignItems: title ? 'center' : 'flex-start', gap: object ? space[3] : 10 }}
    >
      {object ? (
        <Pop>
          <Object3D name="coins" size="row" />
        </Pop>
      ) : (
        <Icon name="check" size={iconSize.md} color={colors.goodInk} strokeWidth={iconSize.stroke} />
      )}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        {title ? (
          <T variant="card" color={colors.goodInk}>
            {title}
          </T>
        ) : null}
        <T variant="sub" weight={title ? undefined : 600} color={colors.goodInk}>
          {text}
        </T>
      </View>
    </View>
  );
}

export default function ReportPriceScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { svc } = useApi();
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);
  const [tapDone, setTapDone] = useState<{ title: string; verdict: PriceVerdict } | null>(null);
  const [amountDone, setAmountDone] = useState<string | null>(null);

  const trip = useQuery({ queryKey: ['trip', tripId], queryFn: () => svc.getTrip(String(tripId)), enabled: !!tripId });

  const tap = useMutation({
    mutationFn: (verdict: PriceVerdict) => svc.reportPrice(String(tripId), { verdict }),
    onSuccess: (r, verdict) => {
      setTapDone({ title: r.held ?? `Cảm ơn bạn! Đã cộng ${r.pointsAwarded} điểm.`, verdict });
      refreshAll();
    },
  });
  const sendAmount = useMutation({
    mutationFn: (paidAmount: number) => svc.reportPrice(String(tripId), { paidAmount }),
    onSuccess: (r, paid) => {
      setAmountDone(
        r.pointsAwarded > 0 ? `Đã nhận số tiền ${formatVnd(paid)}, cộng ${r.pointsAwarded} điểm.` : (r.held ?? `Đã nhận số tiền ${formatVnd(paid)}.`),
      );
      refreshAll();
    },
  });

  const close = () => router.dismissTo('/');
  const t = trip.data;
  const code = t ? (t.trip.attached.find((c) => c.service === t.trip.chosenService)?.code ?? null) : null;

  const submitAmount = () => {
    const v = parseVnd(amount);
    if (v === null || v <= 0 || v > 10_000_000) {
      setAmountError('Nhập số tiền đã trả, VD: 24.000');
      return;
    }
    setAmountError(null);
    sendAmount.mutate(v);
  };

  let body: ReactNode;
  if (trip.isPending) {
    body = <StateView kind="loading" delay={0} rows={3} label="Đang tải chuyến" />;
  } else if (trip.isError) {
    body = <StateView kind="error" message="Chưa tải được chuyến. Kiểm tra kết nối rồi thử lại." onRetry={() => trip.refetch()} retrying={trip.isFetching} />;
  } else if (!t || !t.providerId || !t.vehicleClass) {
    body = (
      <StateView kind="empty" size="sm" object="coupon" title="Không tìm thấy chuyến cần báo giá" text="Có thể chuyến đã được báo trước đó." actionLabel="Về trang chủ" onAction={close} />
    );
  } else {
    // Nơi chưa có giá ước tính: điểm nhân đôi (như quy tắc điểm), và không có mốc để so một chạm.
    const hasEstimate = t.trip.estimateLow !== null && t.trip.estimateHigh !== null;
    const mult = hasEstimate ? 1 : POINTS_RULES.noDataMultiplier;
    const verdict = tapDone?.verdict ?? t.trip.verdict;
    const paid = t.trip.paidAmount;
    const amountPts = POINTS_RULES.amount * mult;

    body = (
      <>
        <View style={{ gap: space[3] }}>
          <T variant="screen" accessibilityRole="header">
            {hasEstimate ? `Giá trong app ${t.providerName} so với ước tính?` : `Chuyến ${t.providerName} hết bao nhiêu tiền?`}
          </T>
          <View style={[elevation.e0, { paddingVertical: 10, paddingLeft: 10, paddingRight: 14, borderRadius: radius.row, flexDirection: 'row', alignItems: 'center', gap: space[3] }]}>
            <VehicleTile brand={t.providerId} kind={t.vehicleClass} />
            <T variant="card" numberOfLines={1} accessibilityLabel={t.serviceLine} style={{ flex: 1, minWidth: 0 }}>
              {t.providerName}
            </T>
            {hasEstimate ? (
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <T variant="label" color={colors.ink2}>
                  Frego ước tính sau mã
                </T>
                <Price range={[t.trip.estimateLow!, t.trip.estimateHigh!]} size="row" />
              </View>
            ) : (
              <T variant="sub" style={{ flexShrink: 1, textAlign: 'right' }}>
                Chưa có giá ước tính ở khu này
              </T>
            )}
          </View>
        </View>

        {hasEstimate ? (
          tapDone ? (
            <Done object title={tapDone.title} text={`Đã ghi nhận: giá thật ${VERDICT_TEXT[tapDone.verdict]}.`} />
          ) : verdict ? (
            <Done text={`Đã ghi nhận: giá thật ${VERDICT_TEXT[verdict]}.`} />
          ) : (
            <View style={{ gap: 10 }}>
              <VerdictTiles onPick={(v) => tap.mutate(v)} disabled={tap.isPending} />
              {tap.isError ? (
                <StateView kind="error" message="Chưa gửi được. Thử lại sau giây lát." />
              ) : (
                <T variant="sub">{`Một chạm là xong, được cộng ${POINTS_RULES.tap * mult} điểm.`}</T>
              )}
            </View>
          )
        ) : null}

        <View style={[elevation.e1, { padding: space[4], borderRadius: radius.panel, gap: space[3] }]}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[3] }}>
            <Object3D name="coins" size="row" tile="brand" />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <T variant="card" accessibilityRole="header">
                Nhập số tiền bạn đã trả
              </T>
              <T variant="sub">{`Số tiền sau khi trừ mã, xem trong lịch sử chuyến của app ${t.providerName}.`}</T>
            </View>
            <Chip text={`+${amountPts}`} tone="brand" size="sm" />
          </View>
          {amountDone !== null ? (
            <Done text={amountDone} />
          ) : paid ? (
            <Done text={`Đã nhận số tiền ${formatVnd(paid)}.`} />
          ) : (
            <Field
              accessibilityLabel="Số tiền bạn đã trả, đơn vị đồng"
              placeholder="VD: 24.000"
              value={amount}
              onChangeText={(s) => {
                setAmount(s);
                if (amountError) setAmountError(null);
              }}
              inputMode="numeric"
              maxLength={10}
              tabular
              suffix="đ"
              action="Gửi"
              actionBadge={`+${amountPts} điểm`}
              onAction={submitAmount}
              actionLoading={sendAmount.isPending}
              onSubmitEditing={submitAmount}
              returnKeyType="send"
              error={amountError ?? (sendAmount.isError ? 'Chưa gửi được. Thử lại sau giây lát.' : undefined)}
            />
          )}
        </View>

        <ShopPhotoCard tripId={String(tripId)} />

        {/* Bảng: "Khám phá quanh đây" (route Khám phá là tab tạm của đợt 4). */}
        <Button label="Khám phá quanh đây" variant="text" size="sm" block={false} onPress={() => router.push('/kham-pha')} style={{ alignSelf: 'center' }} />
      </>
    );
  }

  return (
    <Sheet
      kind="screen"
      backdrop={<SkeletonBackdrop />}
      onClose={close}
      closeLabel="Bỏ qua, đóng"
      showClose={false}
      scroll
      gap={space[4]}
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] }}>
          {t ? (
            <Chip
              text={`Chuyến ${t.providerName}${code ? ` với mã ${code}` : ''} thế nào?`}
              tone="brand"
              icon="ticket"
              style={{ flexShrink: 1 }}
            />
          ) : (
            <View />
          )}
          <SheetCloseButton onPress={close} label="Bỏ qua, đóng" />
        </View>
      }
    >
      {body}
    </Sheet>
  );
}
