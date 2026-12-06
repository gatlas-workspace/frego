import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import {
  formatDate,
  placeObject3D,
  POINTS_RULES,
  type Object3DKey,
  type PublicCodeDetailView,
  type VoucherDetailView,
} from '@frego/core';
import { BottomBar, BrandLogo, Button, Chip, Icon, ListCard, ListRow, Object3D, StateView, T, Ticket } from '@/components/ui';
import { colors, layout } from '@/theme/tokens';
import { CodeBox } from './CodeBox';
import { Panel } from './Panel';

/** Ba trường hợp của bảng V32-MaKhongConDung. */
export type UnavailableKind = 'used' | 'expired' | 'hidden';

type Source =
  | { kind: 'used' | 'expired'; voucher: VoucherDetailView; /** Chuyến dùng mã chưa báo giá: hiện thẻ "Chưa báo giá chuyến này?" */ reportTripId?: string | null }
  | { kind: 'hidden'; code: PublicCodeDetailView };

export type UnavailableCodeProps = Source;

const ORB: Record<UnavailableKind, Object3DKey> = { used: 'check', expired: 'hourglass', hidden: 'lock' };
/** Màu quầng `.mk-orb` theo trường hợp: đã dùng xanh, hết hạn cam, tạm ẩn tím. */
const ORB_TONE: Record<UnavailableKind, 'good' | 'deal' | 'brand'> = { used: 'good', expired: 'deal', hidden: 'brand' };

const backToWallet = () => router.dismissTo('/vi');

/**
 * Màn "Chi tiết mã" khi mã không còn dùng được (V32-MaKhongConDung): đã dùng, hết hạn (voucher của bạn) hoặc tạm ẩn (mã công khai bị
 * báo lỗi nhiều). Khối trống có vật 3D 112 · vé cuống xám có mã gạch ngang · (đã dùng) thẻ báo giá · hàng "Quán gần đây đang tặng mã";
 * đáy: nút chính "So giá với mã khác" và nút chữ "Về Ví voucher". Dùng ở `voucher/[id]` và `ma/[id]`.
 */
export function UnavailableCode(props: UnavailableCodeProps) {
  let title: string;
  let text: string;
  let ticket: ReactNode;

  if (props.kind === 'hidden') {
    const d = props.code;
    const c = d.code;
    const expired = c.status === 'expired';
    title = 'Mã này không còn dùng được';
    text = expired
      ? `Mã đã hết hạn theo nguồn ${d.sourceHost}. Frego tự ẩn mã khi hết.`
      : `Nhiều người dùng Frego báo mã không dùng được trong 24 giờ qua nên Frego đã tạm ẩn. Frego sẽ kiểm tra lại với nguồn ${d.sourceHost}.`;
    const stateChip = expired ? 'Hết hạn' : 'Tạm ẩn';
    ticket = (
      <Ticket
        tone="brand"
        inactive
        stubArt={<BrandLogo kind={c.providerId} size={48} radius={14} frame="badge" />}
        sourceLabel={d.providerName}
        title={d.providerName}
        serviceText={null}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Chip text="Mã công khai" tone="neu" size="sm" />
          <Chip text={stateChip} tone="deal" size="sm" />
        </View>
        <CodeBox code={c.code} struck stateText={expired ? 'đã hết hạn' : 'đang tạm ẩn'} style={{ marginTop: 4 }} />
      </Ticket>
    );
  } else {
    const d = props.voucher;
    const v = d.voucher;
    const sponsor = v.source === 'sponsor' && d.category !== 'frego';
    const used = props.kind === 'used';
    title = used ? 'Mã này không dùng lại được' : 'Voucher này đã hết hạn';
    text = used
      ? [sponsor ? d.businessName : v.code, d.serviceText, v.usedAt ? `dùng ${formatDate(v.usedAt)}` : 'đã dùng', d.amountText].join(' · ')
      : `Voucher ${sponsor ? d.businessName : v.code} ${d.amountText} đã hết hạn ngày ${formatDate(v.expiresAt)}. Mã hết hạn không bị trừ gì.`;
    ticket = (
      <Ticket
        tone={sponsor ? 'deal' : 'brand'}
        inactive
        amount={v.amount}
        object={sponsor && d.category !== 'frego' ? placeObject3D(d.category) : 'gift'}
        providerId={v.providerId}
        vehicleClass={v.vehicleClass}
        showVehicle={sponsor}
        title={sponsor ? d.businessName : v.code}
        serviceText={null}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: -2 }}>
          <T variant="sub" style={{ flexShrink: 1 }}>
            {sponsor ? 'Quán tài trợ' : 'Quà của Frego'}
          </T>
          <Chip text={used ? 'Đã dùng' : 'Hết hạn'} tone={used ? 'neu' : 'deal'} size="sm" />
        </View>
        {sponsor && d.businessAddress ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <View style={{ marginTop: 1 }}>
              <Icon name="pin" size={14} color={colors.ink2} />
            </View>
            <T variant="sub" size={12} lineHeight={17} style={{ flex: 1, minWidth: 0 }}>
              {d.businessAddress}
            </T>
          </View>
        ) : null}
        <CodeBox code={v.code} struck stateText={used ? 'đã dùng' : 'đã hết hạn'} style={{ marginTop: 4 }} />
      </Ticket>
    );
  }

  const reportTripId = props.kind === 'used' ? props.reportTripId : null;

  return (
    <>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 8, paddingHorizontal: layout.gutter, paddingBottom: 24, gap: 12 }}>
        <StateView
          kind="empty"
          size="lg"
          object={ORB[props.kind]}
          halo
          haloTone={ORB_TONE[props.kind]}
          title={title}
          titleVariant="screen"
          text={text}
          style={{ paddingVertical: 4, paddingHorizontal: 12, gap: 6 }}
        />
        {ticket}
        {reportTripId ? (
          <Panel padding={14} style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 16 }}>
            <Object3D name="coins" size="row" tile="brand" />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <T variant="card">Chưa báo giá chuyến này?</T>
              <T variant="sub">{`Báo giá thật để được cộng ${POINTS_RULES.tap} điểm.`}</T>
            </View>
            <Button
              label="Báo giá"
              variant="secondary"
              size="sm"
              block={false}
              onPress={() => router.push(`/bao-gia/${reportTripId}`)}
              accessibilityLabel={`Báo giá thật chuyến này, được cộng ${POINTS_RULES.tap} điểm`}
            />
          </Panel>
        ) : null}
        <ListCard style={{ borderWidth: 1, borderColor: colors.line }}>
          <ListRow icon="store" title="Quán gần đây đang tặng mã" trail="chev" onPress={() => router.push('/kham-pha')} />
        </ListCard>
      </ScrollView>
      <BottomBar flat gap={4}>
        <Button label="So giá với mã khác" icon="arrow" iconPosition="end" onPress={() => router.push('/tim-kiem')} />
        <Button label="Về Ví voucher" variant="text" size="sm" onPress={backToWallet} />
      </BottomBar>
    </>
  );
}

/** Trường hợp của một voucher trong ví: `null` khi còn dùng được. */
export function voucherUnavailable(d: VoucherDetailView): 'used' | 'expired' | null {
  if (d.voucher.status === 'used' || d.endsText === 'Đã dùng') return 'used';
  if (d.voucher.status === 'expired' || d.endsText === 'Đã hết hạn') return 'expired';
  return null;
}

/** Mã công khai đang ẩn hoặc đã hết (không còn trong Ví): hiện màn "không còn dùng được". */
export function publicCodeUnavailable(d: PublicCodeDetailView): boolean {
  return d.code.status === 'hidden' || d.code.status === 'expired';
}
