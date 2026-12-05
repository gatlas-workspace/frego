# Rà soát liên kết app v3.2 ↔ quản trị ↔ cổng doanh nghiệp (05/12/2026)

Nguồn đã đọc: 64 màn `V32-*` trên trang canvas "UI v3.2", 22 màn web (DN 0–7, QT 1–13), `apps/web` (doanh-nghiep, quan-tri), `packages/core` (services, db/memory.ts, types), `supabase/migrations` (bảng, RLS, RPC). Cách làm: 4 agent kiểm kê song song, 1 agent lập ma trận, sau đó agent phản biện cố bác từng lỗ hổng. Chỉ đọc, không sửa code.

Kết quả: 25 tính năng, trong đó 3 đồng bộ, 10 lệch, 12 thiếu. Có 24 lỗ hổng: 5 mức cao, 14 mức vừa, 5 mức thấp. Cột "Kiểm chứng" là kết luận của vòng phản biện. Đề xuất ghi theo bản đã sửa sau phản biện.

## Ma trận liên kết

| Tính năng | App v3.2 | Cổng DN | Quản trị | Dữ liệu | Kết luận |
|---|---|---|---|---|---|
| Chiến dịch quán tài trợ (thẻ Trang chủ, ghim, vé) | Thẻ quán: số tiền, hãng, loại xe, "Còn N ngày", khu (V32-TrangChu:174-197) | DN 2/3/6 tạo, sửa, tạm dừng (CampaignForm.tsx:146-240) | QT 2 duyệt, QT 6 Frego tạm dừng (admin.ts:1283-1294) | campaigns, campaigns_public.offering (schema.sql:425). landmark không có ô nhập. Màu dải và vật 3D không có cột | **lệch** |
| Vùng tặng mã, khung giờ, ngày chạy | "500 m quanh quán", "Tặng 13:00–19:00", ngoài giờ mờ (KhamPhaQuan:342-416) | Chỉ công tắc giờ mở cửa, không nhập khung giờ riêng, không chọn ngày trong tuần (CampaignForm.tsx:216-222) | Duyệt lại khi đổi địa chỉ (web_fixes.sql:69-77) | record_trip không kiểm bán kính, giờ, starts_at/ends_at, daily_cap ở máy chủ (user_fixes.sql:26-40) | **lệch** |
| Mã riêng dùng 1 lần và HSD | Mã MAYXHDT HSD 30/11/2026, chiến dịch 31/12/2026 (ChiTietVoucher:161, KhamPhaQuan:355) | Chỉ thấy tổng phát/dùng | Không có màn xem mã đã phát | user_vouchers.expires_at = camp.ends_at (user_fixes.sql:39), không có cột hạn mã riêng | **lệch** |
| Trừ ví doanh nghiệp khi mã được dùng | Mở app kèm mã = mốc tính phí (V32-MoApp:163-208) | Ví, "Ví hết thì tự dừng" (business.ts:1049), giao dịch trừ | QT 7 tab Trừ ví (admin-ops.ts:863) | Không có RPC ghi wallet_transactions 'deduction' hay trừ wallet_balance; mark_code_used chỉ cộng spent (honest_code_used.sql:38-39) | **thiếu** |
| Giới hạn mã mỗi ngày (dailyCap) | Không hiện, nhưng ảnh hưởng mã được phát | Nhập "Tối đa mỗi ngày" (business.ts:690-692) | Dùng dailyCap trong kiểm tra tự động (admin.ts:761) | Không kiểm ở record_trip SQL (user_fixes.sql:28) hay memory.ts:481 | **thiếu** |
| Chiến dịch khách quen "Vì bạn đã đến quán 3 lần" | Quà riêng −15.000đ Be (KhamPhaQuan:358-372) | Không có trường nhắm chọn; canvas DN ghi Frego tự chọn người nhận (WebDnChienDich:27) | Không có màn duyệt luật | Lượt đến chỉ lưu trên máy (explore.ts:55-58); campaigns không có cột nhắm chọn | **thiếu** |
| Tặng chủ động theo thói quen ("Vì sao bạn được tặng") | Lý do 4 chuyến/30 ngày, tin "quán tặng bạn" (ChiTietVoucher:181-187) | Không có số suất tặng chủ động | Không có nơi đặt luật chọn | user_vouchers.reasons có; record_trip chỉ phát khi gắn mã, không có job tặng chủ động | **thiếu** |
| Quảng cáo popup sau So giá | Popup banner và popup gọn (V32-QuangCao:152-194, QuangCaoGon) | Trang /doanh-nghiep/quang-cao (AdComposer.tsx:145-191), không có trên canvas DN | Tab Banner ở Duyệt, chỉ ops (ad_banners.sql:38,122) | ad_banners, record_ad_view, campaigns.ad_view_count | **đồng bộ** |
| Ưu đãi tại quán, mã quầy MAY-2T1 | Ví › Tại quán, dùng 1 lần, giờ áp dụng (V32-ViVoucher:151-167) | Không có ô nội dung ưu đãi, giờ, mã quầy | Không có màn duyệt riêng | Chỉ suy ra từ banner đã xem (user.ts:1387); không có bảng | **thiếu** |
| Quà chào mừng FREGO20 | Quà vào Ví, HSD 30/11/2026 (V32-QuaChaoMung:151-165) | — | Chỉ Chạy/Tạm dừng, không hiện quota/issued, không sửa mức (diem/page.tsx:232-234) | frego_codes.quota, ensure_welcome_voucher (welcome_quota.sql:2-25) | **lệch** |
| Kho mã công khai và báo dùng được | Chỉ đọc mã 'live' (user.ts:695); tự ẩn khi báo lỗi (ChiTietMa:193-235) | — | Thêm mã luôn 'checking' (admin.ts:1494), không có nút cho hiện/mở lại | vote_public_code ẩn khi ≥10 lỗi (rpc.sql:290); không có đường checking→live | **thiếu** |
| Mã tự nhập chưa xác minh, lý do mã không hợp | GIAM15K chưa xác minh, "4 mã không hợp" (GanVoucher:232-258,383-395) | Không thấy số lần mã quán bị loại vì ngoài vùng | Không có danh sách mã lạ | Chỉ nằm trong trips.attached, không gom | **thiếu** |
| Ưu đãi chung của hãng (Green SM −25%) | Tin ưu đãi chung, dòng tự giảm (ThongBao:231, SoGia:212) | — | Không có màn; QT 11 Đối tác không có | Ghi cứng catalog.ts autoPromo; public_codes cần cột code | **thiếu** |
| Báo giá và điểm | Báo giá một chạm +10; Lịch sử còn "+50 điểm" (BaoGia:153-183, LichSu:207-209) | — | QT 4 tab Báo giá; QT 8 luật điểm chỉ đọc, "Biên nhận email +50 Đang bật" (admin-ops.ts:1032-1038) | report_price khớp JS/SQL (v3_referral_cover_photo.sql:368-444) | **lệch** |
| Chụp ảnh tại quán (+50) | Chụp ảnh nhận điểm (BaoGia:191-205) | Không có số check-in | /quan-tri/anh-tai-quan có; không vào badge, Cần xử lý (layout.tsx:6-14) | business_checkin_count có nhưng không ai gọi | **lệch** |
| Giới thiệu bạn bè | +200/+100, 2/10 lượt tháng (GioiThieu:149-314) | — | Tab Giới thiệu duyệt lượt giữ; không chỉnh mức, không bật/tắt chương trình | referrals, admin_set_referral_status; mức thưởng là hằng | **lệch** |
| Thông báo và tin hàng loạt | 6 loại tin, có tin bạn bè (ThongBao:224-231) | Gián tiếp qua chiến dịch | QT 9 soạn, hẹn gửi; không có job gửi (thong-bao/actions.ts:15-42) | broadcasts chỉ có 'scheduled' (schema.sql:397); notifications.kind 6 giá trị, thiếu friend (schema.sql:316-317) | **thiếu** |
| Quyền dữ liệu, Voucher tặng riêng | 0e khóa personalized, 4h khóa gift mặc định bật (QuyenDuLieu:214) | Tầm với chiến dịch phụ thuộc tỷ lệ bật | Không có số tổng tỷ lệ đồng ý | consents.personalized mặc định false; notification_prefs.gift mặc định true (schema.sql:75,81) | **lệch** |
| Báo cáo doanh nghiệp (chuyến đến, biểu đồ) | Sinh trips, redemptions, ad view, like, đã đến | Tổng quan, Báo cáo đọc stats (business.ts:1013-1015,1346-1350) | Tổng quan đọc stats platform | Không có job/RPC gộp stats; chỉ có seed (seed.sql:369) | **thiếu** |
| Khám phá: POI, lượt thích, loại địa điểm | Ghim quán, địa điểm thường, "127 người thích" (KhamPhaQuan:332-339) | Không có số thích; không chọn loại địa điểm (category suy từ ngành, business.ts:527) | Không có trang POI (nav.ts:33-61) | pois (8 kind), category 6 loại (schema.sql:124), place_like_counts không ai gọi | **thiếu** |
| Rủ bạn 5j và Lịch hẹn 4j | 6 màn RuBan, LichHen, trang /r/[mã] | Không có số hẹn nhóm tới quán | Không có màn xử lý lạm dụng | Không có bảng, RPC, kind thông báo | **thiếu** |
| Hỗ trợ và xóa dữ liệu | Hotline, email, xóa tài khoản (TaiKhoan:173-244) | — | QT 12 có phiếu; yêu cầu xóa chỉ lời nhắc 30 ngày (ho-tro/page.tsx:107) | support_tickets, delete_my_account | **lệch** |
| Ảnh bìa Trang chủ | UiBannerTrangChu (TrangChu:137) | — | QT 13 (anh-bia/page.tsx:27) | app_banners, active_home_cover | **đồng bộ** |
| Nạp ví doanh nghiệp | — | QR, PayOS (vi/actions.ts:13-41) | QT 7 khớp nạp (confirm_topup rpc.sql:393-407) | wallet_transactions topup, payos_credit_topup | **đồng bộ** |
| Phân quyền quản trị theo admin_role | — | Kế toán nạp ví được nhưng không sửa email hóa đơn (rls.sql:116,141) | Web không đọc adminRole, mọi admin thấy mọi nút (data.ts:99-129) | campaigns_admin cho mọi admin (rls.sql:132) | **lệch** |

## Lỗ hổng đã kiểm chứng

### G01 · Ví doanh nghiệp không bị trừ khi mã tài trợ được dùng
Khu vực **DATA** · lớp **code** · mức **cao** · kiểm chứng: **một phần**

- Dẫn chứng: App: V32-MoApp.dc.html:163-208 (mốc tính phí). SQL: supabase/migrations/20261127001300_honest_code_used.sql:38-39 chỉ cộng campaigns.spent. JS: packages/core/src/db/memory.ts:572-573. Không có chỗ nào insert wallet_transactions kind 'deduction' (schema.sql:335 chỉ khai báo). DN: business.ts:1049 hứa "Ví hết thì chiến dịch tự dừng". QT: admin-ops.ts:863 tab Trừ ví chỉ có seed.
- Phản biện: Lỗ hổng có thật. mark_code_used chỉ cộng campaigns.spent (supabase/migrations/20261127001300_honest_code_used.sql:38-39; packages/core/src/db/memory.ts:572-573). Không RPC nào trừ businesses.wallet_balance hay ghi wallet_transactions 'deduction'. Chỉ nạp mới cộng ví (20261122000300_rpc.sql:402, 20261127001000_web_fixes.sql:53). Cột redemptions.deducted_at, provider_confirmed (schema.sql:367-368) không có ai ghi. DN vẫn hứa 'Ví hết thì chiến dịch tự dừng' (business.ts:1049). Nhưng đề xuất sai ở ba điểm. (1) Spec đã chốt cách trừ: trừ lúc 00:05 mỗi ngày cho mã hôm trước (docs/spec.md:61), không trừ trong cùng giao dịch mark_code_used. (2) paused_by='wallet' vi phạm ràng buộc check (paused_by in ('business','frego')) (20261127000600_paused_by.sql:4-5). (3) Dẫn chứng progress.md:242 sai dòng, đúng là docs/progress.md:232.
- Đề xuất: Thêm RPC SQL deduct_wallet_daily(day), chạy lúc 00:05 Asia/Ho_Chi_Minh bằng pg_cron hoặc route quản trị. RPC lấy redemptions có campaign_id và deducted_at is null của ngày trước, gộp theo chiến dịch. Mỗi chiến dịch ghi một dòng wallet_transactions(kind 'deduction', campaign_id, amount = −(tổng giảm + phí)) và trừ businesses.wallet_balance. Sau đó đặt deducted_at. Viết bản JS tương ứng trong memory.ts. Khi ví không đủ: dừng các chiến dịch active của quán với paused_by='frego' (hoặc thêm giá trị 'wallet' vào check, sửa cả _campaign_guard để chủ quán chạy lại được sau khi nạp) và ghi campaign_events 'Ví hết'. record_trip từ chối 'cp:' khi wallet_balance không đủ cho amount + phí. Việc chạm tiền: viết kế hoạch vào docs/plan.md và chờ duyệt. Trước đó chủ sản phẩm phải chốt tính phí khi mở app hay khi đã báo giá (docs/progress.md:232).
- Riêng tư/RLS: Giao dịch trừ chỉ ghi tổng theo chiến dịch/ngày cho DN đọc; không gắn user_id vào dòng DN đọc được.

### G02 · Máy chủ không kiểm vùng, giờ, ngày chạy, giới hạn mỗi ngày khi phát mã quán
Khu vực **DATA** · lớp **code** · mức **cao** · kiểm chứng: **đúng**

- Dẫn chứng: supabase/migrations/20261127000900_user_fixes.sql:26-40 chỉ kiểm status và spent<budget. Không kiểm radius_m, hours_from/to, starts_at/ends_at, daily_cap. memory.ts:481 còn không kiểm budget và 'uv:'. DN nhập dailyCap: business.ts:690-692. App hứa "500 m", "Tặng 13:00–19:00": V32-KhamPhaQuan.dc.html:342-355.
- Phản biện: record_trip bản cuối (supabase/migrations/20261127000900_user_fixes.sql:26-29) chỉ kiểm status='active' và spent<budget. Không kiểm radius_m, hours_from/hours_to, only_open_hours, starts_at/ends_at, daily_cap, dù bảng có đủ các cột này (schema.sql:165-175). Không migration nào sau đó sửa record_trip. memory.ts:481 chỉ kiểm status. memory.ts cũng không kiểm budget và không kiểm voucher 'uv:' có thuộc người dùng không, trong khi SQL có kiểm (user_fixes.sql:44-48). Điều kiện chỉ được lọc ở phía máy khách (usableSponsors, progress.md:70), nên ai gọi RPC trực tiếp vẫn nhận mã ngoài vùng, ngoài giờ.
- Đề xuất: Giữ đề xuất. Lưu ý thêm: trips chỉ lưu dest_place_id, mà id dạng 'geo:'/'biz:' không có trong places. Vì vậy record_trip cần nhận destLat/destLng, hoặc tra tọa độ từ places/businesses theo id, rồi mới tính khoảng cách. Kiểm thêm only_open_hours theo businesses.open_hours.
- Riêng tư/RLS: Chỉ dùng tọa độ điểm đến của chuyến, không lưu vị trí người dùng ngoài trips.

### G03 · Mã công khai thêm mới không bao giờ lên app
Khu vực **QT** · lớp **cả hai** · mức **cao** · kiểm chứng: **đúng**

- Dẫn chứng: admin.ts:1494 tạo với status 'checking'. user.ts:695 chỉ đọc 'live'. rpc.sql:290 chỉ ẩn. Không có nút kiểm tra lại ở canvas WebQtKhoMa.dc.html:27-29 lẫn kho-ma/actions.ts:13-37. App: V32-MaKhongConDung.dc.html:187-199 hứa "Frego sẽ kiểm tra lại".
- Phản biện: Không phản bác được. admin.ts:1476-1494 tạo mã với status 'checking'. Không có chỗ nào chuyển public_codes sang 'live': cả packages/core/src/services và memory.ts chỉ có insert (admin.ts:1476) và tự ẩn (memory.ts:757, rpc.sql:290). kho-ma/actions.ts chỉ có addCodeAction. App đọc 'live' (user.ts:695, 1486), RLS chỉ cho đọc 'live' (rls.sql:84). Canvas WebQtKhoMa hứa 'Frego mở nguồn để kiểm tra, mã chỉ hiện khi kiểm tra xong' và 'Frego tự kiểm tra định kỳ', nhưng không có bộ kiểm tra tự động nào trong code. Kết quả: mã thêm mới không bao giờ lên app, mã đã tự ẩn không bao giờ hiện lại.
- Đề xuất: Giữ đề xuất. Ghi chú: canvas định kiểm tra tự động, nên nút tay 'Cho hiện' / 'Cho hết hạn' là cách tạm nhỏ nhất. Cần RPC SQL + JS trong memory.ts (vì đổi trạng thái là lệnh tin cậy), quyền is_admin('ops') (rls.sql:85 đã đúng), ghi audit_logs, và vẽ thêm nút vào canvas QT 3.

### G04 · Không có bộ tạo số liệu stats cho DN và QT
Khu vực **DATA** · lớp **code** · mức **cao** · kiểm chứng: **đúng**

- Dẫn chứng: Chỉ seed ghi stats: supabase/seed.sql:369, packages/core/src/seed/stats*.ts. Comment schema.ts:46 nói "job hằng đêm" nhưng không có. DN đọc: business.ts:1013-1015, 1110, 1346-1350, 1559-1563; ước tính khán giả business.ts:1218,1252. QT: admin.ts:566,716,810.
- Phản biện: Bảng stats chỉ được ghi bởi seed (supabase/seed.sql, packages/core/src/seed/stats*.ts). Không migration, RPC, cron hay service nào insert/upsert vào stats. Chỉ có đọc: business.ts:817, admin.ts:566/716/810, admin-ops.ts:718. Comment 'job hằng đêm' ở packages/core/src/db/schema.ts:46 và admin-ops.ts:8 không có code đi kèm. Chỉ tổng tháng có đường dự phòng là cộng từ chiến dịch (business.ts:915-929). Các biểu đồ arrivals_daily/by_hour/by_weekday (business.ts:1013-1015) và audience_by_radius (business.ts:1218) sẽ trống trên Supabase thật.
- Đề xuất: Giữ đề xuất. Ghi chú thêm: muốn đếm lượt đến vùng quán cần tọa độ điểm đến của trips (xem G02). Khi chưa có job, nên cho các màn DN và QT có đường dự phòng như monthTotals, hoặc hiện trạng thái 'chưa có số liệu'.
- Riêng tư/RLS: Chỉ ghi số đếm theo quán/chiến dịch. Ẩn ô có < 5 lượt để tránh suy ra người dùng.

### G05 · Tin hẹn gửi của quản trị không tới app
Khu vực **QT** · lớp **code** · mức **cao** · kiểm chứng: **một phần**

- Dẫn chứng: broadcasts.status chỉ có draft/scheduled/sent (schema.sql:397), không RPC nào chuyển sang 'sent' hay tạo notifications. QT: thong-bao/actions.ts:15-42. App cần tin promo: V32-ThongBao.dc.html:231, lọc theo V32-CaiDatThongBao.dc.html:145-201.
- Phản biện: Lỗ hổng có thật: không RPC, job hay route nào chuyển broadcasts sang 'sent' hoặc tạo notifications (chỉ admin-ops.ts:1459-1505 lưu nháp/hẹn, 1839-1843 hủy). Không có supabase/functions hay pg_cron. Nhưng đề xuất làm lại phần đã có: giờ yên lặng đã dời khi hẹn (admin-ops.ts:1482 shiftOutOfQuietHours), giới hạn 2 tin/tuần đã kiểm (admin-ops.ts:1484-1497), số người nhận ước tính đã hiện ở QT 9 (admin-ops.ts:1392, 1433 audience.countText) và lưu vào broadcasts.recipients (1499).
- Đề xuất: Chỉ thêm RPC send_due_broadcasts (SQL + memory.ts): lấy broadcasts 'scheduled' có scheduled_at <= now, insert notifications kind 'promo' cho người có notification_prefs.promo = true (schema.sql:86), đặt status 'sent', ghi lại recipients thật. Cần chọn cách gọi (pg_cron, hoặc gọi khi mở QT/app) và hỏi trước nếu cần bật extension. Không làm lại kiểm giờ yên lặng, giới hạn tuần, số ước tính.
- Riêng tư/RLS: Chỉ gửi theo cờ đồng ý; không lộ danh sách người nhận cho DN.

### G06 · DN không nhập được khung giờ tặng riêng và ngày trong tuần, dù app hiển thị
Khu vực **DN** · lớp **cả hai** · mức **vừa** · kiểm chứng: **đúng**

- Dẫn chứng: App: V32-KhamPhaQuan.dc.html:385-416 "Tặng 13:00–19:00". Canvas DN: WebDnChiTietChienDich.dc.html:27 có 13:00–19:00, WebDnChienDich.dc.html:38 "Thứ Bảy, Chủ nhật", nhưng WebDnTaoChienDich.dc.html:27 chỉ có công tắc. Code: CampaignForm.tsx:216-222, business.ts:1286 (bỏ giờ cuối tuần). types.ts:241-243 không có daysOfWeek.
- Phản biện: Không phản bác được. CampaignForm.tsx:216-222 chỉ có công tắc "Chỉ tặng mã trong giờ mở cửa". business.ts:1286 lấy giờ từ openHours.weekdays, bỏ qua thứ Bảy, Chủ nhật; tắt công tắc thì thành 00:00–23:59. Không có days_of_week ở types.ts:225-258, schema.sql:156-180 hay bất kỳ migration nào. Canvas DN WebDnChienDich.dc.html:27 có "Xe máy cuối tuần · Thứ Bảy, Chủ nhật" và "13:00–19:00", nhưng WebDnTaoChienDich.dc.html chỉ có công tắc. Đây không phải phần "để sau". Chỉnh một chi tiết: cột hours_from, hours_to đã có (schema.sql:166-167) và DN đã có quyền ghi (rls.sql:185). Chỉ thiếu ô nhập và trường trong BizCampaignInput.
- Đề xuất: DN 3: thêm lựa chọn "Giờ mở cửa" / "Khung giờ riêng". Khung giờ riêng ghi vào cột hours_from, hours_to đã có, không cần cột mới. Thêm campaigns.days_of_week smallint[] (cột mới duy nhất), cấp quyền update cột cho DN và thêm vào campaigns_public. Khi chọn "Giờ mở cửa", lấy giờ đúng theo ngày (weekdays/saturday/sunday), không chỉ weekdays như business.ts:1286. Sửa cả JS (memory.ts) và SQL record_trip (G02), cùng điều kiện lọc ở app. QT 2 hiện khung giờ và ngày. Sửa canvas WebDnTaoChienDich.

### G07 · Hạn mã đã phát trùng hạn chiến dịch, canvas lại ghi hai ngày khác
Khu vực **DATA** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: user_fixes.sql:39 đặt expires_at = camp.ends_at. App: V32-ChiTietVoucher.dc.html:161 (30/11/2026) và V32-KhamPhaQuan.dc.html:355 (31/12/2026). DN không có ô "số ngày dùng mã" (CampaignForm.tsx:181-215).
- Phản biện: Code nhất quán. Mã phát hết hạn theo hạn chiến dịch, ở cả SQL (user_fixes.sql:39) lẫn JS (memory.ts expiresAt: camp.endsAt). Đây là lựa chọn thiết kế, không phải lỗi. HSD 30/11/2026 ở V32-ChiTietVoucher.dc.html:161 khớp ends_at mặc định trong seed (packages/core/src/seed/base.ts:465). Lệch thật chỉ nằm trên canvas: cùng quán Cà phê Mây mà V32-KhamPhaQuan.dc.html:355 ghi HSD 31/12/2026. Ngoài ra, 30/11/2026 đã qua so với ngày 05/12/2026 trên bản 'chốt để code'. Spec không có yêu cầu hạn riêng cho mã.
- Đề xuất: Không cần thêm cột hay ô ở DN 3 nếu chưa có quyết định sản phẩm. Trước mắt sửa canvas: cùng quán thì cùng HSD, và HSD lấy theo ends_at của chiến dịch đang chạy (ngày còn hiệu lực). Chỉ thêm campaigns.code_valid_days và expires_at = least(now()+valid_days, ends_at) khi chủ sản phẩm chốt muốn mã có hạn riêng.

### G08 · Chiến dịch khách quen và tặng chủ động chưa có nơi tạo, duyệt hay dữ liệu
Khu vực **DN** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: App: V32-KhamPhaQuan.dc.html:358-372, V32-ChiTietVoucher.dc.html:181-187. Canvas DN: WebDnChienDich.dc.html:27 "Frego chọn người nhận". Lượt đến chỉ trên máy: explore.ts:55-58. campaigns không có cột nhắm chọn (schema.sql:156).
- Phản biện: Lỗ hổng chính đúng. App hứa tặng chủ động: V32-KhamPhaQuan.dc.html:358-372 ("Vì bạn đã đến quán 3 lần"), V32-ChiTietVoucher.dc.html:181-187 ("4 chuyến... trong 30 ngày qua"). spec.md:60 và spec.md:36 cũng ghi nhận tính năng này, nên đây không phải phần "để sau". Trong code chỉ có hai chỗ phát user_vouchers nguồn sponsor, đều theo vùng khi mở app (record_trip trong user_fixes.sql:24-46 và memory.ts:470-500). Không có RPC hay luật nào để tặng chủ động. Có ba chỗ dẫn chứng sai. (1) WebDnChienDich.dc.html:27 "Frego chọn người nhận" nói về cách phát theo vùng và khung giờ, không nói về khách quen. (2) Lượt đến không chỉ nằm trên máy: explore.ts:315-319 đếm từ bảng trips trên máy chủ (điểm đến ≤ 80 m). Chỉ lượt dừng ≥ 5 phút mới lưu trên máy. Vì vậy tính theo trips không đổi quyết định riêng tư. (3) Thiết kế app nói "Frego tự chọn người nhận" (ChiTietVoucher:185), nên DN không tự nhắm "Khách quen".
- Đề xuất: Chủ sản phẩm chốt trước hai việc: luật tặng (số chuyến/30 ngày) và DN có được bật/tắt hay đặt số suất không. Nếu chốt: luật do Frego đặt ở QT 8. DN 3 chỉ có công tắc "Cho Frego tặng riêng" và số suất tối đa (campaigns.targeted_quota). Lưu luật trong campaigns.targeting jsonb hoặc cấu hình chung. Thêm RPC issue_targeted_vouchers (chạy theo lịch, có bản JS trong memory.ts), chỉ phát cho người có consents.personalized = true, đếm lượt đến từ trips (≤ 80 m). Không đẩy lượt dừng lưu trên máy lên. Ghi reasons như thiết kế. QT 2 duyệt. DN chỉ thấy số đã tặng/đã dùng; ẩn ước tính khi < 5 người. Nếu không chốt: bỏ thẻ "Quà riêng cho bạn" khỏi canvas app.
- Riêng tư/RLS: DN chỉ thấy số đủ điều kiện, đã phát, đã dùng. Không tặng nếu chưa bật Voucher tặng riêng. Ẩn ước tính khi < 5 người.

### G09 · Ưu đãi tại quán (mã quầy) không có thực thể, nơi tạo hay ghi lượt dùng
Khu vực **DN** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: App: V32-ViVoucher.dc.html:151-167, V32-MoApp.dc.html:201-203. Code chỉ suy từ banner đã xem: user.ts:1387. DN AdComposer.tsx:145-191 chỉ có ảnh, tiêu đề, nội dung.
- Phản biện: Câu "không có thực thể, nơi tạo" không đúng hẳn. Tháng 27/11/2026 đã chốt dùng nội dung banner làm ưu đãi tại quán, không cần bảng mới (plan.md:8, progress.md:88). DN tạo ưu đãi qua tiêu đề và nội dung banner (AdComposer.tsx), QT duyệt banner. App lấy ra ở user.ts:1383-1420 (shopOffers). Phần còn đúng: canvas v3.2 (V32-ViVoucher.dc.html:151-167) thêm "Mã ưu đãi tại quầy MAY-2T1", "Hôm nay 13:00–19:00", trạng thái "Còn dùng được" và "dùng một lần". Code chưa có các trường này, DN chưa có ô nhập, và chưa ghi lượt dùng. Đây là thay đổi so với quyết định cũ.
- Đề xuất: Chủ sản phẩm chọn một trong hai. (A) Giữ quyết định 27/11: ưu đãi nằm trong tiêu đề/nội dung banner, giờ lấy theo giờ mở cửa. Sửa canvas V32-ViVoucher bỏ mã quầy và trạng thái "dùng một lần". (B) Làm đúng canvas v3.2: thêm vào ad_banners các cột offer_title, counter_code, offer_hours_from/to (tùy chọn). DN /doanh-nghiep/quang-cao thêm các ô này, QT 2 duyệt cùng banner. Chỉ thêm shop_offer_uses + RPC use_shop_offer (cả SQL và memory.ts) nếu muốn đếm lượt dùng. Mặc định nên chọn A cho đơn giản. DN chỉ thấy số lượt.
- Riêng tư/RLS: DN chỉ thấy số lượt, không thấy ai dùng.

### G10 · Báo cáo DN thiếu số liệu app đã sinh: check-in ảnh, lượt thích, lượt bấm, phễu gắn→mở app
Khu vực **DN** · lớp **cả hai** · mức **vừa** · kiểm chứng: **đúng**

- Dẫn chứng: RPC business_checkin_count (types.ts:152) và place_like_counts (explore.sql:86-144) không được gọi ở business.ts. App sinh: V32-BaoGia.dc.html:191-205, V32-KhamPhaQuan.dc.html:332-339, V32-BanDoChuyen.dc.html:235-238. Canvas WebDnBaoCao.dc.html:27 không có các ô này.
- Phản biện: Không phản bác được. business.ts không gọi business_checkin_count (có ở v3_referral_cover_photo.sql:747, DN có quyền gọi) và không gọi place_like_counts (explore.sql:86, chỉ dùng ở explore.ts:285). progress.md:233 tự ghi "số lượt check-in có ảnh chưa đưa lên báo cáo doanh nghiệp". Báo cáo hiện chỉ có chuyến/mã dùng, tỷ lệ, khoảng cách, chi phí (business.ts ~1401-1414) và lượt xem quảng cáo. Chỉnh một chi tiết: "lượt mở app kèm mã" gần như đã có. record_trip tăng issued_count khi mở app với mã quán, và số này hiện ở ô "Mã đã tặng" (Tổng quan) và "Tỷ lệ dùng mã". Chỉ "lượt gắn mã khi so giá" là chưa được ghi lại.
- Đề xuất: DN 1 và DN 4: thêm ô "Check-in có ảnh" (gọi business_checkin_count) và "Người thích quán" (gọi place_like_counts với biz:<id>). Ghi rõ "Mã đã tặng" = lượt mở app kèm mã, không làm ô trùng. "Lượt gắn mã khi so giá" để sau G04, vì cần ghi sự kiện mới. Thêm các số này vào CSV và canvas WebDnBaoCao. Không gọi place_likers từ cổng DN.
- Riêng tư/RLS: Chỉ số tổng; không gọi place_likers từ cổng DN.

### G11 · Quà chào mừng: QT không thấy suất còn lại, không sửa mức và hạn
Khu vực **QT** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: App: V32-QuaChaoMung.dc.html:151-165 (50 suất, HSD 30/11/2026 đã qua). QT: diem/page.tsx:232-234 chỉ Chạy/Tạm dừng. Dữ liệu: welcome_quota.sql:2-25 có quota, issued_count.
- Phản biện: Lỗ hổng chính có thật: QT 8 drawer mã Frego chỉ có Ưu đãi, Mô tả, Hạn dùng, Đã dùng, Chi phí, Trạng thái (diem/page.tsx:219-231). Không hiện quota/issued_count, không sửa được quota. Khi hết 50 suất (brand.ts:44, welcome_quota.sql:17-19) người mới không nhận quà mà QT không biết. Dẫn chứng app sai: V32-QuaChaoMung.dc.html không có chữ '50 suất'; HSD 30/11/2026 chỉ là số mẫu, code tính now() + valid_days (welcome_quota.sql:22). Sửa amount, valid_days không cần gấp: QT đã tạo được mã mới với mức và hạn tùy ý (admin-ops.ts:1114-1140) và chạy/tạm dừng.
- Đề xuất: QT 8 tab Mã Frego: drawer mã chào mừng hiện 'Đã phát X / Y suất, còn Z'; cho ops nâng quota (RPC hoặc update có quyền ops, ghi audit_logs); Cần xử lý báo khi còn dưới 10 suất. Sửa amount/valid_days để sau. Ngày mẫu trên canvas app chỉ là nit.

### G12 · Ưu đãi chung của hãng ghi cứng, QT không quản lý được
Khu vực **QT** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: App: V32-ThongBao.dc.html:231, V32-SoGia.dc.html:212, V32-MoAppKhongMa.dc.html:177-178. Code: catalog.ts autoPromo. public_codes.code bắt buộc. QT 11: admin-ops.ts:65-68 hằng.
- Phản biện: Đúng là ưu đãi chung ghi cứng: catalog.ts:31-36 (Green SM giảm 25% đến 28/02/2027), dùng ở user.ts:1539-1545 và vouchers.ts:324-327; QT không sửa được. Dẫn chứng sai một chỗ: admin-ops.ts:65-68 là PROVIDER_PARTNERSHIP (hợp đồng, deep link, đối soát), không phải ưu đãi. autoPromo hiện chỉ là ghi chú (vouchers.ts:324-327), không trừ vào giá, nên cột cap chưa dùng tới.
- Đề xuất: Bảng provider_promos tối giản (provider_id, note, percent, ends_at, source, active), RLS đọc công khai, ghi is_admin('ops'). QT 11 thêm mục 'Ưu đãi chung' thêm/sửa/kết thúc, ghi audit_logs. App và vouchers.ts đọc bảng thay catalog.ts. Bỏ cap và vehicle_class trừ khi chủ sản phẩm muốn tính vào giá. Gửi tin qua QT 9 tùy chọn, phụ thuộc G05.

### G13 · Khóa và mặc định "Voucher tặng riêng" lệch giữa màn, consent và prefs
Khu vực **DATA** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: V32-QuyenDuLieu.dc.html:214 mặc định bật; 0e và spec tắt. schema.sql:75 consents.personalized default false; schema.sql:81 notification_prefs.gift default true. user.ts:898,905 tạo consent personalized false.
- Phản biện: Code đã thống nhất. consents.personalized mặc định tắt (schema.sql:75; user.ts:898,905; memory.ts:102; explore.ts:703; apps/mobile/src/app/quyen-rieng-tu.tsx:28), khớp spec (docs/spec.md:67). notification_prefs.gift là công tắc tin, tách riêng (schema.sql:81). Lệch chỉ ở canvas: V32-QuyenDuLieu.dc.html:214 dùng khóa 'gift' với mặc định true. Trong khi đó V32-QuyenRiengTu.dc.html:171 dùng 'personalized' với mặc định false. Hiện cũng chưa có luồng nào chủ động gửi 'voucher tặng riêng' để áp điều kiện 'cả hai bật' (admin-ops.ts:79 chỉ là mẫu tin).
- Đề xuất: Sửa canvas 4h (V32-QuyenDuLieu): dùng khóa personalized, mặc định tắt như 0e và spec. Ghi vào spec: khi làm luồng gửi voucher tặng riêng thì chỉ gửi khi consents.personalized và notification_prefs.gift cùng bật. Việc thêm tỷ lệ bật ở QT 1 là phần mở rộng, chỉ làm khi được yêu cầu.
- Riêng tư/RLS: Mặc định tắt theo spec.

### G14 · Không có trang quản trị POI và loại địa điểm; DN không chọn được loại
Khu vực **QT** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: pois có policy ops (explore.sql:33-36) nhưng nav.ts:33-61 không có trang. category check 6 loại (schema.sql:124), suy từ ngành business.ts:527,785, rls.sql:180-181 không cho sửa. App: V32-KhamPha.dc.html:239-262.
- Phản biện: Trang QT địa điểm không có (thư mục quan-tri không có dia-diem), RLS cho ops ghi (explore.sql:33-36). Nhưng kế hoạch đã duyệt chỉ định nhập pois bằng script chạy tay (explore.sql:2, plan.md:336), không có trang QT, nên đây là thiếu so với ý muốn chứ không phải lỗi đồng bộ. '41 loại' lấy từ V31-ThanhPhanDiaDiem.dc.html, không có ở V32-KhamPha (canvas này chỉ dùng 6 cat). Phần có thật và đáng sửa: category suy từ ngành chỉ lúc đăng ký (business.ts:527, 785); DN được sửa industry (rls.sql:180-181) nhưng category không đổi theo, nên biểu tượng trên bản đồ lệch.
- Đề xuất: Ưu tiên: khi DN đổi Ngành ở DN 7, tính lại category (RPC hoặc trigger, cả SQL và memory.ts); QT 5 cho ops sửa category. Trang /quan-tri/dia-diem và mở rộng loại địa điểm: hỏi chủ sản phẩm trước vì không có trong kế hoạch đã duyệt.

### G15 · DN không sửa được ghim, giờ mở cửa, địa danh; đổi địa chỉ không đổi lat/lng
Khu vực **DN** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: ProfileForm.tsx:126,129-138; dang-ky/actions.ts:91-108 chỉ ghim một lần. landmark không có ô (schema.sql:128). App dùng khu "Gần Chợ Bến Thành" và giờ: V32-TrangChu.dc.html:174-175, V32-QuangCao.dc.html:152-194.
- Phản biện: Phần lớn đúng. ProfileForm.tsx:118-138 chỉ có ô địa chỉ. Giờ mở cửa chỉ để xem, không có ô landmark, không có bản đồ ghim. PinMap chỉ có ở bước đăng ký (dang-ky/actions.ts:91-108). Đổi địa chỉ không đổi lat/lng (business.ts:1832-1851 không tìm lại tọa độ). Có thêm lỗi thật: form đăng ký không nhận landmark, nên quán mới có landmark rỗng. user.ts:975-994 khi đó hiện "Gần " và gộp mọi quán chưa có địa danh thành một khu. Hai chỗ dẫn chứng sai. (1) Trigger đã so cả lat/lng: web_fixes.sql:69-79 dùng (new.lat, new.lng, new.address) is distinct from..., và JS business.ts:1852-1855 cũng tính lat/lng là "moved". Không cần thêm lat/lng vào trigger. (2) Canvas DN WebDnHoSo.dc.html:27 cũng để giờ mở cửa ở dạng chỉ xem, nên phải sửa cả canvas.
- Đề xuất: DN 7 Hồ sơ: thêm PinMap (dùng lại component ở dang-ky) để sửa ghim. Thêm ô "Địa danh gần quán" (landmark, đã có trong BIZ_PROFILE_FIELDS). Thêm bảng sửa giờ mở cửa (weekdays/saturday/sunday). Đăng ký: thêm ô landmark. Khi đổi địa chỉ, bắt chỉnh lại ghim. Trigger đã có thì giữ nguyên. QT 2 hiện vị trí cũ/mới khi duyệt lại. Fallback ở user.ts: landmark rỗng thì dùng tên địa điểm gần nhất. Sửa canvas WebDnHoSo.

### G16 · Lệch JS memory và SQL ở mark_code_used
Khu vực **DATA** · lớp **code** · mức **vừa** · kiểm chứng: **đúng**

- Dẫn chứng: honest_code_used.sql:41-43 tăng frego_codes.used_count và lọc user_id; memory.ts:554-566 không làm. Phí: SQL viết cứng 3000 (honest_code_used.sql:38), memory dùng brand.serviceFeePerCode.
- Phản biện: SQL tăng frego_codes.used_count và lọc user_vouchers theo user_id (honest_code_used.sql:34-35, 41-43). memory.ts:554-566 dùng find('user_vouchers', id) mà không kiểm userId, và không tăng fregoCodes.usedCount. Phí trong SQL viết cứng 3000 (honest_code_used.sql:38; rpc.sql:152), còn memory dùng brand.serviceFeePerCode (=3000, packages/core/src/brand.ts:39). Hiện hai bên có cùng giá trị, nhưng dễ lệch khi đổi phí.
- Đề xuất: Giữ đề xuất. Thêm vào memory.ts việc kiểm uv: theo userId trong cả record_trip và mark_code_used, cho khớp SQL.

### G17 · Chủ quán có thể chèn sẵn bộ đếm khi tạo chiến dịch
Khu vực **DATA** · lớp **code** · mức **vừa** · kiểm chứng: **đúng**

- Dẫn chứng: supabase/migrations/20261122000200_rls.sql:127-128 campaigns_owner_insert chỉ kiểm status; không có trigger before insert. Cột spent, issued_count, used_count, ad_view_count, approved_at có thể bị đặt tùy ý, làm sai số QT 7 đối soát.
- Phản biện: campaigns_owner_insert chỉ kiểm quyền owner và status in ('draft','pending') (supabase/migrations/20261122000200_rls.sql:127-128). Quyền cột chỉ thu hồi UPDATE (rls.sql:184-186), INSERT vẫn để mặc định. Trigger campaigns_guard chỉ chạy before update (rpc.sql:448). Bảng không có check cho spent/issued_count/used_count (schema.sql:170-173), nên chủ quán có thể chèn cả số âm. Ví dụ đặt spent âm thì điều kiện spent>=budget trong record_trip (user_fixes.sql:28) gần như không bao giờ chặn, làm sai số đối soát ở QT.
- Đề xuất: Giữ đề xuất: thêm trigger before insert on campaigns cho người không phải admin, ép spent=0, issued_count=0, used_count=0, ad_view_count=0, approved_at=null, paused_by=null, reject_reason=null. Thêm check spent>=0, issued_count>=0, used_count>=0. Viết test db:test cho trường hợp chèn sẵn bộ đếm.

### G18 · Web quản trị không phân quyền theo admin_role; RLS chiến dịch, khóa người dùng cho mọi admin
Khu vực **QT** · lớp **code** · mức **vừa** · kiểm chứng: **đúng**

- Dẫn chứng: apps/web/src/lib/server/data.ts:99-100,121-129 chỉ kiểm role='admin'. rls.sql:132 campaigns_admin mọi admin; rpc.sql:384 set_user_status mọi admin. Bảng quyền admin-ops.ts:57-61 ghi Vận hành mới duyệt.
- Phản biện: Không phản bác được. data.ts:99-100 chỉ kiểm role 'admin', gán cứng email vanhanh@frego.vn; không file nào trong apps/web dùng adminRole. campaigns_admin cho mọi admin (rls.sql:132) và QT duyệt/tạm dừng chiến dịch bằng update trực tiếp (admin.ts:1289, 1304, 1983, 1995), nên kế toán, hỗ trợ cũng duyệt được. set_user_status chỉ _require_admin() (rpc.sql:384). Trong khi các RPC khác có phân vai (rpc.sql:357, 369, 397, 414). Không có quyết định nào trong docs/decisions cho phép bỏ phân quyền.
- Đề xuất: Giữ đề xuất. Một điểm: ADMIN_ROLE_SCOPE (admin-ops.ts:57-61) ghi khóa người dùng thuộc Vận hành, nên set_user_status chỉ cần _require_admin('ops') (is_admin đã cho ops qua mọi vai, rls.sql:21), trừ khi chủ sản phẩm muốn cho Hỗ trợ khóa.

### G19 · Nhắc nạp ví và email thông báo DN không gửi thật
Khu vực **QT** · lớp **cả hai** · mức **vừa** · kiểm chứng: **một phần**

- Dẫn chứng: QT: admin.ts:1797-1803 remindTopup chỉ ghi audit_logs; canvas WebQtDoanhNghiep.dc.html:27 báo "Đã gửi email". DN: ProfileForm.tsx:164-192 lưu notifyPrefs nhưng không ai đọc. Canvas WebDnChiTietChienDich.dc.html:27 có sự kiện "Frego đã gửi email nhắc nạp".
- Phản biện: Gửi email là giới hạn đã biết: comment admin.ts:1796 và progress.md:238 ghi 'Email (nhắc nạp ví, báo duyệt) chưa tích hợp'. Kết quả duyệt/từ chối đã ghi vào campaign_events (admin.ts:1292, 1305), DN đã thấy ở chi tiết chiến dịch. Còn thiếu thật: remindTopup chỉ ghi audit_logs (admin.ts:1797-1803), DN không thấy gì; notifyPrefs lưu nhưng không ai đọc (chỉ ở business.ts:131, 1787 và ProfileForm).
- Đề xuất: Tối thiểu, không thêm bảng: remindTopup ghi thêm campaign_events cho các chiến dịch đang chạy của quán ('Frego nhắc nạp ví…'), và cổng DN hiện cảnh báo ví sắp hết ở Tổng quan nếu chưa có. Đổi chữ trên QT/canvas từ 'Đã gửi email' thành 'Đã nhắc trong cổng doanh nghiệp' cho đúng. Email thật: hỏi chủ sản phẩm chọn nhà cung cấp trước khi thêm thư viện.

### G20 · Hàng chờ của app không vào badge và Cần xử lý
Khu vực **QT** · lớp **code** · mức **thấp** · kiểm chứng: **một phần**

- Dẫn chứng: layout.tsx:6-14 và admin.ts:950-1010 không đếm shop_photos chờ duyệt, referrals 'held', support_tickets mở. App sinh các việc này: V32-BaoGia.dc.html:191-205, V32-GioiThieu.dc.html:149-270.
- Phản biện: Đúng phần lớn: badge chỉ đếm campaigns, businesses, ad_banners pending (layout.tsx:6-14); Cần xử lý không có shop_photos chờ duyệt, referrals 'held', support_tickets mở (admin.ts:950-1010). Sai một mục: mã tự ẩn vì báo lỗi đã có trong Cần xử lý (admin.ts:968-977). Mã đang 'checking' thì chưa có.
- Đề xuất: Thêm vào Cần xử lý và badge: shop_photos pending, referrals held, support_tickets open (có due_at gần), public_codes 'checking'. Bỏ mục 'public_codes hidden' vì đã có.

### G21 · QT 8 hiện luật "Biên nhận email +50 Đang bật" thuộc phần để sau; quà đổi điểm không bật/tắt được
Khu vực **QT** · lớp **cả hai** · mức **thấp** · kiểm chứng: **một phần**

- Dẫn chứng: admin-ops.ts:1032-1038; CLAUDE.md xếp đọc Gmail vào để sau. admin-ops.ts:1152 nhắc nút bật/tắt quà nhưng diem/page.tsx:178 không có. App: V32-DiemThuong.dc.html:243-319.
- Phản biện: Đúng là nhãn 'Biên nhận email' gán cứng 'Đang bật' (admin-ops.ts:1019, 1032-1038) dù Gmail chỉ bật khi có biến môi trường và chưa thử với Google thật (progress.md:89). Nhưng nói 'thuộc phần để sau' là chưa chính xác: chủ dự án đã duyệt làm 27/11/2026 và code đã có (gmail_receipts.sql:1-5); canvas v3.1 lại bỏ khối Gmail (progress.md:140, QĐ10), V32 không còn nhắc Gmail. Quà đổi điểm: rewards.active có (schema.sql:216), admin-ops.ts:1152 bảo bật/tắt ở tab Quà nhưng không có action hay nút nào (diem/actions.ts chỉ có 3 action, page.tsx:178 chỉ có bảng).
- Đề xuất: Nhãn luật biên nhận theo trạng thái thật: 'Chưa bật' khi thiếu cấu hình Gmail hoặc theo QĐ10, 'Đang bật' khi có. Thêm nút Chạy/Tạm dừng cho từng quà ở tab Quà đổi điểm (cập nhật rewards.active, quyền ops, ghi audit_logs), kéo theo mã đổi điểm.

### G22 · Canvas app tự mâu thuẫn số liệu và có dòng không có nguồn
Khu vực **APP** · lớp **canvas** · mức **thấp** · kiểm chứng: **một phần**

- Dẫn chứng: Báo giá +10 vs LichSu "+50 điểm" (V32-LichSu.dc.html:207-209); So giá "2 dùng được" vs bản đồ "3" (V32-SoGia.dc.html:159, V32-BanDoChuyen.dc.html:173-224); "Xe tới sau N phút" (V32-GanVoucherXe.dc.html:202-209) cần API hãng là để sau.
- Phản biện: Có 2 trong 3 ý đúng, ý về điểm thì sai. (1) Lịch sử ghi +50 không sai. Spec quy định báo một chạm +10, nhập số tiền +50 (docs/spec.md:64). Code cũng làm vậy: apps/mobile/src/app/bao-gia/[tripId].tsx:130 (tap) và :148-160 (ô nhập số tiền, +POINTS_RULES.amount). Hai dòng +50 ở V32-LichSu.dc.html:207 và :209 đều có 'Bạn trả 78.000đ / 24.000đ', tức là đã nhập số tiền. Đổi thành +10 sẽ lệch spec. Lỗi thật nằm ở chỗ khác: V32-BaoGia.dc.html:166-185 chỉ có 3 ô một chạm (+10) và ảnh tại quán (+50), không có ô nhập số tiền. Vì vậy trong canvas v3.2 không có đường nào dẫn tới dòng 'Bạn trả …đ +50'. (2) Lệch số mã là đúng. V32-SoGia.dc.html:159 ghi 'Quán tài trợ · 2 dùng được'. V32-BanDoChuyen.dc.html:173 ghi '3 dùng được', và :236-238 có 3 quán (Cà phê Mây, Quán bún Ngõ Nhỏ, Nhà sách Gió). V32-GanVoucher.dc.html cũng có Nhà sách Gió. Spec yêu cầu ghim phải khớp danh sách Gắn voucher (docs/spec.md:30), nên phải ghi 3. (3) Dòng ETA không có nguồn là đúng. Dữ liệu ở V32-GanVoucherXe.dc.html:205-207 ('Xe tới sau 3/4/6 phút'). Code và core không có dữ liệu ETA. Tích hợp API hãng thuộc phần 'để sau' trong CLAUDE.md.
- Đề xuất: Sửa canvas: (a) Giữ +50 ở Lịch sử, vì đúng spec khi đã nhập số tiền. Thêm lại vào V32-BaoGia ô 'Nhập số tiền bạn đã trả · +50 điểm' giống code hiện tại (bao-gia/[tripId].tsx:138-163). Thêm một dòng mẫu ở V32-LichSu cho chuyến chỉ báo một chạm: hiện '+10 điểm · Rẻ hơn/Đúng khoảng/Đắt hơn', không có 'Bạn trả'. (b) Đổi nhãn So giá thành '3 dùng được' cho khớp Bản đồ chuyến và Gắn voucher. Nếu muốn đếm số mã đang gắn thì đổi chữ thành '2 đang gắn'. (c) Bỏ dòng 'Xe tới sau N phút' ở V32-GanVoucherXe. Nếu cần một thông tin ở chỗ đó thì dùng 'khoảng 17 phút' (thời gian đi, đã có ở dòng 158, tính từ tuyến đường).

### G23 · QT không có nút xử lý yêu cầu xóa dữ liệu thay người dùng
Khu vực **QT** · lớp **cả hai** · mức **thấp** · kiểm chứng: **một phần**

- Dẫn chứng: ho-tro/page.tsx:107 chỉ có lời nhắc 30 ngày. App: V32-QuyenDuLieu.dc.html:214-264, V32-TaiKhoan.dc.html:225-244. Bản đồ tính năng ghi "xóa dữ liệu".
- Phản biện: Code hiện cho người dùng tự xóa ngay: RPC delete_my_account (user_fixes.sql:75-88), gọi ở user.ts:869-872; không nơi nào tạo phiếu 'data_delete'. Còn canvas V32-QuyenDuLieu.dc.html:189-190, 262 lại là 'Gửi yêu cầu xóa', xong trong 30 ngày. Nên nút QT chỉ cần nếu theo luồng V32 hoặc khi yêu cầu đến qua hotline/email. Thêm trở ngại: support_tickets không có user_id (schema.sql:372-381), chỉ có requester_name, nên RPC admin_delete_user_data(user_id) chưa biết xóa ai.
- Đề xuất: Chốt luồng với chủ sản phẩm trước. Nếu giữ tự xóa ngay: chỉ sửa chữ canvas V32. Nếu theo V32: thêm cột user_id vào support_tickets; app tạo phiếu topic data_delete, due_at = +30 ngày; QT 12 thêm nút 'Xóa dữ liệu' gọi RPC admin_delete_user_data (support/ops, SQL + memory.ts), ghi audit_logs, đóng phiếu, hiện số ngày còn lại.

### G24 · Rủ bạn 5j và Lịch hẹn 4j chưa có dữ liệu, thông báo, quản trị
Khu vực **APP** · lớp **canvas** · mức **thấp** · kiểm chứng: **đúng**

- Dẫn chứng: V32-RuBanChonNoi/ChonBan/DaGui/Nhan/DongY/Web, V32-LichHen.dc.html:147-288. notifications.category/kind không có friend (schema.sql:316-317). Không có route /r/[ma].
- Phản biện: Không phản bác được. Các file canvas có thật: V32-RuBanChonNoi/ChonBan/DaGui/Nhan/DongY/Web và V32-LichHen.dc.html (294 dòng). Thông báo chỉ nhận category voucher, trip và kind code_used, gift, card_match, points, promo, expire (supabase/migrations/20261122000100_schema.sql:316-317). Các migration sau, đến 20261204001400_explore.sql, không đổi ràng buộc này. Không migration nào có bảng lời mời hay hẹn. apps/web/src/app không có route /r. Route /moi/[ma] là trang giới thiệu bạn bè (referral, moi/[ma]/page.tsx:1-2), không phải lời mời hẹn. Chủ sản phẩm chưa duyệt các giả định (docs/progress.md:209: 'Giả định chờ duyệt: không chia sẻ vị trí… không có thưởng'). docs/plan.md:365 còn ghi 'Frego chưa có danh sách bạn bè'. Mục này không nằm trong danh sách 'để sau' của CLAUDE.md, nhưng là tính năng mới, phải có kế hoạch được duyệt trước.
- Đề xuất: Giữ đề xuất và bổ sung 4 điểm. (1) Trước khi code phải hỏi chủ sản phẩm về thư viện expo-calendar và quyền Danh bạ (docs/progress.md:216; CLAUDE.md: không thêm thư viện khi chưa hỏi). Thêm mục Lịch và Danh bạ ở màn Quyền dữ liệu. (2) Xem có nên dùng chung đường /moi/[ma] hoặc cùng cơ chế che tên của RPC referral_owner_name, thay vì mở route /r/[ma] mới, để khỏi có hai kiểu link mời. (3) Migration phải đổi ràng buộc notifications: thêm category (ví dụ 'social') và kind 'invite'. Sửa cả memory.ts lẫn SQL. (4) Phần doanh nghiệp xem 'số hẹn nhóm tới quán' là thêm phạm vi. Ghi nó là tùy chọn trong docs/plan.md và chờ duyệt. Đã làm thì chỉ hiện số tổng, có ngưỡng tối thiểu để không lộ từng người.
- Riêng tư/RLS: Không chia sẻ vị trí; DN chỉ thấy số tổng; trang /r/[ma] chỉ hiện tên đã che.
