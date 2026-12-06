import { Linking, View } from 'react-native';
import { brand, placeObject3D, shortAddress, type ShopOfferView } from '@frego/core';
import { Button, Chip, Code, Icon, Object3D, T } from '@/components/ui';
import { chip as chipTokens, colors, iconSize, radius } from '@/theme/tokens';
import { Panel } from './Panel';

/** Hai phần đầu của địa chỉ ("Lê Thánh Tôn, gần Chợ Bến Thành"): `shortAddress` của core. */
const short = shortAddress;

/** Ô nền cam 56 bo 16 sau vật ngành 40 (bảng V32-ViVoucher tab Tại quán). */
const TILE = 56;

export interface ShopOfferCardProps {
  offer: ShopOfferView;
  /**
   * Mã ưu đãi tại quầy (VD "MAY-2T1") và trạng thái ("Còn dùng được"). Chỉ truyền khi service trả về
   * (`shop_offer_codes`, M6/G09-B/P10 chưa có): app không tự sinh mã. Không có thì ô mã và câu hướng dẫn nhập mã bị ẩn.
   */
  counter?: { code: string; statusText: string } | null;
}

/**
 * Thẻ ưu đãi tại quán (V32-ViVoucher tab "Tại quán"): ô vật ngành · tên ưu đãi t-sec · quán và địa chỉ;
 * ô mã tại quầy (chỉ khi có); câu hướng dẫn; nút phụ "Chỉ đường tới quán".
 * Chip khung giờ ưu đãi ("Hôm nay 13:00–19:00") chờ `campaign_rules` (M3, P4) nên chưa hiện.
 */
export function ShopOfferCard({ offer: o, counter }: ShopOfferCardProps) {
  const place = `${o.name} · ${short(o.address)}`;
  return (
    <Panel accessibilityLabel={`Ưu đãi tại ${o.name}: ${o.title}`}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View
          accessible={false}
          aria-hidden
          style={{
            width: TILE,
            height: TILE,
            borderRadius: radius.row,
            backgroundColor: chipTokens.tone.deal.backgroundColor,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Object3D name={placeObject3D(o.category)} size="row" />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <T variant="sec" accessibilityRole="header">
            {o.title}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <View style={{ marginTop: 2 }}>
              <Icon name="pin" size={iconSize.sm} color={colors.ink2} />
            </View>
            <T variant="sub" style={{ flex: 1, minWidth: 0 }}>
              {place}
            </T>
          </View>
        </View>
      </View>
      {counter ? (
        <View
          style={{
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: radius.buttonSm,
            backgroundColor: colors.bg,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <View style={{ gap: 2, flexShrink: 1 }}>
            <T variant="label" color={colors.muted}>
              Mã ưu đãi tại quầy
            </T>
            <Code code={counter.code} size="sm" align="left" spokenPrefix="Mã ưu đãi tại quầy" />
          </View>
          <Chip text={counter.statusText} tone="good" size="sm" />
        </View>
      ) : null}
      {/* Một đoạn như V32-ViVoucher: "Đi <hãng> tới quán lúc …" + câu hướng dẫn nhập mã (cập nhật 06/12/2026, chỉ khi có mã tại quầy). */}
      <T variant="sub">
        {counter
          ? `${o.whenText} Nhân viên nhập mã này trên ${brand.name} để xác nhận. Mỗi mã dùng một lần, hết hạn cuối ngày.`
          : o.whenText}
      </T>
      <Button
        label="Chỉ đường tới quán"
        variant="secondary"
        size="md"
        onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lng}`).catch(() => {})}
        accessibilityHint={`Mở bản đồ chỉ đường tới ${o.name}`}
      />
    </Panel>
  );
}
