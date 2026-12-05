// Khối "Ghé quán? Chụp ảnh nhận điểm" ở màn Báo giá (bảng V32-BaoGia).
// Chỉ chụp bằng máy ảnh (không chọn ảnh cũ), kèm vị trí lúc chụp; máy chủ kiểm vị trí ≤ 150 m, giờ chụp, ảnh trùng; Frego duyệt rồi mới cộng điểm.
import { useMutation, useQuery } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { formatTime } from '@frego/core';
import { Button, Chip, Icon, Object3D, StateView, T } from '@/components/ui';
import { refreshAll, useApi } from '@/lib/api';
import { colors, elevation, iconSize, radius, space } from '@/theme/tokens';

type Shot = { file: Blob | { uri: string }; uri: string; takenAt: string; lat: number; lng: number };

/** Vị trí hiện tại (nạp expo-location khi cần, như lib/pickup). */
async function currentPosition(): Promise<{ lat: number; lng: number }> {
  const Location = await import('expo-location');
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) throw new Error('Cần quyền vị trí để xác nhận bạn đang ở quán. Bật quyền vị trí cho Frego rồi thử lại.');
  const p = await Promise.race([
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    new Promise<never>((_, rej) => setTimeout(() => rej(new Error('Chưa lấy được vị trí. Ra chỗ thoáng hơn rồi thử lại.')), 12_000)),
  ]);
  return { lat: p.coords.latitude, lng: p.coords.longitude };
}

export function ShopPhotoCard({ tripId }: { tripId: string }) {
  const { svc } = useApi();
  const state = useQuery({ queryKey: ['shop-photo', tripId], queryFn: () => svc.getShopPhotoCard(tripId) });
  const [shot, setShot] = useState<Shot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useMutation({
    mutationFn: (s: Shot) => svc.submitShopPhoto(tripId, { file: s.file, takenAt: s.takenAt, lat: s.lat, lng: s.lng }),
    onSuccess: () => {
      setShot(null);
      state.refetch();
      refreshAll();
    },
    onError: (e) => setError(e instanceof Error && e.message ? e.message : 'Chưa gửi được ảnh. Thử lại sau giây lát.'),
  });

  const s = state.data;
  if (!s) return null; // Chuyến không dùng mã của quán tài trợ: không có khối này.

  const take = async () => {
    setError(null);
    setBusy(true);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) throw new Error('Cần quyền máy ảnh để chụp ảnh tại quán. Bật quyền máy ảnh cho Frego trong Cài đặt.');
      const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6, exif: false });
      if (res.canceled || !res.assets?.[0]) return;
      const a = res.assets[0];
      const pos = await currentPosition();
      setShot({ file: a.file ?? { uri: a.uri }, uri: a.uri, takenAt: new Date().toISOString(), ...pos });
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Chưa chụp được ảnh. Thử lại.');
    } finally {
      setBusy(false);
    }
  };

  const head = (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[3] }}>
      <Object3D name={s.category} size="row" tile="deal" />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <T variant="card" accessibilityRole="header">
          Ghé {s.shopName}? Chụp ảnh nhận điểm
        </T>
        <T variant="sub">Chụp mặt tiền hoặc món bạn gọi ngay tại quán. Frego kiểm tra vị trí và giờ chụp khớp quán rồi cộng điểm.</T>
      </View>
      <Chip text={`+${s.points}`} tone="brand" size="sm" />
    </View>
  );

  if (s.status !== 'none') {
    const msg =
      s.status === 'pending'
        ? `Đã nhận ảnh. ${s.points} điểm được cộng sau khi Frego kiểm tra (thường trong 24 giờ).`
        : s.status === 'approved'
          ? `Ảnh tại ${s.shopName} đã được duyệt, cộng ${s.points} điểm.`
          : `Ảnh chưa được duyệt${s.rejectReason ? `: ${s.rejectReason}` : ''}.`;
    const ok = s.status !== 'rejected';
    return (
      <View style={[elevation.e1, { padding: space[4], gap: space[3], borderRadius: radius.panel }]}>
        {head}
        {ok ? (
          <View role="status" style={{ paddingVertical: space[3], paddingHorizontal: 14, borderRadius: radius.row, backgroundColor: colors.goodBg, flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <Icon name="check" size={iconSize.md} color={colors.goodInk} strokeWidth={iconSize.stroke} />
            <T variant="sub" weight={600} color={colors.goodInk} style={{ flex: 1, minWidth: 0 }}>
              {msg}
            </T>
          </View>
        ) : (
          <StateView kind="error" message={msg} />
        )}
      </View>
    );
  }

  return (
    <View style={[elevation.e1, { padding: space[4], gap: space[3], borderRadius: radius.panel }]}>
      {head}
      {shot ? (
        <View style={{ gap: space[3] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
            <Image
              source={{ uri: shot.uri }}
              accessibilityLabel={`Ảnh vừa chụp tại ${s.shopName}`}
              style={{ width: 112, height: 72, borderRadius: radius.small, backgroundColor: colors.deal }}
            />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <T variant="card">Ảnh đã chụp</T>
              <T variant="sub">{`Chụp lúc ${formatTime(shot.takenAt)} · kèm vị trí`}</T>
            </View>
            <Button label="Chụp lại" variant="text" size="xs" block={false} onPress={take} disabled={busy || send.isPending} />
          </View>
          <Button label="Gửi ảnh" badge={`+${s.points} điểm`} size="md" loading={send.isPending} onPress={() => send.mutate(shot)} />
        </View>
      ) : (
        <Button label={busy ? 'Đang mở máy ảnh…' : 'Chụp ảnh tại quán'} icon="camera" variant="dashed" loading={busy} onPress={take} />
      )}
      {error ? <StateView kind="error" message={error} /> : null}
    </View>
  );
}
