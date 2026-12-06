/**
 * 5e · Bản đồ khám phá (V32-KhamPhaHanhTrinh): bản đồ ô đã mở (chỉ xem), số ô đã mở, công tắc "Hiện tên tôi khi thích
 * địa điểm", chế độ ghi (Tắt / Khi mở app), xóa dữ liệu khám phá (hộp xác nhận `alertdialog`).
 * Ô chỉ lưu trên máy (`cellStore`); xóa là xóa thật trên máy, không khôi phục.
 * Ẩn so với bảng (chưa có dữ liệu thật, xem báo cáo đợt 4): "khu đã đến", "ô tuần này", khối "Theo khu",
 * lựa chọn "Cả khi chạy nền" (không xin quyền vị trí nền).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { cellCenter, formatNumber, parseCellId, type ExploreSettings, type LatLng } from '@frego/core';
import { Button, Hero, Icon, ListCard, ListRow, Object3D, Sheet, T, Tabs, Toast, useToast } from '@/components/ui';
import { cellStore, useOpenedCells } from '@/components/explore/cellStore';
import { ExploreHeader } from '@/components/explore/ExploreHeader';
import { ExploreMap } from '@/components/explore/ExploreMap';
import { ExploreNavBar } from '@/components/explore/ExploreNavBar';
import { EXPLORE_QK, Q1_CENTER, useExplore } from '@/components/explore/useExplore';
import { useExploreLocation } from '@/components/explore/useExploreLocation';
import { colors, elevation, iconSize, radius } from '@/theme/tokens';

type Mode = 'off' | 'open';
const MODES = [
  { key: 'off', label: 'Tắt' },
  { key: 'open', label: 'Khi mở app' },
] as const;
const MODE_TEXT: Record<Mode, string> = {
  off: 'Không ghi thêm ô mới. Các ô đã mở vẫn giữ cho tới khi bạn xóa.',
  open: 'Chỉ ghi khi bạn đang mở Frego. Không cần quyền vị trí chạy nền.',
};

const noop = () => {};

export default function ExploreJourneyScreen() {
  const ex = useExplore();
  const qc = useQueryClient();
  const toast = useToast();
  const opened = useOpenedCells();
  const { me } = useExploreLocation(false);
  const [ask, setAsk] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const settings = useQuery({ queryKey: [EXPLORE_QK, 'settings'], queryFn: () => ex.settings() });
  const masked = useQuery({ queryKey: [EXPLORE_QK, 'maskedName'], queryFn: () => ex.myMaskedName() });
  const update = useMutation({
    mutationFn: (patch: Partial<ExploreSettings>) => ex.updateSettings(patch),
    onSuccess: (next) => qc.setQueryData([EXPLORE_QK, 'settings'], next),
    onError: () => toast.show('Chưa lưu được cài đặt. Kiểm tra kết nối rồi thử lại.'),
    onSettled: () => qc.invalidateQueries({ queryKey: [EXPLORE_QK] }),
  });

  // Tâm bản đồ: vị trí của bạn, không có thì ô đã mở gần nhất trong danh sách, không nữa thì trung tâm Quận 1.
  const center: LatLng = useMemo(() => {
    if (me) return me;
    const last = [...opened].pop();
    const c = last ? parseCellId(last) : null;
    return c ? cellCenter(c) : Q1_CENTER;
  }, [me, opened]);

  const s = settings.data;
  const pending = update.isPending ? update.variables : undefined;
  const publicLikes = pending?.publicLikes ?? s?.publicLikes ?? false;
  const mode: Mode = (pending?.tracking ?? s?.tracking) ? 'open' : 'off';
  const cells = opened.size;
  const name = masked.data || 'tên đã che';

  const doDelete = async () => {
    setDeleting(true);
    try {
      await cellStore.clear();
      setAsk(false);
      toast.show('Đã xóa dữ liệu khám phá');
    } catch {
      toast.show('Chưa xóa được. Thử lại sau giây lát.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ExploreHeader title="Bản đồ khám phá" backLabel="Quay lại bản đồ" onBack={() => router.dismissTo('/kham-pha')} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 28, gap: 20 }}>
        {/* HT-BẢN ĐỒ: chỉ xem; ô trong là ô đã đi qua */}
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Bản đồ khám phá: ${formatNumber(cells)} ô đã mở quanh ${me ? 'vị trí của bạn' : 'khu này'}`}
          style={{ ...elevation.e1, height: 260, borderRadius: radius.panel, overflow: 'hidden', backgroundColor: colors.mapBg }}
        >
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ flex: 1 }}>
            <ExploreMap
              key={`${center.lat.toFixed(4)},${center.lng.toFixed(4)}`}
              initialCenter={center}
              initialZoom={15}
              me={me}
              ringRadiusM={0}
              pins={[]}
              selected={null}
              onSelect={noop}
              fog={opened}
              interactive={false}
            />
          </View>
          <View
            style={{
              ...elevation.e1,
              position: 'absolute',
              left: 10,
              bottom: 10,
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Icon name="hexagon" size={iconSize.sm} color={colors.primary} />
            <T variant="label">Ô trong là nơi bạn đã đi qua</T>
          </View>
        </View>

        {/* HT-HERO: số ô đã mở (mini "khu đã đến", "ô tuần này" ẩn: chưa có dữ liệu) */}
        <Hero valueText={formatNumber(cells)} unit="ô đã mở" object="compass" live />

        <View style={{ gap: 10 }}>
          <T variant="sec" accessibilityRole="header" style={{ paddingTop: 4, paddingHorizontal: 4 }}>
            Khi thích địa điểm
          </T>
          <ListCard>
            <ListRow
              lead="none"
              title="Hiện tên tôi khi thích địa điểm"
              sub={`Người khác thấy bạn là “${name}” trong danh sách người thích. Tắt thì bạn chỉ được đếm vào tổng.`}
              subWrap
              trail="toggle"
              checked={publicLikes}
              disabled={!s}
              onPress={() => update.mutate({ publicLikes: !publicLikes })}
            />
          </ListCard>
        </View>

        <View style={{ gap: 10 }}>
          <T variant="sec" accessibilityRole="header" style={{ paddingTop: 4, paddingHorizontal: 4 }}>
            Ghi đường khám phá
          </T>
          <Tabs
            items={MODES}
            value={mode}
            onChange={(k) => k !== mode && update.mutate({ tracking: k === 'open' })}
            accessibilityLabel="Ghi đường khám phá"
            role="radio"
          />
          <T variant="sub" accessibilityLiveRegion="polite" aria-live="polite" style={{ paddingHorizontal: 4 }}>
            {MODE_TEXT[mode]}
          </T>
          <View style={{ ...elevation.e0, borderRadius: radius.row, paddingVertical: 12, paddingLeft: 12, paddingRight: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <Object3D name="lock" size="row" tile="brand" />
            <T variant="sub" style={{ flex: 1 }}>
              Frego chỉ lưu{' '}
              <T variant="sub" weight={700} color={colors.ink}>
                các ô khoảng 150 m
              </T>{' '}
              bạn đã đi qua, không lưu đường đi hay giờ giấc, và chỉ lưu trên máy của bạn. Không ai khác thấy bản đồ này.
            </T>
          </View>
          <Button
            label="Xóa dữ liệu khám phá"
            variant="surfaceDanger"
            size="md"
            icon="trashBin"
            disabled={cells === 0}
            accessibilityHint="Mở hộp xác nhận"
            onPress={() => setAsk(true)}
          />
        </View>
      </ScrollView>
      <Toast {...toast.props} />
      <ExploreNavBar />

      <Sheet
        kind="dialog"
        alert
        visible={ask}
        onClose={() => setAsk(false)}
        closeLabel="Đóng"
        dismissOnScrim={!deleting}
        title="Xóa dữ liệu khám phá?"
        gap={12}
        footer={
          <View style={{ gap: 8 }}>
            <Button label="Xóa" variant="danger" loading={deleting} onPress={doDelete} />
            <Button label="Giữ lại" variant="secondary" disabled={deleting} onPress={() => setAsk(false)} />
          </View>
        }
      >
        <T color={colors.ink2}>{`Xóa ${formatNumber(cells)} ô đã mở trên máy này. Không khôi phục được. Nơi bạn thích và lượt đến từ chuyến đặt qua Frego vẫn giữ.`}</T>
      </Sheet>
    </View>
  );
}
