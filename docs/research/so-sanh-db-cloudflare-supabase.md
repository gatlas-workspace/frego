# Frego: database và backend nên đặt ở Cloudflare hay giữ Supabase? (05/12/2026)

Tài liệu này chỉ dựa trên việc đọc code trong `G:/Dev/Frego`. Tôi không sửa file nào. Nguồn được đánh số [n] và liệt kê ở cuối bài. Số nào chưa có nguồn thì ghi "chưa kiểm". Các con số về code (migration, policy, RPC, test, lời gọi `Db`) là do tôi tự đếm. Số tuần công là ước lượng của tôi, và phép tính được ghi ở mục 3.2.

---

## 1. Tóm tắt

**Có nên đặt database và backend ở Cloudflare không?** Chỉ nên đặt một phần. Web, webhook payOS và việc gửi tin ra ngoài (nếu có) để ở Cloudflare. Dữ liệu tiền, đăng nhập và ảnh giữ ở Supabase (Singapore).

1. **Khuyến nghị:** chọn **phương án A**. Supabase lo dữ liệu, đăng nhập OTP và ảnh. Cloudflare Workers lo web và webhook. Việc trừ ví hằng đêm chạy bằng pg_cron, ngay trong database. Ngay từ đầu thiết kế sao cho sau này chuyển sang B1 được dễ.
2. **Lý do chính, nói gọn:** mọi quy tắc về tiền hiện nằm trong Postgres. Postgres khóa từng dòng khi trừ tiền (24 chỗ `FOR UPDATE`), có giao dịch, có lớp phân quyền ngay trong database (RLS, 78 policy) và có 124 phép kiểm SQL. Cloudflare D1 không có những thứ này ở dạng tương đương. Cloudflare cũng không có dịch vụ đăng nhập cho người dùng cuối. Nếu chuyển hẳn sang Cloudflare (C) thì mất khoảng 9–13 tuần công và v3.2 bị dời khoảng 2–3 tháng. Trong khi đó, ở mức 1.000 người dùng, C chỉ rẻ hơn khoảng 25 USD/tháng, tức khoảng 300 USD/năm. Phải nhiều năm mới hòa vốn, và đó là chưa tính rủi ro.
3. **Ba việc nên làm ngay tuần này, áp dụng cho mọi phương án:**
   - nộp đăng ký brandname và mẫu tin OTP (mất khoảng 5 tuần [21]);
   - hỏi pháp chế về việc lưu dữ liệu cá nhân ở nước ngoài (mục 6, câu 5);
   - chủ sản phẩm cho biết vì sao muốn dùng Cloudflare (mục 6, câu 0). Câu trả lời có thể làm đổi phương án.
4. **Cần biết trước khi đọc tiếp:** frego.vn vẫn chạy DEMO, dữ liệu nằm trong bộ nhớ, đến M10. Chưa có Supabase thật. Vì vậy chưa có đồng tiền thật nào đi qua hệ thống, kể cả qua webhook payOS.

---

## 2. Các phương án

Theo những gì tôi khảo sát được, Cloudflare **không tự vận hành Postgres**. "Postgres trên Cloudflare" thực chất là PlanetScale: tạo từ dashboard của Cloudflare và trả tiền qua hóa đơn Cloudflare [11]. Vì vậy tôi thêm phương án D.

| | Tên | Gồm những gì | Thứ được giữ nguyên |
|---|---|---|---|
| **A** | Giữ Supabase | Supabase (Postgres, Auth, Storage) ở Singapore [27]. pg_cron chạy trừ ví [28]. Cloudflare Workers chạy web và webhook payOS. Gửi tin đến hạn chạy bằng pg_cron; chỉ khi phải gọi API bên ngoài mới dùng Cloudflare Cron Trigger (mục 5.2) | 14 migration, 78 policy RLS, 28 RPC, bộ test SQL, `createSupabaseDb` |
| **B1** | Lai, giữ RLS | Vẫn dùng Postgres của Supabase. Thêm một API trên Workers, nối tới database qua Hyperdrive [12][15]. Trong mỗi giao dịch, Worker đóng vai người dùng bằng `SET LOCAL` (mục 3.1). Ảnh có thể chuyển sang R2 | SQL, RLS, RPC và test SQL |
| **B2** | Lai, bỏ RLS | Giống B1, nhưng kiểm quyền bằng TypeScript trong Worker | SQL, RPC. Phần test RLS không còn tác dụng |
| **C** | Thuần Cloudflare | D1 (SQLite) và/hoặc Durable Objects lưu dữ liệu. Workers làm API, R2 lưu ảnh. Tự làm đăng nhập, ví dụ bằng Better Auth [18] | Gần như không giữ được gì. Logic trong `memory.ts` (1.309 dòng) dùng làm mẫu được, nhưng code đó không an toàn khi nhiều yêu cầu chạy cùng lúc |
| **D** | PlanetScale Postgres qua Cloudflare | Postgres của PlanetScale, nối qua Hyperdrive [11]. Tự làm đăng nhập. Ảnh để ở R2 | Phần lớn SQL. Phải thay 43 chỗ `auth.uid()`, 7 chỗ `auth.users`, 3 chỗ `auth.jwt()` và các policy của Storage |

**Đã cân nhắc nhưng loại:**
- **Postgres tự quản tại VN** (VPS hoặc cloud trong nước). Đội 1–2 người sẽ phải tự lo sao lưu, vá lỗi và trực máy chủ. Chỉ xét lại nếu câu hỏi pháp lý (mục 6, câu 5) buộc dữ liệu phải nằm trong nước.
- **Dịch vụ đăng nhập bên thứ ba cho C/D**, như Firebase Auth hoặc Clerk [20]. Cách này có thể rút phần đăng nhập từ 2–3 tuần xuống khoảng 1 tuần. Đổi lại, phải thêm một nhà cung cấp nữa. Ngoài ra, tin OTP gửi từ sender của Google có thể bị nhà mạng VN chặn (chưa kiểm).

**Thuật ngữ**
- **Giao dịch:** một nhóm thao tác hoặc thành công tất cả, hoặc không thao tác nào được ghi.
- **Khóa dòng (`FOR UPDATE`):** khi một yêu cầu đang trừ ví thì yêu cầu thứ hai phải đợi. Nhờ vậy ví không bị trừ hai lần cùng lúc.
- **RLS:** database tự chặn để mỗi người chỉ đọc và ghi được dữ liệu của mình, kể cả khi code app có lỗi.
- **RPC:** một lệnh nghiệp vụ, ví dụ cộng điểm hay phát mã, chạy trọn bên trong database.
- **service_role:** khóa toàn quyền của máy chủ. Khóa này vượt qua RLS nên phải giữ thật kỹ.
- **D1:** database SQLite của Cloudflare.
- **Durable Object:** một "ô nhớ" của Cloudflare. Mỗi ô xử lý tuần tự từng yêu cầu.
- **`batch()`:** gửi nhiều câu lệnh tới D1 để chạy như một giao dịch.
- **Hyperdrive:** dịch vụ của Cloudflare giúp Worker nối nhanh tới Postgres. Có kèm bộ nhớ đệm cho truy vấn đọc.
- **Cron:** lịch chạy tự động.
- **PITR:** khôi phục database về một thời điểm bất kỳ.
- **Egress:** lượng dữ liệu tải ra khỏi nhà cung cấp, thường bị tính tiền.
- **p50/p95:** thời gian phản hồi mà 50% hoặc 95% số lượt nhanh hơn.
- **Placement:** chọn nơi Worker chạy, ví dụ đặt gần database.

---

## 3. Bảng so sánh

### 3.1 Kỹ thuật

| Tiêu chí | A. Giữ Supabase | B1. Lai, giữ RLS | C. Thuần Cloudflare | D. PlanetScale |
|---|---|---|---|---|
| **An toàn tiền** (giao dịch, khóa dòng, chống trùng) | **Tốt nhất.** Có giao dịch Postgres, 24 chỗ khóa dòng `FOR UPDATE` (không tính 6 câu `create policy ... for update`) và 10 chỗ `on conflict`. **Chưa có test chạy đồng thời:** 124 phép kiểm chạy lần lượt trong một phiên psql (`run-local.sh`). `deduct_wallet_daily` và `mark_opened` chưa được viết | Tốt, dùng chính SQL của A | **Làm được nhưng phải thiết kế lại.** D1 không có BEGIN/COMMIT tương tác và không có `FOR UPDATE` [2][3]. Mỗi database D1 xử lý tuần tự, và mỗi `batch()` là một giao dịch: một lệnh lỗi hoặc vi phạm CHECK (ví dụ số dư âm) thì cả batch quay lui [1][3]. Vấn đề thật là **không rẽ nhánh được giữa các bước**. Mỗi điều kiện ("ví còn đủ", "mỗi người một mã mỗi ngày") phải viết thành `WHERE`/CHECK rồi kiểm số dòng bị đổi. Cách khác là dồn vào một Durable Object "sổ cái" dùng `transactionSync()`, vốn chạy được logic JS có rẽ nhánh và tự quay lui khi lỗi [34]. Lớp RLS mất hẳn | Tốt (vẫn là Postgres) |
| **Phân quyền 3 vai** | RLS bật trên cả 37 bảng, 78 policy (69 trên bảng, 9 cho ảnh), 6 lệnh `grant update (cột)`, các lệnh `revoke` trên bảng tiền/điểm (`rls.sql:189-191`). Có test cho từng vai | Giữ RLS. Worker phải kiểm JWT và chỉ cho truy cập những bảng trong danh sách cho phép | Viết lại thành code: 69 policy, 9 policy ảnh, 6 grant cột, các `revoke` trên user_vouchers, trips, points_ledger, code_votes, redemptions, và ràng buộc `wallet_tx_member_topup` (`rls.sql:141`). Doanh nghiệp đang tự insert `wallet_transactions` ở trạng thái pending (`business.ts:889`). Database không còn lớp chặn nào | RLS chạy được, nhưng phải tự cấp `auth.uid()` (giống `auth-stub.sql`) |
| **Đăng nhập OTP SMS VN và khách ẩn danh** | Có sẵn Phone OTP và đăng nhập ẩn danh [29][30]. Nhà cung cấp SMS ở VN gắn qua Send SMS Hook, có trên cả Free và Pro [29][36]. SQL hiện đã chặn khách ẩn danh nhận quà chào mừng, quà giới thiệu và quà ảnh tại quán (`_is_guest`, `auth.users.is_anonymous`) | Như A | Tự làm, vì Cloudflare không có dịch vụ đăng nhập cho người dùng cuối [17]. Better Auth có plugin số điện thoại và plugin ẩn danh [18]. Lucia đã ngừng phát triển [19]. Mất khoảng 2–3 tuần, rủi ro bảo mật cao | Tự làm như C |
| **Brandname SMS** (chung cho mọi phương án) | Bắt buộc đăng ký brandname **và mẫu tin**. Nội dung tin không được chứa URL hay số điện thoại. Qua Twilio mất khoảng 5 tuần và cần giấy đăng ký kinh doanh. Sender chưa đăng ký bị chặn từ 25/08/2025 [21]. eSMS và Stringee có API OTP, giá chưa kiểm [22] | ← | ← | ← |
| **Cron** (trừ ví 00:05, gửi tin mỗi 5 phút) | pg_cron [28]: mặc định chạy theo giờ GMT, nên 00:05 giờ VN là `5 17 * * *` (cần chạy thử một lần trên staging). Supabase khuyên không quá 8 job cùng lúc, mỗi job không quá 10 phút [28]. **Lưu ý:** job pg_cron không có `auth.uid()`, nên RPC đang gọi `_require_admin` sẽ báo lỗi "Cần quyền quản trị" (`rpc.sql:15-20`). Cần một lối vào riêng cho hệ thống (mục 5.2) | Cloudflare Cron Trigger [24] hoặc pg_cron | Cloudflare Cron Trigger. Phải viết lại logic trừ ví bằng TypeScript. Mỗi truy vấn tối đa 30 giây, áp cho cả batch, và D1 xử lý tuần tự nên batch trừ ví lớn sẽ chặn mọi truy vấn khác. Phải chia nhỏ [1] | Cloudflare Cron Trigger hoặc pg_cron (cần kiểm PlanetScale có hỗ trợ không) |
| **Ảnh tại quán** | Đã có bucket `checkin-photos` (trong 5 bucket). Free 1 GB, Pro 100 GB [26]. File tối đa 50 MB ở gói Free [31]. **Bản sao lưu database không gồm file trong Storage** [26] | R2 (không tính phí egress) [25], hoặc giữ Storage | R2 [25]. Phải làm lại 5 bucket, URL ký và quyền theo thư mục (khoảng 3–5 ngày) | R2 |
| **Độ trễ tại TP.HCM** | Services chạy ngay trên điện thoại và gọi `Db` theo kiểu CRUD. Toàn bộ services có 140 `db.list`, 77 `db.get`, 27 insert, 27 update, 5 remove, 27 rpc. Riêng `planTrip` (`user.ts:1140-1171`) có khoảng 6 bước `await` nối tiếp, mỗi bước có thể là một lượt đi về Singapore. Số đo: chưa kiểm. Có thể API Supabase đã đi qua mạng Cloudflare (chưa kiểm) | Nếu Worker chỉ chuyển tiếp CRUD thì chậm hơn A, vì thêm một chặng. Nếu chuyển phần ghép dữ liệu của services lên Worker đặt gần database thì **có thể nhanh hơn A**. Placement `aws:ap-southeast-1` chỉ áp cho hàm `fetch`, không áp cho cron [13]. Có một báo cáo cộng đồng năm 2024 về timeout ở khu vực APAC [14] | Primary của D1 chỉ chọn được vùng "apac" chung chung [5]. D1 có bản sao đọc (Sessions API), giúp giảm độ trễ đọc [4]. Một trang bên thứ ba cho thấy truy cập từ TP.HCM thì Durable Object được tạo ở Hong Kong [6]. Số đo: chưa kiểm | PlanetScale có region ap-southeast-1 (Singapore) [38]. Số đo: chưa kiểm |
| **Kết nối Worker → Postgres** | Không áp dụng: supabase-js đi qua HTTPS, nên **rủi ro IPv6 không ảnh hưởng A** | Cloudflare khuyên dùng chuỗi Direct connection [15], mà chuỗi này chỉ có IPv6 [16]. Có thể phải mua IPv4 add-on khoảng 4 USD/tháng, chỉ có từ gói Pro [37]. Có báo cáo vẫn gặp lỗi 2015 dù đã bật IPv4 [16]. **Rủi ro lộ dữ liệu:** Hyperdrive mặc định cache truy vấn đọc trong 60 giây và không nói cache được tách theo người dùng [32]. Hyperdrive gộp kết nối theo từng giao dịch, nên lệnh `SET` cấp phiên bị reset [33]. Vì vậy `pg_temp.act_as` (`rls.test.sql:4-8`, dùng `set_config(...,false)` và `set role`) không chép nguyên sang được. Cách đúng: mỗi request mở một giao dịch, dùng `set_config('request.jwt.claims', …, true)` và `SET LOCAL ROLE authenticated`, mọi truy vấn có RLS đi qua một cấu hình Hyperdrive đã tắt cache, và thêm test hai người dùng gọi xen kẽ nhau | Không áp dụng | Như B1 (IPv6 tùy PlanetScale, chưa kiểm) |
| **Nơi đặt dữ liệu** | Chốt được Singapore [27] | Singapore | Không chốt được nước. D1 chỉ chọn được "apac", jurisdiction chỉ có eu/us/fedramp [5]. Durable Object có thể nằm ở Hong Kong [6] | Singapore [38] |
| **Khóa nhà cung cấp** | Trung bình. Postgres là chuẩn chung, còn Auth và Storage gắn với Supabase | Trung bình, thêm phụ thuộc Cloudflare | **Cao.** D1 và Durable Objects là công nghệ riêng của Cloudflare | Trung bình |
| **Công cụ test và migration** | Đã có `supabase/tests` chạy trên Postgres 16 thật (124 phép kiểm) và 131 ca vitest. Còn thiếu test đồng thời và test "mọi bảng bật RLS" | Như A, thêm test cho Worker | `wrangler d1 migrations`, miniflare [9]. Phải viết lại 124 phép kiểm | Dùng lại phần lớn test SQL, vì `auth-stub.sql` đã giả lập phần auth |
| **Sao lưu** | Free không có backup. Pro backup hằng ngày, giữ 7 ngày. PITR khoảng 100 USD/tháng [26]. Backup không gồm file ảnh [26] | Như A | D1 Time Travel: Free giữ 7 ngày, Paid giữ 30 ngày, không tính thêm tiền [7]. Durable Objects có PITR 30 ngày [10] | Chưa kiểm |
| **Hợp đội 1–2 người** | **Tốt nhất.** Ít phần phải tự vận hành | Khá. Thêm một dịch vụ phải trông | **Kém.** Tự lo đăng nhập, an toàn tiền và phân quyền | Trung bình. Tự lo đăng nhập |
| **Điểm cộng riêng** | Ít thay đổi nhất | Có chỗ để đặt logic máy chủ và giới hạn tần suất ở edge | Logic tiền viết **một lần** bằng TypeScript, không còn phải giữ bản JS (`memory.ts`) và bản SQL khớp nhau như hiện nay (`web_fixes.sql:2`). Điểm cộng này có thật nhưng không đủ để đổi khuyến nghị | Postgres, trả tiền chung hóa đơn Cloudflare |

**Ý nghĩa của bảng trên với anh/chị:**
- *An toàn tiền:* ở A, database tự chặn trừ ví hai lần. Ở C, mỗi quy tắc tiền phải viết lại thành điều kiện trong câu lệnh. Sót một điều kiện là ví doanh nghiệp có thể bị trừ quá, và không còn lớp nào chặn thêm.
- *Phân quyền:* ở A, dù code app có lỗi thì người dùng vẫn không đọc được dữ liệu của người khác. Ở B2/C, lớp chặn này phụ thuộc hoàn toàn vào việc code không có lỗi.
- *Đăng nhập:* ở A gần như chỉ cần bật lên. Ở C/D phải tự viết, và đây là phần dễ có lỗ hổng bảo mật nhất.
- *Độ trễ:* chưa ai đo. Mọi phương án đều đặt dữ liệu ở nước ngoài, nên khi cáp quang biển gặp sự cố thì app đều chậm như nhau. Phải đo rồi mới kết luận (mục 5.4).

### 3.2 Chi phí hằng tháng (chưa gồm SMS)

**Giả định (chưa đo):**
- **Thử nghiệm:** chỉ có staging, dưới 100 người thử.
- **1.000 người dùng/tháng:** database dưới 1 GB, ảnh dưới 10 GB.
- **50.000 người dùng/tháng:** database dưới 8 GB, ảnh dưới 100 GB, egress dưới 250 GB. Với C, 8 GB đã sát trần 10 GB của một database D1 (gói Free chỉ 500 MB) [1].
- **Tiền SMS OTP** bằng số lần gửi OTP nhân giá mỗi tin. Giá tin ở VN chưa kiểm. Gần như chắc chắn đây là khoản lớn hơn mọi chênh lệch hạ tầng ở đây, nhất là khi bị phá bằng SMS pumping (mục 3.4).

| Mức | A | B1 | C | D |
|---|---|---|---|---|
| Thử nghiệm | 0–5 USD. Supabase Free 0 USD, nhưng tự tạm dừng sau 1 tuần không dùng và không có backup [26]. Workers Free, hoặc Paid 5 USD [23] | 0–5 USD. Hyperdrive Free cho 100.000 truy vấn/ngày [12] | 0–5 USD. D1 Free cho 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày [8] | Từ 5 USD cho một node PlanetScale [11][38], cộng Workers 0–5 USD |
| 1.000 người | **30–35 USD.** Supabase Pro 25 USD (8 GB, 100.000 người dùng/tháng, kèm 10 USD tín dụng compute) [26] cộng Workers Paid 5 USD [23]. Nếu staging nằm chung organization Pro thì staging cũng tính compute, khoảng 10 USD nữa (chưa kiểm) | Khoảng 35–40 USD: như A, cộng IPv4 add-on khoảng 4 USD nếu cần [37]. R2 miễn phí dưới 10 GB [25] | Khoảng 5 USD. Gói Paid đã gồm 25 tỷ dòng đọc và 50 triệu dòng ghi mỗi tháng [8][10] | Gói 5 USD là một node, không có bản sao: dùng thử được, nhưng không nên dùng cho production đang giữ tiền. Cấu hình có bản sao (HA) đắt hơn, giá chưa kiểm [38] |
| 50.000 người | Từ 30–35 USD, cộng compute lớn hơn (chưa kiểm). Cộng 100 USD nếu bật PITR [26] | Như A, cộng R2 0,015 USD/GB cho phần vượt 10 GB (ví dụ 100 GB ≈ 1,35 USD) [25] | 5–15 USD, vượt mức thì tính theo [8][23]. Có thể phải chia nhiều database vì trần 10 GB [1] | Chưa kiểm |
| **Công chuyển đổi** | **Gần 0.** Gắn SMS 1–2 ngày; lối vào hệ thống cho cron, kèm test, 1,5–2 ngày (mục 5.2) | **1,5–2,5 tuần** nếu Worker chỉ là proxy CRUD (dựng lại `ListOptions`: where/in/between/order/limit trên 37 bảng, có giao dịch, `SET LOCAL`, tắt cache). **Cộng thêm 2–3 tuần** nếu chuyển services lên máy chủ để giảm độ trễ. B2: 4–6 tuần | **9–13 tuần** (cách tính bên dưới) | **4–6,5 tuần:** công B1 (1,5–2,5) + đăng nhập (2–3) + R2 (0,5–1) |

**Cách tính 9–13 tuần cho C:**

| Hạng mục | Tuần công |
|---|---|
| Đăng nhập OTP và khách ẩn danh | 2–3 |
| API kèm phân quyền (69 policy, 6 grant cột, các `revoke`) | 2–3 |
| Chuyển 28 RPC sang batch có điều kiện hoặc Durable Object | 2–3 |
| Schema, seed, thay hàm đặc thù Postgres (unaccent, pgcrypto). Khoảng 2.800 dòng SQL migration đã được tính trong các mục trên | 1 |
| Storage: 5 bucket, URL ký, quyền | 0,5–1 |
| Viết lại 124 phép kiểm | 1–2 |
| **Tổng** | **khoảng 9–13** |

**Cách đọc bảng:** ở mức 1.000 người, C rẻ hơn A khoảng 25–30 USD/tháng, tức khoảng 300–360 USD/năm. Đổi lại, C tốn 9–13 tuần công và rủi ro về tiền cao hơn. **Phải nhiều năm mới hòa vốn.** Còn tiền SMS OTP thì gần như chắc chắn vượt mọi khoản chênh lệch trên.

### 3.3 Vận hành và trực sự cố (đội 1–2 người)

| | A | B1 | C | D |
|---|---|---|---|---|
| Việc phải trông | Bảng `job_runs` (hoặc `cron.job_run_details`). QT 7 hiện "lần trừ ví gần nhất, số dòng lỗi". Webhook payOS trả 5xx. Trang trạng thái của Supabase, Cloudflare, payOS | Như A, cộng Worker API và Hyperdrive | Như A, cộng tự lo đăng nhập (vá lỗi, đổi khóa), logic khóa tiền và phân quyền | Như B1, cộng tự lo đăng nhập |
| Thời gian ước lượng | Khoảng 1–2 giờ/tuần. Mỗi sáng xem bảng chạy khoảng 5 phút. Không cần trực đêm: nếu lỡ một đêm thì lần chạy sau tự trừ bù (đã có trong yêu cầu test M3) | Khoảng 2–3 giờ/tuần (ước lượng) | Nhiều hơn rõ rệt, chưa ước lượng được | Như B1, cộng phần đăng nhập |

Cảnh báo cần có ở mọi phương án:
- một lượt cron thất bại;
- webhook payOS trả 5xx;
- số OTP gửi tăng bất thường.

Ai nhận cảnh báo và qua kênh nào (email hay Zalo) là câu hỏi ở mục 6.

### 3.4 Rủi ro chung cho mọi phương án (nặng hơn ở B1/C/D)

1. **RPC ghi tiền hoặc điểm chưa có khóa chống gửi trùng.** `redeem_reward` (`rpc.sql:235`) có khóa dòng nhưng không có `request_id`. Khi mạng di động chập chờn, app gửi lại yêu cầu, và người dùng có thể bị trừ điểm hai lần, nhận hai voucher. Thêm một chặng Worker hoặc Hyperdrive càng làm tăng khả năng timeout rồi gửi lại. Đề xuất (cần duyệt vì làm rộng phạm vi): thêm tham số `request_id` (unique) cho `redeem_reward`, `mark_opened`, `adjust_points` và RPC hoàn tiền.
2. **Chưa có test chạy đồng thời.** Đề xuất thêm test mở hai phiên psql chạy song song (dùng `pg_sleep`) cho trừ ví, `mark_opened` và `payos_credit_topup`.
3. **Chưa có test "mọi bảng public đều bật RLS".** `rls.sql:171` cấp quyền trên `all tables` cho authenticated, nên chỉ cần quên bật RLS ở một bảng mới là lộ bảng đó. Đề xuất thêm assert trên `pg_class.relrowsecurity` vào `rls.test.sql`.
4. **Gian lận OTP và tài khoản khách:**
   - SMS pumping (kẻ xấu ép hệ thống gửi hàng loạt OTP để ăn phí SMS) có thể là khoản tiền lớn nhất. Cách chặn: chỉ nhận số +84, giới hạn theo số điện thoại và theo IP, bật CAPTCHA hoặc Turnstile.
   - Supabase khuyên bật CAPTCHA cho đăng nhập ẩn danh. Giới hạn mặc định là 30 lần/giờ theo IP [30].
   - Mọi RPC mới có cộng điểm hoặc phát mã phải giữ chặn `_is_guest`.
5. **Dữ liệu cá nhân lưu ở nước ngoài.** Frego lưu số điện thoại, ảnh tại quán và lịch sử vị trí (ghi khám phá, ô lục giác). Theo hiểu biết của tôi (chưa kiểm), dữ liệu vị trí có thể bị xếp vào nhóm nhạy cảm. Nghị định 13/2023/NĐ-CP, hoặc Luật Bảo vệ dữ liệu cá nhân 2025 nếu luật đã có hiệu lực, có thể yêu cầu lập hồ sơ đánh giá khi chuyển dữ liệu ra nước ngoài. Phần này cần pháp chế xác nhận. Việc này đã nằm trong mục "Pháp chế duyệt chính sách" (`docs/spec.md:77`).

---

## 4. Ảnh hưởng tới kế hoạch và quy tắc

### 4.1 M0b, M1, M3 trong `docs/plan.md`

Các ô của C và D **đã nằm trong** số tuần công ở mục 3.2. Không cộng dồn thêm.

| Giai đoạn | A | B1 | C | D |
|---|---|---|---|---|
| **M0b** (Staging và EAS, khoảng 1 tuần, `plan.md:137`) | Giữ nguyên. Thêm 1–2 ngày gắn nhà cung cấp SMS qua Send SMS Hook. Đăng ký brandname và mẫu tin mất khoảng 5 tuần [21], nên phải bắt đầu ngay. Nếu staging dùng gói Free thì sẽ bị tạm dừng sau 1 tuần không dùng, làm hỏng bước `db push` lên staging trên CI và việc test của người thử | Thêm khoảng 0,5 tuần: cấu hình Hyperdrive cho staging (một cấu hình tắt cache) và khung Worker API | Thực chất là dựng lại toàn bộ backend (9–13 tuần) | Thêm khoảng 3–4 tuần cho đăng nhập riêng và R2 |
| **M1** (Lệnh tin cậy và quyền quản trị, khoảng 1,5 tuần, `plan.md:143`) | Giữ nguyên. Đề xuất thêm: test "mọi bảng bật RLS", `request_id` cho các RPC tiền/điểm (mục 3.4) | Giữ SQL. Thêm một giai đoạn mới "API Worker" (1,5–2,5 tuần, hoặc 3,5–5,5 tuần nếu chuyển services lên máy chủ). Nên làm sau M10 | Migration `trusted_fixes` phải viết bằng TypeScript. Test cho từng vai phải làm lại | Giữ phần lớn. Phải thay 43 chỗ `auth.uid()`, 7 chỗ `auth.users`, 3 chỗ `auth.jwt()` |
| **M3** (Tiền: trừ ví, phát mã, mốc tính phí, khoảng 2 tuần, `plan.md:155`) | Giữ nguyên. Thêm khoảng 1,5–2 ngày: lối vào hệ thống cho `deduct_wallet_daily`, test gọi bằng service_role, test hai phiên chạy song song, bảng `job_runs` (mục 5.2) | Giữ nguyên | Thiết kế lại trừ ví và phát mã bằng batch có điều kiện hoặc Durable Object "sổ cái". Đây là phần rủi ro nhất | Giữ nguyên |
| **Toàn bộ v3.2** | Không dời. Các việc nhỏ ở trên cộng lại khoảng 4–6 ngày (ước lượng), trải đều trong M0b, M1, M3 | Không dời nếu làm sau M10. Dời khoảng 2 tuần nếu làm trước M3 | Dời khoảng 2–3 tháng, vì M4, M5, M6 và M8 đều phụ thuộc M3 | Dời khoảng 1–1,5 tháng |

### 4.2 Quy tắc trong `CLAUDE.md` và `docs/decisions` phải đổi theo phương án

Agent không tự sửa `CLAUDE.md` (plan A1). Mọi bản sửa dưới đây phải chờ chủ sản phẩm duyệt.

| Phương án | Quy tắc phải đổi |
|---|---|
| **A** | Không phải đổi quy tắc nào. Đề xuất thêm hai quy tắc. (1) Cron và webhook chỉ gọi RPC, không chứa logic tiền. (2) RPC mà cron hoặc webhook gọi phải `revoke … from public, anon, authenticated` và `grant execute … to service_role`, giống `payos_credit_topup` (`web_fixes.sql:61-62`) |
| **B1** | Sửa dòng "Dữ liệu": thêm lớp Worker API và cách Worker đóng vai người dùng (`SET LOCAL`, cache tắt). Sửa dòng "Lệnh": thêm test cho Worker. Thư viện kết nối Postgres (`pg` hoặc postgres.js) là thư viện mới, phải hỏi trước |
| **B2, C** | Sửa "Mọi bảng Supabase bật RLS; vai trò…" thành quy tắc kiểm quyền bằng code, kèm test bắt buộc cho từng vai. Sửa "Lệnh tin cậy là RPC: JS trong `memory.ts` và SQL…" và lệnh `pnpm db:test`. Sửa "Không có biến môi trường Supabase → tự chạy DEMO". Mục "Phân quyền ở Postgres" trong `0001-kien-truc.md` bị thay hẳn. Quy tắc "không chạy migration production khi chưa hỏi" phải mở rộng cho cả `wrangler d1 migrations apply --remote`. Better Auth và drizzle (nếu dùng) là thư viện mới, phải hỏi |
| **D** | Sửa các dòng nói tới `auth.uid()`, Storage và Supabase Auth. Thêm quy tắc về Worker như B1 |

---

## 5. Khuyến nghị cụ thể

**Bắt đầu bằng A. Thiết kế sao cho sau này chuyển sang B1 được dễ.**

### 5.1 Ghi quyết định
- Ghi B4 = A vào `docs/decisions/` và cập nhật `docs/plan.md:297`.
- Về số file: `docs/decisions` đang có hai file cùng số 0002 (`0002-che-do-demo.md`, `0002-web-cloudflare.md`), còn plan đã giữ số 0004 cho môi trường build (`plan.md:54`). Số cho B4 hỏi ở mục 6, câu 8.

### 5.2 Dùng Cloudflare ở đâu, cron chạy thế nào

**Web:** giữ như hiện nay trên Worker `frego-web`.

**Webhook payOS:** **đã có code nhưng chưa chạy với tiền thật** (`apps/web/src/app/api/payos/webhook/route.ts`, gọi `payos_credit_topup` qua `trustedServerDb`). frego.vn chạy DEMO đến M10. Mỗi môi trường dùng một URL webhook riêng (`plan.md:55`).

**Trừ ví hằng đêm: dùng pg_cron.** Đây là bản sửa khuyến nghị P3 (`plan.md:433-436`), giữ nguyên hướng của P3: trước mắt có nút bấm trên QT, lên production thì bật pg_cron. Lý do chọn pg_cron thay cho Cloudflare Cron:
- job chạy ngay trong database, không cần đưa khóa service_role ra thêm một chỗ nữa;
- không có chặng mạng có thể lỗi;
- nhật ký có sẵn trong `cron.job_run_details`.

Thiết kế cho trừ ví:
- **Lối vào riêng cho hệ thống.** `_require_admin` gọi `is_admin()`, mà `is_admin()` so `profiles.id = auth.uid()` (`rpc.sql:15-20`, `rls.sql:10-20`). Cả job pg_cron lẫn `trustedServerDb` (service_role, `data.ts:67-73`) đều không có `auth.uid()`, nên gọi thẳng sẽ báo lỗi "Cần quyền quản trị". Cách làm:
  - viết `deduct_wallet_daily_system()` chỉ cấp quyền cho service_role/postgres, ghi audit với actor là `'system'`, giống `payos_credit_topup`;
  - nút trên QT gọi một hàm bọc có `_require_admin('accounting')`;
  - thêm `db:test` gọi bằng service_role.
- **Giờ chạy:** `5 17 * * *`, vì pg_cron mặc định chạy theo GMT. Trang Supabase không ghi múi giờ, nên phải chạy thử một lần trên staging. RPC tự tính "trước 00:00 hôm nay giờ Asia/Ho_Chi_Minh" và chống trùng bằng `redemptions.deducted_at` (`plan.md:75`), nên giờ cron chạy lệch cũng không trừ sai.
- **Bật pg_cron cần một migration.** Trên production phải hỏi trước.

**Gửi tin đến hạn (`send_due_broadcasts`):**
- Nếu chỉ ghi vào hộp tin trong app thì dùng pg_cron `*/5 * * * *`.
- Nếu phải gọi API bên ngoài (push, SMS) thì dùng Cloudflare Cron Trigger [24], đặt trong một **Worker `frego-cron` riêng**. Worker do OpenNext sinh ra chỉ có hàm `fetch`. Muốn có hàm `scheduled` thì phải viết custom worker và trỏ `main` sang đó [35], hoặc tách Worker riêng. Tách riêng gọn hơn, nhưng thêm một chỗ build/deploy và một chỗ giữ khóa service_role.
- Lưu ý về Cron Trigger [24]:
  - chạy theo UTC;
  - có thể lỡ lượt trong lúc cấu hình mới đang lan ra (tối đa khoảng 15 phút);
  - tài liệu không hứa chạy đúng một lần;
  - gói Free cho 5 cron mỗi tài khoản [23].
- Cần ghi rõ: `send_due_broadcasts` đánh dấu "đã gửi" trong **cùng giao dịch** với `skip locked`, để cron chạy trùng thì không gửi tin hai lần.

**Chung cho mọi cron:**
- chỉ bật ở staging và production (cron chạy trên DEMO thì vô nghĩa);
- mỗi lượt ghi một dòng vào `job_runs`;
- lượt thất bại thì phải có cảnh báo (mục 3.3).

**Ước lượng:** khoảng 1,5–2 ngày cho trừ ví, gồm lối vào hệ thống, test và `job_runs`. Cộng khoảng 1 ngày nếu cần Worker `frego-cron`.

### 5.3 Giữ đường để chuyển sang B1 sau này
- Mọi lệnh đụng tới tiền hoặc điểm đều đi qua RPC. M1 đã có việc chuyển `admin.ts` sang RPC.
- Chỉ gọi Supabase qua `createSupabaseDb` (`apps/mobile/src/lib/api.tsx`, `apps/web/src/lib/server/data.ts`). **Không thêm chỗ gọi trực tiếp mới.** Các ngoại lệ hiện có:
  - route Gmail (`apps/web/src/app/api/gmail/sync`, `disconnect`) gọi thẳng `admin.from(...)` và `admin.rpc('record_receipt')`. Đây là tính năng để sau.
  - các lời gọi `*.auth.*` phục vụ đăng nhập.
- Không đặt logic tiền vào Edge Function hay Realtime.
- Giữ `supabase/tests` chạy được trên Postgres thường.
- RPC mà cron hoặc webhook gọi chỉ cấp quyền cho service_role (mục 4.2).

### 5.4 Spike S11: đo độ trễ từ TP.HCM (khoảng nửa ngày)
- Tên S10 đã dùng cho việc thử WebView Zalo/Facebook (`plan.md:251`), nên spike này lấy tên S11.
- Đo **cả màn hình**, không đo một truy vấn lẻ: `planTrip` rồi tới compare, lấy p50/p95, trên 4G của Viettel, Vina và Mobi.
- So ba đường:
  - (a) điện thoại → Supabase Singapore, như hiện nay;
  - (b) điện thoại → Worker (Placement gần Singapore) → Hyperdrive → Supabase, thử cả hai cách: Worker chỉ chuyển tiếp CRUD, và Worker chạy luôn phần ghép dữ liệu. Kiểm cả rủi ro IPv6 [16];
  - (c) Worker → D1 vùng apac.

### 5.5 Sao lưu
- Backup của Supabase không gồm file trong Storage [26]. Ảnh trong `checkin-photos` là bằng chứng, nên hiện chưa có bản sao.
- Thêm một bản `pg_dump` hằng ngày, kèm bản sao bucket ảnh, đẩy ra R2 bằng GitHub Action. Chi phí gần 0. Đây cũng là đường lui nếu sau này muốn rời Supabase.
- Thử khôi phục một lần trên staging trước M10.

### 5.6 Khi nào nên đổi ý
- **Sang B1** khi gặp một trong các trường hợp sau:
  - S11 cho thấy p95 của đường (a) vượt ngưỡng chủ sản phẩm chọn cho màn So giá (đề xuất 300 ms, chưa kiểm), và đường (b) tốt hơn rõ;
  - cần logic máy chủ mà plpgsql khó làm, ví dụ gọi API đối tác (phần để sau);
  - cần chặn máy khách truy vấn tùy ý, hoặc giới hạn tần suất ngay ở edge.
- **Sang D** khi chi phí hoặc độ tin cậy của Supabase thành vấn đề. PlanetScale đã có region Singapore [38]. Cần kiểm giá cấu hình có bản sao (HA).
- **Sang C** chỉ khi muốn bỏ hẳn Postgres, đội đã lớn hơn, chấp nhận dời 2–3 tháng, và câu hỏi pháp lý không đòi chốt nơi đặt dữ liệu. Trong v3.2 chưa có lý do nào cần làm vậy.

---

## 6. Câu cần chủ sản phẩm chốt

0. **Vì sao anh/chị muốn dùng Cloudflare?**
   - Mỗi lý do dẫn tới một phương án khác:
     - vì chi phí: A vẫn rẻ (30–35 USD/tháng ở mức 1.000 người);
     - vì muốn gom về một nhà cung cấp: D, hoặc C về lâu dài;
     - vì tốc độ: chờ kết quả S11 rồi cân nhắc B1;
     - vì đội đã quen Cloudflare: A vẫn dùng Cloudflare cho web và webhook.
   - **Xin trả lời trước câu 1.**
1. **B4. Chọn hướng hạ tầng nào?**
   - Lựa chọn: A / B1 / B2 / C / D.
   - **Khuyên A.** v3.2 không bị dời, giữ nguyên lớp bảo vệ tiền. Cloudflare vẫn lo web và webhook.
2. **Nhà cung cấp SMS OTP?**
   - Lựa chọn: Twilio (đăng ký brandname khoảng 5 tuần [21]) / eSMS qua Send SMS Hook (có dự phòng Zalo ZNS sang SMS [22]) / Stringee.
   - **Khuyên:** tuần này xin báo giá eSMS và Stringee, đồng thời nộp đăng ký brandname **và mẫu tin OTP** bằng giấy đăng ký kinh doanh. Nội dung tin không được có URL hay số điện thoại [21]. Việc này nằm trên đường găng của mọi phương án. Trong lúc chờ, staging dùng số điện thoại thử (cấu hình chưa kiểm).
   - Bật chặn SMS pumping ngay từ đầu: chỉ nhận số +84, giới hạn theo số và IP, bật Turnstile.
3. **Gói Supabase và sao lưu?**
   - Lựa chọn: production dùng Pro 25 USD, có backup hằng ngày giữ 7 ngày / production dùng Pro + PITR, khoảng 125 USD [26].
   - Staging: một organization Free riêng (bị tạm dừng khi không dùng, có thể làm hỏng CI) / chung organization Pro (khoảng thêm 10 USD/tháng, chưa kiểm).
   - **Khuyên:**
     - production dùng Pro từ M10, kèm `pg_dump` hằng ngày ra R2 (mục 5.5);
     - staging chung organization Pro, để không bị tạm dừng;
     - bật PITR khi tổng số dư ví doanh nghiệp vượt ngưỡng anh/chị chọn. Gợi ý **100.000.000đ**: PITR khoảng 100 USD/tháng, trong khi mất tới 24 giờ giao dịch trên số dư cỡ đó thì tốn kém hơn nhiều, vì phải đối soát tay với payOS.
4. **Chạy trừ ví và gửi tin tự động bằng gì? (P3)**
   - Lựa chọn: chỉ nút bấm trên QT / pg_cron [28] / Cloudflare Cron Trigger gọi RPC [24].
   - **Khuyên:**
     - M3 làm nút bấm trên QT, như P3 đã khuyên (`plan.md:436`);
     - lên production thì **trừ ví dùng pg_cron**, qua lối vào hệ thống (mục 5.2);
     - gửi tin dùng pg_cron nếu chỉ ghi vào hộp tin trong app, dùng Cloudflare Cron Trigger trong Worker `frego-cron` nếu phải gọi API ngoài.
5. **Dữ liệu cá nhân lưu ngoài VN có được không?**
   - Mọi phương án đều đặt dữ liệu ở nước ngoài: Singapore, "apac", có thể cả Hong Kong.
   - Cần pháp chế xác nhận có phải lập hồ sơ chuyển dữ liệu ra nước ngoài không (Nghị định 13/2023, hoặc Luật Bảo vệ dữ liệu cá nhân 2025; chưa kiểm). Cũng cần xác nhận dữ liệu vị trí có bị coi là nhạy cảm không.
   - **Khuyên:** hỏi cùng lúc với việc duyệt Chính sách dữ liệu (`docs/spec.md:77`). Nếu luật buộc lưu trong nước thì phải xét lại toàn bộ bài này.
6. **Ai nhận cảnh báo, qua kênh nào?**
   - Các cảnh báo: cron lỗi, webhook payOS 5xx, OTP tăng bất thường.
   - Lựa chọn: email / Zalo.
   - **Khuyên:** email cho một người cố định, kèm xem QT 7 mỗi sáng.
7. **Đặt Send SMS Hook ở đâu?**
   - Lựa chọn: Worker Cloudflare / Supabase Edge Function.
   - Hook là một địa chỉ HTTP, có chữ ký theo chuẩn Standard Webhooks [36]. Chữ ký kiểm được bằng Web Crypto, không cần thêm thư viện. Nếu muốn dùng thư viện `standardwebhooks` thì phải hỏi trước, theo quy tắc thêm thư viện.
   - **Khuyên:** đặt ở Worker. Nó gần chỗ đã có webhook payOS, và gom khóa bí mật về một nơi.
8. **Đánh số file quyết định?**
   - Lựa chọn:
     - B4 lấy số 0003, giữ nguyên hai file 0002;
     - đổi tên `0002-che-do-demo.md` thành 0003 (cần duyệt vì là đổi tên file), rồi B4 lấy 0005.
   - Số 0004 đã giữ cho môi trường build.
   - **Khuyên:** cách thứ hai, để không còn số trùng.

---

## Nguồn (truy cập 05/12/2026)

- [1] https://developers.cloudflare.com/d1/platform/limits/
- [2] https://developers.cloudflare.com/d1/sql-api/sql-statements/
- [3] https://developers.cloudflare.com/d1/worker-api/d1-database/
- [4] https://developers.cloudflare.com/d1/best-practices/read-replication/ · https://developers.cloudflare.com/d1/platform/release-notes/
- [5] https://developers.cloudflare.com/d1/configuration/data-location/
- [6] https://where.durableobjects.live/ (bên thứ ba)
- [7] https://developers.cloudflare.com/d1/reference/time-travel/
- [8] https://developers.cloudflare.com/d1/platform/pricing/
- [9] https://developers.cloudflare.com/d1/reference/migrations/ · https://developers.cloudflare.com/d1/best-practices/local-development/
- [10] https://developers.cloudflare.com/durable-objects/platform/limits/ · https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/ · https://developers.cloudflare.com/durable-objects/platform/pricing/
- [11] https://blog.cloudflare.com/deploy-planetscale-postgres-with-workers/ · https://developers.cloudflare.com/changelog/post/2026-06-18-planetscale-databases-cloudflare-billing/
- [12] https://developers.cloudflare.com/hyperdrive/platform/pricing/
- [13] https://developers.cloudflare.com/workers/configuration/placement/
- [14] https://zenn.dev/okku000/articles/cb1f3d1a35bf2d (cộng đồng, 2024)
- [15] https://developers.cloudflare.com/workers/databases/third-party-integrations/supabase/ · https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/
- [16] https://supabase.com/blog/ipv6 · https://community.cloudflare.com/t/hyperdrive-error-2015-connecting-to-ipv6-only-supabase-postgresql-with-verify-full/967698
- [17] https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- [18] https://better-auth.com/docs/plugins/phone-number · https://better-auth.com/docs/plugins/anonymous
- [19] https://github.com/lucia-auth/lucia
- [20] https://clerk.com/pricing · https://firebase.google.com/pricing
- [21] https://www.twilio.com/en-us/guidelines/vn/sms
- [22] https://developers.esms.vn/esms-api/ham-gui-tin/tin-gencode-tu-dong-sms · https://developer.stringee.com/docs/verify-api
- [23] https://developers.cloudflare.com/workers/platform/pricing/ · https://developers.cloudflare.com/workers/platform/limits/
- [24] https://developers.cloudflare.com/workers/configuration/cron-triggers/
- [25] https://developers.cloudflare.com/r2/pricing/ · https://developers.cloudflare.com/queues/platform/pricing/
- [26] https://supabase.com/pricing · https://supabase.com/docs/guides/platform/backups
- [27] https://supabase.com/docs/guides/platform/regions
- [28] https://supabase.com/docs/guides/cron
- [29] https://supabase.com/docs/guides/auth/phone-login · https://supabase.com/docs/guides/auth/auth-hooks/send-sms-hook
- [30] https://supabase.com/docs/guides/auth/auth-anonymous
- [31] https://supabase.com/docs/guides/storage/uploads/file-limits
- [32] https://developers.cloudflare.com/hyperdrive/concepts/query-caching/
- [33] https://developers.cloudflare.com/hyperdrive/concepts/how-hyperdrive-works/
- [34] https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/
- [35] https://opennext.js.org/cloudflare/howtos/custom-worker
- [36] https://supabase.com/docs/guides/auth/auth-hooks
- [37] https://supabase.com/docs/guides/platform/ipv4-address
- [38] https://planetscale.com/docs/postgres/pricing · https://planetscale.com/changelog/single-node

Các file liên quan trong repo (tất cả trong `G:/Dev/Frego`):
- `docs/plan.md`: dòng 54–55 (môi trường, bí mật), 75–77 (wallet_deduction, campaign_rules, admin_ops), 137 (M0b), 143 (M1), 155 (M3), 251 (S10), 297 (B4), 433–436 (P3)
- `docs/spec.md:77`
- `docs/decisions/0001-kien-truc.md`, `0002-che-do-demo.md`, `0002-web-cloudflare.md`
- `supabase/migrations/20261122000200_rls.sql`, `20261122000300_rpc.sql`, `20261127001000_web_fixes.sql`
- `supabase/tests/rls.test.sql`, `supabase/tests/auth-stub.sql`, `supabase/tests/run-local.sh`
- `packages/core/src/db/types.ts`, `packages/core/src/db/memory.ts`, `packages/core/src/services/user.ts`, `packages/core/src/services/business.ts`
- `apps/web/src/lib/server/data.ts`, `apps/web/src/app/api/payos/webhook/route.ts`, `apps/web/src/app/api/gmail/*`, `apps/web/wrangler.jsonc`
- `apps/mobile/src/lib/api.tsx`

---

## Ghi chú phản biện

Có hai bản phản biện: **R1** (kỹ thuật, đối chiếu code) và **R2** (góc nhìn chủ sản phẩm/vận hành). Tôi đã tự kiểm lại trong repo những điểm sau:
- 24 chỗ `FOR UPDATE`: 30 lần grep thô trừ 6 câu `create policy … for update`;
- 43 chỗ `auth.uid()`, 7 chỗ `auth.users`, 3 chỗ `auth.jwt()`;
- `trustedServerDb` dùng service_role; `_require_admin` → `is_admin()`;
- grant của `payos_credit_topup` ở `web_fixes.sql:61-62`;
- hai file 0002; S10 đã được dùng; 0004 đã được giữ cho môi trường build;
- P3 khuyên pg_cron;
- 1.309 dòng `memory.ts`; khoảng 2.800 dòng SQL;
- số lời gọi `Db` trong services: tôi đếm được 140 `db.list` và 27 update, R1 đếm 138 và 28. Bài dùng số của tôi;
- route Gmail gọi thẳng `admin.from`.

**Đã nhận:**
- **R1-1 (cron không có `auth.uid()`):** nhận. Thêm lối vào hệ thống, hàm bọc cho QT, test bằng service_role, ước lượng 1,5–2 ngày, ghi chú về custom worker của OpenNext. Lỗi này áp dụng cho cả pg_cron, nên được ghi ở cả hai đường.
- **R1-2 (Hyperdrive cache và gộp kết nối theo giao dịch):** nhận. Thêm vào dòng "Kết nối Worker → Postgres" của B1/D.
- **R1-3 (chưa có test đồng thời):** nhận. Sửa câu "đã có test", thêm đề xuất test hai phiên.
- **R1-4 (C lập luận sai):** nhận. Viết lại ô An toàn tiền của C, bỏ ví dụ "chạm hai object", thêm `transactionSync()`, trần 30 giây và 10 GB.
- **R1-5 đến R1-13:** nhận. Gồm: Time Travel 7/30 ngày; 6 grant cột kèm các `revoke`; giờ GMT và giới hạn job của pg_cron; Cron Trigger không hứa chạy đủ lượt và `skip locked` cho gửi tin; Placement chỉ áp cho `fetch`; IPv4 add-on; PlanetScale có Singapore, gói 5 USD không có HA; dùng các nguồn [1], [4], [20]; Twilio đòi đăng ký mẫu tin.
- **R1-14 (độ trễ phụ thuộc số lượt gọi):** nhận. Đổi tên spike thành S11, đo cả màn hình.
- **R1-15 và R2-5 (pháp lý, nơi đặt dữ liệu):** nhận. Thêm dòng "Nơi đặt dữ liệu" và câu hỏi 5. Ghi rõ chưa kiểm điều khoản luật.
- **R1-16 đến R1-18 (`request_id`, SMS pumping/CAPTCHA, test "mọi bảng bật RLS"):** nhận, đưa vào mục 3.4. `request_id` ghi là đề xuất cần duyệt, vì làm rộng phạm vi M1.
- **R1-19 (B1 có hai mức công):** nhận. **R1-20 (cách tính C):** nhận, thêm bảng. **R1-21 (số chỗ phải thay ở D):** nhận. **R1-22 (Gmail và auth gọi trực tiếp):** nhận. **R1-23 (payOS chưa chạy thật):** nhận. **R1-24 (số file quyết định):** nhận, chuyển thành câu hỏi 8.
- **R2-1 (quy tắc CLAUDE.md theo phương án):** nhận, thêm mục 4.2.
- **R2-3 (pg_cron cho trừ ví):** nhận. Đổi khuyến nghị từ Cloudflare Cron sang pg_cron cho trừ ví, ghi rõ đây là bản sửa P3. Cloudflare Cron chỉ dùng cho việc gọi API ngoài.
- **R2-4 (Worker riêng cho cron, DEMO):** nhận. **R2-6 (vận hành):** nhận, thêm mục 3.3. **R2-7 (backup Storage, `pg_dump`, thử khôi phục, ngưỡng PITR):** nhận, thêm mục 5.5 và số gợi ý ở câu 3. **R2-8 (chi phí staging):** nhận, ghi "chưa kiểm". **R2-9 (quy đổi ra tiền):** nhận.
- **R2-10 (trả lời thẳng câu hỏi):** nhận, thêm câu mở đầu mục 1. **R2-11 (lý do muốn Cloudflare):** nhận, thành câu 0. **R2-13 (bảng chia nhỏ, không cộng dồn):** nhận. **R2-14 (điểm cộng của C):** nhận. **R2-18 (IPv6 không ảnh hưởng A):** nhận. **R2-19 (RPC tự tính ngày giờ VN):** nhận. **R2-21 (Postgres tự quản tại VN):** nhận, ghi là "đã loại". **R2-22 (các câu hỏi a–f):** nhận, thành câu 0, 5, 6, 7, 8 và phần ngưỡng trong câu 3. **R2-23 (khóa service_role):** nhận, đưa vào mục 4.2 và 5.3.

**Đã sửa lại hoặc bỏ:**
- **R2-16 ("for update" ra 30 chỗ, không phải 24):** bỏ. Tôi đếm lại: 6 trong 30 chỗ là câu `create policy … for update`. Con số 24 khóa dòng là đúng, bài ghi rõ cách đếm.
- **R2-12 (thêm câu "với anh/chị nghĩa là" vào từng dòng bảng):** đổi cách làm. Bảng 3.1 đã quá rộng, nên tôi thêm phần thuật ngữ ở mục 2 và một danh sách "Ý nghĩa với anh/chị" ngay dưới bảng.
- **R2-20 (phương án "A-thuần" riêng):** gộp vào A. Sau khi chuyển trừ ví sang pg_cron, A gần như chính là A-thuần. Cloudflare Cron chỉ còn là tùy chọn cho việc gửi tin ra API ngoài.
- **R1-8 (Paid cho 1.000 cron):** không đưa con số gói Paid vào, vì tôi không tự kiểm được. Chỉ giữ "gói Free cho 5 cron".
- **R1-12 (Firebase Auth):** đưa vào mục "đã cân nhắc", vẫn giữ C/D là tự làm đăng nhập. Rủi ro tin OTP từ sender của Google bị chặn ở VN chưa kiểm.
- **R2-22e (thư viện `standardwebhooks`):** ghi là không bắt buộc, vì chữ ký kiểm được bằng Web Crypto. Nếu muốn dùng thư viện thì vẫn phải hỏi.
- Ước lượng tổng "4–6 ngày việc nhỏ" cho A và ngưỡng PITR 100.000.000đ là ước lượng/gợi ý của tôi, không lấy từ phản biện. Đã ghi rõ để chủ sản phẩm tự chốt.