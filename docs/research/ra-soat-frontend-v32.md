---
type: note
status: hieu-luc
ngay: 2026-12-05
---

# Rà soát front-end Frego theo V32: hiện trạng code và các đợt dựng (05/12/2026)

Báo cáo này gộp kết quả của 7 nhánh rà chỉ đọc. Các nhánh là: app khởi đầu và tài khoản, app chuyến, app Ví và Rủ bạn, app Khám phá, web doanh nghiệp và trang công khai, web quản trị, nền tảng. Không file nào trong repo bị sửa.

Nguồn thiết kế là bản sao canvas "UI v3.2 · bản chốt để code" nằm trong thư mục tạm. Canvas gốc là artifact `cba6a887-3a11-4aa3-94fe-bee8b4119850`, xem mục 6. Bằng chứng `file:dòng` lấy nguyên từ các nhánh rà, số dòng chỉ để tham khảo.

Quy ước đường dẫn trong ma trận:
- `m/…` là `apps/mobile/src/…`
- `w/…` là `apps/web/src/…`
- `core/…` là `packages/core/src/…`

Cột dữ liệu dùng ba nhãn:
- **có sẵn**: service hiện có đáp ứng được.
- **đọc mới**: cần thêm hàm đọc mới trong service. DEMO làm được.
- **tin cậy**: cần RPC tiền, điểm hoặc quyền mới, nên phải sửa cả `memory.ts` lẫn SQL. Phần này thuộc luồng backend.

---

## 1. Tóm tắt số liệu

### 1.1 Trạng thái theo nhóm (đếm thô, theo từng dòng của các nhánh rà)

| Nhóm | Số dòng | khớp | lệch nhỏ | lệch lớn | chưa có |
|---|---:|---:|---:|---:|---:|
| Nền tảng app (token, thành phần, chuyển động, 3D, giá "~") | 23 | 0 | 5 | 12 | 6 |
| Nền tảng web (bộ thành phần Web*, CopyText, RoleGate) | 17 | 10 | 5 | 0 | 2 |
| App khởi đầu, tài khoản, thông báo, NavBar (nhóm 0 và 4) | 17 | 0 | 4 | 12 | 1 |
| App chuyến (nhóm 1–3, gồm V32-DeXuat) | 19 | 0 | 11 | 6 | 2 |
| App Ví, điểm, lịch sử, /moi, Rủ bạn, Lịch hẹn | 15 | 0 | 6 | 2 | 7 |
| App Khám phá (nhóm 5) | 12 | 0 | 0 | 0 | 12 |
| Web doanh nghiệp và trang công khai | 17 | 3 | 9 | 4 | 1 |
| Web quản trị | 15 | 5 | 4 | 6 | 0 |
| **Tổng** | **135** | **18** | **44** | **42** | **31** |

Sau khi bỏ các dòng trùng giữa các nhánh, còn khoảng 129 hạng mục (xem 2.10). Sáu dòng trùng là:
- V32-DeXuat trùng với nền tảng app;
- V32-ThanhDieuHuong trùng với NavBar;
- V32-TrangMoi có ở 2 nhánh;
- V32-RuBanWeb có ở 2 nhánh;
- WebSidebar và WebTopbar ở nhánh nền tảng trùng với nhánh web.

**Đọc nhanh:**
- **App mobile vẫn ở mức UI v3.** Đầu file màn ghi "thiết kế UI v3", ví dụ `m/app/(tabs)/index.tsx:1`, `m/app/chuyen/so-gia.tsx:1`. Các thành phần M2 chưa có: Ticket, Hero, Object3D, FilterChip, Selectable, StateView, Toast, PriceSwap, Shake, Celebrate, hàm giá "~". NavBar còn 4 ô (`m/components/ui/NavBar.tsx:8-15`). Code vẫn dùng Float, Rise stagger, Blink và Shimmer mà v3.2 đã cấm (`m/components/motion/index.tsx:59-196`). Phần lớn chỗ lệch của các màn nằm ở lớp nền, không nằm ở dữ liệu.
- **Khám phá chưa có màn nào: 12/12 bảng chưa có.** Core đã có `explore.ts`, `hexgrid.ts` và RPC like/likers, nhưng app chưa nối `createExploreService` (`m/lib/api.tsx:107`).
- **Web quản lý (cổng doanh nghiệp, quản trị) gần khớp bộ Web*.** Lệch lớn chỉ dồn vào vài màn có nghiệp vụ mới:
  - DN 3: giờ và ngày tặng;
  - DN 7: giờ, ghim, ngành;
  - DN 8: ưu đãi tại quầy;
  - QT 2, 3, 7, 8, 9, 11.
  Phần lớn các nút mới ở những màn này cần lệnh tin cậy.

### 1.2 Ước lượng ngày công (đã bỏ dòng trùng, dòng "khớp" tính 0 ngày)

Quy đổi: S = 0,25–0,5 ngày (danh nghĩa 0,5), M = 0,5–1,5 (danh nghĩa 1), L = 1,5–3 (danh nghĩa 2,5).

| Đợt (mục 4) | Hạng mục S/M/L | Cận dưới | Danh nghĩa | Cận trên |
|---|---|---:|---:|---:|
| Đợt 0 app: nền tảng M2 | 8/13/2 | 11,5 | 22 | 29,5 |
| Đợt 0 web: nền tảng web | 5/0/0 | 1,25 | 2,5 | 2,5 |
| Đợt 1: khởi đầu, tài khoản, thông báo | 5/10/0 | 6,25 | 12,5 | 17,5 |
| Đợt 2: chuyến (gồm YeuCauDangNhap trong so-gia) | 8/7/3 | 10 | 18,5 | 23,5 |
| Đợt 3: Ví, điểm, lịch sử (gồm MaKhongConDung) | 3/4/1 | 4,25 | 8 | 10,5 |
| Đợt 4: Khám phá (M8) | 6/4/2 | 6,5 | 12 | 15 |
| Đợt 5: web doanh nghiệp | 5/4/1 | 4,75 | 9 | 11,5 |
| Đợt 6: web quản trị | 3/6/1 | 5,25 | 10 | 13,5 |
| Đợt 7: web công khai (/moi, /dieu-khoan, /quyen-rieng-tu, giá "~" ở landing) | 2/1/0 | 1 | 2 | 2,5 |
| **Cộng phạm vi front-end** | | **50,75** | **96,5** | **126** |
| Đợt 8: Rủ bạn và Lịch hẹn (M9, có điều kiện) | 0/5/2 | 5,5 | 10 | 13,5 |

Ghi chú:
- Số trên là ngày-người. Các nhánh đều nhận định rằng nhiều chỗ lệch ở màn "tự hết" khi thay bằng thành phần M2. Vì vậy với các đợt màn, cận dưới sát thực tế hơn.
- Nhánh nền tảng ước M2 khoảng 2–3 tuần. Nhánh Khám phá ước 2,5–3 tuần, khớp M8 trong plan.
- Ước đoán thô: nếu chạy 3–4 luồng song song (mục 4.3) thì mất khoảng 6–8 tuần lịch. Con số này chưa tính thời gian chờ chốt các câu treo ở mục 5.

---

## 2. Ma trận đầy đủ

### 2.1 Nền tảng app

| Bảng | Route/file | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| Token màu, bo, bóng | `m/theme/tokens.ts` (`:9` #F5F6FA, `:134`, `:142`, `:150`) | lệch lớn | M | có sẵn | T1; alias tên cũ tới cuối M4 |
| Thang chữ T | `m/components/ui/Text.tsx`, `tokens.ts:175-185` | lệch lớn | M | có sẵn | Token |
| Hàm giá "~" và Price | chưa có (`core/format.ts:20-28` chỉ có khoảng) | chưa có | M | đọc mới: `formatVndApprox`, trường `approxText` ở `vouchers.ts`/`user.ts` | P22, T, PriceSwap |
| Code (t-code) | chưa có (`CodeCard.tsx:80`, `VoucherHero.tsx:93`) | chưa có | S | có sẵn | T; chuyển `spellCode` lên ui |
| Button | `m/components/ui/Button.tsx` | lệch nhỏ | S | có sẵn | T1 |
| Selectable | chưa có (đang dùng `Tabs.tsx`, `Pill`) | chưa có | M | có sẵn | Object3D, VehicleTile, Price, Chip |
| FilterChip | `ui/Pill.tsx` (gần nhất) | lệch lớn | S | có sẵn | Token |
| Chip c-good/c-deal/c-brand/c-neu | `ui/Chip.tsx` | lệch nhỏ | S | có sẵn | Token |
| Ticket | `ui/VoucherTicket.tsx` (+ CodeCard, VoucherHero) | lệch lớn | L | đọc mới: nguồn, hãng, loại xe, loại quán trong WalletGiftView và AttachItemView | T1, GC-07, Object3D, VehicleTile, Button, Price, Code |
| Hero | `screens/wallet/PointsHero.tsx`, `Card.tsx:234` | lệch lớn | M | có sẵn | Token, T, Button trắng |
| Object3D và registry | chưa có (không có `apps/mobile/assets/3d`) | chưa có | M | đọc mới: bảng ngành → loại → ảnh trong `catalog.ts` | L4, L5, P11 |
| VehicleTile (xe 3D) | `ui/VehicleTile.tsx` | lệch lớn | M | có sẵn | Object3D |
| Icon 16/20/24, nét 2 | `ui/Icon.tsx`, `core/icons.ts` | lệch nhỏ | S | có sẵn | glyph quạt nút Khám phá |
| NavBar 5 ô | `ui/NavBar.tsx`, `m/app/(tabs)/_layout.tsx` | lệch lớn | M | có sẵn (`unreadCount`) | Icon, route `(tabs)/kham-pha` tạm, T6, QĐ25 |
| Sheet và ExploreSheet | `ui/Sheet.tsx` | lệch lớn | M | có sẵn | L2, kiểu nút đóng (EM-05), T |
| StateView (skel/empty/err) | `ui/EmptyState.tsx` + Shimmer | lệch lớn | M | có sẵn | Object3D, Button btn-2 |
| Toast | chưa có | chưa có | S | có sẵn | FadeIn |
| Chuyển động (Pop, FadeIn, PriceSwap, Shake, Celebrate, nhấn .985) | `m/components/motion/index.tsx` | lệch lớn | M | có sẵn | L2 |
| Haptics | chưa có | chưa có | S | có sẵn | cài `expo-haptics` (plan §6 đã duyệt, hỏi lại), dev build |
| Field | `ui/Field.tsx` | lệch nhỏ | S | có sẵn | T1 (viền ô), StateView |
| ListRow, CheckRow, Avatar, AvatarStack | `ui/ListRow.tsx` (3 cái sau chưa có) | lệch lớn | M | có sẵn; Avatar cần đọc mới nếu chốt P5 | Object3D, P5, P11 |
| Thành phần v3 còn lại (Banner, InfoNote, NotifItem, PriceRowCard, ScreenHeader, BackButton…) | `m/components/ui/*` | lệch nhỏ | L | có sẵn | Token, T, Price, Object3D, Icon |
| Bảng thành phần dev | `m/app/dev/thanh-phan.tsx` | lệch lớn | M | dữ liệu mẫu | mọi thành phần trên |

### 2.2 Nền tảng web

| Bảng | Route/file | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| WebBangThanhPhan | `w/app/dev/thanh-phan/page.tsx` | khớp | S | — | chữ mẫu FREGO20 so với FREGO10 |
| WebButton | `w/components/web/Button.tsx` | khớp | S | — | — |
| WebInput | `…/Input.tsx` | khớp | S | — | — |
| WebTable | `…/Table.tsx` | khớp | S | — | — |
| WebTabs | `…/Tabs.tsx` | lệch nhỏ (có chủ ý) | S | — | — |
| WebToggle | `…/Toggle.tsx` | khớp | S | — | — |
| WebSegmented | `…/Segmented.tsx` | lệch nhỏ | S | — | T3 |
| WebStatus, WebStatCard, WebBarChart, WebCallout, WebCheck | `w/components/web/*` | khớp | S | — | — |
| Token web | `w/app/globals.css` | lệch nhỏ | S | — | T3, T4 |
| WebSidebar, WebTopbar | trùng nhánh web (2.8, 2.9) | lệch nhỏ | — | — | xem 2.10 |
| CopyText 3 bậc | chưa có (mẫu ở `InviteCode.tsx`, `CopyField.tsx`) | chưa có | S | — | — |
| RoleGate | chưa có | chưa có | S | tin cậy: `adminRole` trong phiên, `canAdmin` (M1) | M1, P15 |

### 2.3 App khởi đầu, tài khoản, thông báo (nhóm 0 và 4)

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| V32-ChaoMung | `m/app/chao-mung.tsx` | lệch lớn | M | có sẵn: `brand.ts`, `continueAsGuest` | Hero, Object3D, Ticket mini, T1 (màu cuống Green SM), bỏ Float |
| V32-QuaChaoMung | bước Welcome trong `m/app/xac-nhan.tsx:160-222` | lệch lớn | M | có sẵn: `getWallet().gifts.metaText`, `ensureWelcomeVoucher` | Ticket, Celebrate, Object3D, câu trùng với XacNhan |
| V32-DangNhap | `m/app/dang-nhap.tsx` | lệch nhỏ | S | có sẵn: `sendOtp` | Field, Shake, Object3D, BottomBar 56 (T1) |
| V32-YeuCauDangNhap | ModalSheet trong `m/app/chuyen/so-gia.tsx:212-257` | lệch lớn | M | có sẵn (cần tham số điều hướng `returnTo`) | Sheet, Ticket, VehicleTile, Button btn-2. **Làm ở đợt 2** vì nằm trong so-gia |
| V32-XacNhan | `m/app/xac-nhan.tsx` | lệch lớn | M | có sẵn: `verifyOtp`, `sendOtp`, `getMe` | OtpInput bỏ Blink, Shake, Celebrate, Ticket, câu tự xác nhận khi đủ 6 số |
| V32-ThongTin | `m/app/thong-tin.tsx` | lệch lớn | M | có sẵn: `getMe`, `updateProfile`, referral (`user.ts:833,864,1838-1889`) | Field, FilterChip, Selectable, VehicleTile, Sheet, StateView |
| V32-SuaThongTin | `thong-tin.tsx?tu=tai-khoan` | lệch lớn | M | có sẵn: `maskedPhone`, `brand.company.supportEmail` | ScreenHeader v3.2, Field chỉ đọc, câu tách route |
| V32-LienKet | `m/app/lien-ket.tsx` | lệch lớn | M | có sẵn: `getLinks`, `link`, `unlink` | Sheet, Chip, Selectable; hỏi trước khi gỡ mục Gmail (QĐ10, "để sau") |
| V32-TaiKhoan | `m/app/(tabs)/tai-khoan.tsx` | lệch lớn | M | đọc mới: `getMe` tách app đã cài khỏi `linkedSummary`, thêm `exploreTracking` | Hero, ListRow, Sheet, màu nút xoá, G24, P13 |
| V32-TaiKhoanKhach | nhánh guest trong `tai-khoan.tsx` | lệch lớn | S | có sẵn | Hero, ListRow, mục Liên hệ dùng chung, câu "Thoát chế độ khách" |
| V32-QuyenRiengTu | `m/app/quyen-rieng-tu.tsx` | lệch lớn | S | có sẵn: `getConsents`, `updateConsents`. "Kết nối danh bạ" cần cột `consents.contacts` (P6) | SwitchRow, Object3D, P6, P18, QĐ25, câu nút quay lại |
| V32-QuyenDuLieu | `quyen-rieng-tu.tsx?tu=tai-khoan` | lệch lớn | M | có sẵn; **tin cậy**: "Yêu cầu xóa dữ liệu (30 ngày)" | Toast, Sheet, StateView, P13, P6, P18 |
| V32-CaiDatThongBao | `m/app/cai-dat-thong-bao.tsx` | lệch nhỏ | S | có sẵn: `getNotificationPrefs`; quyền thông báo của máy chờ L6 | SwitchRow, Object3D, L6, P19 |
| V32-ThongBao | `m/app/(tabs)/thong-bao.tsx` | lệch nhỏ | M | đọc mới nhỏ: NotificationView thêm khoá 3D, hãng, loại xe; chưa có category `friend` | FilterChip, NotifItem, VehicleTile, StateView, P5/G24 |
| V32-ThongBaoKhach | chưa có | chưa có | S | có sẵn (`guest`) | StateView, NavBar 5 ô |
| V32-GioiThieu | `m/app/gioi-thieu.tsx` | lệch nhỏ | M | có sẵn: referral (`user.ts:1838-1895`) | Hero, Code, Chip, Sheet, Shake, Pop; bỏ Float và Rise |
| V32-ThanhDieuHuong | `ui/NavBar.tsx` + `(tabs)/_layout.tsx` | lệch lớn | M | có sẵn | trùng NavBar 5 ô ở 2.1 |

### 2.4 App chuyến (nhóm 1–3)

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| V32-DeXuat (GC-01…GC-10) | lớp nền (`tokens.ts`, `ui/*`, `motion`, `format.ts`) | lệch lớn | L | đọc mới: hàm giá "~" | trùng 2.1; DeXuat câu 1–12, P22 |
| V32-TrangChu | `m/app/(tabs)/index.tsx` + `home/*` | lệch lớn | M | đọc mới: BannerView thêm mã và HSD, DealView thêm khoá 3D, truyền `vehicleClass` | Ticket, Selectable, NavBar 5 ô, StateView, T2, G07, T6 |
| V32-TrangChuKhach | `index.tsx`, chưa có nhánh khách | lệch lớn | S | đọc mới nhỏ: hãng và loại xe của quà chào mừng cho khách | sau TrangChu, G11 |
| V32-TimKiem | `m/app/tim-kiem.tsx` | lệch nhỏ | S | có sẵn | FilterChip, StateView, Object3D |
| V32-DiemDon | `m/app/diem-don.tsx` | lệch nhỏ | S | có sẵn | StateView, FilterChip, Button btn-2 |
| V32-ChonDiemDonBanDo | `chon-tren-ban-do.tsx?muc=diem-don` | lệch nhỏ | M | có sẵn: `describePoint` | Object3D (ghim 3D), StateView, Sheet, T6 |
| V32-ChonTrenBanDo | `m/app/chon-tren-ban-do.tsx` | lệch nhỏ | S | có sẵn | làm cùng ChonDiemDonBanDo |
| V32-ThemDiaDiem | `m/app/them-dia-diem.tsx` | lệch nhỏ | S | có sẵn | FilterChip, Selectable, câu link "Chọn trên bản đồ" |
| V32-BanDoChuyen | chưa có route riêng (gần nhất là chế độ giãn của `MapHeader.tsx`) | lệch lớn | M | có sẵn: `usableSponsors`, `routeLine` | Object3D, Sheet, Toast, T6, L3, G22, G15 |
| V32-GanVoucher | `m/app/chuyen/gan-voucher.tsx` + `CodeGroup.tsx` | lệch lớn | L | đọc mới: giá trước và sau mã theo nhóm hãng × loại xe, tóm tắt "giảm đến …" | Ticket, FilterChip, Price + PriceSwap, Pop, Shake, Toast, T1, G07 |
| V32-GanVoucherXe (2a') | chưa có | chưa có | L | có sẵn trên DEMO. Dòng "Xe tới sau N phút" không có nguồn (API hãng, để sau) | T2, G22, G12/P17; làm sau TrangChu |
| V32-SoGia | `m/app/chuyen/so-gia.tsx` + `PriceOption`, `VehicleTabs` | lệch lớn | L | có sẵn: `compare` (công tắc "Dùng mã" gọi với selection rỗng) | Price + PriceSwap, Selectable, StateView, Switch, T1 (bỏ thẻ tím), P17, G12, G22 |
| V32-QuangCao | `m/app/chuyen/quang-cao.tsx` (có banner) | lệch nhỏ | M | có sẵn: `sponsorAd`; tiêu đề ưu đãi tại quầy chờ M6 | Ticket, Object3D, Sheet, DeXuat câu 8, G09-B, G15 |
| V32-QuangCaoGon | `quang-cao.tsx` (không banner) | lệch nhỏ | S | có sẵn | làm cùng QuangCao |
| V32-MoApp | `m/app/chuyen/mo-app.tsx` + `CodeBox`, `Steps` | lệch nhỏ | M | có sẵn. **Tin cậy (backend)**: `mark_opened` thay `scheduleCodeUsed` (`openProviderApp.ts:55-64`), thuộc M3, chờ P1 | Hero, Code, Price, Pop, P1, DeXuat câu 4, G01 |
| V32-MoAppBe | `mo-app.tsx` (không nhận điểm đến) | lệch nhỏ | S | đọc mới nhỏ: nhãn nguồn mã trong OpenAppView | làm cùng MoApp |
| V32-MoAppKhongMa | `mo-app.tsx` (`code = null`) | lệch nhỏ | S | có sẵn (`autoPromo` ở `catalog.ts:31`) | G12, P17 |
| V32-MaKhongConDung | chưa có (`ma/[id].tsx:76`, `voucher/[id].tsx:43` chỉ có EmptyCard) | chưa có | M | có sẵn trên DEMO. Trên Supabase cần đọc mới: RLS chỉ cho đọc mã `live` | Ticket xám, StateView, G03, G07. **Làm ở đợt 3** (chung file với Ví) |
| V32-BaoGia | `m/app/bao-gia/[tripId].tsx` | lệch nhỏ | M | có sẵn: `reportPrice`, `submitShopPhoto` | Celebrate, StateView, Price, route Khám phá tạm, DeXuat câu 9–10, G10 |

### 2.5 App Ví, điểm, lịch sử

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| V32-ViVoucher | `m/app/(tabs)/vi.tsx` + `wallet/GiftTicket.tsx` | lệch lớn | L | đọc mới: địa chỉ quán, loại vé, HSD đủ năm, chip tin cậy. **Tin cậy**: mã quầy MAY-2T1 và trạng thái (M6, G09-B), khung giờ ưu đãi (M3, P4) | Hero, Ticket, FilterChip có badge, NavBar 5 ô, Code, P14/G08, P10 |
| V32-ViKhach | `vi.tsx` (chưa đọc cờ `guest`) | lệch nhỏ | S | có sẵn | FilterChip, StateView |
| V32-ViTrong | `vi.tsx` nhánh trống | lệch nhỏ | S | có sẵn | StateView, bỏ Float |
| V32-ChiTietVoucher | `m/app/voucher/[id].tsx` + `VoucherHero.tsx` | lệch lớn | M | đọc mới: `endsText` ("Còn N ngày") | Hero, Code, Object3D, P14/G08, T1 |
| V32-ChiTietMa | `m/app/ma/[id].tsx` | lệch nhỏ | S | có sẵn | Hero, Code, Button btn-2 sm |
| V32-DiemThuong | `m/app/diem-thuong.tsx` | lệch nhỏ | M | có sẵn: `getPoints`, `redeemReward` | Hero, Ticket, Sheet, Celebrate, câu +10/+50 |
| V32-LichSu | `m/app/lich-su.tsx` + `TripCard.tsx` | lệch nhỏ | M | đọc mới: `listTrips` thêm hãng, loại xe, giá "~", số giảm, kết quả báo nhanh | Price "~", FilterChip, Object3D, P1 |
| V32-TrangMoi (/moi) | `w/app/moi/[ma]/page.tsx` + `InviteCode.tsx` | **lệch nhỏ / lệch lớn** (2 nhánh chấm khác nhau) | M | có sẵn: `referral_owner_name`, `POINTS_RULES.referral` | CopyText, ảnh 3D web, Sheet web, T4, S10. Xếp vào đợt 7 |

### 2.6 App Khám phá (nhóm 5)

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| V32-KhamPha (5a) | chưa có (`(tabs)/_layout.tsx:6-7` có 4 tab) | chưa có | L | có sẵn: `explore.pins` (`explore.ts:382`). Đọc mới: kho ô đã mở trên máy (AsyncStorage), nhãn a11y của ghim. Phải nối `createExploreService` vào `lib/api.tsx` | NavBar 5 ô, ExploreMap (+.web), ghim 3D, FilterChip, ExploreSheet, L2, L3, L5, P11, P18, P21, T6, spike S2/S3 |
| V32-KhamPhaDeXuat (5a1) | chưa có | chưa có | M | đọc mới: tách `distanceText`, thêm `dealText` cho ExploreListItem | ExploreSheet, Toast, haptics |
| V32-KhamPhaGanDay (5a2) | chưa có | chưa có | S | có sẵn: `myPlaces('liked')` (+ `dealText`) | ExploreSheet |
| V32-KhamPhaHayDen (5a3) | chưa có | chưa có | S | đọc mới: bỏ `local.visits` trong `visitCounter` (`explore.ts:316-320`) theo DECISIONS #24, kéo theo sửa `explore.test.ts:32-34` | P21 |
| V32-KhamPhaLuotDung (5h) | chưa có | chưa có | S | có sẵn; nút Bạn bè thuộc M9 | P5, P6 |
| V32-KhamPhaQuan (5b) | chưa có | chưa có | L | đọc mới: đủ danh sách chiến dịch của quán (giờ, HSD, bán kính), "Đang mở · đến …". **Tin cậy**: vé "Quà riêng" (G08) | Ticket, ExploreMap, Sheet, `lib/openMaps.ts`, P14/G08, P11, P1 |
| V32-KhamPhaDiaDiem (5c) | chưa có | chưa có | M | đọc mới: `nearbyDeal` thêm dịch vụ, giờ, HSD; hàm diễn giải opening_hours của OSM | Ticket, ExploreMap, openMaps |
| V32-KhamPhaDanhSach (5d) | chưa có | chưa có | M | đọc mới nhỏ: `distanceText`/`visitsText`, `dealText`, nhận `bounds` | ListRow Khám phá, StateView |
| V32-KhamPhaNguoiThich (5i) | chưa có | chưa có | S | có sẵn: `likers`, `settings().publicLikes` | Avatar, StateView |
| V32-KhamPhaDongY (5g) | chưa có | chưa có | S | có sẵn: `updateSettings({tracking})` | Sheet dạng dialog, 0e, P18 |
| V32-KhamPhaViTri (5f) | chưa có | chưa có | S | có sẵn | ExploreMap, 5g |
| V32-KhamPhaHanhTrinh (5e) | chưa có | chưa có | M | đọc mới: kho ô đã mở (đếm, xoá, danh sách ô), chế độ ghi 3 giá trị nếu giữ "chạy nền" | Hero, Switch, Sheet alertdialog, P18, câu "Theo khu"/"ô tuần này" |

### 2.7 Rủ bạn và Lịch hẹn (M9, có điều kiện)

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| V32-RuBanChonNoi (5j1) | chưa có | chưa có | L | tin cậy: tạo hẹn (meetups, quyền, RLS) | M8, L2, P5, P22, G24 |
| V32-RuBanChonBan (5j2) | chưa có | chưa có | L | tin cậy: danh sách bạn (P6), tạo hẹn, link /r | P5, P6, P8, P9, G24 |
| V32-RuBanDaGui (5j3) | chưa có | chưa có | M | tin cậy: đọc và huỷ hẹn; khung giờ cần `campaign_rules`; cần `expo-calendar` | P4, P5, P7–P9, G24 |
| V32-RuBanNhan (5j4) | chưa có | chưa có | M | tin cậy: trả lời hẹn | P5, P7, G24 |
| V32-RuBanDongY (5j5) | chưa có | chưa có | M | tin cậy: đổi trạng thái thành viên | P7, L6, G24 |
| V32-RuBanWeb (/r/[ma]) | chưa có | chưa có | M | tin cậy: RPC `meetup_public` | P8, T4, G24 |
| V32-LichHen (4j) | chưa có | chưa có | M | đọc mới: cài đặt nhắc. Tin cậy: hẹn sắp tới. Cần `expo-calendar` và `expo-notifications` | P5, P7, P19, L6, G24 |

### 2.8 Web doanh nghiệp và trang công khai

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| WebDnDangKy (DN 0) | `w/app/doanh-nghiep/dang-ky/*` | lệch nhỏ | S | có sẵn. Ở DEMO, ô landmark lưu bằng `updateProfile` sau khi đăng ký. Đưa landmark vào RPC `register_business` là tin cậy | G15, PinMap dùng chung |
| WebDnTongQuan (DN 1) | `w/app/doanh-nghiep/(cong)/page.tsx` | lệch nhỏ | M | đọc mới: gọi `business_checkin_count` và `place_like_counts` (đã có ở `memory.ts:1198,1216` và SQL), trả `daysLeft` và lần nhắc nạp | G10, G19, G04/P12, RoleGate |
| WebDnChienDich (DN 2) | `(cong)/chien-dich/page.tsx` | lệch nhỏ | S | có sẵn (ngày trong tuần phụ thuộc DN 3) | G06, P4 |
| WebDnTaoChienDich (DN 3) | `(cong)/chien-dich/tao/*` | lệch lớn | M | Ghi trong service DEMO: `hoursMode`, `hoursFrom/To`, `daysOfWeek`. Migration cột là backend. **Tin cậy**: kiểm giờ, ngày, `daily_cap` khi phát mã (G02) | G06, G02, P4, chip chọn ngày, Segmented (T3) |
| WebDnChiTietChienDich (DN 6) | `(cong)/chien-dich/[id]/*` | lệch nhỏ | S | có sẵn | G06, G19, Timeline có link |
| WebDnBaoCao (DN 4) | `(cong)/bao-cao/*` | lệch nhỏ | M | đọc mới: check-in, lượt thích, thêm cột CSV. **Tin cậy**: số mã quầy (M6) | G10, G09-B, P10, P12 |
| WebDnVi (DN 5) | `(cong)/vi/*` | lệch nhỏ | S | có sẵn. Ngoài DEMO, trừ ví hằng ngày là tin cậy (G01) | CopyText, G01, P2, P3; canvas còn "Tự nạp", nên sửa canvas |
| WebDnHoSo (DN 7) | `(cong)/ho-so/*` | lệch lớn | M | có sẵn: `updateProfile` nhận landmark, lat/lng, openHours. **Tin cậy**: đổi ngành thì tính lại category (G14) | PinMap dùng chung, bộ sửa giờ, G14, G15, G19, P11, T3 |
| WebDnQuangCao (DN 8) | `(cong)/quang-cao/*` | lệch lớn | L | Ghi DEMO: thêm `offerTitle`, `offerHoursFrom/To`, rút lại bản chờ duyệt. **Tin cậy**: phát, kiểm và đánh dấu mã quầy (bảng `shop_offer_codes`, RPC `use_shop_offer`, M6) | M6/G09-B, P10, RoleGate, T3, câu "ô Nội dung" |
| WebSidebar (vai biz) | `w/lib/nav.ts:19-32`, `Sidebar.tsx` | lệch nhỏ | S | có sẵn | P22 |
| V32-TrangMoi (/moi) | `w/app/moi/[ma]/*` | lệch lớn (nhánh này) | M | có sẵn | xem 2.5 |
| Landing `/` | `w/app/page.tsx` + `components/landing/*` | khớp (không có bảng v3.2) | S | có sẵn | giá "~" (`Hero.tsx:20-41`), M7/G12, T4, S10 |
| Đăng nhập web | `w/app/dang-nhap/*` | khớp | S | có sẵn | — |
| /dieu-khoan | `w/app/dieu-khoan/page.tsx` | lệch nhỏ | S | có sẵn: `POINTS_RULES` | P22, M6, pháp chế duyệt |
| /quyen-rieng-tu | `w/app/quyen-rieng-tu/page.tsx` | lệch nhỏ | S | — | P6, P18, P13, G10, G09-B |
| V32-RuBanWeb | chưa có | chưa có | M | tin cậy | trùng 2.7 |
| WebNenTang | `w/app/globals.css` + `components/web/*` | khớp | S | — | T3 |

### 2.9 Web quản trị

| Bảng | Route | TT | Size | Dữ liệu | Phụ thuộc |
|---|---|---|---|---|---|
| WebSidebar (quản trị) | `Sidebar.tsx`, `nav.ts`, `w/app/quan-tri/layout.tsx` | lệch nhỏ | S | có sẵn. Badge đủ theo G20 cần đọc mới. `adminRole` trong phiên thuộc M1 | T5, G20, G18, P15, M1 |
| WebTopbar | `w/components/web/Topbar.tsx` | khớp (nhánh nền tảng chấm lệch nhỏ) | S | — | — |
| QT 1 Tổng quan | `w/app/quan-tri/page.tsx` | lệch nhỏ | S | đọc mới: việc "mã chờ kiểm tra", "quà chào mừng còn x suất" | G20, G11, G04, P12 |
| QT 2 Duyệt | `quan-tri/duyet/*` | lệch lớn | L | có sẵn cho 3 loại hiện có. **Tin cậy**: đổi địa chỉ hoặc ghim (G15), duyệt banner kèm ưu đãi tại quầy (M6) | PinMap, danh sách kiểm 3 mục, RoleGate, G06, P4, P10, P15 |
| QT 3 Kho mã | `quan-tri/kho-ma/*` | lệch lớn | M | có sẵn: `getPublicCodes`, `addPublicCode`. **Tin cậy**: Cho hiện, Cho hết hạn, Mở lại (G03) | Dialog, danh sách kiểm, RoleGate, G18, P15 |
| QT 4 Người dùng | `quan-tri/nguoi-dung/*` | lệch nhỏ | S | có sẵn | RoleGate, G21 |
| QT 5 Doanh nghiệp | `quan-tri/doanh-nghiep/*` | lệch nhỏ | M | có sẵn. **Tin cậy**: Sửa loại (G14, P11); nhắc nạp ghi `campaign_events` (G19) | Segmented, RoleGate, P15 |
| QT 6 Chiến dịch | `quan-tri/chien-dich/*` | khớp | S | có sẵn | RoleGate, G06 |
| QT 7 Thanh toán | `quan-tri/tien/*` | lệch lớn | M | có sẵn: `getMoney`, `confirmTopup`. **Tin cậy**: chạy trừ ví, chạy lại dòng lỗi, hoàn tiền (G01, M3, P20) | RoleGate, P2, P3, P15 |
| QT 8 Điểm thưởng | `quan-tri/diem/*` | lệch lớn | M | đọc mới: suất và số đã phát của FREGO20. **Tin cậy**: `setRewardActive`, `setWelcomeQuota` | WebToggle, progressbar, G11, G21, câu tab Giới thiệu |
| QT 9 Thông báo | `quan-tri/thong-bao/*` | lệch lớn | M | đọc mới: bảng "Tin đã soạn". **Tin cậy**: `sendDueBroadcasts` (G05) | Textarea, RoleGate, P3, P19, L6 |
| QT 10 Bảng giá | `quan-tri/bang-gia/*` | khớp | S | có sẵn | RoleGate |
| QT 11 Đối tác | `quan-tri/doi-tac/*` | lệch lớn | M | có sẵn cho đối tác. **Tin cậy**: bảng `provider_promos` (G12, M7) | Dialog, Segmented, WebToggle, P17, G05 |
| QT 12 Hỗ trợ | `quan-tri/ho-tro/*` | khớp | S | có sẵn | RoleGate, G23, P13 |
| QT 13 Ảnh bìa | `quan-tri/anh-bia/*` | khớp | S | có sẵn | RoleGate |

Ngoài canvas: route `/quan-tri/anh-tai-quan` có mục riêng trên thanh bên. Câu T5 khuyên dời mục này vào một tab của Duyệt.

### 2.10 Trùng lặp và mâu thuẫn giữa các nhánh rà

1. **V32-TrangMoi** có cùng danh sách lệch ở cả hai nhánh, nhưng nhánh Ví chấm *lệch nhỏ*, nhánh web chấm *lệch lớn*. Cả hai đều ước cỡ M nên ước lượng không đổi. Riêng trạng thái thì cần chủ sản phẩm nhìn lại.
2. **WebTopbar**: nhánh quản trị chấm *khớp*, nhánh nền tảng chấm *lệch nhỏ*. Cả hai nhánh cùng dựa trên một sự thật: code bỏ có chủ ý cụm "Chia sẻ, ngôi sao, …" trang trí.
3. **V32-BanDoChuyen, V32-TrangChuKhach**: ghi chú nhánh chuyến xếp hai màn này vào nhóm "chưa có code", nhưng dòng ma trận lại chấm *lệch lớn*. Báo cáo giữ *lệch lớn* theo dòng.
4. **T1, chiều cao nút**: nhánh khởi đầu ghi "52 hay 56", nhánh Ví ghi "48/56". Cần chốt một bộ số.
5. **QuyenDuLieu, "Yêu cầu xóa dữ liệu"**: nhánh khởi đầu đề xuất "trong DEMO tạm chỉ hiện toast". Báo cáo **không khuyên** làm vậy, vì sẽ báo thành công cho một việc không hề được ghi lại (xem 3.3).
6. **Landing** được chấm *khớp* chỉ vì không có bảng v3.2. Landing vẫn còn việc theo plan, gồm giá "~" và `provider_promos`.
7. **Nhãn nguồn dưới số tiền trên cuống vé**: bản sao V32-ThanhPhan và V32-XacNhan còn nhãn nguồn theo GC-07, trong khi `docs/progress.md:192` ghi đã bỏ. Có thể bản sao đã cũ.
8. Các dòng trùng đã bỏ khi cộng ngày: V32-DeXuat (trùng 2.1), V32-ThanhDieuHuong (trùng NavBar), V32-TrangMoi và V32-RuBanWeb (mỗi bảng tính một lần), WebSidebar và WebTopbar ở nhánh nền tảng.

---

## 3. Phân loại theo dữ liệu

### 3.1 Làm trọn trên DEMO với service sẵn có

- **App nhóm 0 và 4:** ChaoMung, QuaChaoMung, DangNhap, XacNhan, ThongTin, SuaThongTin, LienKet, TaiKhoanKhach, QuyenRiengTu (trừ công tắc danh bạ), CaiDatThongBao (trừ trạng thái quyền máy), ThongBaoKhach, GioiThieu, NavBar 5 ô.
- **App chuyến:** TimKiem, DiemDon, ChonDiemDonBanDo, ChonTrenBanDo, ThemDiaDiem, BanDoChuyen, SoGia, QuangCao, QuangCaoGon, MoAppKhongMa, BaoGia, YeuCauDangNhap (chỉ thêm tham số điều hướng `returnTo`), GanVoucherXe (trừ dòng "Xe tới sau N phút").
- **App Ví:** ViKhach, ViTrong, ChiTietMa, DiemThuong, MaKhongConDung (trên DEMO).
- **Khám phá:** GanDay, LuotDung (trừ nút Bạn bè), NguoiThich, DongY, ViTri.
- **Web doanh nghiệp:** DN 0 (landmark qua `updateProfile`), DN 2, DN 5, DN 6, thanh bên.
- **Web công khai:** /moi, landing, /dang-nhap, /dieu-khoan, /quyen-rieng-tu.
- **Web quản trị:** QT 4, 6, 10, 12, 13, Topbar.
- **Nền tảng:** mọi thành phần trừ Price, Ticket, Object3D, RoleGate.

### 3.2 Cần hàm đọc mới (DEMO làm được, không phải lệnh tin cậy)

Các hàm dưới đây đều phải có test vitest trong `packages/core/test`.

| Hàm hoặc trường | File | Màn dùng |
|---|---|---|
| `formatVndApprox` ("~7.000đ", nhãn đọc "khoảng … đồng") và trường `approxText` | `core/format.ts`, `services/vouchers.ts`, `services/user.ts` | Price, SoGia, GanVoucher, MoApp, LichSu, BaoGia, landing |
| WalletGiftView/AttachItemView thêm nguồn, hãng, loại xe, loại quán, địa chỉ, HSD đủ năm | `services/user.ts` (`getWallet` 1481) | Ticket, ViVoucher, GanVoucher |
| `getMe` tách phần app đã cài khỏi `linkedSummary`, thêm `exploreTracking` | `user.ts:833-862` | TaiKhoan |
| NotificationView thêm khoá 3D, hãng, loại xe | `user.ts:1988-2019` | ThongBao |
| BannerView thêm mã và HSD; DealView thêm khoá 3D; truyền `vehicleClass` | `user.ts:193-201`, `catalog.ts` | TrangChu |
| Hãng và loại xe của quà chào mừng cho khách | `user.ts` | TrangChuKhach |
| `attachItems` thêm giá trước và sau mã theo nhóm, tóm tắt "giảm đến …" | `user.ts:1233-1281` | GanVoucher |
| OpenAppView thêm nhãn nguồn mã | `user.ts:1329` | MoAppBe |
| VoucherDetailView thêm `endsText` | `user.ts:1563` | ChiTietVoucher |
| `listTrips` thêm hãng, loại xe, "~", số giảm, kết quả báo nhanh | `user.ts:1679` | LichSu |
| Bảng ngành → loại → ảnh 3D | `core/catalog.ts` | Object3D, mọi màn có vật 3D |
| `explore`: tách `distanceText`/`dealText`; trả đủ chiến dịch của quán; `nearbyDeal` thêm dịch vụ, giờ, HSD; diễn giải opening_hours; nhận `bounds`; bỏ `local.visits` (kèm sửa test theo DECISIONS #24, phải ghi rõ lý do trong PR) | `core/services/explore.ts` | 5a1, 5a3, 5b, 5c, 5d |
| Kho ô khám phá trên máy (đếm, xoá, danh sách) | app (AsyncStorage) | 5a, 5e |
| `getOverview` gọi `business_checkin_count`, `place_like_counts`, trả `daysLeft`; `getReport` thêm 2 số này và cột CSV | `services/business.ts` | DN 1, DN 4 |
| Form chiến dịch: `hoursMode`, `daysOfWeek`; trả giờ mở cửa theo ngày | `business.ts`, `types.ts` | DN 3, DN 2, DN 6 |
| Quản trị: mã `checking`, suất quà chào mừng, bảng "Tin đã soạn", badge G20 | `services/admin.ts`, `admin-ops.ts` | QT 1, QT 8, QT 9, thanh bên |
| Trạng thái mã công khai đang ẩn (chỉ cần cho bản Supabase, view tối thiểu) | migration | MaKhongConDung |

Lưu ý về file nóng: phần lớn hàm đọc của app nằm chung `core/services/user.ts`. Vì vậy các thay đổi này nên gom vào một PR riêng, do một người nắm và làm tuần tự (mục 4.3).

### 3.3 Cần lệnh tin cậy mới: cách xử lý khi làm front-end trước

Nguyên tắc chung:
- UI được dựng xong và chỉ gọi service đang có.
- Nút cần lệnh mới phải **khoá thật hoặc ẩn**, kèm một dòng "Chờ …" do chủ sản phẩm chọn chữ.
- **Không** gọi service giả và **không** cập nhật số tiền, điểm hay trạng thái ở UI.
- **Không** hiện thông báo thành công cho việc chưa được ghi.
- Nhánh quản trị lưu ý: vẽ trước rồi khoá nút cũng cần chủ sản phẩm đồng ý.

| Phần | Màn | UI dựng trước | Chờ luồng backend |
|---|---|---|---|
| Yêu cầu xóa dữ liệu (30 ngày) | QuyenDuLieu | Bố cục hàng và tấm xác nhận. Nút ẩn hoặc khoá tới khi chốt P13. Nút "Xóa tài khoản" xoá ngay (`delete_my_account`) vẫn dùng như cũ | lệnh ghi yêu cầu xoá + migration (P13/G23) |
| Mốc "đã mở app kèm mã" | MoApp | Giữ nguyên `scheduleCodeUsed` hiện có, không mở rộng | `mark_opened` (M3, P1) |
| Mã ưu đãi tại quầy MAY-2T1, khung giờ ưu đãi | ViVoucher › Tại quán, QuangCao | Thẻ Tại quán dùng `shopOffers` hiện có. Ô mã quầy chỉ hiện khi service trả về, app không tự sinh mã | `shop_offer_codes` (M6, G09-B, P10); `campaign_rules` (M3, P4) |
| Vé "Quà riêng cho bạn" | KhamPhaQuan | Khuyến nghị bỏ vé này khỏi canvas. Nếu giữ thì ẩn | phát mã khách quen (G08, P14) |
| Kiểm giờ, ngày, `daily_cap` khi phát mã | DN 3 | Lưu `daysOfWeek`/`hoursMode` qua service DEMO. Phải ghi rõ rằng app chưa phát mã theo ngày cho tới khi có G02 | `record_trip` (G02) + cột `days_of_week` |
| Đổi ngành thì tính lại category | DN 7, QT 5 | Segmented 6 ngành (chờ P11). Nút "Sửa loại" khoá | trigger/RPC (G14) |
| Mã quầy: phát, kiểm, đánh dấu đã dùng | DN 8, DN 4, QT 2 | Form ưu đãi lưu qua service DEMO. Panel "Xác nhận mã tại quầy" khoá. Ô số mã quầy ẩn | M6, P10 |
| Trừ ví hằng ngày, chạy lại, hoàn tiền | QT 7, DN 5 | Bảng đọc dữ liệu seed. Nút "Chạy trừ ví" và "Chạy lại" khoá | `deduct_wallet_daily` (G01, M3, P2, P3, P20) |
| Cho hiện, Cho hết hạn, Mở lại mã | QT 3 | Cột Thao tác và hộp kiểm 3 mục. Nút quyết định khoá | G03 |
| Đổi ghim hoặc địa chỉ; duyệt banner kèm ưu đãi | QT 2 | Khối Vị trí cũ/mới và danh sách kiểm. Nút duyệt khoá | G15, M6 |
| Bật/tắt quà đổi điểm, thêm suất quà chào mừng | QT 8 | Phần đọc suất (đọc mới). Công tắc và nút "Thêm suất" khoá | G11, G21 |
| Gửi tin đến hạn | QT 9 | Bảng "Tin đã soạn" (đọc mới). Nút khoá | G05 |
| Ưu đãi chung của hãng | QT 11 | Bảng và hộp thêm ưu đãi khoá | `provider_promos` (G12, M7, P17) |
| Nhắc nạp hiện ở Tổng quan DN | QT 5, DN 1, DN 6 | Sửa chữ "Đã gửi email…" cho đúng hành vi hiện tại | `remindTopup` ghi `campaign_events` (G19) |
| Vai quản trị (RoleGate) | toàn bộ quản trị | Có thể dựng thành phần nhận vai qua prop | `adminRole` và `canAdmin` (M1, P15, G18). Hiện `actor()` lấy vai mặc định `ops` khi vai rỗng (`admin.ts:556`), trái nguyên tắc fail-closed |
| Hẹn, bạn bè, /r | 5j1–5j6, 4j | Không dựng ở các đợt này. Nút "Bạn bè" ở 5h ẩn | M9 (G24, P5–P9) |
| Landmark trong `register_business` | DN 0 | Dùng `updateProfile` trên DEMO | chỉ cần nếu chọn sửa RPC |

Hai việc tuy không phải lệnh tiền nhưng vẫn cần migration:
- cột `consents.contacts` cho công tắc "Kết nối danh bạ" (P6);
- các cột mới của `ad_banners` (DN 8).

---

## 4. Đề xuất các đợt dựng front-end

### 4.0 Điều kiện trước khi bắt đầu

1. **Git.** `G:/Dev/Frego` chưa phải git repo, nên chưa chia nhánh hay mở PR được. Cần chủ sản phẩm quyết định có `git init` và đặt remote hay không. `git push` nằm trong danh sách phải hỏi.
2. **Canvas.** Trước mỗi đợt, so bảng của đợt đó với canvas gốc (artifact `cba6a887…`). Cần làm ngay cho các bảng bị chấm lệch lớn.
3. **Câu treo.** Chốt các câu "chặn trước" của đợt đó (mục 5).

### 4.1 Tiêu chí xong chung (áp cho mọi đợt)

- `npx -y pnpm@10.28.0 typecheck`, `test` và `lint` đều xanh, báo kết quả trong PR. Hàm đọc mới phải có test vitest. Có đụng SQL thì `db:test` phải xanh trên CI.
- **Ảnh app:** chụp mỗi màn ở 390×844 (qua `pnpm --filter mobile web` hoặc máy ảo), đặt cạnh ảnh bảng V32 tương ứng trong PR. Mỗi trạng thái bảng có vẽ (khách, trống, lỗi, đang tải) cần một ảnh. Chỗ còn lệch ghi thành danh sách.
- **Ảnh web:** chụp theo khổ của bảng Web*, và thêm ảnh hẹp 390 cho các trang công khai.
- **grep tiếp cận:** với mỗi file đã sửa, số `<Pressable` phải bằng số `accessibilityRole`. Kiểm bằng `rg -c "<Pressable" <file>` so với `rg -c "accessibilityRole" <file>`. Nút chỉ có icon phải có `accessibilityLabel`. Bên web dùng `<button>` hoặc `<Link>` thật.
- **grep cấm:** trong các file đã sửa, những lệnh sau phải không còn kết quả:
  - `rg -n "Float|Rise|Blink|Shimmer"`;
  - `rg -n "#[0-9A-Fa-f]{6}"` (mã màu rời);
  - `rg -n "uppercase|toUpperCase"` (nhãn viết hoa toàn bộ);
  - `rg -n "formatVndRange"` ở những chỗ đã chuyển sang "~", sau khi P22 được duyệt.
- Không xoá file. Code chết thì liệt kê trong PR.

### 4.2 Các đợt

**Đợt 0: Nền tảng (M2), chia nhỏ để làm song song**

| Nhánh con | Nội dung | File chính | Phụ thuộc |
|---|---|---|---|
| 0a (làm trước) | Token v3.2 kèm alias tên cũ; thang chữ T (gồm hero và meta); `formatVndApprox` kèm test; Price; Code | `m/theme/tokens.ts`, `ui/Text.tsx`, `core/format.ts`, `core/test/format.test.ts`, `ui/Price.tsx`, `ui/Code.tsx` | T1, P22 (chặn phần giá "~") |
| 0b | Button (btn, btn-2, btn-o, btn-sm, tắt), Chip c-good, FilterChip, Selectable, Field, Icon 16/20/24 | `ui/Button.tsx`, `Chip.tsx`, `Pill.tsx`, `FilterChip.tsx`, `Selectable.tsx`, `Field.tsx`, `Icon.tsx` | 0a, T1 |
| 0c | Script xuất ảnh 3D (< 1,5 MB), `assets/3d/index.ts`, Object3D, VehicleTile 3D, bảng ngành → ảnh | `tools/3d/export.mjs`, `m/assets/3d/*`, `ui/Object3D.tsx`, `ui/VehicleTile.tsx`, `core/catalog.ts` | 0a, L4, L5, P11 |
| 0d | Chuyển động (Pop, FadeIn, PriceSwap, Shake, Celebrate, nhấn .985); Toast; StateView; Sheet gộp 3 kiểu; haptics | `m/components/motion/index.tsx`, `ui/Toast.tsx`, `ui/StateView.tsx`, `ui/Sheet.tsx`, `m/lib/haptics.ts` | 0a, L2, kiểu nút đóng, xác nhận cài `expo-haptics` |
| 0e | Ticket (stub-brand, stub-deal, xám, đã gắn), Hero | `ui/VoucherTicket.tsx` → `Ticket.tsx`, `ui/Hero.tsx` | 0b, 0c, T1, GC-07 |
| 0f | NavBar 5 ô và route `(tabs)/kham-pha` màn chờ | `ui/NavBar.tsx`, `m/app/(tabs)/_layout.tsx`, `(tabs)/kham-pha.tsx` | 0b, câu vòng ô giữa |
| 0g | Hàm đọc chung trong core (mục 3.2, phần `user.ts`, `vouchers.ts`) | `core/services/user.ts`, `vouchers.ts`, `types.ts` | 0a |
| 0h (cuối) | Bảng thành phần dev theo V32-ThanhPhan và V32-ThanhDieuHuong | `m/app/dev/thanh-phan.tsx` | 0a–0f |
| 0w (song song từ ngày đầu) | CopyText 3 bậc, Sheet/dialog web, chip chọn ngày, bộ sửa giờ mở cửa, Timeline có link, Textarea, danh sách kiểm 3 mục, PinMap dùng chung, `apps/web/public/3d`, khung RoleGate nhận vai qua prop | `w/components/web/*`, `w/app/globals.css` | T3, L5; RoleGate thật chờ M1 |

Tiêu chí riêng của đợt 0:
- Bảng `dev/thanh-phan` chụp 390×844 khớp V32-ThanhPhan và V32-ThanhDieuHuong.
- Tổng ảnh 3D dưới 1,5 MB.
- 24 màn hiện có vẫn typecheck được nhờ alias.
- Các hiệu ứng Float, Rise, Blink, Shimmer được đánh dấu bỏ nhưng chưa gỡ export. Chúng sẽ được gỡ dần ở từng đợt màn.

**Đợt 1: App khởi đầu, tài khoản, thông báo** (`m/app/chao-mung`, `dang-nhap`, `xac-nhan`, `thong-tin`, `lien-ket`, `quyen-rieng-tu`, `cai-dat-thong-bao`, `gioi-thieu`, `(tabs)/tai-khoan`, `(tabs)/thong-bao`, `m/components/screens/account/*`, phần OTP của `m/lib/api.tsx`)
- Cần đợt 0. Chặn trước: chọn tách route hay giữ `?tu=` cho SuaThongTin, QuyenDuLieu, QuaChaoMung; khoảnh khắc quà để ở QuaChaoMung hay XacNhan; Gmail ở LienKet; P13; màu nút xoá.
- Có thể chia 2 subagent: **1A** gồm chao-mung, dang-nhap, xac-nhan, thong-tin, quyen-rieng-tu, lien-ket; **1B** gồm tai-khoan, thong-bao, cai-dat-thong-bao, gioi-thieu.
- Tiêu chí riêng: luồng "Xem voucher trước" vào thẳng TrangChuKhach; khách ở tab Thông báo thấy ThongBaoKhach; không còn Float hay Blink trong các file này.

**Đợt 2: App chuyến** (`m/app/(tabs)/index.tsx`, `home/*`, `tim-kiem`, `diem-don`, `chon-tren-ban-do`, `them-dia-diem`, `chuyen/*`, `bao-gia/*`, `components/screens/flow/*`, `components/map/SponsorCard`, `MapControls`)
- **2A:** Trang chủ (thường và khách), TimKiem, DiemDon, hai màn chọn trên bản đồ, ThemDiaDiem.
- **2B:** GanVoucher, SoGia (gồm sheet YeuCauDangNhap), BanDoChuyen.
- **2C:** QuangCao, QuangCaoGon, MoApp (3 biến thể), BaoGia.
- **2D:** GanVoucherXe. Làm sau T2, 2A và 2B.
- Tiêu chí riêng: giá trên các màn này dùng Price "~" và không còn khoảng giá; mỗi màn có tối đa một nút tím đặc; đăng nhập từ hộp 2c xong thì quay về So giá mà mã quán vẫn còn gắn (có test tay ghi trong PR).

**Đợt 3: Ví, điểm, lịch sử** (`(tabs)/vi.tsx`, `voucher/[id]`, `ma/[id]`, `diem-thuong`, `lich-su`, `components/screens/wallet/*`)
- Gồm cả MaKhongConDung vì dùng chung file `ma/[id]` và `voucher/[id]`.
- Chặn trước: P14/G08 (mục "Vì sao bạn được tặng"), câu +10/+50, giữ hay bỏ các phần có trong code mà bảng không vẽ.

**Đợt 4: Khám phá (M8)** (`(tabs)/kham-pha`, `m/components/explore/*`, `core/services/explore.ts`, phần nối explore trong `m/lib/api.tsx`)
- **4A:** ExploreMap và .web, lớp lục giác, ghim 3 kiểu, ExploreSheet, 5a, 5a1–5a3, 5f, 5g.
- **4B:** 5b, 5c, 5d, 5i, 5e, 5h.
- Chặn trước: spike S2/S3, L2, L3, T6, P11, P18; có cho khách xem Khám phá không (`(tabs)/_layout.tsx:13` đang chuyển khách đi); thanh trên khi tấm mở; 5e.

**Đợt 5: Web doanh nghiệp** (`w/app/doanh-nghiep/*`, `core/services/business.ts`, phần biz của `w/lib/nav.ts`)
- Có thể bắt đầu ngay sau 0w, song song với đợt 0 app.
- Thứ tự: DN 0, 1, 2, 4, 5, 6 cùng thanh bên (lệch nhỏ) → DN 3 (G06, P4) → DN 7 (P11, G14, G15) → DN 8 (M6, P10, phần chờ khoá như ở 3.3).

**Đợt 6: Web quản trị** (`w/app/quan-tri/*`, `core/services/admin.ts`, `admin-ops.ts`, phần admin của `w/lib/nav.ts`)
- Bước (a): sửa chữ và bố cục, không cần lệnh mới. Gồm QT 1 tiêu đề, tab mặc định QT 7 và QT 8, chữ QT 3, chữ nhắc nạp QT 5, nhãn Biên nhận email, textarea và mô tả QT 9, toolbar QT 7.
- Bước (b): thêm hàm đọc mới (mục 3.2).
- Bước (c): khối UI có nút khoá (mục 3.3).
- RoleGate thật chờ M1 và P15.

**Đợt 7: Web công khai** (`w/app/moi/*`, `dieu-khoan`, `quyen-rieng-tu`, giá "~" ở `components/landing/*`)
- Chặn trước: T4/S10, màu nút /moi, L5 (ảnh 3D web).
- Tiêu chí riêng: trong trình duyệt của Zalo và Facebook, khi chép thất bại thì hiện hộp "Nhấn giữ để chép".

**Đợt 8: Rủ bạn và Lịch hẹn (M9).** Không thuộc phạm vi front-end lần này. Chỉ mở khi đã chốt G24, P5–P9 và P22.

### 4.3 Việc chạy song song được (file không chồng nhau)

- **Luồng web và luồng app độc lập hoàn toàn.** Đợt 0w, 5, 6, 7 chạy song song với đợt 0 app ngay từ đầu. Trong luồng web, đợt 5 và đợt 6 chỉ chung `w/lib/nav.ts` và vài thành phần web, nên gộp phần sửa `nav.ts` vào một PR nhỏ. Đợt 7 tách hẳn.
- **Trong đợt 0 app:**
  - 0a làm trước.
  - Sau đó 0b, 0c, 0d và 0w chạy song song (file tách nhau).
  - 0e cần 0b và 0c. 0f cần 0b. 0g chỉ đụng core.
- **Sau đợt 0:** 1A, 1B, 2A, 2B, 2C và 3 chạy song song được. Các điểm giao cần sắp xếp:
  - `m/app/chuyen/so-gia.tsx` thuộc 2B, gồm cả YeuCauDangNhap. Còn `returnTo` trong `xac-nhan.tsx` thuộc 1A. Thống nhất tên tham số trước khi làm.
  - `m/app/(tabs)/_layout.tsx` và NavBar chỉ do 0f sửa.
  - `core/services/user.ts`, `types.ts`, `catalog.ts` và `format.ts` là file nóng. Chỉ nhánh 0g và đợt core được sửa. Đợt màn nào cần thêm trường thì gửi yêu cầu về nhánh core, không tự sửa song song.
  - `m/lib/api.tsx` bị đụng ở 1A (chữ lỗi OTP) và 4 (nối explore). Hai đợt này làm tuần tự.
- **Đợt 4** chỉ chung NavBar và `api.tsx` với các đợt khác. Có thể chạy song song với 1, 2, 3 sau khi có 0f và spike S2/S3.

---

## 5. Câu thiết kế và phạm vi còn treo ảnh hưởng front-end

| Câu | Nội dung | Đợt bị chặn |
|---|---|---|
| T1 | Nút cao 52 hay 56 (một nhánh ghi 48/56); viền ô nhập #C9CDD8 chỉ khoảng 1,6:1; gộp màu cuống cam/tím (màu cuống Green SM ở ChaoMung); So giá bỏ thẻ tím | 0 (Button, Field, Ticket), 1, 2B |
| T2 | Luồng 2a' dùng route riêng hay chế độ `?xe=` | 2A (hàng chọn loại xe), 2D |
| T3 | Màu chữ phụ toàn web hay chỉ Segmented #5F5E5A | 0w, 5, 6 |
| T4, S10 | iOS tối thiểu trong WebView Zalo/Facebook (Tailwind v4 cần Safari 16.4+) | 7, 8 (/r) |
| T5 | Dời "Ảnh tại quán" vào tab của Duyệt | 6 |
| T6 | Kiểu bản đồ nhóm 1–2 và Khám phá | 2A, 2B, 4 |
| L2, S3 | Tấm kéo dùng PanResponder hay Reanimated (chưa cài Reanimated và gesture-handler) | 0d (Sheet), 4 |
| L3 | Bản đồ native | 2B (BanDoChuyen), 4 |
| L4, S4 | RN Image hay expo-image cho 3D | 0c |
| L5 | Mua giấy phép Thiings (đang dùng bản free) | 0c (phát hành), 7 (ảnh web) |
| L6, P19 | expo-notifications, quyền thông báo của máy | 1 (CaiDatThongBao), 8 |
| P1 | Chép mã có tính là đã dùng không | 2C (phần backend M3) |
| P4 | Đổi giờ/ngày của chiến dịch đang chạy có phải duyệt lại không; khung giờ ưu đãi | 5 (DN 3), 3 (Tại quán), 6 (QT 2) |
| P5–P9 | Phạm vi Rủ bạn, danh bạ, lịch, /r riêng hay gộp /moi | 8; P6 còn chặn công tắc "Kết nối danh bạ" ở 1 |
| P10 | Ai được xác nhận mã quầy | 5 (DN 8), 6 (QT 2) |
| P11 | 6 ngành của DN khác CategoryKey; DECISIONS ghi 41 loại địa điểm, tools/3d mới có 33 | 0c, 4, 5 (DN 7), 6 (QT 5) |
| P12, G04 | "Chưa có số liệu", ẩn ô dưới 5 lượt | 5, 6 |
| P13, G23 | "Yêu cầu xóa 30 ngày" hay "xóa ngay" | 1 (QuyenDuLieu, TaiKhoan) |
| P14, G08 | "Vì bạn hay đến…", "Vì sao bạn được tặng", vé "Quà riêng". Plan M4 đợt 4: không chốt G08 thì sửa canvas | 3, 4 (5b) |
| P15, G18 | Ma trận quyền quản trị; ops có phải siêu vai không | 6 (RoleGate) |
| P17, G12 | Ưu đãi chung của hãng có trừ vào giá không; `provider_promos` | 2B, 2C, 2D, 6 (QT 11), 7 |
| P18 | "Khi mở app" / "Cả khi chạy nền" | 1 (QuyenRiengTu), 4 (5e, 5g) |
| P20 | Hoàn tiền | 6 (QT 7) |
| P21 | Lưu điểm đến của chuyến cho tab "Hay đến" | 4 |
| P22 | Nới phạm vi từ "24 màn" sang 64 bảng, DN 0–8; đưa giá "~" vào spec và CLAUDE.md | 0a (Price), mọi đợt |
| G01 | Trừ ví hằng ngày | 5 (DN 5 ngoài DEMO), 6 (QT 7) |
| G02 | Kiểm giờ/ngày khi phát mã | 5 (DN 3) |
| G03 | Cho hiện / Mở lại mã | 6 (QT 3), 3 (MaKhongConDung tạm ẩn) |
| G05 | Gửi tin đến hạn | 6 (QT 9, QT 11) |
| G06 | Ngày trong tuần của chiến dịch | 5 (DN 2, 3, 6), 6 (QT 2, 6) |
| G07 | HSD trên vé | 2, 3 |
| G09-B, M6 | Ưu đãi tại quầy | 2C, 3, 5 (DN 4, DN 8), 6 (QT 2), 7 (/dieu-khoan) |
| G10 | Check-in, người thích quán | 5 (DN 1, DN 4), 2C (BaoGia) |
| G11 | Suất quà chào mừng | 2A (TrangChuKhach), 6 (QT 1, QT 8) |
| G14 | Đổi ngành thì đổi category | 5 (DN 7), 6 (QT 5) |
| G15 | Địa danh, đổi ghim | 5 (DN 0, DN 7), 6 (QT 2), 2B, 2C |
| G19 | Nhắc nạp ghi vào `campaign_events` | 5 (DN 1, 6, 7), 6 (QT 5) |
| G20 | Badge Duyệt đếm đủ loại | 6 |
| G21 | Biên nhận email đang tắt; bật/tắt quà | 6 (QT 4, QT 8) |
| G22 | "Xe tới sau N phút" (API hãng, để sau); số quán "2" so với "3" | 2B, 2D |
| G24 | M9 có điều kiện; hàng "Lịch hẹn và nhắc"; tin "Bạn bè" | 8, 1 (TaiKhoan, ThongBao) |
| GC-07 | Cuống vé còn hay bỏ nhãn nguồn (bản sao V32-ThanhPhan khác `progress.md:192`) | 0e (Ticket), 1 (XacNhan) |
| EM-05, DeXuat câu 8, DECISIONS 21 | Một kiểu nút đóng tấm trượt (tay nắm, X, hay cả hai) | 0d |
| DeXuat câu 1–12 | Thẻ tím So giá, tách "Đổi", gộp Chép mã với Mở app, HSD mẫu, viên ví, Báo giá, bo 24/28, font… | 0, 2 |
| (không mã) | Khoảnh khắc quà để ở QuaChaoMung hay XacNhan | 1 |
| (không mã) | Màu nút xoá #D63A3A | 1 |
| (không mã) | Nút quay lại ở QuyenRiengTu về đâu | 1 |
| (không mã) | Gỡ mục Gmail ở LienKet (QĐ10; CLAUDE.md xếp vào "để sau"). Nếu gỡ thì `lib/gmail.ts` thành code chết, chỉ báo | 1 |
| (không mã) | Bỏ nút "Thoát chế độ khách"; tự xác nhận OTP khi đủ 6 số | 1 |
| (không mã) | Tách route SuaThongTin, QuyenDuLieu, QuaChaoMung (đổi hoặc tách file đang được trỏ tới, CLAUDE.md "dừng hỏi" mục 5) | 1 |
| (không mã) | QuyenDuLieu có cả công tắc lẫn hàng link "Ghi khám phá" | 1 |
| (không mã) | +10/+50: DiemThuong theo bảng hay theo plan M4 | 2C, 3 |
| (không mã) | Link "Chọn trên bản đồ" ở ThemDiaDiem | 2A |
| (không mã) | Giữ hay bỏ phần code có mà bảng không vẽ: pill "Hợp thẻ, ví của tôi", link "Quản lý dữ liệu…", trạng thái "Đã mở app hãng" | 3 |
| (không mã) | Thanh trên khi tấm Khám phá mở; 5e "ô tuần này" và "Theo khu"; cho khách xem Khám phá | 4 |
| (không mã) | DN 8 giữ hay bỏ ô "Nội dung" của banner; tab "Giới thiệu" ở QT 8 | 5, 6 |
| (không mã) | /moi dùng nút tím kiểu app hay xanh web | 7 |
| (không mã) | WebDnVi còn "Tự nạp từ thẻ" ("để sau"). Nên sửa canvas, không code | không chặn |
| (không mã) | Cài `expo-haptics` (plan §6 đã duyệt, CLAUDE.md yêu cầu hỏi lại trước khi thêm thư viện) | 0d |

---

## 6. Rủi ro

| Rủi ro | Ảnh hưởng | Cách giảm |
|---|---|---|
| **Bản sao canvas có thể cũ hơn canvas gốc** (artifact `cba6a887…`). Các file `Web*.dc.html` sửa lúc 05/12 17:00–17:27, các file V32 lúc 17:07. Đã thấy dấu hiệu cũ: nhãn nguồn GC-07 vẫn còn, badge quản trị ghi cứng 4/6 | Có thể code theo thiết kế đã bị thay | Trước mỗi đợt, so lại các bảng lệch lớn với canvas gốc, nhất là Ticket, DN 3, DN 7, DN 8 và QT 2, 3, 7, 8, 9, 11 |
| **Thư mục canvas nằm trong thư mục tạm** (`C:/Users/CHINHKTS/AppData/Local/Temp/claude/…/scratchpad/v3/project`) | Có thể mất khi khởi động lại hoặc dọn máy. Các file trích chữ của các nhánh rà cũng nằm trong scratchpad tạm | Hỏi chủ sản phẩm có chép bản sao vào một chỗ bền không (ví dụ trong `docs/design/v32/`). Việc này cần duyệt vì là thêm file |
| **`G:/Dev/Frego` chưa phải git repo** | Không có nhánh hay PR cho từng đợt, không hoàn tác được, các subagent làm song song dễ ghi đè nhau | Quyết định `git init` và remote trước đợt 0 (mục 4.0) |
| Giá "~" trái quy tắc khoảng giá trong CLAUDE.md và spec (P22) | Đợt 0a và mọi màn giá bị chặn | Duyệt bản sửa CLAUDE.md và spec trước 0a |
| Gỡ Float, Rise, Blink, Shimmer làm vỡ khoảng 8 file đang dùng | Đợt 0d kéo theo sửa màn | Giữ export và đánh dấu bỏ, gỡ dần theo đợt màn |
| Ảnh 3D thô khoảng 2,2 MB, vượt tiêu chí 1,5 MB; giấy phép Thiings bản free | Không phát hành được | Script xuất ảnh, chốt L5 |
| `expo-haptics` cần build native mới; Reanimated chưa có (L2) | Đợt 0d phụ thuộc dev build và spike S3 | Chốt L2, xác nhận cài |
| Bản web của app (`pnpm --filter mobile web`) chưa được chạy lại để kiểm trong lần rà này | Chụp ảnh 390×844 có thể vướng | Chạy thử ngay đầu đợt 0 |
| File nóng dùng chung (`core/services/user.ts`, `types.ts`, `lib/api.tsx`, `(tabs)/_layout.tsx`, `nav.ts`) | Xung đột khi giao nhiều subagent | Mỗi file một người nắm, PR core làm tuần tự (mục 4.3) |
| "Có sẵn" chỉ đúng trên DEMO. Supabase có RLS khác, ví dụ mã `hidden` trả null | Màn chạy trên DEMO nhưng lệch khi chuyển backend | Ghi chú trong PR từng màn, để luồng backend xử lý |
| Ước lượng là ngày-người, cộng thô, không tính chồng lấn | Cận trên có thể phóng đại; chưa tính thời gian chờ câu treo | Đo lại sau đợt 0 |
| Test `explore.test.ts:32-34` phải đổi theo DECISIONS #24 | Dễ bị hiểu là "sửa expected để test qua" | Ghi rõ quyết định gốc trong PR và xin duyệt |

### Code có sẵn nhưng thừa hoặc có thể thành code chết (chỉ báo, không xoá)

- `core/services/explore.ts`: `ExploreStay`, `describeStay`, `nearby`, `ExploreLocalStore` (`:152-166`, `:638`, `:673`), phục vụ "Lượt dừng" đã bỏ ở 5h.
- `m/lib/gmail.ts`: thành code chết nếu gỡ mục Gmail khỏi LienKet.
- `AutoTopupToggle.tsx` đã bị bỏ dùng có chủ ý vì "tự nạp" thuộc phần để sau.

Nguồn đối chiếu:
- thiết kế: `docs/design/v32/` (README, RECIPE32, DECISIONS, GUIDE, FLOW_WEB, FLOW5J);
- kế hoạch: [plan](../plan.md), khối "Kế hoạch code Frego v3.2 và hệ thống build" (§3.3, §4 M2/M4/M5/M8) và khối "v3.2 trên Supabase";
- [rà soát admin và DN](../ra-soat-v32-admin-dn.md);
- [progress](../progress.md).
