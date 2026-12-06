/**
 * Bảng thành phần v3.2 (dev): mọi thành phần UI ở mọi biến thể và trạng thái, xếp theo bảng V32-ThanhPhan
 * (thang chữ, giá và mã, nút, trạng thái chọn, chip, trạng thái chờ/trống/lỗi, thẻ vé, icon, chuyển động)
 * và V32-ThanhDieuHuong (NavBar 5 ô). Thêm các nhóm 0b–0f: ô nhập, hero, vật 3D, danh sách, toast, tấm trượt.
 * Cuối trang là các thành phần v3 còn dùng ở màn cũ. Dùng để chụp ảnh đối chiếu canvas (390×844, 320×568).
 *
 * Chỉ dựng từ thành phần thư viện; file này chỉ có khung trình bày (mục, chú thích) và dữ liệu mẫu.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  PLACE_GROUPS,
  PLACE_TYPES,
  formatDiscount,
  formatVnd,
  formatVndApprox,
  formatVndApproxLabel,
  formatVndRange,
  type AttachItemView,
  type DealView,
  type NotificationView,
  type Object3DUiKey,
  type PriceRow,
  type PublicCodeCardView,
  type VehicleClass,
  type WalletGiftView,
} from '@frego/core';
import {
  Avatar,
  AvatarStack,
  BackButton,
  Banner,
  BottomBar,
  BrandLogo,
  Button,
  Card,
  CheckRow,
  Chip,
  Code,
  CodeCard,
  DealRow,
  Field,
  FilterChip,
  Halo,
  Hero,
  HeroChip,
  Icon,
  IconButton,
  InfoNote,
  ListCard,
  ListRow,
  MapRoute,
  MonoLogo,
  NavBar,
  NotifItem,
  OBJECT3D_SIZE,
  Object3D,
  ObjectNote,
  Price,
  PriceRowCard,
  PushNotif,
  RadioMark,
  ScreenHeader,
  SearchField,
  SectionTitle,
  Selectable,
  Sheet,
  Shortcut,
  Skeleton,
  StateView,
  T,
  Tabs,
  TextLink,
  Ticket,
  Toast,
  Toggle,
  VEHICLE_TAB_SIZE,
  Vehicle3D,
  VehicleTile,
  VoucherTicket,
  Wordmark,
  useLoadingGate,
  useToast,
  type NavKey,
  type Object3DSize,
  type VehicleBrand,
} from '@/components/ui';
import { PointsHero } from '@/components/screens/wallet/PointsHero';
import { VoucherHero } from '@/components/screens/wallet/VoucherHero';
import { Celebrate, FadeIn, Pop, PressScale, PriceSwap, Shake, useReducedMotion } from '@/components/motion';
import { usePush } from '@/lib/push';
import { colors, elevation, iconSize, layout, radius, space } from '@/theme/tokens';

/* ───────────────────────── Khung trình bày (không phải thành phần) ───────────────────────── */

/** Một mục của bảng (`.tp-sec`): tiêu đề t-sec, chú thích t-sub, nội dung trong thẻ `.e1` hoặc để trần. */
function Section({ title, sub, children, bare }: { title: string; sub?: string; children: ReactNode; bare?: boolean }) {
  return (
    <View style={{ gap: space[2] }}>
      <View>
        <T variant="sec" accessibilityRole="header">
          {title}
        </T>
        {sub ? <T variant="sub">{sub}</T> : null}
      </View>
      {bare ? (
        <View style={{ gap: space[3] }}>{children}</View>
      ) : (
        <View style={[elevation.e1, { borderRadius: radius.panel, padding: space[4], gap: space[3] }]}>{children}</View>
      )}
    </View>
  );
}

/** Tiêu đề nhóm nhỏ trong một mục. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: space[2] }}>
      <T variant="card">{title}</T>
      {children}
    </View>
  );
}

/** Chú thích `.tp-cap` (12/16/600 `muted`); phần `ask` là chữ cam "Cần duyệt". */
function Caption({ children, ask }: { children: string; ask?: string }) {
  return (
    <T variant="label" color={colors.muted}>
      {children}
      {ask ? (
        <T variant="label" weight={700} color={colors.dealInk}>
          {ask}
        </T>
      ) : null}
    </T>
  );
}

/** Hàng mẫu + khoá bên phải (`.tp-ty`): mẫu bên trái, tên lớp và thông số căn phải. */
function KeyRow({ k, spec, children }: { k: string; spec: string; children: ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: space[3],
        paddingVertical: 3,
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
      }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
      <View style={{ flexShrink: 0, maxWidth: '45%', alignItems: 'flex-end' }}>
        <T variant="label" weight={700} color={colors.ink2} align="right">
          {k}
        </T>
        <T variant="label" color={colors.muted} align="right">
          {spec}
        </T>
      </View>
    </View>
  );
}

function Row({ children, gap = space[2], align = 'center' }: { children: ReactNode; gap?: number; align?: 'center' | 'flex-start' }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: align, gap }}>{children}</View>;
}

/** Ô của lưới mẫu (`.tp-cell`): mẫu + chú thích dưới. */
function Cell({
  caption,
  ask,
  children,
  width = 96,
  fixed,
}: {
  caption: string;
  ask?: string;
  children: ReactNode;
  width?: number;
  /** Rộng cố định (chú thích tự xuống dòng) thay vì rộng tối thiểu. */
  fixed?: boolean;
}) {
  return (
    <View style={[{ gap: 6, alignItems: 'flex-start' }, fixed ? { width } : { minWidth: width }]}>
      {children}
      <Caption ask={ask}>{caption}</Caption>
    </View>
  );
}

const noop = () => {};

/* ───────────────────────── Dữ liệu mẫu ───────────────────────── */

const TYPE_ROWS = [
  { v: 'hero', text: 'Đi đâu đây?', k: '.t-hero', spec: '36/46 · 800 · −0.02em' },
  { v: 'display', text: 'Quà chào mừng', k: '.t-display', spec: '30/38 · 800 · −0.02em' },
  { v: 'tab', text: 'Ví voucher', k: '.t-tab', spec: '26/34 · 800 · −0.018em' },
  { v: 'screen', text: 'Điểm đón ở Hồ Con Rùa – Quận 3, Thủ Đức', k: '.t-screen', spec: '20/28 · 700 · −0.015em' },
  { v: 'sec', text: 'Quán tài trợ gần đây', k: '.t-sec', spec: '18/24 · 700 · −0.01em' },
  { v: 'card', text: 'Cà phê Mây, Lê Thánh Tôn', k: '.t-card', spec: '15/22 · 700 · 0' },
  { v: 'body', text: 'Giá thấy là giá sau giảm.', k: '.t-body', spec: '15/22 · 400' },
  { v: 'meta', text: 'Đón sau 3 phút, 450 m', k: '.t-meta · mới', spec: '14/20 · 600' },
  { v: 'sub', text: 'Hạn dùng 27/12/2026', k: '.t-sub', spec: '13/20 · 400' },
  { v: 'label', text: 'Còn 3 ngày', k: '.t-label', spec: '12/16 · 600 · +0.01em' },
] as const;

const KINDS: { key: VehicleClass; label: string }[] = [
  { key: 'bike', label: 'Xe máy' },
  { key: 'car4', label: 'Ô tô 4 chỗ' },
  { key: 'car7', label: 'Ô tô 7 chỗ' },
];

const BRANDS = [
  { key: 'be', name: 'Be', sub: 'FREGO20', approx: 7000, off: 20000 },
  { key: 'grab', name: 'Grab', sub: 'Quán bún Ngõ Nhỏ', approx: 9000, off: 15000 },
] as const;

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'deal', label: 'Quán tặng' },
  { key: 'brand', label: 'Frego tặng' },
] as const;

/** Bảng "Chuyển động" của V32-ThanhPhan (chữ trên bảng). */
const MOTION_ROWS = [
  {
    moment: 'Bật/tắt mã đã gắn',
    spec: 'Giá giảm: số mới vào từ trên −6px; tăng: +6px',
    time: '200ms · cubic-bezier(.23,1,.32,1)',
    rm: 'Chỉ fade 150ms',
  },
  {
    moment: 'Gắn mã',
    spec: 'Chỉ cuống vừa bấm nảy .96→1; check .9→1',
    time: 'Nền 180ms ease · nảy 180ms · toast 240ms',
    rm: 'Bỏ nảy, dịch; toast fade 150ms',
  },
  { moment: 'Chép mã', spec: 'Check .9→1, nền xanh nhạt, về sau 2 giây', time: 'Icon 150ms · nền 180ms ease', rm: 'Đổi tức thì; aria-live vẫn đọc' },
  { moment: 'Đổi tab loại xe', spec: 'Mờ .6; khung chờ sau 300ms, giữ ≥ 400ms', time: 'Fade 150ms ease · không trượt', rm: 'Đổi tức thì' },
  { moment: 'Nhấn', spec: 'Nút .97; hàng, thẻ rộng .985; nav không co', time: '120ms / 180ms · (.23,1,.32,1)', rm: 'Co, không chuyển tiếp' },
] as const;

const UI_OBJECTS: Object3DUiKey[] = [
  'cafe', 'book', 'cake', 'bowl', 'tea', 'shop',
  'gift', 'coupon', 'coins', 'wallet', 'envelope',
  'check', 'hourglass', 'pin', 'bell', 'lock', 'compass',
  'cheaper', 'within', 'pricier',
];

const OBJECT_SIZES: Object3DSize[] = ['inline', 'tab', 'row', 'card', 'hero'];
const VEHICLE_BRANDS: VehicleBrand[] = ['grab', 'be', 'gsm', 'other'];

const ROWS: PriceRow[] = [
  {
    service: 'be-bike',
    providerId: 'be',
    vehicleClass: 'bike',
    mono: 'Be',
    name: 'Be',
    serviceName: 'Xe máy',
    priced: true,
    final: null,
    base: null,
    finalText: formatVndRange(21000, 26000),
    baseText: formatVndRange(31000, 36000),
    voucherText: `Đã gắn FREGO20, giảm ${formatVnd(10000)}`,
    attached: null,
    autoNote: null,
    finalApprox: 24000,
    approxText: formatVndApprox(21000, 26000),
    approxLabel: formatVndApproxLabel(21000, 26000),
    baseApprox: 34000,
    baseApproxText: formatVndApprox(31000, 36000),
  },
  {
    service: 'grab-car4',
    providerId: 'grab',
    vehicleClass: 'car4',
    mono: 'Gr',
    name: 'Grab',
    serviceName: 'Ô tô 4 chỗ',
    priced: true,
    final: null,
    base: null,
    finalText: formatVndRange(75000, 86000),
    baseText: '',
    voucherText: '',
    attached: null,
    autoNote: null,
    finalApprox: 81000,
    approxText: formatVndApprox(75000, 86000),
    approxLabel: formatVndApproxLabel(75000, 86000),
    baseApprox: null,
    baseApproxText: '',
  },
  {
    service: 'gsm-car7',
    providerId: 'gsm',
    vehicleClass: 'car7',
    mono: 'GS',
    name: 'Green SM',
    serviceName: 'Ô tô 6–7 chỗ',
    priced: false,
    final: null,
    base: null,
    finalText: '',
    baseText: '',
    voucherText: '',
    attached: null,
    autoNote: 'Green SM đang tự giảm 25%, không cần mã',
    finalApprox: null,
    approxText: '',
    approxLabel: '',
    baseApprox: null,
    baseApproxText: '',
  },
];

/* Dữ liệu mẫu đúng kiểu view model của core (đủ trường v3.2 của đợt 0g): truyền thẳng bằng spread. */
const DEAL: DealView = {
  campaignId: 'c1',
  businessId: 'b1',
  category: 'tea',
  area: 'Gần chợ Tân Định',
  brand: 'Tiệm trà Sen',
  endsInText: 'Còn 5 ngày',
  serviceText: 'Mã Be xe máy',
  amountText: formatDiscount(10000),
  cta: 'Đặt xe ›',
  destPlaceId: 'p1',
  obj3d: 'tea',
  providerId: 'be',
  vehicleClass: 'bike',
  amount: 10000,
};
const GIFT: WalletGiftView = {
  id: 'g1',
  source: 'sponsor',
  logo: 'gym',
  tag: 'sponsor',
  title: 'Phòng tập Nhịp',
  amountText: formatDiscount(15000),
  serviceText: 'Green SM ô tô',
  line: 'Tặng vì bạn hay đến khu Landmark 81',
  metaText: 'HSD 15/12/2026',
  action: 'Xem mã ›',
  link: '/voucher/g1',
  providerId: 'gsm',
  vehicleClass: 'car4',
  endsText: 'HSD 15/12',
  origin: 'sponsor',
  sourceLabel: 'Quán tài trợ',
  category: 'gym',
  obj3d: 'gym',
  address: 'Đường Nguyễn Hữu Cảnh, gần Landmark 81',
  expiresText: 'HSD 15/12/2026',
  daysLeftText: 'Còn 10 ngày',
  amount: 15000,
  code: 'NHIPGSM',
};
const ATTACH: AttachItemView = {
  refId: 'uv:1',
  service: 'grab-car4',
  logo: 'cafe',
  tag: 'sponsor',
  name: 'Cà phê Mây',
  amountText: formatDiscount(20000),
  serviceText: 'Grab ô tô',
  conditionLine: 'Grab ô tô · đến khu Chợ Bến Thành',
  metaText: 'HSD 30/12/2026',
  attached: true,
  providerId: 'grab',
  vehicleClass: 'car4',
  origin: 'sponsor',
  sourceLabel: 'Quán tài trợ',
  category: 'cafe',
  obj3d: 'cafe',
  address: 'Đường Lê Thánh Tôn, gần Chợ Bến Thành',
  expiresText: 'HSD 30/12/2026',
  amount: 20000,
  shortLine: 'Điểm đến cách quán 150 m · HSD 30/12/2026',
};
const CODE: PublicCodeCardView = {
  id: 'pc1',
  logo: 'grab',
  brandLine: 'Grab · mã công khai',
  code: 'GRABNEW',
  title: `Giảm ${formatVnd(20000)} cho chuyến GrabCar đầu tiên`,
  okText: '',
  warnText: '',
  plainText: 'Người dùng mới',
  plainText2: '',
  metaText: 'Nguồn: grab.com · kiểm tra hôm nay',
  otherCard: false,
  trustText: '18 người báo dùng được hôm nay',
  trustTone: 'good',
};
const NOTIF: NotificationView = {
  id: 'n1',
  userId: 'u1',
  category: 'trip',
  kind: 'points',
  icon: 'sparkplus',
  tone: 'tint',
  logo: 'gsm',
  title: 'Bạn được cộng 10 điểm',
  body: 'Cảm ơn bạn đã báo giá chuyến Green SM ô tô.',
  cta: 'Đổi voucher ›',
  link: '/diem-thuong',
  createdAt: '2026-12-05T01:00:00Z',
  readAt: null,
  unread: true,
  metaText: '08:00 · Chuyến đi',
  group: 'today',
  obj3d: 'car4',
  providerId: 'gsm',
  vehicleClass: 'car4',
};

/* ───────────────────────── Bảng ───────────────────────── */

export default function ThanhPhan() {
  const insets = useSafeAreaInsets();
  const push = usePush();
  const toast = useToast();
  const reduced = useReducedMotion();

  // Chọn, lọc
  const [kind, setKind] = useState<VehicleClass>('bike');
  const [brand, setBrand] = useState<string>('be');
  const [filter, setFilter] = useState<string>('all');
  const [prefs, setPrefs] = useState<Record<string, boolean>>({ cafe: true });
  // Ô nhập
  const [phone, setPhone] = useState('');
  // Vé
  const [attachA, setAttachA] = useState(true);
  const [attachB, setAttachB] = useState(false);
  const [attachC, setAttachC] = useState(false);
  // Danh sách
  const [rowToggle, setRowToggle] = useState(true);
  const [friends, setFriends] = useState<Record<string, boolean>>({ ha: true });
  // Trạng thái
  const [retrying, setRetrying] = useState(false);
  const [loading, setLoading] = useState(false);
  const showSkel = useLoadingGate(loading);
  // Tấm trượt
  const [collapsed, setCollapsed] = useState(false);
  const [dialog, setDialog] = useState(false);
  // Đợt gộp: nút thích, hàng chọn có chấm radio
  const [likedA, setLikedA] = useState(true);
  const [likedB, setLikedB] = useState(false);
  const [placePick, setPlacePick] = useState('may');
  // Chuyển động
  const [swapOn, setSwapOn] = useState(true);
  const [pop, setPop] = useState(0);
  const [shake, setShake] = useState(0);
  const [fade, setFade] = useState(0);
  const [party, setParty] = useState(0);
  // NavBar
  const [nav, setNav] = useState<NavKey>('home');
  // v3 còn dùng
  const [notifTab, setNotifTab] = useState('all');
  const [vehicleTab, setVehicleTab] = useState<'bike' | 'car4' | 'car7'>('bike');
  const [toggleA, setToggleA] = useState(true);
  const [toggleB, setToggleB] = useState(false);
  const [query, setQuery] = useState('Chợ Bến');
  const [attachLegacy, setAttachLegacy] = useState(ATTACH.attached);

  // Thử lại / tải lại giả: chỉ để xem trạng thái chờ.
  useEffect(() => {
    if (!retrying) return;
    const t = setTimeout(() => setRetrying(false), 1200);
    return () => clearTimeout(t);
  }, [retrying]);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(t);
  }, [loading]);

  const swapPrice = swapOn ? 7000 : 27000;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + space[6],
          paddingBottom: space[8] * 2,
          paddingHorizontal: layout.gutter,
          gap: space[7],
        }}
      >
        <View style={{ gap: space[2] }}>
          <T variant="tab" accessibilityRole="header">
            Thành phần v3.2
          </T>
          <T variant="sub">
            Mỗi khối là bản dùng thật của thành phần trong thư viện; sửa thành phần gốc thì mọi màn cập nhật theo. Chữ cam “Cần
            duyệt” chờ chủ sản phẩm.
          </T>
          <Row>
            <Chip text="V32-ThanhPhan" tone="brand" />
            <Chip text="V32-ThanhDieuHuong" tone="brand" />
          </Row>
        </View>

        {/* ───── Thang chữ ───── */}
        <Section title="Thang chữ v3.2" sub="Đậm 800: tiêu đề lớn, giá, mã; 700 tiêu đề; 600 nhãn. Thành phần T, prop variant.">
          {TYPE_ROWS.map((r) => (
            <KeyRow key={r.v} k={r.k} spec={r.spec}>
              <T variant={r.v}>{r.text}</T>
            </KeyRow>
          ))}
          <KeyRow k="tabular" spec="số đều độ rộng">
            <T variant="meta" tabular>
              17:40 · 1.240 điểm
            </T>
          </KeyRow>
        </Section>

        {/* ───── Giá và mã ───── */}
        <Section title="Giá và mã" sub="Số đều độ rộng (tnum); chữ “đ” cỡ cố định, tối thiểu 12px. Thành phần Price, Code.">
          <KeyRow k=".p-hero · “đ” 20px" spec="32/40 · 800 · −0.02em">
            <Price range={[5000, 9000]} size="hero" />
          </KeyRow>
          <KeyRow k=".p-mid · “đ” 16px" spec="26/32 · 800 · −0.02em">
            <Price amount={95000} size="mid" />
          </KeyRow>
          <KeyRow k=".p-card · “đ” 13px" spec="20/26 · 800 · −0.015em">
            <Price amount={20000} discount size="card" />
          </KeyRow>
          <KeyRow k=".tk-stub .p-card · “đ” 12px" spec="18/24 · 800 · trên cuống">
            <Price amount={20000} discount size="stub" color={colors.dealInk} />
          </KeyRow>
          <KeyRow k=".p-row · “đ” 12px" spec="17/22 · 800 · −0.01em">
            <Price amount={27000} approx size="row" />
          </KeyRow>
          <KeyRow k=".t-code" spec="28/36 · 800 · +0.08em">
            <Code code="FREGO20" align="left" />
          </KeyRow>
          <KeyRow k=".t-code-sm" spec="22/28 · +0.06em">
            <Code code="MAYXHDT" size="sm" align="left" />
          </KeyRow>
        </Section>

        <Section title="Cột giá thẳng hàng" sub="Cùng ba giá căn phải; số đều độ rộng giữ hàng nghìn thẳng cột.">
          <T variant="label" color={colors.primary}>
            v3.2 · đều độ rộng
          </T>
          {(
            [
              ['Grab', 7000],
              ['Be', 27000],
              ['Green SM', 123000],
            ] as const
          ).map(([name, value]) => (
            <View
              key={name}
              style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space[2], paddingVertical: 4 }}
            >
              <T variant="sub">{name}</T>
              <Price amount={value} approx size="row" />
            </View>
          ))}
        </Section>

        {/* ───── Nút ───── */}
        <Section title="Nút" sub="Một nút tím đặc mỗi màn; focus viền 2px lót trắng (bấm Tab trên web để xem). Thành phần Button.">
          <Row gap={space[3]} align="flex-start">
            <Cell caption=".btn chính · 48">
              <Button label="Đặt xe" size="md" block={false} onPress={noop} />
            </Cell>
            <Cell caption=".btn-2 phụ · 6.45:1">
              <Button label="Xem mã" variant="secondary" size="sm" block={false} onPress={noop} />
            </Cell>
            <Cell caption=".btn-o viền 1.5px">
              <Button label="Gắn mã" variant="outline" size="sm" block={false} onPress={noop} />
            </Cell>
            <Cell caption="Tắt · " ask="Cần duyệt">
              <Button label="Đặt xe" size="sm" block={false} disabled />
            </Cell>
            <Cell caption="lg · cao 56 (cặp nút)">
              <Button label="Cao 56" block={false} onPress={noop} />
            </Cell>
            <Cell caption="Cao 52: câu hỏi mở, chưa có cỡ">
              <Button label="Cao 48" size="md" block={false} onPress={noop} />
            </Cell>
          </Row>
          <Hero label="Trong .hero: nút trắng, focus đảo màu" action={{ label: 'Chép mã', onPress: noop }} />
          <Group title="Biến thể khác">
            <Button label="Báo giá thật" badge="+10 điểm" onPress={noop} />
            <Button label="Mở app Be" icon="external" variant="secondary" onPress={noop} />
            <Button label="Thêm thẻ ngân hàng khác" variant="dashed" icon="plus" onPress={noop} />
            <Button label="Đăng xuất" variant="surface" onPress={noop} />
            <Button label="Huỷ liên kết" variant="danger" size="md" onPress={noop} />
            <Row>
              <Button label="Đang gửi" size="sm" block={false} loading />
              <Button label="Chọn" variant="secondary" size="xs" icon="check" block={false} pressed accessibilityLabel="Chọn FREGO20" onPress={noop} />
              <Button label="Bỏ qua, điền sau" variant="text" size="sm" block={false} onPress={noop} />
            </Row>
          </Group>
        </Section>

        {/* ───── Trạng thái chọn ───── */}
        <Section title="Trạng thái chọn" sub="Chọn: viền 2px primary, nền primarySoft. Chưa: viền line. Thành phần Selectable." bare>
          {/* Để trần (không bọc thẻ) để tab loại xe rộng như trên màn thật: thẻ bọc làm hẹp mỗi ô 32px và cắt chữ. */}
          <View accessibilityRole="tablist" accessibilityLabel="Loại xe" style={{ flexDirection: 'row', gap: space[2] }}>
            {KINDS.map((k) => (
              <Selectable
                key={k.key}
                role="tab"
                selected={kind === k.key}
                onPress={() => setKind(k.key)}
                accessibilityLabel={k.label}
                style={{ flex: 1, minHeight: 56, padding: 4, justifyContent: 'center', gap: 4 }}
              >
                <Vehicle3D kind={k.key} size={VEHICLE_TAB_SIZE} />
                <T variant="label" numberOfLines={1}>
                  {k.label}
                </T>
              </Selectable>
            ))}
          </View>
          <View accessibilityRole="radiogroup" accessibilityLabel="Hãng xe" style={{ gap: space[2] }}>
            {BRANDS.map((b) => (
              <Selectable
                key={b.key}
                wide
                selected={brand === b.key}
                onPress={() => setBrand(b.key)}
                accessibilityLabel={`${b.name}, xe máy, ${b.sub}, ${formatVndApproxLabel(b.approx)}, giảm ${formatVnd(b.off)}`}
                style={{ minHeight: 72, paddingVertical: 3, paddingLeft: space[2], paddingRight: 14, gap: space[3] }}
              >
                <VehicleTile brand={b.key} kind="bike" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T variant="card" numberOfLines={1}>
                    {b.name}
                  </T>
                  <T variant="sub" numberOfLines={1}>
                    {b.sub}
                  </T>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Price amount={b.approx} approx size="row" />
                  <Chip text={formatDiscount(b.off)} tone="deal" size="sm" />
                </View>
              </Selectable>
            ))}
          </View>
          <View style={[elevation.e1, { borderRadius: radius.panel, padding: space[4], gap: space[2] }]}>
            <Group title="Hàng chọn có ô vuông · CheckRow">
              {(
                [
                  ['ha', 'Thu Hà', 'Đi cùng 3 lần'],
                  ['minh', 'Minh Anh', 'Đi cùng 1 lần'],
                ] as const
              ).map(([key, name, sub]) => (
                <CheckRow
                  key={key}
                  title={name}
                  sub={sub}
                  avatarName={name}
                  checked={!!friends[key]}
                  onChange={(next) => setFriends((f) => ({ ...f, [key]: next }))}
                />
              ))}
              <CheckRow title="Không chọn được" sub="Bạn này đã tắt nhận lời rủ" checked={false} onChange={noop} disabled />
            </Group>
          </View>
        </Section>

        {/* ───── Chip ───── */}
        <Section title="Chip lọc và chip trạng thái" sub="Lọc, sắp xếp: cao 44, bo 22, 14/600; khi bật nền ink. Thành phần FilterChip, Chip.">
          <View accessibilityRole="tablist" accessibilityLabel="Lọc voucher" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {FILTERS.map((f) => (
              <FilterChip key={f.key} role="tab" label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
            ))}
          </View>
          <Row>
            <Chip text="Rẻ nhất" tone="good" />
            <Chip text={formatDiscount(20000)} tone="deal" />
            <Chip text="Quà chào mừng" tone="brand" />
            <Chip text="Còn 3 ngày" tone="neu" />
          </Row>
          <Group title="Biến thể khác">
            <Row>
              <FilterChip role="tab" label="Tặng bạn" count={3} selected onPress={noop} />
              <FilterChip role="tab" label="Công khai" count={12} selected={false} onPress={noop} />
              <FilterChip label="Nhà" icon="home" onPress={noop} />
              <FilterChip label="Thêm" icon="plus" dashed onPress={noop} accessibilityLabel="Thêm địa điểm đã lưu" />
              {(
                [
                  ['cafe', 'Cà phê'],
                  ['book', 'Sách'],
                ] as const
              ).map(([key, label]) => (
                <FilterChip
                  key={key}
                  role="checkbox"
                  label={label}
                  checkWhenSelected
                  selected={!!prefs[key]}
                  onPress={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
                />
              ))}
              <FilterChip label="Hết chỗ" disabled />
            </Row>
            <View style={{ backgroundColor: colors.mapBg, borderRadius: radius.row, padding: space[3] }}>
              <Row>
                <FilterChip floating role="radio" label="Gần đây" selected onPress={noop} />
                <FilterChip floating role="radio" label="Hay đến" selected={false} onPress={noop} />
              </Row>
            </View>
            <Row>
              <Chip text="Đã liên kết" tone="good" icon="check" />
              <Chip text="HSD 27/12/2026" tone="neu" size="sm" />
              <Chip text="Chưa báo giá" tone="deal" size="sm" />
              <Chip text="+50" tone="brand" size="sm" />
            </Row>
          </Group>
        </Section>

        {/* ───── Ô nhập ───── */}
        <Section title="Ô nhập" sub="Ô trắng viền handle, bo 16; focus viền primary + vòng 3px. Thành phần Field, SearchField.">
          <Field
            label="Số điện thoại"
            prefix="+84"
            placeholder="909 123 456"
            inputMode="numeric"
            autoComplete="tel-national"
            tabular
            value={phone}
            onChangeText={setPhone}
          />
          <Field
            label="Ngày sinh"
            labelNote=" · nếu có"
            placeholder="dd/mm/yyyy"
            state="focus"
            inputMode="numeric"
            tabular
            trailingIcon="calendar"
            help="Frego gửi quà vào tuần sinh nhật của bạn."
          />
          <Field
            label="Nhập số tiền bạn đã trả"
            placeholder="VD: 24.000"
            inputMode="numeric"
            tabular
            action="Gửi"
            actionBadge="+50 điểm"
            onAction={noop}
            help="Số tiền sau khi trừ mã, xem trong lịch sử chuyến của app Be."
            helpPosition="top"
          />
          <Field label="Mã giới thiệu" code defaultValue="MINHANH" trailingIcon="check" trailingIconColor={colors.good} />
          <Field label="Mã voucher" code defaultValue="FREG20" error="Mã không đúng. Kiểm tra lại chữ và số rồi thử lại." />
          <Field
            accessibilityLabel="Có mã khác? Nhập để tính vào giá"
            placeholder="Mã Grab, Be, Green SM"
            autoCapitalize="characters"
            action="Thêm"
            actionLoading
            onAction={noop}
          />
          <Field label="Tìm địa chỉ" leadingIcon="search" placeholder="Tên đường, toà nhà" />
          <SearchField
            accessibilityLabel="Điểm đến"
            placeholder="Bạn muốn đi đâu?"
            value={query}
            onChangeText={setQuery}
            onClear={() => setQuery('')}
            clearLabel="Xóa điểm đến"
          />
        </Section>

        {/* ───── Thẻ vé ───── */}
        <Section
          title="Thẻ vé"
          sub="Tím: Frego tặng. Cam: quán, nhãn hàng tặng. Cuống 3 tầng: vật 3D 56 → số tiền → nhãn nguồn. Thành phần Ticket."
          bare
        >
          <Ticket
            tone="brand"
            object="gift"
            amount={20000}
            sourceLabel="Frego"
            chip={{ text: 'Quà chào mừng' }}
            title="FREGO20"
            providerId="be"
            vehicleClass="bike"
            status={{ text: 'HSD 27/12/2026' }}
            action={{ label: 'Dùng' }}
            onPress={noop}
          />
          <Ticket
            tone="brand"
            object="coins"
            amount={15000}
            sourceLabel="Đổi điểm"
            title="Đổi từ 500 điểm"
            providerId="grab"
            vehicleClass="bike"
            status={{ text: 'Còn 3 ngày', tone: 'deal' }}
            action={{ label: 'Xem mã', onPress: noop }}
          />
          <Ticket
            tone="deal"
            object="cafe"
            amount={20000}
            sourceLabel="Quán tài trợ"
            providerId="grab"
            vehicleClass="car4"
            title="Cà phê Mây"
            serviceText={null}
            address="Lê Thánh Tôn, gần Chợ Bến Thành"
            status={{ text: 'HSD 27/12/2026' }}
            attach={{ attached: attachA, onToggle: () => setAttachA((v) => !v) }}
          />
          <Caption>Vé đã gắn: viền 2px primary, thân trắng, khuyết cắt qua viền.</Caption>
          <Caption ask="Cần duyệt">Nhãn nguồn dưới số tiền là chữ mới · </Caption>
          <Ticket
            tone="deal"
            object="bowl"
            amount={10000}
            sourceLabel="Quán tài trợ"
            providerId="grab"
            vehicleClass="bike"
            title="Quán bún Ngõ Nhỏ"
            address="Phố đi bộ Nguyễn Huệ"
            addressIcon
            status={{ text: 'Còn 3 ngày', tone: 'deal' }}
            attach={{ attached: attachB, onToggle: () => setAttachB((v) => !v) }}
          />
          <Ticket
            tone="brand"
            object="coupon"
            amount={15000}
            sourceLabel="Công khai"
            providerId="grab"
            vehicleClass="car4"
            title="VPBTRANSPORT"
            sub={`Từ ${formatVnd(50000)}, trả bằng thẻ VPBank · nguồn grab.com`}
            attach={{ attached: attachC, onToggle: () => setAttachC((v) => !v) }}
          />
          <Ticket
            tone="deal"
            inactive
            object="cake"
            amount={10000}
            sourceLabel="Quán tài trợ"
            title="Tiệm bánh Mộc"
            providerId="be"
            vehicleClass="bike"
            status={{ text: 'Đã dùng' }}
          />
          <View style={[elevation.e0, { borderRadius: radius.feature, padding: space[4] }]}>
            <Ticket
              tone="brand"
              object="gift"
              amount={10000}
              sourceLabel="Frego"
              chip={{ text: 'Quà chào mừng' }}
              title="Mã FREGO20 cho chuyến Be xe máy"
              serviceText={null}
              sub="Đã có trong Ví voucher, Frego tự gắn khi bạn đặt xe."
              notchColor={colors.surface}
            />
          </View>
          <Caption>Vé vừa xé (punched, V32-QuaChaoMung): lỗ bấm 14 trên cuống, cuống dịch −4; giảm chuyển động thì đứng yên.</Caption>
          <View style={[elevation.e0, { borderRadius: radius.feature, padding: space[4] }]}>
            <Ticket
              tone="brand"
              object="coupon"
              punched
              amount={20000}
              chip={{ text: 'Quà chào mừng' }}
              title="Mã FREGO20 cho chuyến Be xe máy"
              serviceText={null}
              sub="Đã có trong Ví voucher."
              notchColor={colors.surface}
            />
          </View>
          <Caption>Hàng tên tự dựng (titleBelow, titleAside, V32-MaKhongConDung): chip trạng thái cùng hàng với tên.</Caption>
          <Ticket
            tone="brand"
            inactive
            stubArt={<BrandLogo kind="grab" size={48} radius={14} frame="badge" />}
            sourceLabel="Grab"
            title="Grab"
            titleBelow={<Chip text="Mã công khai" tone="neu" size="sm" />}
            titleAside={<Chip text="Tạm ẩn" tone="deal" size="sm" />}
            serviceText={null}
          />
          <Caption>Thân vé một câu (note, V32-QuangCao): 14/20/600, căn giữa theo chiều dọc.</Caption>
          <View style={[elevation.e0, { borderRadius: radius.feature, padding: space[4] }]}>
            <Ticket
              tone="deal"
              amount={20000}
              providerId="grab"
              vehicleClass="car4"
              title={`Voucher ${formatDiscount(20000)} Grab ô tô chuyến này là quà của Cà phê Mây.`}
              note
              serviceText={null}
              notchColor={colors.surface}
            />
          </View>
        </Section>

        {/* ───── Thẻ tím ───── */}
        <Section title="Thẻ tím · Hero" sub="Dải 140°, bo 24, chữ trắng; tối đa một thẻ mỗi màn. Thành phần Hero (+ PointsHero, VoucherHero)." bare>
          <Hero
            label="Điểm của bạn"
            valueText="1.240"
            unit="điểm"
            object="coins"
            progress={0.62}
            sub={`Còn 260 điểm nữa để đổi mã ${formatVnd(30000)}`}
          />
          <Hero
            label="Bạn đã tiết kiệm"
            value={<Price amount={95000} size="hero" color={colors.white} />}
            sub="Từ 6 chuyến trong tháng 12"
            compactText
            object="wallet"
            objectSize={96}
          />
          <Hero
            label="Điểm thưởng"
            valueText="1.240"
            unit="điểm"
            object="coins"
            onPress={noop}
            accessibilityLabel="Điểm thưởng 1.240 điểm, đổi voucher"
          >
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <HeroChip text="Đổi voucher" />
              <HeroChip text="HSD điểm 31/12/2026" />
            </View>
          </Hero>
          <PointsHero pointsText="1.250" progress={0.4} progressText="Còn 750 điểm nữa để đổi quà đắt nhất" />
          <VoucherHero
            businessName="Cà phê Mây"
            businessAddress="Đường Lê Thánh Tôn, gần Chợ Bến Thành"
            category="cafe"
            sponsor
            amountText={formatDiscount(20000)}
            serviceText="Grab ô tô"
            expiresText="HSD 27/12/2026"
            providerId="grab"
            vehicleClass="car4"
            code="MAYXHDT"
            amount={20000}
            endsText="Còn 22 ngày"
          />
        </Section>

        {/* ───── Vật 3D ───── */}
        <Section title="Vật 3D" sub="Ảnh 3D thay icon minh hoạ; trang trí, ẩn với trình đọc màn hình. Thành phần Object3D, VehicleTile, Vehicle3D.">
          <Group title="Năm cỡ">
            <Row gap={space[3]} align="flex-start">
              {OBJECT_SIZES.map((s) => (
                <Cell key={s} caption={`${s} · ${OBJECT3D_SIZE[s]}`} width={40}>
                  <Object3D name="gift" size={s} />
                </Cell>
              ))}
            </Row>
          </Group>
          <Group title="Ô nền theo tông">
            <Row gap={space[3]} align="flex-start">
              {(['brand', 'deal', 'good', 'neu', 'plain'] as const).map((t) => (
                <Cell key={t} caption={t} width={48}>
                  <Object3D name="cafe" size="row" tile={t} />
                </Cell>
              ))}
              <Cell caption="card · deal" width={72}>
                <Object3D name="gift" size="card" tile="deal" />
              </Cell>
            </Row>
          </Group>
          <Group title="Xe theo hãng · VehicleTile 64×62">
            {(['bike', 'car4', 'car7'] as const).map((k) => (
              <Row key={k} gap={space[3]}>
                {VEHICLE_BRANDS.map((b) => (
                  <VehicleTile key={b} brand={b} kind={k} />
                ))}
              </Row>
            ))}
            <Row gap={space[3]}>
              <Caption>Tab loại xe · Vehicle3D 30:</Caption>
              {(['bike', 'car4', 'car7'] as const).map((k) => (
                <Vehicle3D key={k} kind={k} size={VEHICLE_TAB_SIZE} />
              ))}
              <Caption>Object3D xe + hãng:</Caption>
              <Object3D name="car4" brand="be" size="row" />
            </Row>
          </Group>
          <Group title="Vật UI (20)">
            <Row gap={space[2]} align="flex-start">
              {UI_OBJECTS.map((k) => (
                <Cell key={k} caption={k} width={60} fixed>
                  <Object3D name={k} size="row" />
                </Cell>
              ))}
            </Row>
          </Group>
          {PLACE_GROUPS.map((g) => (
            <Group key={g.key} title={`${g.label} · tông ${g.tone}`}>
              <Row gap={space[2]} align="flex-start">
                {g.types.map((t) => (
                  <Cell key={t} caption={PLACE_TYPES[t].label} width={72} fixed>
                    <Object3D name={PLACE_TYPES[t].object3d} size="row" tile={g.tone} />
                  </Cell>
                ))}
              </Row>
            </Group>
          ))}
        </Section>

        {/* ───── Icon ───── */}
        <Section title="Icon nét" sub="Ba cỡ, nét 2, đầu và góc nét tròn. Thành phần Icon.">
          <Row gap={space[4]} align="flex-start">
            <Cell caption="16 chip, chữ 12–13">
              <Row gap={space[3]}>
                {(['back', 'copy', 'check', 'pin'] as const).map((n) => (
                  <Icon key={n} name={n} size={iconSize.sm} />
                ))}
              </Row>
            </Cell>
            <Cell caption="20 hàng và nút">
              <Row gap={space[3]}>
                {(['back', 'copy', 'check', 'clock'] as const).map((n) => (
                  <Icon key={n} name={n} size={iconSize.md} />
                ))}
              </Row>
            </Cell>
            <Cell caption="24 nút tròn 44, nav">
              <Row gap={space[3]}>
                <BackButton variant="float" onPress={noop} accessibilityLabel="Quay lại (mẫu)" />
                <Icon name="pin" size={iconSize.lg} />
              </Row>
            </Cell>
          </Row>
          <Row gap={space[4]} align="flex-start">
            <Cell caption="Thanh điều hướng: navHome, navTicket, navBell, navUser">
              <Row gap={space[3]}>
                {(['navHome', 'navTicket', 'navBell', 'navUser'] as const).map((n) => (
                  <Icon key={n} name={n} size={iconSize.lg} />
                ))}
              </Row>
            </Cell>
            <Cell caption="Bổ sung: pinOff, zoomIn, refresh, store, calendarCheck, calendarX, trashBin, bike">
              <Row gap={space[3]}>
                {(['pinOff', 'zoomIn', 'refresh', 'store', 'calendarCheck', 'calendarX', 'trashBin', 'bike'] as const).map((n) => (
                  <Icon key={n} name={n} size={iconSize.md} />
                ))}
              </Row>
            </Cell>
          </Row>
        </Section>

        {/* ───── Danh sách ───── */}
        <Section title="Danh sách và người" sub="Hàng cao 64, ô đầu 40 bo 12; nhấn co .985. Thành phần ListRow, Avatar, AvatarStack." bare>
          <ListCard divider="sides">
            <ListRow icon="clock" title="Chợ Bến Thành" sub="Đường Lê Lợi, phường Bến Thành" chip="3 voucher" onPress={noop} />
            <ListRow
              icon="pin"
              leadTone="neu"
              hl="Chợ Bến"
              title="Thành"
              sub="Đường Lê Lợi, phường Bến Thành"
              meta="5,8 km"
              chip="3 voucher"
            />
            <ListRow icon="clock" title="Lịch sử so giá" sub="1 chuyến chưa báo giá" subTone="deal" trail="chev" onPress={noop} />
            <ListRow icon="shield" title="Chính sách quyền riêng tư" sub="Mở trang frego.vn" trail="external" onPress={noop} />
            <ListRow
              lead="mono"
              mono="KL"
              title="KienLongBank"
              sub="Liên kết để mở mã KLBIKE cho GrabBike"
              subWrap
              trail="action"
              onAction={noop}
            />
            <ListRow lead="mono" mono="VP" title="VPBank" sub="Thẻ tín dụng · hợp mã VPBTRANSPORT" subWrap trail="done" onDone={noop} />
            <ListRow lead="none" title="Quyền truy cập Lịch" trail="done" doneLabel="Đã cho phép" doneChev onPress={noop} />
            <ListRow
              lead="none"
              title="Voucher tặng riêng"
              sub="Khi quán gần nơi bạn hay đến tặng mã cho bạn."
              subWrap
              trail="toggle"
              checked={rowToggle}
              onPress={() => setRowToggle((v) => !v)}
            />
          </ListCard>
          <ListCard divider="lead">
            <ListRow lead="logo" logo="be" title="Be" sub="Nhắc báo giá sau khi bạn mở app kèm mã" subWrap trail="done" />
            <ListRow lead="avatar" avatarName="Thu Hà" title="Thu Hà" sub="Cũng thích Cà phê Mây" trail="chev" onPress={noop} />
            <ListRow
              leading={<Object3D name="envelope" size="row" tile="brand" />}
              title="Giới thiệu bạn bè"
              sub="Bạn và bạn bè cùng nhận điểm"
              trail="chev"
              onPress={noop}
            />
            <ListRow icon="sparkplus" title="Báo giá chuyến Be" sub="Hôm nay, 18:12" chip="+50" chipTone="brand" />
          </ListCard>
          <View style={[elevation.e1, { borderRadius: radius.panel, padding: space[4], gap: space[3] }]}>
            <Group title="Avatar · 36, 40, 48, 56, 76">
              <Row gap={space[3]}>
                <Avatar name="Thu Hà" size={36} />
                <Avatar name="Minh Anh" size={40} />
                <Avatar name="Quốc Bảo" size={48} tone="neu" />
                <Avatar name="Minh Anh" size={56} />
                <Avatar name="Minh Anh" size={76} accessibilityLabel="Ảnh đại diện Minh Anh" />
                <Avatar icon="users" size={40} tone="neu" />
                <Avatar initials="+3" size={40} tone="neu" />
              </Row>
            </Group>
            <Group title="AvatarStack · tối đa 3, phần dư +N">
              <Row gap={space[4]}>
                <AvatarStack names={['Thu Hà', 'Minh Anh']} />
                <AvatarStack names={['Thu Hà', 'Minh Anh', 'Quốc Bảo', 'Lan', 'Tú']} accessibilityLabel="Thu Hà, Minh Anh và 3 người khác" />
              </Row>
            </Group>
          </View>
        </Section>

        {/* ───── Trạng thái ───── */}
        <Section title="Trạng thái chờ, trống, lỗi" sub="Không shimmer; khung chờ chỉ hiện khi chờ quá 300ms, giữ ≥ 400ms. Thành phần StateView." bare>
          <StateView
            kind="error"
            message="Chưa tải được bảng giá. Kiểm tra kết nối rồi thử lại."
            onRetry={() => setRetrying(true)}
            retrying={retrying}
          />
          <StateView kind="loading" delay={0} label="Đang tải bảng giá" />
          <StateView kind="empty" size="sm" card object="coupon" title="Chưa có mã cho tuyến này" actionLabel="So giá không mã" onAction={noop} />
          <StateView
            kind="empty"
            object="wallet"
            title="Ví voucher đang trống"
            text="Quà của quán gần nơi bạn hay đến và mã Frego tặng sẽ nằm ở đây."
            actionLabel="Xem mã công khai"
            onAction={noop}
          />
          <View style={[elevation.e1, { borderRadius: radius.panel, padding: space[4], gap: space[3] }]}>
            <Group title="Khung chờ riêng · Skeleton + useLoadingGate">
              <Button label="Tải lại 1,5 giây" variant="secondary" size="sm" block={false} onPress={() => setLoading(true)} />
              {showSkel ? (
                <StateView kind="loading" delay={0} card={false} label="Đang tải">
                  <View style={{ gap: space[2] }}>
                    <Skeleton width="70%" height={18} />
                    <Skeleton width="45%" height={12} />
                    <Skeleton height={48} radius={radius.row} />
                  </View>
                </StateView>
              ) : (
                <Caption>{loading ? 'Đang chờ (chưa quá 300ms nên chưa hiện khung chờ)' : 'Đã tải xong'}</Caption>
              )}
            </Group>
          </View>
        </Section>

        {/* ───── Toast ───── */}
        <Section title="Toast" sub="Nền ink, chữ trắng 13/20/700, icon 16; trồi 8px 240ms, đứng 2,6 giây. Thành phần Toast, useToast.">
          <Row>
            <Button label="Hiện toast" variant="secondary" size="sm" block={false} onPress={() => toast.show('Đã gắn Cà phê Mây cho Grab')} />
            <Button label="Ẩn" variant="text" size="sm" block={false} onPress={toast.hide} />
          </Row>
        </Section>

        {/* ───── Tấm trượt ───── */}
        <Section title="Tấm trượt" sub="Nền trắng, bo 28, tay nắm 36×4, tiêu đề t-screen. Ba kiểu: map, dialog, screen. Thành phần Sheet." bare>
          <Caption>kind="map": chạm hoặc kéo tay nắm để thu gọn; không có nút X.</Caption>
          <View style={{ marginHorizontal: -layout.gutter, height: 520, overflow: 'hidden', borderWidth: 1, borderColor: colors.line }}>
            <View style={{ height: 250 }}>
              <MapRoute height={250} from="Landmark 81" to="Chợ Bến Thành" />
              <BackButton
                variant="float"
                onPress={noop}
                accessibilityLabel="Quay lại chọn điểm đến"
                style={{ position: 'absolute', top: 52, left: space[4] }}
              />
            </View>
            <Sheet
              title="Landmark 81 → Chợ Bến Thành"
              subtitle="5,8 km · khoảng 20 phút"
              collapsed={collapsed}
              onCollapsedChange={setCollapsed}
            >
              <InfoNote icon="pinok" title="Điểm đến vẫn là Chợ Bến Thành" text="Voucher chỉ giảm giá, không đổi địa chỉ đến." />
              <SectionTitle text="Gắn voucher trước khi so giá" />
            </Sheet>
          </View>
          <Caption>kind="dialog": hộp thoại trên màn hiện tại, có tay nắm và nút X; kéo xuống để đóng.</Caption>
          <Button label="Mở hộp thoại" variant="secondary" onPress={() => setDialog(true)} />
          <Caption>kind="screen": cả route là một tấm trên nền bản đồ (thay ModalSheet).</Caption>
          <View style={{ marginHorizontal: -layout.gutter, height: 560, overflow: 'hidden' }}>
            <Sheet
              kind="screen"
              backdrop={<MapRoute height="100%" labels={false} />}
              title="Mở app Be để đặt xe"
              onClose={noop}
              closeLabel="Đóng, quay lại chọn hãng xe"
              footer={<Button label="Mở app Be" icon="external" onPress={noop} />}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                <VehicleTile brand="be" kind="bike" />
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="card">Be · Xe máy</T>
                  <T variant="sub">Ước tính sau mã</T>
                </View>
                <Price range={[21000, 26000]} size="row" />
              </View>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <T variant="label" color={colors.muted}>
                  Mã đã chép
                </T>
                <Code code="FREGO20" />
              </View>
            </Sheet>
          </View>
        </Section>

        {/* ───── Chuyển động ───── */}
        <Section
          title="Chuyển động"
          sub="Không animate tab, danh sách khi vào màn, số tổng, ghim khi lọc. Cấm ease-in, lặp vô hạn, shimmer."
        >
          <View style={[elevation.e0, { borderRadius: radius.row, paddingHorizontal: space[3], paddingVertical: 4 }]}>
            {MOTION_ROWS.map((m, i) => (
              <View
                key={m.moment}
                style={{ gap: 2, paddingVertical: 7, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.line }}
              >
                <T variant="card">{m.moment}</T>
                <T variant="sub">{m.spec}</T>
                <T variant="label" color={colors.ink2}>
                  {m.time}
                </T>
                <T variant="label" color={colors.muted}>
                  Giảm chuyển động: {m.rm}
                </T>
              </View>
            ))}
          </View>
          <Caption>{`Máy này đang ${reduced ? 'bật' : 'tắt'} giảm chuyển động.`}</Caption>

          <Group title="Đổi giá có chiều · PriceSwap">
            <Row gap={space[3]}>
              <PriceSwap value={swapPrice}>
                <Price amount={swapPrice} approx size="card" />
              </PriceSwap>
              <Button
                label={swapOn ? 'Bỏ gắn mã' : 'Gắn mã'}
                variant="secondary"
                size="sm"
                block={false}
                onPress={() => setSwapOn((v) => !v)}
              />
            </Row>
          </Group>
          <Group title="Bật nhẹ · Pop (.9→1, 150ms)">
            <Row gap={space[3]}>
              <Pop trigger={pop} skipMount>
                <Chip text="Đã chép" tone="good" icon="check" />
              </Pop>
              <Button label="Chép mã" variant="secondary" size="sm" icon="copy" block={false} onPress={() => setPop((n) => n + 1)} />
            </Row>
          </Group>
          <Group title="Rung báo sai · Shake (240ms)">
            <Shake trigger={shake}>
              <Field label="Mã OTP" code defaultValue="123456" error={shake > 0 ? 'Mã OTP chưa đúng, còn 2 lần thử.' : undefined} />
            </Shake>
            <Button label="Gửi mã sai" variant="secondary" size="sm" block={false} onPress={() => setShake((n) => n + 1)} />
          </Group>
          <Group title="Hiện dần · FadeIn (8px, 240ms)">
            <FadeIn trigger={fade}>
              <InfoNote icon="check" text="Đã thêm. Frego kiểm tra điều kiện của mã rồi mới tính vào giá." />
            </FadeIn>
            <Button label="Chạy lại" variant="secondary" size="sm" block={false} onPress={() => setFade((n) => n + 1)} />
          </Group>
          <Group title="Pháo giấy · Celebrate (900ms)">
            <View style={{ position: 'relative', flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <Object3D name="coins" size="row" />
              <Button label="Đổi quà" variant="secondary" size="sm" block={false} onPress={() => setParty((n) => n + 1)} />
              <Celebrate trigger={party} />
            </View>
          </Group>
          <Group title="Nhấn · PressScale (nút .97, hàng .985)">
            <PressScale
              accessibilityRole="button"
              accessibilityLabel="Hàng mẫu, nhấn để xem co .985"
              kind="row"
              onPress={noop}
              style={[elevation.e0, { minHeight: 64, borderRadius: radius.row, paddingHorizontal: 14, justifyContent: 'center' }]}
            >
              <T variant="card">Hàng rộng hết bề ngang</T>
              <T variant="sub">Nhấn giữ để xem co .985</T>
            </PressScale>
            <PressScale
              accessibilityRole="button"
              kind="button"
              onPress={noop}
              style={[elevation.e0, { minHeight: 44, borderRadius: radius.button, paddingHorizontal: space[4], justifyContent: 'center', alignSelf: 'flex-start' }]}
            >
              <T variant="buttonSm">Ô nút co .97</T>
            </PressScale>
          </Group>
        </Section>

        {/* ───── NavBar ───── */}
        <Section title="Thanh điều hướng" sub="5 ô; nút Khám phá tròn 56 nhô lên; nhấn không co. Thành phần NavBar (bảng V32-ThanhDieuHuong)." bare>
          {(
            [
              ['home', 3, 'Trang chủ đang mở · huy hiệu 3'],
              ['explore', 3, 'Đang ở Khám phá'],
              ['voucher', 3, 'Ví voucher đang mở'],
              ['notif', 120, 'Thông báo đang mở · huy hiệu quá 99'],
              ['account', 0, 'Tài khoản đang mở · không có tin chưa đọc'],
            ] as const
          ).map(([k, badge, caption]) => (
            <View key={k} style={{ gap: space[2] }}>
              <Caption>{caption}</Caption>
              {/* Chừa chỗ cho nút tròn nhô lên 28. */}
              <View style={{ marginHorizontal: -layout.gutter, paddingTop: space[7] }}>
                <NavBar active={k} badge={badge} onNavigate={noop} />
              </View>
            </View>
          ))}
          <Caption>Bấm thử (đổi ô đang mở):</Caption>
          <View style={{ marginHorizontal: -layout.gutter, paddingTop: space[7] }}>
            <NavBar active={nav} badge={3} onNavigate={setNav} />
          </View>
        </Section>

        {/* ───── v3 còn dùng ───── */}
        <View style={{ gap: space[1], paddingTop: space[4], borderTopWidth: 1, borderTopColor: colors.line }}>
          <T variant="screen" accessibilityRole="header">
            Thành phần v3 còn dùng ở màn cũ
          </T>
          <T variant="sub">Chưa có bản v3.2 riêng hoặc là lớp bọc cũ (đánh dấu @deprecated). Chuyển theo từng đợt màn.</T>
        </View>

        <Section title="Ghi chú, tiêu đề mục, lối tắt">
          <InfoNote icon="pinok" title="Điểm đến vẫn là Chợ Bến Thành" text="Voucher chỉ giảm giá, không đổi địa chỉ đến." />
          <InfoNote tone="neutral" icon="clock" text="Hạn dùng: chưa rõ ngày kết thúc. Frego kiểm tra lại mỗi ngày và tự ẩn khi mã hết." />
          <InfoNote tone="deal" icon="ticket" title="Đã gắn 3 voucher" text="FREGO20 · Cà phê Mây · Quán bún Ngõ Nhỏ" />
          <InfoNote tone="white" icon="spark" text="Be rẻ nhất cho chuyến này sau khi trừ voucher." />
          <SectionTitle text="Đi đến đây được tặng voucher" tag="Tài trợ" />
          <SectionTitle text="Điều kiện" note="Chép từ bài gốc của Grab" />
          <SectionTitle text="Thẻ ngân hàng" size="sm" />
          <Row>
            <Shortcut label="Nhà" icon="home" onPress={noop} />
            <Shortcut label="Công ty" icon="brief" onPress={noop} />
            <Shortcut label="Thêm" icon="plus" variant="add" onPress={noop} accessibilityLabel="Thêm địa điểm đã lưu" />
          </Row>
          <Row gap={space[3]}>
            <BackButton onPress={noop} />
            <BackButton variant="float" onPress={noop} />
            <BackButton variant="soft" icon="close" onPress={noop} />
            <Caption>Thường · Nổi trên bản đồ · Đóng hộp thoại</Caption>
          </Row>
        </Section>

        <Section title="Tab phân đoạn, công tắc">
          <Tabs
            accessibilityLabel="Lọc thông báo"
            value={notifTab}
            onChange={setNotifTab}
            items={[
              { key: 'all', label: 'Tất cả' },
              { key: 'voucher', label: 'Voucher' },
              { key: 'trip', label: 'Chuyến đi', count: 1 },
            ]}
          />
          <Tabs
            accessibilityLabel="Loại xe"
            value={vehicleTab}
            onChange={setVehicleTab}
            items={[
              { key: 'bike', label: 'Xe máy', icon: 'bike' },
              { key: 'car4', label: 'Ô tô 4 chỗ', icon: 'car' },
              { key: 'car7', label: 'Ô tô 6–7 chỗ', icon: 'suv' },
            ]}
          />
          <Row gap={space[3]}>
            <Toggle checked={toggleA} onChange={setToggleA} accessibilityLabel="Công tắc mẫu bật" />
            <Caption>Bật</Caption>
            <Toggle checked={toggleB} onChange={setToggleB} accessibilityLabel="Công tắc mẫu tắt" />
            <Caption>Tắt</Caption>
          </Row>
        </Section>

        <Section title="Dữ liệu từ core (spread view model)" bare>
          <Banner
            chip="Quà chào mừng"
            title={`Giảm ${formatVnd(10000)} chuyến Be xe máy`}
            sub="Frego tự gắn mã khi bạn đặt xe"
            ticketAmount="−10K"
            ticketService="Be xe máy"
            onPress={noop}
          />
          <DealRow {...DEAL} onPress={noop} />
          <VoucherTicket {...GIFT} onPress={noop} />
          <VoucherTicket {...ATTACH} mode="attach" attached={attachLegacy} onToggle={() => setAttachLegacy((v) => !v)} />
          <CodeCard {...CODE} cta="Chi tiết ›" onPress={noop} />
          <CodeCard
            logo="be"
            brandLine="Be · mã ngân hàng"
            code="KLBIKE"
            title={`Giảm ${formatVnd(12000)} cho chuyến Be xe máy`}
            warnText="Cần thẻ KienLongBank"
            plainText="Xe máy"
            plainText2="Đến 31/12"
            metaText="Nguồn: kienlongbank.com · kiểm tra hôm nay"
            cta="Chi tiết ›"
            onPress={noop}
          />
          <CodeCard
            logo="gsm"
            brandLine="Green SM · tự áp, không cần mã"
            title="Giảm 25% mọi chuyến đến hết 28/02/2027"
            metaText="Nguồn: greensm.com · kiểm tra hôm nay"
          />
          {ROWS.map((r) => (
            <PriceRowCard key={r.service} row={r} onPress={noop} />
          ))}
          <NotifItem {...NOTIF} onPress={noop} />
          <NotifItem
            icon="gift"
            tone="deal"
            logo="cafe"
            title={`Cà phê Mây tặng bạn voucher ${formatDiscount(20000)}`}
            body="Dùng cho chuyến Grab ô tô đến khu Chợ Bến Thành, hạn 30/12."
            metaText="15:20 · Voucher"
            cta="Xem mã ›"
            unread
            onPress={noop}
          />
        </Section>

        <Section title="Thông báo đẩy, bản đồ, đầu màn, thanh đáy" bare>
          <View style={{ backgroundColor: colors.pushBg, borderRadius: radius.feature, padding: space[4] }}>
            <PushNotif
              title="Chuyến Be với mã FREGO20 thế nào?"
              body="Giá thật tiết kiệm được bao nhiêu? Bấm đánh giá để được cộng điểm."
            />
          </View>
          <Button
            label="Thử thông báo đẩy (PushHost)"
            variant="secondary"
            size="md"
            onPress={() =>
              push.show({
                title: `Cà phê Mây tặng bạn voucher ${formatDiscount(20000)}`,
                body: 'Dùng cho chuyến Grab ô tô đến khu Chợ Bến Thành, hạn 30/12. Bấm để xem mã.',
                time: 'vừa xong',
                link: '/dev/thanh-phan',
              })
            }
          />
          <View style={{ borderRadius: radius.feature, overflow: 'hidden' }}>
            <MapRoute height={250} from="Landmark 81" to="Chợ Bến Thành" />
          </View>
          <View style={{ marginHorizontal: -layout.gutter, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line }}>
            <ScreenHeader title="Lịch sử so giá" backLabel="Quay lại Tài khoản" onBack={noop} />
          </View>
          <View style={{ marginHorizontal: -layout.gutter }}>
            <BottomBar gap={4}>
              <Button label="Bắt đầu" onPress={noop} />
              <Button label="Xem voucher trước, đăng nhập sau" variant="text" size="sm" onPress={noop} />
            </BottomBar>
          </View>
        </Section>

        {/* ───── Bổ sung v3.2 (đợt Lấp) ───── */}
        <Section title="Bổ sung v3.2" sub="Thành phần và biến thể thêm theo yêu cầu các màn (IconButton, nút thích, TextLink, ObjectNote, RadioMark, Halo; biến thể mới của Button, FilterChip, Field, InfoNote (sm), Selectable (radio), StateView, Tabs, HeroChip, Card, ListCard, BottomBar, ScreenHeader, NotifItem)." bare>
          <Group title="IconButton · nút chỉ có icon, vùng chạm 44">
            <Row gap={space[3]}>
              <IconButton icon="share" accessibilityLabel="Chia sẻ" variant="e1" onPress={noop} />
              <IconButton icon="share" accessibilityLabel="Chia sẻ liên kết mời" variant="float" onPress={noop} />
              <IconButton icon="phone" accessibilityLabel="Gọi" variant="soft" onPress={noop} />
              <IconButton icon="lock" accessibilityLabel="Khoá" variant="plain" onPress={noop} />
              <IconButton icon="arrow" accessibilityLabel="Tiếp" shape="square" variant="e1" onPress={noop} />
            </Row>
          </Group>
          <Group title="Halo · tone brand, good, deal (V32-MaKhongConDung .mk-orb)">
            <Row gap={space[3]}>
              <Halo>
                <Object3D name="coupon" size="hero" />
              </Halo>
              <Halo tone="good">
                <Object3D name="check" size="hero" />
              </Halo>
              <Halo tone="deal">
                <Object3D name="hourglass" size="hero" />
              </Halo>
            </Row>
          </Group>
          <Group title="RadioMark · Halo">
            <Row gap={space[3]}>
              <RadioMark selected />
              <RadioMark selected={false} />
              <Halo>
                <Object3D name="buddy" size="row" />
              </Halo>
              <Object3D name="invite" size="row" />
              <Object3D name="popper" size="row" />
              <Object3D name="group" size="row" />
              <Object3D name="wave" size="row" />
            </Row>
          </Group>
          <Group title="IconButton like · nút thích bật/tắt (tim đặc bad, Pop 160ms, rung selection)">
            <Row gap={space[3]}>
              <IconButton like={likedA} likeTarget="Cà phê Mây" variant="e0" shape="rounded" iconSize={iconSize.md} onPress={() => setLikedA((v) => !v)} />
              <IconButton like={likedB} likeTarget="Quán bún Ngõ Nhỏ" variant="plain" iconColor={colors.muted} onPress={() => setLikedB((v) => !v)} />
              <IconButton icon="share" accessibilityLabel="Chia sẻ Cà phê Mây" variant="e0" shape="rounded" iconSize={iconSize.md} onPress={noop} />
            </Row>
          </Group>
          <Group title="TextLink · liên kết chữ tím, vùng chạm 44">
            <Row gap={space[4]}>
              <TextLink label="Xem hết" weight={700} onPress={noop} />
              <TextLink label="Bật hiện tên" chevron onPress={noop} />
              <TextLink label="Quản lý quyền dữ liệu" chevron onPress={noop} />
            </Row>
          </Group>
          <Group title="ObjectNote · bg, alt, card, good, goodCard">
            <ObjectNote object="gift" text="Frego gửi quà vào tuần sinh nhật của bạn." />
            <ObjectNote tone="alt" object="hourglass" text="Hạn dùng: chưa rõ ngày kết thúc. Frego sẽ ẩn mã khi nhiều người báo lỗi." />
            <ObjectNote tone="card" object="gift" text="Frego gửi quà vào tuần sinh nhật của bạn." />
            <ObjectNote tone="good" object="gift" text="Mã giới thiệu hợp lệ." />
            <ObjectNote tone="goodCard" object="gift" text="Đã nhận mã của Hà." />
          </Group>
          <Group title="InfoNote size sm · ô xác nhận gọn (.cm-ok)">
            <InfoNote tone="good" size="sm" icon="check" text="Hợp với bạn: áp dụng cho xe máy, mọi điểm đến." />
          </Group>
          <Group title="Selectable radio · hàng chọn một có chấm radio (V32-RuBanChonNoi)">
            <View accessibilityRole="radiogroup" accessibilityLabel="Chọn nơi gặp" style={{ gap: space[2] }}>
              {[
                { key: 'may', name: 'Cà phê Mây', sub: '900 m từ bạn' },
                { key: 'bun', name: 'Quán bún Ngõ Nhỏ', sub: '1,2 km từ bạn' },
              ].map((o) => (
                <Selectable
                  key={o.key}
                  wide
                  radio
                  selected={placePick === o.key}
                  onPress={() => setPlacePick(o.key)}
                  accessibilityLabel={`${o.name}, ${o.sub}`}
                  style={{ minHeight: 64, paddingVertical: space[2], paddingLeft: space[2], paddingRight: 14, gap: space[3] }}
                >
                  <Object3D name="cafe" size="row" tile="deal" />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <T variant="card" numberOfLines={1}>
                      {o.name}
                    </T>
                    <T variant="sub" numberOfLines={1}>
                      {o.sub}
                    </T>
                  </View>
                </Selectable>
              ))}
            </View>
          </Group>
          <Group title="Button · surfaceBrand, surfaceDanger, good, giá, badge đặc">
            <Button label="Thêm thẻ ngân hàng khác" variant="surfaceBrand" icon="plus" onPress={noop} />
            <Button label="Xóa dữ liệu khám phá" variant="surfaceDanger" icon="trashBin" onPress={noop} />
            <Button label="Đã chép mã" variant="good" icon="check" onPress={noop} />
            <Button label="Mở app Be" price={81000} onPress={noop} />
            <Button label="Báo giá thật" badge="+50" badgeTone="solid" onPress={noop} />
          </Group>
          <Group title="Button · deal (thẻ cảnh báo cam), textNeutral (nút chữ ink2)">
            <View style={{ borderRadius: radius.panel, padding: space[4], backgroundColor: colors.deal, gap: 14 }}>
              <T variant="sub" color={colors.dealInk}>
                Thông báo đang tắt trên điện thoại này.
              </T>
              <Button label="Mở Cài đặt điện thoại" variant="deal" size="sm" onPress={noop} />
            </View>
            <Row>
              <Button label="Tải dữ liệu của tôi" variant="text" size="sm" icon="download" block={false} onPress={noop} />
              <Button label="Xóa tài khoản" variant="textNeutral" size="sm" block={false} onPress={noop} />
            </Row>
          </Group>
          <Group title="ListRow · titleSuffix, dimmed (V32-QuyenDuLieu, V32-LichHen)">
            <ListCard divider="sides">
              <ListRow lead="none" title="Ghi khám phá" titleSuffix=" · Khi mở app" sub="Chỉ lưu các ô khoảng 150 m trên máy bạn" trail="chev" onPress={noop} />
              <ListRow lead="none" title="Lưu vào" meta="Lịch trên điện thoại" dimmed />
              <ListRow lead="none" title="Quyền truy cập Lịch" trail="done" doneLabel="Đã cho phép" dimmed onPress={noop} />
            </ListCard>
          </Group>
          <Group title="FilterChip · chỉ icon, nút bỏ, số đếm cam">
            <Row>
              <FilterChip label="" icon="search" accessibilityLabel="Tìm" onPress={noop} />
              <FilterChip label="ABC123" onRemove={noop} removeLabel="Bỏ mã ABC123" />
              <FilterChip label="Chưa báo giá" count={2} countTone="deal" onPress={noop} />
              <FilterChip label="Quán gần" role="link" onPress={noop} />
            </Row>
          </Group>
          <Group title="Field chỉ đọc · InfoNote good / có nội dung riêng">
            <Field label="Số điện thoại" value="0909 123 456" readOnly />
            <InfoNote tone="good" icon="check" text="Mã hợp lệ, đã gắn vào chuyến." />
            <InfoNote tone="deal" icon="info">
              <T variant="sub" color={colors.dealInk}>
                Nội dung riêng: <T variant="sub" weight={700} color={colors.dealInk}>chữ đậm</T> trong ghi chú.
              </T>
            </InfoNote>
          </Group>
          <Group title="StateView · trống có quầng, lỗi có vật 3D">
            <StateView kind="empty" halo object="coupon" title="Ví đang trống" titleVariant="screen" text="Gắn mã để thấy giá sau giảm." textVariant="body" />
            <StateView kind="error" object="lock" message="Chưa có quyền vị trí. Bạn có thể chọn điểm đón trên bản đồ." onRetry={noop} />
          </Group>
          <Group title="Tabs radio · HeroChip trắng">
            <Tabs
              role="radio"
              accessibilityLabel="Chọn chiều"
              value={notifTab}
              onChange={setNotifTab}
              items={[
                { key: 'all', label: 'Tất cả' },
                { key: 'voucher', label: 'Voucher' },
              ]}
            />
            <View style={{ backgroundColor: colors.primary, borderRadius: radius.panel, padding: space[3] }}>
              <HeroChip text="Quà của Cà phê Mây" tone="white" />
            </View>
          </Group>
          <Group title="Card / ListCard e1, e0 · BottomBar phẳng · ScreenHeader clear">
            <Card tone="e1">
              <T variant="card">Card e1 · thẻ nội dung nổi</T>
            </Card>
            <Card tone="e0">
              <T variant="card">Card e0 · hàng viền, không bóng</T>
            </Card>
            <ListCard tone="e0">
              <ListRow icon="clock" title="ListCard e0" sub="Danh sách bấm được" trail="chev" onPress={noop} />
            </ListCard>
            <View style={{ marginHorizontal: -layout.gutter, backgroundColor: colors.bg }}>
              <ScreenHeader variant="clear" title="Cài đặt thông báo" backLabel="Quay lại" onBack={noop} />
            </View>
            <View style={{ marginHorizontal: -layout.gutter }}>
              <BottomBar flat>
                <Button label="Lưu" onPress={noop} />
              </BottomBar>
            </View>
          </Group>
          <Group title="NotifItem v3.2 · vật 3D, logo góc; đã đọc e0">
            <NotifItem
              obj3d="coins"
              providerId={null}
              title="Bạn được cộng 50 điểm"
              body="Cảm ơn bạn đã báo giá chuyến Grab ô tô."
              metaText="Hôm qua, 18:05 · Chuyến đi"
              cta="Đổi voucher ›"
              onPress={noop}
            />
            <NotifItem
              obj3d="cafe"
              title={`Cà phê Mây tặng bạn voucher ${formatDiscount(20000)}`}
              body="Dùng cho chuyến Grab ô tô đến khu Chợ Bến Thành."
              metaText="15:20 · Voucher"
              cta="Xem mã ›"
              unread
              onPress={noop}
            />
          </Group>
        </Section>

        <Section title="Logo, bố cục cũ">
          <Row gap={space[3]}>
            <BrandLogo kind="grab" size={40} radius={12} />
            <BrandLogo kind="be" size={40} radius={12} />
            <BrandLogo kind="gsm" size={40} radius={12} />
            <BrandLogo kind="frego" size={40} radius={12} />
            <MonoLogo text="VP" />
            <MonoLogo text="Mo" />
            <BrandLogo kind="be" size={30} radius={9} frame="badge" />
          </Row>
          <Wordmark />
          <Card gap={8}>
            <T variant="card">Card v3 (bo 16): còn dùng ở màn cũ</T>
            <T variant="sub">Màn v3.2 dùng elevation.e0 / e1 với radius.row / panel.</T>
          </Card>
        </Section>
      </ScrollView>

      {/* Tầng trên cùng: toast và hộp thoại của bảng. */}
      <Toast {...toast.props} />
      <Sheet
        kind="dialog"
        alert
        visible={dialog}
        onClose={() => setDialog(false)}
        title="Huỷ liên kết VPBank?"
        subtitle="Mã VPBTRANSPORT sẽ không còn được gợi ý cho bạn. Có thể liên kết lại bất cứ lúc nào."
        footer={
          <View style={{ gap: space[2] }}>
            <Button label="Huỷ liên kết" variant="danger" onPress={() => setDialog(false)} />
            <Button label="Giữ liên kết" variant="secondary" onPress={() => setDialog(false)} />
          </View>
        }
      />
    </View>
  );
}
