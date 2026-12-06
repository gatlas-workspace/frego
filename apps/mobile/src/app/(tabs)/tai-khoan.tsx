// V32-TaiKhoan · Tài khoản (đã đăng nhập) và V32-TaiKhoanKhach (khách): hồ sơ, điểm, tiết kiệm, giới thiệu, các mục, liên hệ.
import { useQuery } from '@tanstack/react-query';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, RefreshControl, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, MEETUP_REMIND_MARKS, POINTS_RULES, type IconName, type MeView } from '@frego/core';
import { Avatar, Button, Hero, Icon, InfoNote, ListCard, ListRow, Object3D, Price, Sheet, StateView, T } from '@/components/ui';
import { ContactSection } from '@/components/screens/account/ContactSection';
import { GuestAccount } from '@/components/screens/account/GuestAccount';
import { TERMS_URL, openUrl } from '@/components/screens/account/links';
import { panel } from '@/components/screens/account/styles';
import { usePullRefresh } from '@/components/screens/account/usePullRefresh';
import { useMeetupCalendar } from '@/components/screens/meetup/useMeetupDevice';
import { useReminderPrefs } from '@/components/screens/meetup/useReminderPrefs';
import { useApi } from '@/lib/api';
import { colors, layout, price, radius, space } from '@/theme/tokens';

interface MenuRow {
  icon: IconName;
  title: string;
  sub?: string;
  deal?: boolean;
  href: Href;
}

function menuRows(me: MeView): MenuRow[] {
  return [
    { icon: 'user', title: 'Thông tin của bạn', sub: 'Tên, ảnh, ngày sinh, sở thích', href: '/sua-thong-tin' },
    {
      icon: 'clock',
      title: 'Lịch sử so giá',
      sub: me.pendingReports > 0 ? `${me.pendingReports} chuyến chưa báo giá` : 'Không có chuyến chờ báo giá',
      deal: me.pendingReports > 0,
      href: '/lich-su',
    },
    { icon: 'ticket', title: 'Ví voucher', sub: me.usableVouchers > 0 ? `${me.usableVouchers} mã dùng được` : 'Chưa có mã dùng được', href: '/vi' },
    { icon: 'link', title: 'Liên kết ví, thẻ, ứng dụng', sub: me.linkedLine, href: '/lien-ket' },
    {
      icon: 'bell',
      title: 'Cài đặt thông báo',
      sub: me.notifOnCount > 0 ? `${me.notifOnCount} loại tin đang bật` : 'Đang tắt mọi loại tin',
      href: '/cai-dat-thong-bao',
    },
  ];
}

/** Hàng sau "Lịch hẹn và nhắc" (V32-TaiKhoan, FLOW5J_LICH mục D). */
function menuRowsAfterCalendar(me: MeView): MenuRow[] {
  return [
    {
      icon: 'shield',
      title: 'Quyền dữ liệu',
      sub: `${me.locationOn ? 'Vị trí đang bật' : 'Vị trí đang tắt'}${me.exploreTracking ? ' · ghi khám phá khi mở app' : ''}`,
      href: '/quyen-du-lieu',
    },
  ];
}

/**
 * Hàng "Lịch hẹn và nhắc" (V32-TaiKhoan, FLOW5J_LICH mục D): dòng phụ "Tự thêm · nhắc trước 30 phút, 1 ngày".
 * "Tự thêm" chỉ ghi khi công tắc "Tự thêm vào lịch" đang bật thật (có quyền Lịch, `useMeetupCalendar().on`); tắt thì chỉ
 * ghi phần nhắc. Mốc nhắc đọc từ cài đặt đã lưu trên máy (`useReminderPrefs`, cùng nguồn với V32-LichHen). Tab Tài khoản
 * không bị gỡ khi rời đi, nên đọc lại cài đặt nhắc mỗi lần quay về; trạng thái lịch dùng chung bộ nhớ đệm với V32-LichHen.
 */
function CalendarRow() {
  const { prefs, loaded, reload } = useReminderPrefs();
  const cal = useMeetupCalendar();
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );
  const marks = MEETUP_REMIND_MARKS.filter((m) => prefs.marks.includes(m.key)).map((m) => m.label);
  const remind = marks.length ? `nhắc trước ${marks.join(', ')}` : 'không nhắc trước giờ hẹn';
  const sub = cal.on ? `Tự thêm · ${remind}` : remind.charAt(0).toUpperCase() + remind.slice(1);
  // Chưa đọc xong cài đặt trên máy thì giữ chỗ dòng phụ (không nháy mốc mặc định rồi mới đổi sang mốc đã lưu).
  const ready = loaded && !cal.loading;
  return (
    <ListRow icon="calendar" leadTone="neu" title="Lịch hẹn và nhắc" sub={ready ? sub : ' '} trail="chev" onPress={() => router.push('/lich-hen')} />
  );
}

export default function TaiKhoanScreen() {
  const insets = useSafeAreaInsets();
  const { status, guest, svc, signOut } = useApi();
  const me = useQuery({ queryKey: ['me'], queryFn: () => svc.getMe(), enabled: status === 'signedIn' });
  const pull = usePullRefresh(me.refetch);
  const [signingOut, setSigningOut] = useState(false);
  const [confirm, setConfirm] = useState<'logout' | 'delete' | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [exportNote, setExportNote] = useState<string | null>(null);
  // Đóng hộp sau cú bấm (trình duyệt còn gửi "click" xuống phần tử nằm dưới nếu hộp biến mất ngay khi nhả tay).
  const closeConfirm = () => setTimeout(() => setConfirm(null), 80);

  const logout = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/chao-mung');
    } finally {
      setSigningOut(false);
    }
  };

  const removeAccount = async () => {
    setDeleting(true);
    setActionError(null);
    try {
      await svc.deleteMyAccount();
      await signOut();
      router.replace('/chao-mung');
    } catch (e) {
      setActionError(e instanceof Error && e.message ? e.message : 'Chưa xóa được tài khoản. Thử lại sau ít phút.');
    } finally {
      setDeleting(false);
    }
  };

  /** Tải dữ liệu của tôi: web tải tệp JSON, điện thoại mở bảng Chia sẻ (lưu vào Tệp, gửi email…). */
  const exportData = async () => {
    setExportNote(null);
    try {
      const json = await svc.exportMyData();
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'frego-du-lieu-cua-toi.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setExportNote('Đã tải tệp frego-du-lieu-cua-toi.json. Trình duyệt trong Zalo/Facebook có thể chặn tải tệp: mở bằng Chrome hoặc Safari nếu không thấy tệp.');
      } else {
        await Share.share({ title: `Dữ liệu ${brand.name} của tôi`, message: json });
      }
    } catch {
      setExportNote('Chưa tải được dữ liệu. Thử lại sau ít phút.');
    }
  };

  const data = me.data;
  const name = data?.profile.displayName || 'Bạn';
  // Chưa dùng mã nào thì không ghi "nhờ 0 voucher" (cùng câu khối trống tab Đã dùng, V32-ViTrong).
  const savedSub = data ? (data.profile.savedCount > 0 ? data.savedSub : 'Chưa dùng mã nào') : '';
  const menuRow = (r: MenuRow) => (
    <ListRow
      key={r.title}
      icon={r.icon}
      leadTone="neu"
      title={r.title}
      sub={r.sub}
      subTone={r.deal ? 'deal' : 'muted'}
      trail="chev"
      onPress={() => router.push(r.href)}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: Math.max(insets.top + 8, layout.headerTop + 4), paddingHorizontal: space[4], paddingBottom: 24, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl {...pull} tintColor={colors.primary} />}
      >
        <T variant="tab" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
          Tài khoản
        </T>

        {guest ? (
          // V32-TaiKhoanKhach: không có nút "Thoát chế độ khách" (bảng không có) → bỏ khỏi màn.
          <GuestAccount locationOn={data?.locationOn} />
        ) : data ? (
          <>
            <View
              accessible
              accessibilityLabel={`Hồ sơ: ${name}, ${data.maskedPhone}`}
              style={[panel, { padding: space[4], flexDirection: 'row', alignItems: 'center', gap: 14 }]}
            >
              <Avatar size={56} name={name} initials={data.initials} source={data.profile.avatarUrl ? { uri: data.profile.avatarUrl } : undefined} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <T variant="sec" numberOfLines={1}>
                  {name}
                </T>
                <T variant="sub" tabular>
                  {data.maskedPhone}
                </T>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Hero
                onPress={() => router.push('/diem-thuong')}
                accessibilityRole="link"
                accessibilityLabel={`Điểm thưởng ${data.pointsText}. Đổi voucher`}
                padded={false}
                style={{ flex: 1, minWidth: 0 }}
                contentStyle={{ minHeight: 124, paddingVertical: 14, paddingHorizontal: 16, gap: 2 }}
              >
                <T variant="label" color={colors.onHero}>
                  Điểm thưởng
                </T>
                <T size={price.mid.fontSize} lineHeight={price.mid.lineHeight} weight={800} color={colors.white} tabular numberOfLines={1}>
                  {data.pointsText}
                </T>
                <View style={{ marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <T variant="meta" weight={700} color={colors.white}>
                    Đổi voucher
                  </T>
                  <Icon name="chev" size={16} color={colors.white} />
                </View>
                {/* Đồng xu 40 nổi góc trên phải, vẽ sau chữ để nằm trên cùng như bảng. */}
                <View pointerEvents="none" style={{ position: 'absolute', top: 10, right: 10 }}>
                  <Object3D name="coins" size="row" />
                </View>
              </Hero>
              <View
                accessible
                accessibilityLabel={`Đã tiết kiệm ${data.savedText}, ${savedSub}`}
                style={[panel, { flex: 1, minWidth: 0, minHeight: 124, paddingVertical: 14, paddingHorizontal: 16, gap: 2 }]}
              >
                <T variant="label" color={colors.muted}>
                  Đã tiết kiệm
                </T>
                <Price amount={data.profile.savedAmount} size="mid" color={colors.dealInk} />
                <T variant="sub" color={colors.muted} style={{ marginTop: 'auto' }}>
                  {savedSub}
                </T>
              </View>
            </View>

            <ListCard tone="e0">
              <ListRow
                leading={<Object3D name="gift" size="row" tile="deal" />}
                title="Giới thiệu bạn bè"
                sub={`Bạn +${POINTS_RULES.referral.referrer} điểm, bạn bè +${POINTS_RULES.referral.referee} điểm`}
                trail="chev"
                onPress={() => router.push('/gioi-thieu')}
                style={{ minHeight: 72 }}
              />
            </ListCard>

            <ListCard divider="full" accessibilityLabel="Mục tài khoản" tone="e0">
              {menuRows(data).map(menuRow)}
              <CalendarRow />
              {menuRowsAfterCalendar(data).map(menuRow)}
              <ListRow
                icon="receipt"
                leadTone="neu"
                title="Điều khoản và chính sách"
                sub={`${brand.web.domain}/dieu-khoan`}
                trail="external"
                accessibilityLabel={`Điều khoản và chính sách, mở trang web ${brand.web.domain}`}
                onPress={() => openUrl(TERMS_URL)}
              />
            </ListCard>

            <ContactSection />

            <View style={{ gap: 4 }}>
              <Button label="Đăng xuất" variant="surface" onPress={() => setConfirm('logout')} disabled={signingOut} />
              <View style={{ flexDirection: 'row', gap: space[2] }}>
                <Button label="Tải dữ liệu của tôi" variant="text" size="sm" icon="download" onPress={exportData} style={{ flex: 1 }} />
                <Button label="Xóa tài khoản" variant="textNeutral" size="sm" onPress={() => setConfirm('delete')} style={{ flex: 1 }} />
              </View>
              <View accessibilityLiveRegion="polite">
                {exportNote ? <InfoNote icon="info" text={exportNote} style={{ marginTop: 4 }} /> : null}
              </View>
            </View>
          </>
        ) : me.isError ? (
          <StateView kind="error" message="Chưa tải được tài khoản. Kiểm tra kết nối rồi thử lại." onRetry={() => me.refetch()} />
        ) : (
          <StateView kind="loading" label="Đang tải tài khoản" />
        )}

        {/* V32-TaiKhoanKhach kết thúc ở khối Liên hệ, không có dòng phiên bản (chỉ V32-TaiKhoan có). */}
        {guest ? null : (
          <T variant="sub" color={colors.muted} align="center" style={{ paddingHorizontal: 12 }}>
            {brand.name} {brand.appVersion} · {brand.independenceNote}
          </T>
        )}
      </ScrollView>

      <Sheet
        kind="dialog"
        visible={confirm === 'logout'}
        onClose={closeConfirm}
        closeLabel="Đóng"
        alert
        title={`Đăng xuất khỏi ${brand.name}?`}
        footer={
          <View style={{ gap: space[2] }}>
            <Button label="Đăng xuất" onPress={logout} loading={signingOut} />
            <Button label="Ở lại" variant="secondary" onPress={closeConfirm} disabled={signingOut} />
          </View>
        }
      >
        <T variant="body" color={colors.ink2}>
          Voucher, điểm và lịch sử vẫn được giữ. Đăng nhập lại bằng số điện thoại này để dùng tiếp.
        </T>
      </Sheet>

      <Sheet
        kind="dialog"
        visible={confirm === 'delete'}
        onClose={() => !deleting && closeConfirm()}
        dismissOnScrim={!deleting}
        alert
        title="Xóa tài khoản vĩnh viễn?"
        footer={
          <View style={{ gap: space[2] }}>
            <Button label="Xóa vĩnh viễn" variant="danger" onPress={removeAccount} loading={deleting} />
            <Button label="Giữ tài khoản" variant="secondary" onPress={closeConfirm} disabled={deleting} />
          </View>
        }
      >
        <T variant="body" color={colors.ink2}>
          {brand.name} sẽ xóa và{' '}
          <T variant="body" weight={700}>
            không khôi phục được
          </T>
          :
        </T>
        <View role="list" style={{ paddingVertical: 4, paddingHorizontal: 14, borderRadius: radius.row, backgroundColor: colors.bg }}>
          {[
            'Hồ sơ của bạn',
            data ? (
              <>
                <T variant="body" weight={700}>
                  {data.pointsText}
                </T>{' '}
                điểm thưởng
              </>
            ) : (
              'Điểm thưởng'
            ),
            'Voucher trong Ví',
            'Lịch sử so giá',
            'Mọi liên kết ví, thẻ, ứng dụng',
          ].map((item, i) => (
            <View
              key={i}
              role="listitem"
              style={[{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10 }, i > 0 ? { borderTopWidth: 1, borderTopColor: colors.line } : null]}
            >
              <View aria-hidden style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.errInk }} />
              <T variant="body" style={{ flex: 1, minWidth: 0 }}>
                {item}
              </T>
            </View>
          ))}
        </View>
        <T variant="sub" color={colors.muted}>
          Muốn giữ bản sao, bấm "Tải dữ liệu của tôi" trước.
        </T>
        {actionError ? <StateView kind="error" message={actionError} /> : null}
      </Sheet>
    </View>
  );
}
