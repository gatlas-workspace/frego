/**
 * Dữ liệu mẫu DEMO cho Rủ bạn (5j1–5j6) và Lịch hẹn (4j), theo bảng V32-RuBan*, V32-LichHen (docs/design/v32/FLOW5J.md).
 * CHỈ dùng cho DEMO: chưa có bảng `meetups`, `meetup_members` (chờ migration M9, G24). Bản Supabase trả rỗng.
 * Kiểu bản ghi dưới đây mô phỏng hàng của bảng tương lai: hẹn giữ ảnh chụp nơi hẹn và ưu đãi lúc tạo.
 */
import type { Object3DKey } from '../catalog';
import type { ProviderId, VehicleClass } from '../types';
import { DEMO_USER_ID, vn } from './base';

export type MeetupMemberStatus = 'pending' | 'accepted' | 'declined';

export interface MeetupSeedMember {
  /** id thành viên trong hẹn (không phải id người dùng). */
  id: string;
  /** Người dùng Frego (null = mời qua liên kết, chưa có tài khoản). */
  userId: string | null;
  name: string;
  status: MeetupMemberStatus;
  respondedAt: string | null;
}

export interface MeetupSeedPlace {
  /** Điểm đến cho luồng đặt xe: "biz:<quán>" hoặc id địa điểm. */
  ref: string;
  name: string;
  /** Loại nơi, VD "Cà phê". */
  kind: string;
  /** Cụm sau "rủ bạn …", VD "đi cà phê". */
  activity: string;
  address: string;
  /** Địa chỉ ngắn (thẻ nơi 5j2, 5j4), VD "46 Lê Thánh Tôn, Bến Thành". */
  addressShort: string;
  object3d: Object3DKey;
  lat: number;
  lng: number;
  /** Giờ mở cửa "07:00 – 22:00" (null = không rõ). */
  openHours: string | null;
}

export interface MeetupSeedDeal {
  campaignId: string;
  providerId: ProviderId;
  vehicleClass: VehicleClass;
  amount: number;
  radiusM: number;
  /** Giờ kết thúc khung tặng trong ngày, VD "19:00". */
  hoursTo: string;
  /** Hạn dùng của mã. */
  expiresAt: string;
}

export interface MeetupSeed {
  id: string;
  /** Mã trong liên kết frego.vn/r/<mã>. */
  code: string;
  hostUserId: string;
  hostName: string;
  place: MeetupSeedPlace;
  deal: MeetupSeedDeal | null;
  startsAt: string;
  note: string | null;
  status: 'active' | 'cancelled';
  createdAt: string;
  members: MeetupSeedMember[];
}

/** Đồng hồ của kịch bản mẫu: bảng V32 vẽ ngày Thứ Bảy 05/12/2026, lúc Minh Anh vừa gửi lời mời (10:12). */
export const MEETUP_DEMO_NOW = vn('2026-12-05 10:45');

const PLACE_MAY: MeetupSeedPlace = {
  ref: 'biz:biz-cafe-may',
  name: 'Cà phê Mây',
  kind: 'Cà phê',
  activity: 'đi cà phê',
  address: '46 Lê Thánh Tôn, Bến Thành, Quận 1',
  addressShort: '46 Lê Thánh Tôn, Bến Thành',
  object3d: 'cafe',
  lat: 10.7733,
  lng: 106.699,
  openHours: '07:00 – 22:00',
};

const PLACE_SEN: MeetupSeedPlace = {
  ref: 'biz:biz-tra-sen',
  name: 'Tiệm trà Sen',
  kind: 'Trà',
  activity: 'đi uống trà',
  address: 'Đường Phan Chu Trinh, Bến Thành, Quận 1',
  addressShort: 'Phan Chu Trinh, Bến Thành',
  object3d: 'tea',
  lat: 10.7738,
  lng: 106.6985,
  openHours: '07:00 – 22:00',
};

const PLACE_BUN: MeetupSeedPlace = {
  ref: 'biz:biz-bun-ngo-nho',
  name: 'Quán bún Ngõ Nhỏ',
  kind: 'Ăn uống',
  activity: 'đi ăn bún',
  address: 'Đường Tôn Thất Thiệp, Bến Nghé, Quận 1',
  addressShort: 'Tôn Thất Thiệp, Bến Nghé',
  object3d: 'bowl',
  lat: 10.7752,
  lng: 106.7036,
  openHours: '07:00 – 22:00',
};

const PLACE_CV: MeetupSeedPlace = {
  ref: 'cv-23-9',
  name: 'Công viên 23/9',
  kind: 'Công viên',
  activity: 'đi dạo công viên',
  address: 'Đường Phạm Ngũ Lão, Quận 1',
  addressShort: 'Phạm Ngũ Lão, Quận 1',
  object3d: 'park',
  lat: 10.7687,
  lng: 106.693,
  openHours: null,
};

const DEAL_MAY: MeetupSeedDeal = {
  campaignId: 'cp-may-chieu',
  providerId: 'grab',
  vehicleClass: 'car4',
  amount: 20000,
  radiusM: 500,
  hoursTo: '19:00',
  expiresAt: vn('2026-12-31 23:59'),
};

const DEAL_SEN: MeetupSeedDeal = {
  campaignId: 'cp-tra-sen',
  providerId: 'be',
  vehicleClass: 'bike',
  amount: 10000,
  radiusM: 300,
  hoursTo: '19:00',
  expiresAt: vn('2026-12-31 23:59'),
};

const DEAL_BUN: MeetupSeedDeal = {
  campaignId: 'cp-bun-trua',
  providerId: 'grab',
  vehicleClass: 'bike',
  amount: 10000,
  radiusM: 1000,
  hoursTo: '21:00',
  expiresAt: vn('2026-12-15 23:59'),
};

/** Nơi gợi ý ở 5j1 (bảng V32-RuBanChonNoi): khoảng cách tính từ vị trí mẫu của người dùng. */
export interface MeetupPlaceOptionSeed {
  key: string;
  group: 'deal' | 'fav';
  place: MeetupSeedPlace;
  distanceM: number;
  deal: MeetupSeedDeal | null;
}

export const meetupPlaceOptions: MeetupPlaceOptionSeed[] = [
  { key: 'may', group: 'deal', place: PLACE_MAY, distanceM: 350, deal: DEAL_MAY },
  { key: 'sen', group: 'deal', place: PLACE_SEN, distanceM: 500, deal: DEAL_SEN },
  { key: 'bun', group: 'deal', place: PLACE_BUN, distanceM: 750, deal: DEAL_BUN },
  { key: 'cv', group: 'fav', place: PLACE_CV, distanceM: 600, deal: null },
];

/** Bạn trên Frego ở 5j2 (DEMO; bản thật cần quyết định P6 về danh bạ). */
export const meetupFriends: { id: string; name: string }[] = [
  { id: 'fr-lan', name: 'Lan N.' },
  { id: 'fr-ha', name: 'Hà P.' },
  { id: 'fr-quoc', name: 'Quốc V.' },
  { id: 'fr-thao', name: 'Thảo D.' },
  { id: 'fr-tuan', name: 'Tuấn K.' },
];

const U_LAN = '00000000-0000-4000-8000-0000000000d1';
const U_HA = '00000000-0000-4000-8000-0000000000d2';
const U_QUOC = '00000000-0000-4000-8000-0000000000d3';
const U_THAO = '00000000-0000-4000-8000-0000000000d4';

export const meetups: MeetupSeed[] = [
  // 5j3, 4j: Minh Anh (người dùng DEMO) rủ Lan N. và Hà P.
  {
    id: 'mt-may',
    code: '7KQ2M',
    hostUserId: DEMO_USER_ID,
    hostName: 'Minh Anh',
    place: PLACE_MAY,
    deal: DEAL_MAY,
    startsAt: vn('2026-12-05 15:00'),
    note: 'Cà phê chiều nay nhé? Mình đặt bàn tầng 2.',
    status: 'active',
    createdAt: vn('2026-12-05 10:12'),
    members: [
      { id: 'mm-may-lan', userId: U_LAN, name: 'Lan N.', status: 'accepted', respondedAt: vn('2026-12-05 10:20') },
      { id: 'mm-may-ha', userId: U_HA, name: 'Hà P.', status: 'pending', respondedAt: null },
    ],
  },
  // 5j4: lời mời người dùng DEMO chưa trả lời.
  {
    id: 'mt-sen',
    code: '4HN8W',
    hostUserId: U_LAN,
    hostName: 'Lan N.',
    place: PLACE_SEN,
    deal: DEAL_SEN,
    startsAt: vn('2026-12-06 16:00'),
    note: 'Chiều mai đi trà nhé? Tiệm có chỗ ngồi ngoài trời.',
    status: 'active',
    createdAt: vn('2026-12-05 09:40'),
    members: [
      { id: 'mm-sen-me', userId: DEMO_USER_ID, name: 'Minh Anh', status: 'pending', respondedAt: null },
      { id: 'mm-sen-ha', userId: U_HA, name: 'Hà P.', status: 'pending', respondedAt: null },
    ],
  },
  // 5j5: lời mời người dùng DEMO đã nhận lời.
  {
    id: 'mt-bun',
    code: '9QT5B',
    hostUserId: U_QUOC,
    hostName: 'Quốc V.',
    place: PLACE_BUN,
    deal: DEAL_BUN,
    startsAt: vn('2026-12-07 11:30'),
    note: 'Trưa thứ Hai ăn bún nha.',
    status: 'active',
    createdAt: vn('2026-12-05 08:15'),
    members: [
      { id: 'mm-bun-me', userId: DEMO_USER_ID, name: 'Minh Anh', status: 'accepted', respondedAt: vn('2026-12-05 08:30') },
      { id: 'mm-bun-thao', userId: U_THAO, name: 'Thảo D.', status: 'accepted', respondedAt: vn('2026-12-05 09:02') },
    ],
  },
];
