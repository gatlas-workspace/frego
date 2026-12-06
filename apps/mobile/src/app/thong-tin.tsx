// V32-ThongTin · Cho Frego biết thêm về bạn (luồng bắt đầu): ảnh, tên gọi, ngày sinh, sở thích, loại xe, mã giới thiệu.
// Không bắt buộc, có "Bỏ qua, điền sau". Xong → V32-QuyenRiengTu (chuyển tiếp `returnTo` nếu có, xem V32-QuaChaoMung).
// Đường dẫn cũ `/thong-tin?tu=tai-khoan` (sửa từ Tài khoản) nay là V32-SuaThongTin ở `/sua-thong-tin`; giữ để link cũ vẫn chạy.
import { useQuery } from '@tanstack/react-query';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, formatDate, POINTS_RULES, type MeView, type VehicleClass } from '@frego/core';
import { BottomBar, Button, Field, ObjectNote, StateView, T } from '@/components/ui';
import { AvatarPicker, AvatarSheet } from '@/components/screens/account/AvatarPicker';
import { EditProfileScreen } from '@/components/screens/account/EditProfileScreen';
import { InterestChips, VehiclePrefTiles } from '@/components/screens/account/ProfileChoices';
import { checkBirthday, maskBirthday, useAvatarPick } from '@/components/screens/account/profile-form';
import { safeReturnTo } from '@/components/screens/account/styles';
import { ReferralCodeInput, useReferralCheck } from '@/components/screens/account/ReferralCodeInput';
import { refreshAll, useApi } from '@/lib/api';
import { colors, layout, space } from '@/theme/tokens';

const TITLE = `Cho ${brand.name} biết thêm về bạn`;
/** Sang V32-QuyenRiengTu, giữ `returnTo` (đường dẫn quay về sau khi xong luồng bắt đầu). */
function useNext() {
  const params = useLocalSearchParams<{ returnTo?: string }>();
  const returnTo = safeReturnTo(params.returnTo);
  return () => router.push(returnTo ? { pathname: '/quyen-rieng-tu', params: { returnTo } } : '/quyen-rieng-tu');
}

export default function ThongTinScreen() {
  const { tu } = useLocalSearchParams<{ tu?: string }>();
  if (tu === 'tai-khoan') return <EditProfileScreen />;
  return <OnboardingProfile />;
}

function OnboardingProfile() {
  const insets = useSafeAreaInsets();
  const { status, svc } = useApi();
  const me = useQuery({ queryKey: ['me'], queryFn: () => svc.getMe(), enabled: status === 'signedIn' });
  const topPad = Math.max(insets.top + 12, layout.topInset);
  const next = useNext();

  if (status === 'signedOut') return <Redirect href="/chao-mung" />;

  if (me.data) return <ProfileForm me={me.data} topPad={topPad} />;
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ flex: 1, paddingTop: topPad, paddingHorizontal: layout.gutter, gap: space[6] }}>
        <T variant="display" accessibilityRole="header">
          {TITLE}
        </T>
        {me.isError ? (
          <StateView kind="error" message="Chưa tải được thông tin. Kiểm tra kết nối rồi thử lại." onRetry={() => me.refetch()} />
        ) : (
          <StateView kind="loading" label="Đang tải thông tin của bạn" />
        )}
      </View>
      <BottomBar flat gap={4}>
        <Button label="Bỏ qua, điền sau" variant="text" size="sm" onPress={next} />
      </BottomBar>
    </View>
  );
}

function ProfileForm({ me, topPad }: { me: MeView; topPad: number }) {
  const { svc } = useApi();
  const next = useNext();
  const p = me.profile;
  const [avatar, setAvatar] = useState<string | null>(p.avatarUrl);
  const [name, setName] = useState(p.displayName);
  const [birthday, setBirthday] = useState(p.birthday ? formatDate(p.birthday) : '');
  const [interests, setInterests] = useState<string[]>(p.interests);
  const [vehicles, setVehicles] = useState<VehicleClass[]>(p.vehiclePrefs);
  const [birthdayError, setBirthdayError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sheet, setSheet] = useState(false);
  const photo = useAvatarPick();
  // Mã giới thiệu: chỉ hiện khi tài khoản còn nhập được (mới tạo, trong 7 ngày, chưa nhập).
  const [refCode, setRefCode] = useState('');
  const refCheck = useReferralCheck(refCode);
  const referral = useQuery({ queryKey: ['referral'], queryFn: () => svc.getReferral() });
  const canEnterReferral = !!referral.data?.canEnter;
  /** Áp dụng mã nếu hợp lệ; lỗi mã không chặn bước đăng ký (vẫn nhập lại được ở Giới thiệu bạn bè trong 7 ngày). */
  const applyReferral = async () => {
    if (!canEnterReferral || refCheck.state !== 'ok') return;
    await svc.applyReferralCode(refCode).catch(() => null);
  };

  const pick = async (source: 'camera' | 'library') => {
    setSheet(false);
    const uri = await photo.pick(source);
    if (!uri) return;
    setAvatar(uri);
    try {
      await svc.updateProfile({ avatarUrl: uri });
      refreshAll();
    } catch {
      photo.setError('Chưa thêm được ảnh. Thử lại sau ít phút.');
    }
  };

  const save = async () => {
    if (saving) return;
    const b = checkBirthday(birthday);
    if (b.error !== undefined) {
      setBirthdayError(b.error);
      return;
    }
    setBirthdayError(null);
    setSaveError(null);
    setSaving(true);
    try {
      await svc.updateProfile({
        displayName: name.trim() || p.displayName,
        birthday: b.iso,
        interests,
        vehiclePrefs: vehicles,
        avatarUrl: avatar,
      });
      await applyReferral();
      refreshAll();
      next();
    } catch {
      setSaveError('Chưa lưu được. Kiểm tra kết nối rồi thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const pickError = photo.error ?? saveError;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: topPad, paddingHorizontal: layout.gutter, paddingBottom: space[7], gap: space[6] }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: space[2] }}>
          <T variant="display" accessibilityRole="header">
            {TITLE}
          </T>
          <T variant="body" color={colors.ink2}>
            Để chọn voucher hợp với bạn hơn, như quà sinh nhật hay ưu đãi ở quán bạn thích. {brand.name} không gửi thông tin này cho
            nhãn hàng.
          </T>
        </View>
        <AvatarPicker uri={avatar} name={name || p.displayName} onPick={() => setSheet(true)} busy={photo.picking} />
        <Field
          label="Tên gọi"
          value={name}
          onChangeText={setName}
          autoComplete="given-name"
          textContentType="givenName"
          autoCapitalize="words"
          returnKeyType="next"
          maxLength={40}
        />
        <View style={{ gap: space[2] }}>
          <Field
            label="Ngày sinh"
            value={birthday}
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
          {birthdayError ? null : <ObjectNote object="gift" text={`${brand.name} gửi quà vào tuần sinh nhật của bạn.`} />}
        </View>
        <InterestChips value={interests} onChange={setInterests} />
        <VehiclePrefTiles value={vehicles} onChange={setVehicles} />
        {canEnterReferral ? (
          <ReferralCodeInput
            value={refCode}
            onChange={setRefCode}
            check={refCheck}
            notFoundTail={`hoặc nhập sau ở Giới thiệu bạn bè trong ${POINTS_RULES.referral.enterDays} ngày đầu`}
            hint={`Bạn bè gửi mã cho bạn? Nhập để nhận ${referral.data?.rewardReferee ?? 100} điểm sau khi báo giá thật chuyến đầu tiên.`}
          />
        ) : null}
        {pickError ? <StateView kind="error" message={pickError} /> : null}
      </ScrollView>
      <BottomBar flat gap={4}>
        <Button label="Lưu và tiếp tục" onPress={save} loading={saving} disabled={photo.picking} />
        <Button label="Bỏ qua, điền sau" variant="text" size="sm" onPress={() => applyReferral().finally(next)} disabled={saving} />
      </BottomBar>
      <AvatarSheet layout="cards" visible={sheet} onClose={() => setSheet(false)} onPick={pick} />
    </View>
  );
}
