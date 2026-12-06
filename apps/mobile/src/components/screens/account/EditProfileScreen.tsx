// V32-SuaThongTin · Thông tin của bạn (mở từ Tài khoản): ảnh, tên gọi, số điện thoại (chỉ đọc), ngày sinh, sở thích, loại xe.
// Lưu → quay lại Tài khoản. Dùng ở route `/sua-thong-tin` và đường dẫn cũ `/thong-tin?tu=tai-khoan`.
import { useQuery } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { brand, formatDate, type MeView, type VehicleClass } from '@frego/core';
import { BottomBar, Button, Field, ObjectNote, ScreenHeader, StateView, T } from '@/components/ui';
import { refreshAll, useApi } from '@/lib/api';
import { colors, space } from '@/theme/tokens';
import { AvatarPicker, AvatarSheet } from './AvatarPicker';
import { InterestChips, VehiclePrefTiles } from './ProfileChoices';
import { checkBirthday, maskBirthday, useAvatarPick } from './profile-form';

const back = () => (router.canGoBack() ? router.back() : router.replace('/tai-khoan'));

export function EditProfileScreen() {
  const { status, svc } = useApi();
  const me = useQuery({ queryKey: ['me'], queryFn: () => svc.getMe(), enabled: status === 'signedIn' });

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader variant="clear" title="Thông tin của bạn" backLabel="Quay lại Tài khoản" onBack={back} />
      {me.data ? (
        <EditForm me={me.data} />
      ) : (
        <View style={{ padding: space[4] }}>
          {me.isError ? (
            <StateView kind="error" message="Chưa tải được thông tin. Kiểm tra kết nối rồi thử lại." onRetry={() => me.refetch()} />
          ) : (
            <StateView kind="loading" label="Đang tải thông tin của bạn" />
          )}
        </View>
      )}
    </View>
  );
}

function EditForm({ me }: { me: MeView }) {
  const { svc } = useApi();
  const p = me.profile;
  const [avatar, setAvatar] = useState<string | null>(p.avatarUrl);
  const [name, setName] = useState(p.displayName);
  const [birthday, setBirthday] = useState(p.birthday ? formatDate(p.birthday) : '');
  const [interests, setInterests] = useState<string[]>(p.interests);
  const [vehicles, setVehicles] = useState<VehicleClass[]>(p.vehiclePrefs);
  const [birthdayError, setBirthdayError] = useState<string | null>(null);
  const [netError, setNetError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sheet, setSheet] = useState(false);
  const photo = useAvatarPick();

  const pick = async (source: 'camera' | 'library') => {
    setSheet(false);
    const uri = await photo.pick(source);
    if (uri) setAvatar(uri);
  };

  const save = async () => {
    if (saving) return;
    const b = checkBirthday(birthday);
    if (b.error !== undefined) {
      setBirthdayError(b.error);
      return;
    }
    setBirthdayError(null);
    setNetError(false);
    setSaving(true);
    try {
      await svc.updateProfile({
        displayName: name.trim() || p.displayName,
        birthday: b.iso,
        interests,
        vehiclePrefs: vehicles,
        avatarUrl: avatar,
      });
      refreshAll();
      back();
    } catch {
      setNetError(true);
    } finally {
      setSaving(false);
    }
  };

  const mail = () => Linking.openURL(`mailto:${brand.company.supportEmail}`).catch(() => {});

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: space[4], paddingBottom: space[6], gap: space[5] }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <T variant="sub" style={{ paddingHorizontal: 4 }}>
          Dùng để chọn voucher hợp với bạn hơn, như quà sinh nhật hay ưu đãi ở quán bạn thích. {brand.name} không gửi thông tin này cho nhãn
          hàng.
        </T>
        <AvatarPicker variant="edit" uri={avatar} name={name || p.displayName} onPick={() => setSheet(true)} busy={photo.picking || saving} />
        {photo.error ? <StateView kind="error" message={photo.error} /> : null}
        <Field
          label="Tên gọi"
          value={name}
          onChangeText={setName}
          editable={!saving}
          autoComplete="given-name"
          textContentType="givenName"
          autoCapitalize="words"
          maxLength={40}
        />
        <View style={{ gap: space[2] }}>
          <Field label="Số điện thoại" value={me.maskedPhone} readOnly tabular accessibilityHint="Chỉ đọc. Đăng nhập bằng số này." />
          <T variant="sub" style={{ paddingHorizontal: 4 }}>
            Đăng nhập bằng số này. Muốn đổi số, liên hệ{' '}
            <T
              variant="sub"
              weight={700}
              color={colors.primary}
              accessibilityRole="link"
              accessibilityHint="Mở ứng dụng email"
              onPress={mail}
              style={{ textDecorationLine: 'underline' }}
            >
              {brand.company.supportEmail}
            </T>
            .
          </T>
        </View>
        <View style={{ gap: space[2] }}>
          <Field
            label="Ngày sinh"
            value={birthday}
            editable={!saving}
            onChangeText={(t) => {
              setBirthday(maskBirthday(t));
              if (birthdayError) setBirthdayError(null);
            }}
            placeholder="dd/mm/yyyy"
            inputMode="numeric"
            keyboardType="number-pad"
            autoComplete="birthdate-full"
            textContentType="birthdate"
            maxLength={10}
            tabular
            trailingIcon="calendar"
            error={birthdayError ?? undefined}
          />
          {birthdayError ? null : <ObjectNote tone="card" object="gift" text={`${brand.name} gửi quà vào tuần sinh nhật của bạn.`} />}
        </View>
        <InterestChips value={interests} onChange={setInterests} disabled={saving} />
        <VehiclePrefTiles value={vehicles} onChange={setVehicles} disabled={saving} />
      </ScrollView>
      <BottomBar flat gap={8}>
        {netError ? <StateView kind="error" message="Chưa lưu được. Kiểm tra kết nối rồi thử lại." /> : null}
        <View style={{ gap: 4 }}>
          <Button
            label={saving ? 'Đang lưu…' : netError ? 'Thử lại' : 'Lưu'}
            icon={netError && !saving ? 'refresh' : undefined}
            iconPosition="start"
            onPress={save}
            loading={saving}
            disabled={photo.picking}
          />
          <Button label="Hủy" variant="text" size="sm" onPress={back} disabled={saving} />
        </View>
      </BottomBar>
      <AvatarSheet visible={sheet} onClose={() => setSheet(false)} onPick={pick} />
    </>
  );
}
