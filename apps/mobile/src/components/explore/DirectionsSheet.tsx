/**
 * Chỉ đường trong Khám phá (plan 19):
 * - 5k1 V32-KhamPhaChiDuong, 5k2 V32-KhamPhaChiDuongUocTinh: nội dung tấm chỉ đường (thay tấm địa điểm): đầu tấm
 *   "Chỉ đường tới" + tên + nút thoát; hàng tóm tắt "Xe máy" + quãng đường, thời gian; ghi chú đường ước tính; cặp nút
 *   Google Maps (mở Google Maps để được dẫn đường từng ngã rẽ) / Đặt xe cao 56.
 * - 5k3 V32-KhamPhaChiDuongViTri, 5k4 V32-KhamPhaChiDuongTuChoi: thẻ xin quyền vị trí / đã từ chối (không vẽ tuyến
 *   khi chưa có vị trí). Cùng khung `.vt-card` với `LocationCard` (5f).
 */
import { Linking, Platform, useWindowDimensions, View } from 'react-native';
import type { DirectionsRoute, Object3DKey } from '@frego/core';
import { Button, Card, Icon, IconButton, InfoNote, Object3D, T } from '@/components/ui';
import { FadeIn } from '@/components/motion';
import { colors, iconSize, radius, srOnly } from '@/theme/tokens';

export interface DirectionsSheetProps {
  /** Nơi đến: tên, vật 3D, toạ độ (nút Google Maps). */
  name: string;
  obj3d: Object3DKey;
  lat: number;
  lng: number;
  /** Tuyến từ `routeBetween`; null khi đang tìm đường (hoặc đang chờ vị trí). */
  route: DirectionsRoute | null;
  /** Id tiêu đề (tấm `region` trỏ tới). */
  titleId: string;
  /** Thoát chỉ đường (về tấm địa điểm). */
  onClose: () => void;
  onBook: () => void;
  booking: boolean;
}

/** Ghi chú đường ước tính (`.cd-note`, bảng 5k2). */
const ESTIMATE_NOTE = 'Chưa tìm được đường đi nên vẽ đường thẳng. Đường thật có thể dài hơn.';

/**
 * Tấm chỉ đường (`.kd-sheet` 0 20 40, cách khối 10). Đặt trong `ExploreSheet` thường (không cuộn, không vuốt lên).
 * Chỉ một nút tím đặc (Đặt xe); Google Maps là nút viền.
 */
export function DirectionsSheet({ name, obj3d, lat, lng, route, titleId, onClose, onBook, booking }: DirectionsSheetProps) {
  // Hàng tóm tắt đọc một câu như bảng (`.sr32`): "Xe máy, 1,2 km, 5 phút" (đường ước tính đọc thêm "đường ước tính").
  const spoken = route ? route.a11yText : 'Xe máy, đang tìm đường';
  // Màn hẹp (dưới 360, VD 320): nửa bề ngang không đủ cho "Google Maps" + icon, bỏ icon để chữ không bị cắt.
  const narrow = useWindowDimensions().width < 360;
  return (
    // Tay nắm của tấm chiếm 22 trên cùng; đệm 2 để đầu tấm cách đỉnh 24 như bảng (tay nắm 10 + 4, cách khối 10).
    <View style={{ paddingHorizontal: 20, paddingTop: 2, paddingBottom: 40, gap: 10 }}>
      {/* `.cd-head`: ô vật của nơi 48 (trang trí), "Chỉ đường tới" + tên, nút thoát tròn 44 nền `surfaceAlt` (`.kd-close`). */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Object3D name={obj3d} size="row" tile="brand" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T variant="label" color={colors.ink2}>
            Chỉ đường tới
          </T>
          <T variant="sec" accessibilityRole="header" nativeID={titleId}>
            {name}
          </T>
        </View>
        <IconButton icon="close" variant="soft" accessibilityLabel="Thoát chỉ đường" onPress={onClose} />
      </View>

      {/* `.cd-sum` (role status): vật xe máy không hãng 40 trong ô 48 tím nhạt; "Xe máy" + "1,2 km · 5 phút". */}
      <View role="status" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Object3D name="bike" size="row" tile="brand" />
        <View aria-hidden style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T variant="card">Xe máy</T>
          <T variant="sub" tabular>
            {route ? route.summaryText : 'Đang tìm đường…'}
          </T>
        </View>
        <T style={srOnly}>{spoken}</T>
      </View>

      {route?.source === 'estimate' ? (
        // `.cd-note`: nền `surfaceAlt`, chữ `ink2` t-sub, icon 20, đệm 10/12, bo 14.
        <InfoNote tone="neutral" icon="info" size="sm" iconPx={iconSize.md} accessibilityLabel={ESTIMATE_NOTE}>
          <T variant="sub">{ESTIMATE_NOTE}</T>
        </InfoNote>
      ) : null}

      {/* `.cd-acts`: 2 cột cách 10, cao 56, đệm ngang 12 (`.cd-acts .btn`) để "Google Maps" + icon vừa nửa bề ngang 390. */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          label="Google Maps"
          variant="outline"
          size="lg"
          icon={narrow ? undefined : 'external'}
          accessibilityLabel={`Mở Google Maps chỉ đường tới ${name}`}
          onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`).catch(() => {})}
          style={{ flex: 1, paddingHorizontal: 12 }}
        />
        <Button label="Đặt xe" size="lg" accessibilityLabel={`Đặt xe tới ${name}`} onPress={onBook} loading={booking} style={{ flex: 1, paddingHorizontal: 12 }} />
      </View>
    </View>
  );
}

/**
 * Thẻ thay tấm chỉ đường khi chưa có điểm xuất phát:
 * - `ask` (5k3): chưa hỏi quyền vị trí.
 * - `denied` (5k4): đã từ chối. Bản app mở Cài đặt; bản web (trình duyệt, Zalo, Facebook) không mở được cài đặt của
 *   trình duyệt nên hướng dẫn cho phép vị trí cho trang rồi "Thử lại" (hỏi quyền lại).
 * - `unavailable`: có quyền nhưng chưa lấy được vị trí (máy tắt dịch vụ vị trí, quá thời gian chờ). Bảng chưa vẽ trạng
 *   thái này; câu chữ tạm, chờ chủ sản phẩm duyệt.
 */
export type DirectionsLocationKind = 'ask' | 'denied' | 'unavailable';

export interface DirectionsLocationCardProps {
  /** Tên nơi đến (đọc trong câu). */
  name: string;
  kind: DirectionsLocationKind;
  /** Hỏi quyền vị trí (5k3; 5k4 bản web: hỏi lại). */
  onEnable: () => void;
  /** Mở Cài đặt của máy (5k4 bản app). */
  onOpenSettings: () => void;
  /** Lấy lại vị trí (`unavailable`). */
  onRetry: () => void;
  /** Đang lấy lại vị trí sau "Thử lại": nút hiện đang tải, thẻ giữ nguyên tới khi có kết quả. */
  retrying?: boolean;
  /** "Để sau": thoát chỉ đường, về tấm địa điểm. */
  onSkip: () => void;
}

/** Thẻ nổi bo 20 (`.vt-card`). */
const CARD = { borderRadius: radius.panel } as const;
const WEB = Platform.OS === 'web';

const COPY: Record<DirectionsLocationKind, { title: string; text: (name: string) => string }> = {
  ask: {
    title: 'Bật vị trí để chỉ đường',
    text: (name) => `Frego cần vị trí hiện tại để vẽ đường tới ${name}. Vị trí chỉ dùng để tìm đường, không lưu đường đi.`,
  },
  denied: {
    title: 'Frego chưa có quyền vị trí',
    text: (name) =>
      WEB
        ? `Để chỉ đường tới ${name}, cho phép vị trí cho trang này trong cài đặt của trình duyệt rồi bấm Thử lại.`
        : `Để chỉ đường tới ${name}, bật vị trí cho Frego trong Cài đặt của máy rồi quay lại.`,
  },
  unavailable: {
    title: 'Chưa lấy được vị trí',
    text: (name) => `Bật dịch vụ vị trí của máy rồi thử lại để vẽ đường tới ${name}.`,
  },
};

/** 5k3 / 5k4: thẻ xin quyền vị trí để chỉ đường. Hiện vào 260 ms như 5f. */
export function DirectionsLocationCard({ name, kind, onEnable, onOpenSettings, onRetry, retrying = false, onSkip }: DirectionsLocationCardProps) {
  const copy = COPY[kind];
  return (
    <FadeIn duration={260}>
      <Card padding={20} gap={14} style={CARD}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {kind === 'ask' ? (
            <Object3D name="pin" size="row" tile="brand" />
          ) : (
            // Ô 48 nền xám, ghim gạch chéo `ink2`: chưa có vị trí.
            <View
              aria-hidden
              style={{ width: 48, height: 48, borderRadius: radius.chip, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="pinOff" size={iconSize.lg} color={colors.ink2} />
            </View>
          )}
          <T variant="sec" accessibilityRole="header" style={{ flex: 1, minWidth: 0 }}>
            {copy.title}
          </T>
        </View>
        <T variant="sub">{copy.text(name)}</T>
        <View style={{ gap: 4 }}>
          {kind === 'ask' ? (
            <Button label="Bật vị trí khi dùng app" size="md" onPress={onEnable} />
          ) : kind === 'unavailable' ? (
            <Button label="Thử lại" size="md" onPress={onRetry} loading={retrying} />
          ) : WEB ? (
            <Button label="Thử lại" size="md" onPress={onEnable} loading={retrying} />
          ) : (
            <Button label="Mở Cài đặt" size="md" onPress={onOpenSettings} />
          )}
          <Button label="Để sau" variant="text" size="sm" onPress={onSkip} />
        </View>
      </Card>
    </FadeIn>
  );
}
