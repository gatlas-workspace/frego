# Kế hoạch code v3.2 theo phương án C (thuần Cloudflare): HOÃN từ 2026-12-05 (B4 đổi về Supabase tới ra mắt v3.2; xem khối "v3.2 trên Supabase" cuối file)

Bản này gộp bốn phần khảo sát: dữ liệu và tiền; đăng nhập và phân quyền; API, hạ tầng và build; kế hoạch và rủi ro. Sau đó có hai vòng phản biện: một vòng về bảo mật và tài chính, một vòng của trưởng dự án. Agent chỉ đọc code: không sửa file, không cài gói, không chạy migration, không chạy test.

- Nhận định về Cloudflare và thư viện đều có URL ở mục "Nguồn" cuối bài. Chỗ không kiểm được ghi "chưa kiểm".
- Số tuần công là ước lượng thô, tính cho một người có trợ lý AI.
- Khối này **thay phần backend** của khối "Kế hoạch code Frego v3.2 và hệ thống build" bên dưới. Phần UI của khối đó giữ nguyên.
- Các số dòng `docs/plan.md:…` trỏ vào khối cũ (dòng 1–573), tính trước khi chèn khối này.

---

## 1. Tóm tắt

### 1.1 Bằng lời thường (cho chủ sản phẩm)

**Được gì**
- Chỉ còn một nhà cung cấp là Cloudflare.
- Khi dưới 1.000 người dùng, hạ tầng tốn khoảng 5 USD/tháng, chưa gồm tiền SMS.
- Phần tính tiền chỉ viết một lần. Bản DEMO và bản thật chạy cùng một đoạn code. Hiện nay có hai bản, và hai bản đang lệch nhau (mục 4.4).

**Mất bao lâu**
- Tổng khoảng **31–42 tuần công**.
- Với 2 người, mất khoảng **23–31 tuần lịch**. Bản Supabase chỉ cần 9–11 tuần lịch.
- Như vậy v3.2 dời khoảng **3–5 tháng**, nhiều hơn mức "2–3 tháng" đã báo.
- Chênh lệch đến từ 4 khoản mà con số 9–13 tuần không tính:
  - 2 tuần đo thử (spike) trước khi cam kết;
  - đưa phần xử lý dữ liệu từ app lên máy chủ;
  - test chạy đồng thời cho các lệnh tiền;
  - các lỗ hổng tiền và bảo mật mà phản biện tìm ra. Khoảng 1 tuần trong số đó là lỗi có sẵn, nên phương án Supabase cũng phải sửa.

**Tốn bao nhiêu mỗi tháng (giả định, chưa đo, chưa gồm SMS)**

| Số người dùng | Chi phí |
|---|---|
| Dưới 1.000 | Khoảng 5 USD |
| 50.000 | Khoảng 25–60 USD |

Tiền SMS gần như chắc chắn là khoản lớn nhất. Giá SMS chưa kiểm.

**3 rủi ro lớn**
1. **Pháp lý nơi lưu dữ liệu.** Cloudflare chỉ hứa "vùng châu Á – Thái Bình Dương", không nói nước nào. Nếu luật buộc lưu trong nước thì cả Supabase lẫn Cloudflare đều không đạt.
2. **Tốc độ tại Việt Nam chưa chắc nhanh hơn.** Mọi lệnh ghi đều đi về một máy chủ chính đặt ở đâu đó trong APAC. Phải đo trước khi cam kết.
3. **Lỗi tiền.** Trước đây Postgres tự khóa dòng khi ghi. Cloudflare D1 không có cơ chế này, nên phải tự giữ đúng tiền bằng quy tắc và test.

**Câu cần trả lời tuần này:** 8 câu ở mục 10, nhóm "Ưu tiên 1".

### 1.2 Tóm tắt kỹ thuật

1. **Kiến trúc.** Mỗi môi trường có hai Worker:
   - `frego-api` (mới, `apps/api`): API, đăng nhập, lệnh tin cậy, cron, R2 và các Durable Object chặn OTP.
   - `frego-web` (OpenNext như hiện nay): gọi `frego-api` qua service binding.

   Dữ liệu nằm ở **một D1 `frego-core`**. Không có DO "sổ cái".
2. **Logic tiền chỉ viết một lần bằng TypeScript** trong `packages/core/src/commands`.
   - Mỗi lệnh có ba bước: đọc, quyết định bằng TS, rồi chạy một kế hoạch ghi.
   - Mọi giả định đọc ở bước đầu mà ảnh hưởng tới tiền đều phải được kiểm lại **bên trong** kế hoạch ghi.
   - Kế hoạch chạy trên hai bộ chạy: memory (cho DEMO) và D1 `batch()`.
   - DEMO vẫn chạy được trên máy dev.
   - Bản production thiếu cấu hình API thì **không khởi động** (mục 5.5).
3. **Đăng nhập tự viết.**
   - App: OTP SMS cho số +84, có khách ẩn danh. Khách nâng cấp lên tài khoản thì giữ nguyên user id.
   - Doanh nghiệp: mã gửi qua email.
   - Quản trị: đứng sau Cloudflare Access. `frego-api` **tự kiểm lại** JWT Access cho mọi lệnh `admin.*`.
   - Lớp quyền khai báo (`POLICY` + `ScopedDb`) lọc **cả dòng lẫn cột**, thay 69 policy RLS trên bảng.
4. **Thời gian.**
   - Tổng 31–42 tuần công (mục 6.3). Riêng phần dành cho C là 15,5–21 tuần công.
   - Luồng backend là đường găng: 2 người mất khoảng 23–31 tuần lịch.
   - Có thể rút ngắn bằng cách giao bớt việc cho luồng B (mục 6.2).
5. **Điều kiện dừng.** 6 spike trong khoảng 2 tuần đầu (MC0). **Cổng G‑C** ở cuối tuần 3 (mục 7):
   - D1 trượt độ trễ hoặc tính đúng tiền, nhưng DO đạt → chuyển kho sang DO SQLite, vẫn chỉ một kho.
   - Cả hai trượt, hoặc pháp chế buộc lưu dữ liệu trong nước → chủ sản phẩm chọn lại A (Supabase) hoặc D.

### 1.3 Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Worker | Chương trình chạy trên máy chủ Cloudflare gần người dùng |
| D1 | Cơ sở dữ liệu SQLite của Cloudflare. Một DB có một bản chính (primary) |
| DO (Durable Object) | Một "ô nhớ" của Cloudflare. Mỗi ô xử lý tuần tự, đếm chính xác. Dùng để chặn OTP và đếm lượt |
| Binding | Đường nối khai trong cấu hình, cho Worker dùng D1, R2 hoặc gọi Worker khác |
| batch | Nhóm câu SQL chạy như một giao dịch. Một câu hỏng thì cả nhóm quay lui |
| delta | Ghi "cộng thêm X" thay vì "đặt bằng Y". Hai lệnh chạy cùng lúc thì không đè nhau |
| CHECK | Điều kiện gắn vào bảng, ví dụ số dư ≥ 0. Vi phạm thì câu ghi hỏng |
| `_guard` | Bảng phụ để đặt điều kiện vào giữa một batch. Điều kiện sai thì cả batch quay lui |
| idempotent / `requestId` | Gửi lại cùng một yêu cầu thì không ghi thêm lần nữa |
| fail-closed | Thiếu thông tin thì từ chối, không cho qua |
| p95 | 95% số lượt nhanh hơn mức này |
| colo | Trung tâm dữ liệu của Cloudflare đã nhận yêu cầu |
| CGNAT | Nhà mạng di động cho nhiều người dùng chung một IP |
| expand/contract | Đổi schema hai bước: thêm cái mới, chuyển xong rồi mới bỏ cái cũ |
| bookmark (Time Travel) | Mốc thời gian để khôi phục D1 |
| Proxy (client RPC) | Đoạn code trong app, gọi hàm trên máy chủ như gọi hàm thường |
| staging | Môi trường thử giống thật, dùng dữ liệu giả |

---

## 2. Kiến trúc đích

### 2.1 Sơ đồ

```
 App Expo (SDK 58)                     Trình duyệt (kể cả Zalo/Facebook)
  │ Bearer token (SecureStore)           │ cookie __Host-frego_s (first-party frego.vn)
  │ POST https://api.frego.vn/v1/...     ▼
  │ (không gồm admin.*)           frego-web (OpenNext, Next 16)
  │                               landing · /moi · /doanh-nghiep · /quan-tri (Access)
  │                               ── service binding env.API.fetch ──┐  + Cf-Access-Jwt-Assertion
  │                                                                   │  + X-Frego-Client-IP có HMAC
  ▼                                                                   ▼
 ┌──────────────────────────── frego-api (Worker viết tay) ─────────────────────────────┐
 │ fetch: /v1/auth/* · /v1/rpc/:svc.:method · /v1/uploads/* · /v1/files/* ·            │
 │        /v1/webhooks/payos · /v1/health                                               │
 │ actor (phiên, đọc lại thành viên DN mỗi request; admin = JWT Access tự kiểm)         │
 │   → allowlist lệnh theo vai → services (core) trên ScopedDb(actor: dòng + cột)       │
 │   → commands (lệnh tin cậy) trên D1Executor                                          │
 │ scheduled (CHỈ staging tới M10): 5 17 * * * (trừ ví 00:05 VN) · */5 * * * *          │
 │ DO: PhoneGate · IpGate · EmailGate · GuestGate · SmsBudget · (đếm thử mã quầy)       │
 └──────┬──────────────────────┬─────────────────────────────┬──────────────────────────┘
        ▼                      ▼                             ▼
   D1 frego-core          R2 frego-private / frego-public   eSMS/Stringee (SMS, ZNS)
   (37 bảng + auth +      / frego-backup (bản export,       Cloudflare Email Service
    command_log, _guard,    nhật ký tiền theo giờ)           (mã DN, nhắc nạp ví)
    job_runs, ...)
 Access: staging.frego.vn (cả trang), /quan-tri/* ở frego.vn. KHÔNG đặt trước api.staging.*

 DEMO: FREGO_MODE=demo (máy dev, bản web của app, frego.vn tới M10)
       → createMemoryDb + cùng services + cùng commands (MemoryExecutor), chạy ngay trong máy
```

### 2.2 Worker nào làm gì

| Worker | Nội dung | Binding |
|---|---|---|
| `frego-api` (`apps/api`) | API cho app và web, đăng nhập, webhook payOS, tải ảnh, cron (`scheduled`), các lớp DO | `DB` (D1), `FILES_PRIVATE`/`FILES_PUBLIC`/`BACKUP` (R2), `RL` (ratelimits), `EMAIL`, DO, secrets |
| `frego-web` | Landing, `/moi`, DN, QT. Không giữ khóa tiền (bỏ `PAYOS_*`) | `API` (service binding) và `WORKER_SELF_REFERENCE` (OpenNext cần, đang có ở `apps/web/wrangler.jsonc:15`). **Không** có D1 hay R2 |

**Vì sao không gộp vào một Worker OpenNext có custom worker:**
- Worker sinh từ OpenNext chỉ có `fetch`. Muốn có `scheduled` hay DO thì phải bọc `.open-next/worker.js`, mà file này chỉ có sau khi build [O1].
- Gộp lại thì mỗi lần sửa giao diện cũng phải deploy lại phần tiền.
- frego.vn phải giữ DEMO tới M10, trong khi API staging phải chạy thật từ sớm.

**Vì sao không tách thêm `frego-cron`:** cron cần cùng D1 và cùng code lệnh.

**Ghi chú thêm:**
- Service binding không tính phí theo request, chỉ tính CPU [W1].
- Web gọi API bằng `fetch`, không dùng JS RPC hay named entrypoint. Lý do: Smart Placement và Placement Hints "không áp cho RPC method hay named entrypoint" [W3].
- Tên miền: `api.frego.vn`, `api.staging.frego.vn`, `staging.frego.vn`. Custom domain tự tạo DNS và chứng chỉ [W6].
- **Không dùng `frego.vn/api`**, vì frego.vn là DEMO và cần tách cookie.
- Trình duyệt Zalo/Facebook **không gọi thẳng `api.*`**. Trang web gọi từ máy chủ qua binding, nên không vướng cookie bên thứ ba.

### 2.3 Nơi đặt logic tiền

**Lệnh**
- Mọi lệnh ghi tiền, điểm và suất là một `Command` trong `packages/core/src/commands/*`. Lệnh không import gì của Cloudflare.
- Một lệnh gồm ba bước: `read(rx, args, actor)` → `decide(state, args, actor, now)` → `Plan { requestId, ops[], assumptions[] }`.
  - `ops` gồm các thao tác: `insert`, `update`, `incr`, `updateWhere`, `assert`.
  - `assumptions` liệt kê những gì đã đọc mà quyết định dựa vào. Ví dụ: chiến dịch `active`, `config_version = 7`, quán chưa khóa. Bộ chạy **tự sinh guard** cho từng mục, nên giả định sai lúc ghi thì cả kế hoạch quay lui (mục 4.3, R10).

**Hai bộ chạy**
- **MemoryExecutor:** chụp lại các bảng bị chạm, chạy kế hoạch, kiểm registry ràng buộc, rồi giữ lại hoặc hoàn tác. Nhờ vậy DEMO lần đầu có tính nguyên tử.
- **D1Executor:** dịch kế hoạch sang SQL (dùng `toSnake`/`toCamel` có sẵn ở `packages/core/src/supabase/case.ts`), thêm `command_log` và `_guard`, rồi gọi `env.DB.batch()`.

**Ràng buộc và lỗi**
- Một registry TS liệt kê tên các CHECK và UNIQUE, trùng tên với migration SQLite, để đổi lỗi sang câu tiếng Việt.
- Hết cảnh hai bản logic lệch nhau (mục 4.4). Bỏ test parity SQL↔JS khỏi kế hoạch (`docs/plan.md:100`).

### 2.4 Lớp quyền

- **Máy khách không gọi CRUD tổng quát.** Interface `Db` chỉ còn dùng ở máy chủ (cài bằng `createD1Db`) và trong DEMO.
- Services chạy trên Worker. App và web gọi phương thức đã đăng ký, ví dụ `POST /v1/rpc/user.planTrip` với body `{args}`.
  - Client có kiểu, dựng bằng `Proxy` trong `packages/core/src/remote/`. Chỗ này đúng với export `./api` đang để trống của core.
- `ctx.actor` lấy từ phiên: `{kind: anon|guest|user|biz|admin, userId, memberships: Map<businessId, role>, activeBusinessId, adminRole}`.
  - `memberships` và `adminRole` **đọc lại từ DB ở mỗi request**, không lưu trong phiên. Thu hồi quyền có hiệu lực ngay.
- `ctx.db = ScopedDb(actor)` áp `POLICY` khai báo:
  - mặc định chặn hết;
  - đọc thì lọc dòng **và** chỉ `SELECT` các cột được phép (mục 5.4);
  - ghi vào bảng tiền chỉ đi qua `SystemDb`, và `SystemDb` chỉ import được trong `commands/**`.
- `createBusinessService(db, businessId)` nhận `businessId` = `activeBusinessId` đã kiểm trong `memberships`, không lấy từ máy khách.
  - Mọi dòng đọc hoặc ghi đều phải có `row.business_id === activeBusinessId`, theo mẫu `ownCampaign` ở `business.ts:810`.

### 2.5 Hàm nào chạy ở máy, hàm nào ở máy chủ (MC1d)

Chuyển services lên Worker sẽ vướng các phụ thuộc chỉ có ở máy khách:
- router Valhalla công cộng, giới hạn 1 lượt/giây (`apps/mobile/src/lib/api.tsx:35-39`);
- geocoder dùng `EXPO_PUBLIC_GOONG_API_KEY` (`api.tsx:46-53`);
- `ExploreLocalStore` lưu lượt ghé trên máy (`packages/core/src/services/explore.ts:55-59`);
- tải ảnh dạng `{uri}`.

**Đề xuất:**
- Tìm đường, tìm địa chỉ, vị trí và lượt ghé **ở lại app** như hiện nay.
- `planTrip` trên máy chủ nhận kết quả tuyến (km, phút) làm tham số. Việc này không ảnh hưởng tiền, vì giá trị mã và phí luôn do máy chủ tính từ chiến dịch.
- Ảnh đi qua `PUT /v1/uploads/*` (MC1c), không qua JSON.
- Lập danh sách khoảng 133 phương thức services, mỗi cái ghi `server`, `client` hoặc `internal`. Test "trả JSON được" chạy theo danh sách này và có phần loại trừ.
- Chuyển Goong hay Valhalla lên Worker là việc **để sau**. Nếu làm thì cần khóa bí mật, giới hạn lượt theo người và tính chi phí khi bị lạm dụng.

---

## 3. Hệ thống build cho C

| Hạng mục | Đã có | Đề xuất | Cần hỏi |
|---|---|---|---|
| **Git** | Đã chốt nền `main` (05/12). Lúc đọc, `G:/Dev/Frego` vẫn chưa phải git repo | Làm xong B1 trước mọi PR code. Thêm `.gitattributes` và mẫu PR. Mục "đã sửa RPC cả JS lẫn SQL" đổi thành "lệnh mới nằm trong `commands`, có `requestId`, có test đồng thời, mọi giả định thành guard" | CF39 (miễn trừ tạm) |
| **GitHub** | Free, repo private (đã chốt) | Gói này không có environment secrets hay người duyệt cho repo private [G2]. Chỉ dùng repository secrets. **CI chỉ deploy staging**: script CI ghi cứng `--env staging` và có bước chặn nếu cấu hình nhắc tên `frego-prod`. Production chạy bằng script tay trên máy chủ sản phẩm | CF16 |
| **CI** | `ci.yml`: gitleaks-action, typecheck, vitest, Postgres + `db:test`, `build:web` | Thêm `permissions: contents: read`, `concurrency` có cancel-in-progress, `.node-version` = 22. Các job:<br>• **`check`**: gitleaks CLI ghim phiên bản (cú pháp chưa kiểm), typecheck, lint, `pnpm test`, grep `Pressable` thiếu `accessibilityRole`, `api-surface.json`.<br>• **`worker`**: `pnpm --filter api test` trên workerd với D1 local; kiểm migration (tiền tố tăng dần, không sửa file cũ, cảnh báo DROP/RENAME, **chặn `DROP TABLE` bảng cha** khi chưa có test đếm dòng con).<br>• **`config`**: đọc `wrangler.jsonc` của cả hai Worker, chặn nếu `env.production` có cron khác rỗng, hoặc nếu `workers_dev`/`preview_urls` khác `false`.<br>• **`build`**: `cf:build` web và `wrangler deploy --dry-run --env staging` cho api.<br>• **`db`** (Postgres): giữ tới MC4, bỏ `\|\| true`.<br>• **`deploy-staging`**: chỉ chạy khi push lên main.<br>• **`mobile.yml`**: lọc theo paths | CF43 |
| **Chi phí CI** | — | Free private có 12 USD/tháng, Linux 0,006 USD/phút, tức khoảng 2.000 phút [G1]. Một lần push tốn khoảng 20 phút, nên bắt buộc cancel-in-progress và lọc paths | — |
| **Môi trường** | DEMO trên frego.vn | **DEMO** (bộ nhớ, `FREGO_MODE=demo`) → **Local** (`wrangler dev`, D1 miniflare) → **Staging** → **Production**.<br>• Staging: `frego-api-staging`, `frego-web-staging`, D1 `frego-staging`, R2 `*-staging`. Access chặn `staging.frego.vn`. `api.staging.frego.vn` mở công khai cho app preview, dùng `FakeSender`, giới hạn lượt và **chỉ chứa dữ liệu seed, không bao giờ nhận bản sao từ production**.<br>• Production: D1 `frego-prod` chỉ tạo ở M10 và phải hỏi.<br>• frego.vn production **không có binding API** tới M10, nên luôn là DEMO | CF7, CF8 |
| **Wrangler** | `apps/web/wrangler.jsonc` chỉ có production | Binding, vars, `services` và `durable_objects` **không kế thừa** giữa các env. Ngược lại, `triggers`, `workers_dev`, `preview_urls` và `routes` **có kế thừa** [W-cfg].<br>• `frego-api`: tầng trên cùng chỉ cho local. Khai đủ `env.staging` và `env.production`. `env.production` ghi rõ `triggers: { crons: [] }` tới M10. Mọi env đặt `workers_dev: false` và `preview_urls: false`.<br>• `frego-web`: giữ tầng trên cùng là production DEMO, thêm `env.staging` (OpenNext nhận `--env` [O3]). Cả hai env giữ `WORKER_SELF_REFERENCE` | — |
| **Kiểu TS** | — | Dùng `wrangler types` để sinh kiểu cho binding, không thêm `@cloudflare/workers-types` | CF43 |
| **Bí mật** | `.env.example` (Supabase, payOS) | `frego-api` dùng `wrangler secret put --env` cho: `OTP_PEPPER`, `SESSION_*`, khóa SMS, `PAYOS_*` (staging dùng kênh riêng hoặc để trống), Turnstile, `FILE_URL_SIGNING_KEY`, `CLIENT_IP_HMAC_KEY` (chung với web), Access `aud`/team domain. Local dùng `apps/api/.dev.vars`. **Sửa `.gitignore` thành `.dev.vars*` và `.wrangler/` cho toàn repo** (hiện chỉ áp cho `apps/web`). Có test chặn deploy nếu `frego-web` còn `PAYOS_*`. Bỏ `SUPABASE_*` khi chuyển xong | CF16 |
| **Token Cloudflare** | Token build dùng chung với dự án khác | Quyền D1/Workers nằm ở cấp tài khoản. Giới hạn token tới từng resource thì chưa kiểm [W8]. Vì vậy token CI về lý thuyết có thể `d1 execute --remote` lên production. **Tách tài khoản Cloudflare riêng cho production là điều kiện của M10** | CF16 |
| **Migration D1** | 14 file Postgres | Đặt ở `apps/api/migrations`, khai `migrations_dir`, dùng bảng `d1_migrations` [D1].<br>• **Gộp thành 1 baseline SQLite**, vì chưa có prod.<br>• Tên theo `wrangler d1 migrations create` (`0000_ten.sql`) [D2]. Timestamp 14 số dùng được không: chưa kiểm (đưa vào S‑C4).<br>• Chỉ đổi schema theo expand/contract.<br>• **Không dựng lại bảng cha** để đổi ràng buộc khi chưa có test đếm dòng con trên bản sao: D1 ghi rõ hoãn kiểm khóa ngoại "không tắt ON DELETE CASCADE", và xóa bảng cha "vẫn có thể xóa dòng con" [5] | CF15 |
| **Deploy** | Workers Builds cho `frego-web` | **Staging:** CI chạy migrate, rồi deploy api, rồi deploy web.<br>**Production** (M10, **luôn hỏi**), theo thứ tự: `d1 time-travel info` (ghi bookmark) → `d1 export --remote` → `migrations list --remote` → hỏi → `apply` → deploy api → deploy web.<br>Rollback bằng `wrangler rollback` hoặc `time-travel restore` (xem B7 ở mục 8) | CF37 |
| **EAS** | Có 3 profile; `runtimeVersion` = `sdkVersion` | Thêm `environment` vào từng profile, `channel` cho development, dùng `eas env:set` [E1]. `EXPO_PUBLIC_API_URL` của preview trỏ `https://api.staging.frego.vn`. Profile production bắt buộc có `EXPO_PUBLIC_FREGO_MODE=api` và URL API; thiếu thì build hỏng. Fingerprint và `blockedPermissions` theo B6 cũ | — |
| **Cron** | Chưa có (P3 định dùng pg_cron) | Cron Trigger chạy theo UTC. Đổi cấu hình mất tới 15 phút, và "lượt có thể bị lỡ trong lúc lan truyền" [W9]. Có chạy trùng hay chạy bù không: **chưa kiểm**, nên thiết kế coi như có thể trùng hoặc lỡ. Giới hạn [W2]:<br>• lịch hằng ngày: CPU tới 15 phút;<br>• lịch 5 phút: CPU mặc định 30 giây, nâng được tới 5 phút;<br>• wall time tối đa 15 phút cho mỗi lần chạy.<br>Chống trùng và chạy lại bằng `job_runs` có `status`/`lease_until` (mục 4.3a) | CF29 |
| **Quan sát lỗi** | `observability.enabled` | Workers Logs giữ 7 ngày. Từ 01/12/2026 tính giá theo Observability (Paid có 50 GB/kỳ) [L1][L2]. Workers Issues (open beta) bắt exception, 5xx và `console.error` [L3].<br>Bốn cảnh báo: cron lỗi hoặc không chạy; webhook payOS 5xx; OTP tăng bất thường; ví thiếu khi trừ (`shortfall`).<br>Gửi cảnh báo bằng email `send_email` tới địa chỉ đã xác minh, việc này không tính quota [L6][CF-email-price].<br>**Log không được chứa** số điện thoại, token hay OTP. `FakeSender` không ghi mã ra log ở production | CF32 |
| **Sao lưu** | — | Time Travel giữ 30 ngày, khôi phục tới từng phút, không thêm phí. Khôi phục là **ghi đè tại chỗ**, hủy các truy vấn đang chạy, và trả bookmark để hoàn tác [8].<br>Workflow xuất D1 ra R2 `frego-backup` hằng ngày lúc 19:00 UTC, theo ví dụ chính thức [10]. Lý do: export chặn các truy vấn khác [9]. Bucket này riêng, có lifecycle, và hạn lưu phải ghi trong chính sách xóa dữ liệu (G23).<br>Ngoài ra đẩy **nhật ký tiền ngoài D1** lên R2 mỗi giờ: webhook payOS thô và `command_log` của lệnh nhóm C. Dùng nhật ký này để phát lại sau khi khôi phục.<br>Không dùng FTS5 trong `frego-core`, vì export không chạy với bảng ảo [9].<br>Diễn tập khôi phục hằng tháng trên staging, **gồm cả bước phát lại**, ghi thời gian vào `docs/phat-hanh.md` | — |
| **Máy dev** | Node 25; không có Postgres, Docker | Node 22 + pnpm 10.28 + wrangler (web đã có). Không cần Postgres sau MC4 | — |
| **Gói Cloudflare** | Workers hiện tại | **Workers Paid 5 USD từ MC0.** Gói Free chỉ cho 10 ms CPU, 5 cron, DB 500 MB [W2][1]. Free chỉ gửi email tới địa chỉ đã xác minh [CF-email-price] | CF3 |

**Chi phí hằng tháng (giả định chưa đo, chưa gồm SMS) [W1][R2][CF-email-price]:**
- Dưới 1.000 người: khoảng 5 USD. Workers Paid đã gồm D1, R2 dưới 10 GB và 3.000 email/tháng; email vượt mức tính 0,35 USD cho mỗi 1.000.
- 50.000 người: khoảng 43 USD, dao động 25–60 USD.
- SMS OTP gần như chắc chắn là khoản lớn nhất. Giá chưa kiểm.

---

## 4. Dữ liệu và tiền

### 4.1 Chọn nơi lưu

**Một D1 `frego-core`** (gói Paid, gợi ý vùng `apac`) chứa:
- 37 bảng hiện có (`packages/core/src/db/schema.ts:62-105`);
- các bảng đăng nhập: `users`, `sessions`, `otp_challenges`, `email_challenges`, `admin_users`;
- các bảng hệ thống: `command_log`, `_guard`, `job_runs`, `job_chunks`, `campaign_day`, `points_day`, `provider_promos`, `shop_offer_codes`, `payos_events`, `phone_tombstones` (nếu chốt CF45).

**Sự thật nền (đã kiểm):**
- Giới hạn của D1 [1]:
  - tối đa 10 GB mỗi DB;
  - 30 giây mỗi truy vấn và mỗi batch;
  - 100 tham số mỗi truy vấn;
  - 1.000 truy vấn mỗi lần gọi Worker (gói Paid), trong đó mỗi `batch()` tính là một;
  - mỗi DB xử lý tuần tự từng truy vấn.
- `batch()` là **một giao dịch**: một câu lỗi thì cả batch quay lui [2].
- D1 từ chối `BEGIN`, `COMMIT`, `END`, `ROLLBACK`, `SAVEPOINT` [4].
- Khóa ngoại được kiểm mặc định. CASCADE chạy được, kể cả khi đã hoãn kiểm khóa ngoại [5].
- `meta.changes` chỉ có **sau khi** batch commit [3]. UPDATE không khớp dòng nào vẫn được tính là "thành công" [2].
- Primary chỉ gợi ý được `apac`, không bảo đảm [6]. Mọi lệnh ghi đều đi vào primary [7].
- Có `json_each`, kể cả dạng `IN (SELECT value FROM json_each(?))` [D1-JSON].

**Vì sao không làm DO sổ cái:**
- Một lệnh tiền chạm 6–7 bảng. Ví dụ `mark_code_used` ghi vào trips, user_vouchers, campaigns, codes, redemptions, profiles và notifications (`supabase/migrations/20261127001300_honest_code_used.sql:21-59`).
- Tách ra DO thì phải làm saga giữa hai kho.
- Một DO "lõi" giữ mọi thứ là mẫu mà Cloudflare ghi rõ là không nên dùng [13].
- Vì vậy DO chỉ dùng cho các bộ đếm cần chính xác: OTP, email, tạo khách, lượt thử mã quầy.
- **Đường nâng cấp** (không làm trong v3.2): nếu số đo báo "overloaded", chuyển phần "ví + suất + ngân sách" sang mỗi doanh nghiệp một DO. Kế hoạch ghi đã chừa chỗ cho bộ chạy thứ ba.

**Trần 10 GB (ước lượng, chưa đo):**
- 50.000 người × 8 lần so giá × khoảng 2 KB ≈ 0,8 GB/tháng, tức chạm trần sau khoảng 12 tháng.
- 1.000 người chỉ khoảng 16 MB/tháng.
- Cảnh báo khi DB vượt 6 GB (đọc `size_after` [3]).
- Chuyến, thông báo và nhật ký cũ hơn 12 tháng (khớp P21) chuyển sang R2 dạng JSONL.

**Bản sao đọc: TẮT** tới khi pháp chế trả lời. Khi bật, D1 tạo bản sao ở mọi vùng, kể cả Mỹ và châu Âu [6][7]. Lệnh tiền luôn đọc từ primary.

**Khóa ngoại trên bảng tiền và sổ (sửa lỗi có sẵn):**
- Schema hiện có `on delete cascade` từ `profiles` xuống `user_vouchers`, `trips`, `points_ledger` (`20261122000100_schema.sql:221,279,305`). Cũng có cascade từ `businesses` xuống `wallet_transactions` và `invoices` (`:334,346`).
- Ngược lại, `redemptions.user_voucher_id` tham chiếu `user_vouchers` mà **không có ON DELETE** (`:357`).
  - Theo đọc schema (chưa chạy thử), `delete_my_account` (`20261127000900_user_fixes.sql:83`) sẽ hỏng với người đã dùng voucher.
  - Nếu "sửa" bằng CASCADE thì xóa tài khoản sẽ xóa luôn dòng `redemptions`. Khi đó hoặc quán không bị trừ ví, hoặc mất chứng từ đã trừ.
- Quy tắc ở baseline SQLite:
  - `redemptions`, `wallet_transactions`, `points_ledger`, `invoices`, `command_log`, `payos_events` **không dùng CASCADE**. Dùng `ON DELETE SET NULL` cho cột trỏ tới người dùng, `RESTRICT` cho cột trỏ tới quán.
  - Xóa tài khoản là một lệnh có thứ tự rõ ràng: phiên, ảnh R2, dữ liệu cá nhân, ẩn danh hóa chứng từ.
  - Bất biến bắt buộc: "xóa tài khoản không đổi `spent`, `wallet_balance`, hay Σ redemptions".

### 4.2 Chuyển schema 37 bảng sang SQLite

| Postgres | SQLite/D1 |
|---|---|
| `uuid`, `gen_random_uuid()` (30 chỗ) | `TEXT`, id sinh bằng `crypto.randomUUID()` trong TS. Seed giữ id dễ đọc (`biz-cafe-may`) |
| `timestamptz` (69) | `TEXT` ISO UTC 24 ký tự, `CHECK(length(x)=24)`. Bộ chạy chuẩn hóa khi ghi để so sánh theo thứ tự chữ cho đúng |
| `now()` (76), `at time zone 'Asia/Ho_Chi_Minh'` (12), `interval` | Tham số `?now` lấy từ `Db.now()` (`types.ts:266`). Mốc ngày VN tính trong TS bằng `vnParts` |
| `boolean` (36) | `INTEGER CHECK (x IN (0,1))`. Đổi về true/false theo bảng kiểu cột trong `schema.ts` |
| `jsonb` (4), `text[]` (6) | `TEXT CHECK (json_valid(x))` / `json_type(x)='array'`. Truy vấn bằng `json_each` [D1-JSON]. `days_of_week` dùng bitmask INTEGER 0..127 |
| Regex `~` (3), `unaccent`, `random()`, `pgcrypto` | `GLOB` + `length`, hoặc làm trong TS (`stripDiacritics`, `crypto.getRandomValues`). REGEXP trên D1: chưa kiểm |
| `for update` (24), `skip locked` | Delta + CHECK + `_guard` + `config_version` + "nhận việc bằng mã nhận" (mục 4.3) |
| 78 policy, grant/revoke cột, `security definer` (58) | Bỏ. Thay bằng `POLICY` (dòng + cột) + `ScopedDb` + `SystemDb` (mục 5.4) |
| 6 trigger (`campaigns_guard`, `businesses_address_guard`, `on_auth_user_created`, 2 trigger mã giới thiệu, `app_banners_guard`) | Chuyển sang TS, vì chúng cần biết actor hoặc phải sinh ngẫu nhiên. D1 chạy `CREATE TRIGGER` hay không: chưa kiểm (S‑C4) |
| **4 view:** `businesses_public`, `campaigns_public` (`20261122000100_schema.sql:416,421`), `ad_banners_public` (`20261127000800_ad_banners.sql:46`), `gmail_connections_public` (`20261127001100_gmail_receipts.sql:26`) | Hai view `businesses_public` và `ad_banners_public` dùng để **giấu cột**, nên chuyển thành danh sách cột được đọc trong `POLICY`. `campaigns_public` dùng `now()`: tính `offering` trong TS, giống `memory.ts:179-198`. `gmail_connections_public` dùng `auth.uid()`: chuyển thành truy vấn có tham số, cột token cấm mọi vai |

- **Bảng khó:** profiles, campaigns, businesses, trips, user_vouchers, public_codes, redemptions, wallet_transactions, app_banners, stats, referrals. Các bảng còn lại đổi thẳng được.
- **Cột mới cho tiền:**
  - `campaigns.reserved`, `businesses.committed`, `businesses.debt`;
  - `user_vouchers.reserved_cost`, `user_vouchers.reserved_until`;
  - `config_version` cho `campaigns`, `businesses`, `rewards`;
  - `points_ledger.kind`, `points_ledger.request_id`.
- **Seed:** sửa `scripts/gen-seed-sql.ts` để sinh SQL SQLite. Vẫn chỉ một nguồn là `packages/core/src/seed`.
- **100 tham số:** dùng `IN (SELECT value FROM json_each(?))`, ví dụ cho `place_like_counts` nhận tới 500 placeRef (`memory.ts:1198-1203`).

### 4.3 Mẫu lệnh tiền và chống gửi trùng

**Phân loại 28 RPC** (`packages/core/src/db/types.ts:50-163`) **cùng các hàm nội bộ có cộng điểm:**

- **A. Chỉ đọc (7).** `my_referrals` hiện đang ghi ngầm; sẽ đổi thành tính trạng thái lúc đọc.
- **B. Ghi, ít tranh chấp.** Dùng `_guard`.
- **C. Tiền, điểm, suất.** Gồm:
  - record_trip, mark_code_used (đổi thành mark_opened), report_price, redeem_reward, ensure_welcome_voucher;
  - confirm_topup, payos_credit_topup, adjust_points;
  - **review_shop_photo** (quản trị duyệt ảnh thì cộng điểm);
  - **`_referral_reward`** và các hàm `_referral_*` (thưởng giới thiệu 200/100; `20261127001200_v3_referral_cover_photo.sql:206,260,348,706`);
  - record_receipt (để sau).
- **Lệnh mới:**
  - nhóm C: deduct_wallet_daily, mark_opened, record_trip v2, hoàn tiền P20, retry_deduction_row, release_expired_reservations;
  - nhóm B: request_topup (thay chỗ insert trực tiếp ở `packages/core/src/services/business.ts:889`), provider_promos, 5 lệnh admin_ops, send_due_broadcasts, refresh_stats (P12/G04);
  - shop_offer_codes (4 lệnh).
- Services còn **58 chỗ ghi thẳng** (`db.update|insert|remove`). Chỗ nào ghi vào bảng tiền thì phải chuyển thành lệnh.
- Riêng phần giới thiệu là khoảng 816 dòng SQL, gồm 6 hàm `_referral_*` và 2 trigger. Phần này tính riêng khoảng 3–4 ngày, không tính theo mức "2 giờ/lệnh" của nhóm B.

**Quy tắc viết batch:**

1. **R1 · `requestId`.** Bắt buộc cho mọi lệnh nhóm C.
   - App sinh một UUID cho mỗi lần bấm và giữ nguyên khi gửi lại. Web DN/QT sinh UUID **ở trình duyệt** (trường ẩn trong form), không sinh trong Server Action.
   - Câu đầu batch: `INSERT INTO command_log(actor_id, command, request_id, args_hash, result_json, created_at)` với **PK `(actor_id, command, request_id)`**.
   - Trùng thì cả batch quay lui. Worker đọc `command_log` **theo đúng actor** rồi trả kết quả cũ.
   - Trùng mà khác `args_hash` thì trả 409.
   - Cron xóa bản ghi cũ hơn 7 ngày, nên lớp chặn chính vẫn là UNIQUE theo thực thể (R5).
2. **R2 · Delta.** Số dư và bộ đếm chỉ ghi kiểu `SET x = x + ?`. Bất biến giữ bằng CHECK có tên:
   - `wallet_balance >= 0`, `points >= 0` (**bắt buộc**, hiện chưa có: `schema.sql:60`), `reserved >= 0`, `committed >= 0`, `debt >= 0`;
   - `spent + reserved <= budget`, nên chủ quán không hạ được ngân sách xuống dưới phần đã dùng và đang giữ;
   - `campaign_day.issued <= cap`, `issued_count <= quota`, `points_day.earned <= 300`.
   - `committed <= wallet_balance` **không** làm CHECK, vì trừ ví lúc thiếu tiền sẽ vi phạm. Điều kiện này được kiểm bằng guard "ví khả dụng" khi phát mã, và bằng bất biến chạy hằng đêm.
3. **R3 · `_guard`.** Điều kiện trạng thái đặt ngay trước câu ghi:
   `INSERT INTO _guard(req, seq, tag, ok) VALUES (?, ?, 'TRIP_NOT_OPENED', (SELECT count(*) FROM trips WHERE id=? AND opened_at IS NULL)=1)`.
   - PK là `(req, seq)`, để hai guard cùng tag trong một batch không đụng nhau.
   - Cột `ok` có `CHECK (ok = 1)`. Câu cuối batch là `DELETE FROM _guard WHERE req=?`.
   - Guard hỏng thì đọc lại trạng thái để phân loại lỗi.
4. **R4.** Chỉ kiểm `meta.changes` khi một UPDATE có điều kiện là **câu ghi duy nhất** của lệnh, ví dụ đếm lượt thử OTP. Tài liệu D1 cũng khuyên dùng "single guarded `UPDATE … WHERE … RETURNING`" cho trường hợp này [4]. Không dùng `changes` để quyết định câu sau trong cùng batch.
5. **R5 · UNIQUE theo thực thể:**
   - `redemptions(trip_id)`;
   - `user_vouchers(user_id, campaign_id, issued_vn_day)` (P16);
   - **`user_vouchers(user_id, frego_code_id)` cho quà chào mừng**;
   - `points_ledger(trip_id, kind)` cho điểm báo giá;
   - `points_ledger(request_id)`, `wallet_transactions(order_code)`;
   - các UNIQUE đã có: shop_photos, referrals, code_votes, gmail_receipts.
6. **R6.** `now` và mốc ngày VN là tham số.
7. **R7.** Đổi tên CHECK, UNIQUE và guard sang câu tiếng Việt (các câu đã có trong `memory.ts`).
8. **R8.** Mỗi batch không quá khoảng 100 câu và chạy dưới 1 giây. Việc hàng loạt thì chia khúc.
9. **R9.** Phí lấy từ `brand.serviceFeePerCode` **tại lúc phát mã** rồi lưu vào `reserved_cost`. Không viết cứng 3000 như `rpc.sql:152` và `honest_code_used.sql:38`.
10. **R10 · Giả định thành guard.** Mọi điều kiện đọc ở bước `read` mà ảnh hưởng tiền phải được kiểm lại trong batch, gồm:
    - chiến dịch còn `active`, quán chưa khóa, ví khả dụng, quà còn `active`, chuyến chưa báo giá;
    - cấu hình do chủ quán hay quản trị sửa (`amount`, `cost`, `budget`) thì kiểm bằng `config_version = ?`. Chỉ tăng `config_version` khi sửa cấu hình, không tăng khi cộng bộ đếm, để tránh xung đột giả;
    - số tiền và số điểm trừ lấy bằng biểu thức SQL trên giá trị đã lưu, không lấy từ biến TS khi có thể.
11. **R11 · Nhận việc** (cron, gửi tin, payOS): `UPDATE … SET claim=?token WHERE status='scheduled'`. Các câu sau chỉ đụng dòng có `claim=?token`. `RETURNING` và UPSERT có WHERE kiểm ở S‑C4 trước khi dùng.
12. **R12 · Không CASCADE trên bảng tiền và sổ** (mục 4.1).

**Bốn lệnh khó nhất (mã giả):**

```ts
// (a) deduct_wallet_daily — cron 5 17 * * * UTC (00:05 VN), chạy trực tiếp trong scheduled
cutoff = vnMidnight(now)
run = claimJobRun('deduct', vnDay(now), leaseFor = 20 phút)
  // job_runs(job, run_key) UNIQUE, status running|ok|failed, lease_until, attempt.
  // Nhận được khi chưa có dòng, hoặc status <> 'ok' AND lease_until < now. Mỗi lần thử có runId mới.
if (!run) return
for biz of SELECT DISTINCT business_id FROM redemptions WHERE deducted_at IS NULL AND used_at < ?cutoff:
  for (n = 0;; n++) {
    chunk = `${run.id}:${biz}:${n}`
    S = `coalesce((SELECT sum(amount + fee) FROM redemptions WHERE deduction_chunk = ?chunk), 0)`
    r = batch([
      INSERT INTO job_chunks(chunk_id PK, run_id, business_id) VALUES (?chunk, ?run, ?biz),
      UPDATE redemptions SET deducted_at=?now, deduction_chunk=?chunk
        WHERE id IN (SELECT id FROM redemptions WHERE business_id=?biz AND deducted_at IS NULL
                     AND used_at < ?cutoff ORDER BY used_at LIMIT 200),
      INSERT INTO wallet_transactions(...) SELECT ... S ... WHERE S > 0,
      UPDATE businesses SET wallet_balance = max(0, wallet_balance - S),
                            committed      = max(0, committed - S),
                            debt           = debt + max(0, S - wallet_balance)   // vế phải đọc giá trị cũ
        WHERE id=?biz AND EXISTS (SELECT 1 FROM redemptions WHERE deduction_chunk=?chunk),
      UPDATE campaigns SET status='paused', paused_by='wallet' WHERE business_id=?biz AND status='active'
        AND (SELECT wallet_balance - committed FROM businesses WHERE id=?biz) <= 0,         // P2
      INSERT INTO audit_logs ... WHERE EXISTS (... deduction_chunk=?chunk),
      SELECT count(*) AS claimed, (SELECT debt FROM businesses WHERE id=?biz) AS debt
        FROM redemptions WHERE deduction_chunk=?chunk ])
    if (r.debt > 0) alert('shortfall', biz)        // lẽ ra không xảy ra khi đã có CF26
    if (r.claimed === 0) break
  }
finishJobRun(run, rows, errors)                     // status ok|failed; QT 7 đọc bảng này
```

- Chạy lại thì không trừ thêm, vì mỗi dòng redemptions chỉ được nhận vào một khúc.
- Lần chạy trước chết giữa chừng thì lần sau nhận lại việc khi hết lease, và trừ nốt phần còn lại.
- Lỡ nhiều đêm thì lần sau trừ bù (đúng yêu cầu test M3, `docs/plan.md:160`).
- Cron 5 phút kiểm: tới 01:00 VN mà `deduct:<hôm nay>` chưa `ok` thì chạy lại và cảnh báo.
- Nút "Chạy trừ ví" ở QT gọi cùng hàm, với actor là accounting.
- Nạp tiền thì trả `debt` trước, phần còn lại mới cộng vào `wallet_balance`.

```ts
// (b) record_trip v2 (phát mã, giữ suất) và mark_opened({ tripId, service, requestId })
record_trip v2:
  cost = amount (từ campaign, MÁY CHỦ) + brand.serviceFeePerCode
  plan(requestId, [
    assume(campaign active, config_version), assume(business not locked),
    assert('WALLET_AVAILABLE': wallet_balance - committed >= cost),
    incr(campaigns, {reserved:+cost}) /*CHECK spent+reserved<=budget*/,
    incr(businesses, {committed:+cost}), incr(campaign_day, {issued:+1}) /*CHECK <= cap*/,
    insert(user_vouchers, {amount, reservedCost: cost, reservedUntil: now + HOLD}) /*UNIQUE theo ngày*/ ])

mark_opened:
  read (primary): trip, voucher, campaign, public_code, notification_prefs
  decide: trip thuộc actor; đã mở → trả kết quả cũ
  nếu voucher còn trong hạn giữ:
    plan(requestId, [
      assert('TRIP_NOT_OPENED'), update(trips, {status:'opened', chosenService, openedAt}),
      assert('VOUCHER_ACTIVE', {userId: actor}), update(user_vouchers, used),
      insert(redemptions, {tripId /*UNIQUE*/, amount: voucher.amount, fee: voucher.reservedCost - voucher.amount,
                           usedAt, deductedAt: null}),
      incr(campaigns, {usedCount:1, spent:+reservedCost, reserved:-reservedCost}),   // tổng không đổi
      incr(profiles, {savedAmount, savedCount}), insert(notifications, "Chuyến … thế nào?") ])
  nếu đã quá hạn giữ (phần giữ đã được trả lại): giữ suất lại trong cùng batch như record_trip v2;
    hết suất → mở app KHÔNG kèm mã, báo "Ưu đãi vừa hết suất"
```

- `record_trip` chạy ngay khi người dùng chọn hãng ở So giá (`apps/mobile/src/app/chuyen/so-gia.tsx:51` → `openProvider` → `record_trip`, `packages/core/src/services/user.ts:1303-1313`).
  - Vì vậy phần giữ có **thời hạn ngắn** (`HOLD`, đề xuất 2 giờ, CF26), không kéo dài tới hạn mã.
  - `release_expired_reservations` (cron 5 phút) trả lại phần đã giữ theo `reserved_until`.
- Trong hạn giữ, bước mở app **không** kiểm ngân sách: người dùng đã cầm mã thì không bị chặn.
- `mark_opened`, `release_expired_reservations` và `redemptions.fee` chỉ dùng số đã lưu (`reserved_cost`). Chủ quán đổi `amount` hay `brand` đổi phí giữa chừng thì bất biến vẫn đúng.

```ts
// (c) redeem_reward({ rewardId, requestId })  — deny: guest
plan(requestId, [
  assert('REWARD_ACTIVE'),
  updateExpr(profiles, "points = points - (SELECT cost FROM rewards WHERE id=? AND active=1)")
    /*CHECK points>=0; cost NULL → NOT NULL hỏng → quay lui*/,
  insertSelect(points_ledger, {delta: "-(SELECT cost ...)", requestId /*UNIQUE*/}),
  incr(rewards, {redeemedCount:1}), incr(frego_codes, {issuedCount:1}) /*CHECK <= quota*/,
  insert(user_vouchers, ...) ])
// lỗi CHECK profiles_points_nonneg → đọc lại → "Thiếu … điểm"
```

Lệnh này đóng luôn rủi ro "trừ điểm hai lần khi mạng chập chờn" (`docs/research/so-sanh-db-cloudflare-supabase.md:127`).

```ts
// (d) report_price({ tripId, verdict, paidAmount, requestId })  — phần cộng điểm deny: guest (CF40)
plan(requestId, [
  assert('TRIP_OWNED_CHOSEN'), assert('NOT_REPORTED': verdict IS NULL AND paid_amount IS NULL),
  update(trips, {verdict, paidAmount}),
  upsertIncr(points_day, {userId, vnDay}, {earned: +award}) /*CHECK earned <= 300*/,
  insert(points_ledger, {tripId, kind:'report' /*UNIQUE(trip_id, kind)*/, delta: award}),
  incr(profiles, {points: +award}) ])
// vượt trần ngày → đọc lại, chạy lại với award = phần còn lại (hoặc 0)
```

Hiện tại trần 300 điểm/ngày và điều kiện "chưa báo giá" đều đọc ngoài lệnh ghi (`20261127000500_points_rules.sql:39-62`). Gửi song song thì có thể cộng hai lần hoặc vượt trần.

**Các lệnh điểm khác**
- `adjust_points` (support): số âm vượt số dư thì **từ chối**, báo "Chỉ trừ được tối đa X điểm". Không cắt về 0, để giữ Σledger = points.
- Có trần cho mỗi lần điều chỉnh (CF44), và ghi audit với vai lấy từ DB.
- `review_shop_photo` và thưởng giới thiệu dùng cùng mẫu: guard trạng thái, UNIQUE theo thực thể, `requestId`.

**Nạp tiền: một chuyển trạng thái chung**
- `confirm_topup` (kế toán) và `payos_credit_topup` (webhook) dùng **cùng một bước chuyển**: `pending → done` với `credit_run=:token`, rồi cộng ví bằng `(SELECT amount … WHERE credit_run=:token)`.
  - Hai đường chạy song song thì chỉ một đường cộng.
- Lỗi cũ: `confirm_topup` cộng `tx.amount` (`rpc.sql:398-402`), tức số tiền doanh nghiệp tự khai khi báo chuyển khoản (`business.ts:889`).
  - Bản mới bắt kế toán nhập `receivedAmount` và mã giao dịch ngân hàng (CF41). Số nhận lệch số khai thì phải có lý do và ghi audit.

**Webhook payOS** chuyển sang `POST https://api.frego.vn/v1/webhooks/payos`:
- Giữ `verifyPayosWebhook` + HMAC Web Crypto (chuyển `hmacSha256Hex` vào core).
- **Lưu `payos_events` (bản thô) trước khi xử lý.**
- Chỉ coi là đã trả khi `data.code === '00'`, tức trường nằm trong phần có ký. Bỏ cách hiện tại cho trường `code` ngoài cùng (không có ký) quyết định khi `data.code` vắng (`apps/web/src/app/api/payos/webhook/route.ts:37`). Không dựa vào `success` hay `desc`.
- Guard số tiền đặt **trong batch**: so `data.amount` với số của đơn.
- Sai chữ ký trả 401. Bỏ qua hợp lệ trả 2xx. D1 lỗi trả 5xx. payOS có gửi lại khi nhận 5xx không: **chưa kiểm**. Vì vậy MC3 thêm **đối soát chủ động**: cron hỏi lại trạng thái các đơn `pending` quá 30 phút ở payOS.
- Cộng tiền bằng một batch, nhận việc bằng `credit_run=:token` trên `order_code` UNIQUE.

**Gửi tin 5 phút** (`send_due_broadcasts`):
- Gửi SMS/ZNS là việc bên ngoài, không nằm trong giao dịch. Chốt "tối đa một lần": `scheduled → sending(claim) → sent`.
- Dòng kẹt ở `sending` quá hạn thì **không tự gửi lại**, mà báo người vận hành.

### 4.4 Hai bản logic hiện đang lệch nhau (bằng chứng cho việc hợp nhất)

- `memory.ts` không quay lui khi lỗi. `rpc()` gọi thẳng hàm (`memory.ts:322-326`). Ví dụ: `record_trip` đã push voucher (`:505-506`) trước khi chiến dịch sau ném lỗi (`:481`).
- `memory.ts` thiếu kiểm ngân sách khi phát mã. SQL có (`user_fixes.sql:30`).
- `memory.ts` không kiểm `uv:` có thuộc người dùng không (`memory.ts:557`); SQL có (`user_fixes.sql:46-50`). Đây là G16.
- `memory.ts` không kiểm vai quản trị (`memory.ts:914,805,928`); SQL có `_require_admin` (`rpc.sql:384,397,413`).
- Hai bên nhận diện khách khác nhau: SQL dùng `is_anonymous` (`rpc.sql:313`), memory dùng "không có số điện thoại" (`memory.ts:366`).
- Phí: SQL viết cứng 3000, memory lấy từ `brand`.
- **Lỗi chung của cả hai bản:**
  - `report_price` và `redeem_reward` không chặn khách (`memory.ts:617-630, 705-715`; `rpc.sql:235-258`);
  - `confirm_topup` cộng theo số tiền doanh nghiệp tự khai.

### 4.5 Test

1. **Giữ 131 ca vitest** của core, chạy trên memory (Vitest 3).
2. **Bộ kịch bản chung** `packages/core/test/commands/*.scenario.ts` chạy trên MemoryExecutor (core) và trên D1Executor với D1 thật chạy cục bộ.
   - Các file `*.scenario.ts` **không import vitest**, chỉ export hàm nhận `expect`. Làm vậy để tránh xung đột bản Vitest 3 (core) với Vitest 4 (api) trong pnpm.
   - Phần D1 nằm trong `apps/api`, dùng `@cloudflare/vitest-plugin` + Vitest 4. Gói này đổi tên từ `@cloudflare/vitest-pool-workers`, và v0.12 là bản cuối cho Vitest 3 [V3]. Có sẵn `applyD1Migrations`, storage riêng cho từng file test, `createScheduledController` [17].
3. **Chuyển 124 phép kiểm SQL** (`supabase/tests/rls.test.sql`), đánh mã T001–T124 và giữ bảng đối chiếu:
   - assert về RLS thành test API theo vai;
   - assert về RPC thành kịch bản lệnh.
4. **Test đồng thời** trên D1 local, chạy lại một lần trên staging (local có giống production không thì chưa kiểm):
   - 20 lần `redeem_reward` song song khi chỉ đủ điểm cho 3 lần → đúng 3 lần thành công;
   - cùng `requestId` gửi 5 lần → 1 dòng sổ điểm; `requestId` của người A do người B gửi → không trả kết quả của A;
   - `mark_opened` hai lần → 1 redemption;
   - payOS gửi hai lần → cộng một lần; **`confirm_topup` song song với webhook trên cùng đơn → cộng một lần**;
   - hai lượt trừ ví chạy cùng lúc → mỗi dòng bị trừ đúng một lần;
   - 50 người nhận chiến dịch có cap 30 → đúng 30 mã;
   - **`report_price` song song cho cùng chuyến → cộng một lần; cho nhiều chuyến → không vượt 300/ngày**;
   - **`ensure_welcome_voucher` song song → 1 voucher**;
   - **chủ quán dừng chiến dịch giữa lúc `record_trip` → không phát mã**.
5. **Bất biến kế toán**, kiểm sau mọi kịch bản và chạy hằng đêm trên staging/prod:
   - Σ`points_ledger.delta` = `points`;
   - `wallet_balance − debt` = Σnạp − Σtrừ + Σhoàn;
   - `spent` = Σ(amount+fee) của redemptions;
   - `issued_count` = số voucher;
   - `committed` = Σ `reserved_cost` của mã đang giữ + Σ(amount+fee) của redemptions chưa trừ;
   - `reserved` = Σ `reserved_cost` của mã đang giữ.
6. **Kịch bản biên bắt buộc:**
   - quán có 0 dòng chờ trừ (bắt lỗi `sum()` NULL [SQ1][SQ2]);
   - ví thiếu một nửa (P2);
   - đổi `amount` hoặc phí giữa lúc phát mã và lúc mở app;
   - 100 lần chọn hãng không mở app → ngân sách còn nguyên sau hạn giữ;
   - lượt trừ ví chết giữa chừng → lần sau trừ nốt;
   - xóa tài khoản không đổi số liệu tiền;
   - khách × mọi lệnh điểm/quà → lỗi `guest`.
7. **Lỗi giữa chừng:** ép CHECK ở câu cuối hỏng thì không có gì thay đổi, trên cả hai bộ chạy.
8. **Đối chiếu schema:** so `PRAGMA table_info` với registry TS.
9. **Cron:** gọi `createScheduledController`; trên máy thì gọi `/cdn-cgi/local/scheduled` [19].

---

## 5. Đăng nhập và phân quyền

### 5.1 Hiện trạng cần biết

**App**
- Phiên Supabase lưu ở AsyncStorage, không mã hóa (`apps/mobile/src/lib/api.tsx:101-103`). Chưa có `expo-secure-store`.
- **Khách đổi sang số điện thoại hiện làm mất dữ liệu khách:** `verifyOtp` đăng nhập thẳng, không gắn số vào phiên khách (`api.tsx:167-189`).

**Web**
- Đăng nhập bằng email + mật khẩu (`apps/web/src/app/dang-nhap/actions.ts:15-29`).
- `getSession` gán cứng `vanhanh@frego.vn` và lấy `members[0]` (`apps/web/src/lib/server/data.ts:99-106`).
- DEMO trên Worker dùng **chung một MemoryDb** và gọi `setUser` theo từng request (`data.ts:41-55`). Hai request chạy cùng lúc có thể lẫn người. Thiết kế mới truyền `actor` riêng cho từng lệnh.

**Lỗi sẵn có: chiếm trước tài khoản qua lời mời.** `handle_new_user` gắn `business_members` theo email trước khi email được xác nhận (`supabase/migrations/20261122000400_auth.sql:11-13`). Bản mới chỉ gắn **sau khi đã xác minh**.

### 5.2 Chọn cách làm: tự viết (khuyên)

| | Better Auth | Firebase Auth | Clerk | **Tự viết** |
|---|---|---|---|---|
| Workers + D1 | Có, truyền thẳng `env.DB`. CLI không chạm được D1 [BA-db] | Auth nằm ở Google | Dịch vụ ngoài | Có. Web Crypto đủ cho HMAC và `timingSafeEqual` [CF-crypto] |
| Khách → số điện thoại | Plugin ẩn danh tạo user mới rồi xóa user cũ **ngoài giao dịch**, lỗi chỉ ghi log [BA-anon][BA-src] | `linkWithCredential` (chưa kiểm lại) | Chưa kiểm | Giữ user id trong một batch |
| Bảo mật gần đây | Bản tin 11/2026 có 12 khuyến cáo, sửa ở 1.7.16: **Critical ở `@better-auth/expo`**, **High ở plugin số điện thoại** (số bị chiếm trước khi xác minh), race ở giới hạn lượt thử của plugin **Email OTP** [Vercel-BA] | Google vận hành | Clerk vận hành | Bề mặt nhỏ, có test |
| Thêm nhà cung cấp | Không | Có, trái lý do "gom một nhà cung cấp" | Có. Gói Hobby không có SMS [Clerk-price] | Không |
| Công | 1,5–2 tuần + theo dõi bản vá | ~1 tuần + vấn đề brandname | Loại | 2,5–3,5 tuần, gồm web, QT và DN 0 Đăng ký |

**Phương án lùi:** Better Auth ≥ 1.7.16, với các điều kiện:
- `ipAddressHeaders: ["cf-connecting-ip"]`;
- rate limit lưu ở `database` (mặc định là bộ nhớ) [BA-rate];
- tắt cookie cache (bản tin có lỗi phiên bị thu hồi vẫn dùng được khi bật cache [Vercel-BA]);
- nâng cấp khách bằng `updatePhoneNumber` để giữ id. Việc này có tắt `isAnonymous` không thì chưa kiểm.

### 5.3 Thiết kế

**Phiên**
- Token 32 byte ngẫu nhiên. D1 chỉ lưu `SHA-256(token)`.
- Bảng `sessions(token_hash PK, user_id, kind app|web|guest, created_at, last_seen_at, expires_at, revoked_at)`.
- Đổi token mới khi nâng cấp khách, đổi vai hoặc đổi số. Khóa hay xóa tài khoản thì xóa mọi phiên.
- Không dùng KV cho phiên, vì KV cần tới khoảng 60 giây mới đồng bộ [KV].
- Nhà mạng VN cấp lại số đã thu hồi cho người khác. Tài khoản không dùng quá N ngày thì đăng nhập lại phải xác nhận thêm (ví dụ tên hiển thị hoặc chuyến gần nhất). Đưa vào CF24.

**App**
- Token lưu ở `expo-secure-store` (`AFTER_FIRST_UNLOCK`, vì có task nền) [SecureStore], gửi bằng `Authorization: Bearer`. Không có cookie nên không có CSRF.
- `api.frego.vn` **không trả header CORS**, vì app gốc không cần và bản web của app chạy DEMO. SecureStore không chạy trên web.

**Web DN**
- Cookie `__Host-frego_s` (HttpOnly, Secure, SameSite=Lax) trên frego.vn/staging.frego.vn, do Server Action đặt.
- Action nào cũng tự kiểm quyền, vì action gọi được bằng POST trực tiếp [Next-sec].
- Đăng nhập bằng **mã 6 số gửi email**, hạn 10 phút:
  - tối đa 5 lần thử mỗi mã, đếm bằng UPDATE có điều kiện như OTP;
  - 3 mã mỗi email mỗi giờ, qua DO **`EmailGate`** theo HMAC của email;
  - form gửi mã có Turnstile.
- Dùng mã thay link, vì link mở từ app mail thường bật ra trình duyệt mặc định, không quay về trình duyệt Zalo/Facebook.
- **DN 0 Đăng ký** (`register_business` + mã email + chờ duyệt) nằm trong MC1b.
- Gửi mail qua Cloudflare Email Service. Gửi tới địa chỉ bất kỳ cần Workers Paid; gói Paid có 3.000 email/tháng, sau đó 0,35 USD cho mỗi 1.000 email; phải đưa domain gửi lên Email Service trước [CF-email][CF-email-price]. Trạng thái beta: chưa kiểm.
- Dùng chung `EmailSender` cho email nhắc nạp ví và báo duyệt (G19).
- Không lưu mật khẩu.

**QT và ranh giới tin cậy cho lệnh `admin.*`**
- Cloudflare Access gói Free (tối đa 50 người [CF-ZT]) bảo vệ `/quan-tri/*` trên frego.vn và toàn bộ `staging.frego.vn`.
- Access **không** đứng trước `api.*`. Yêu cầu gọi thẳng `api.frego.vn` hoặc qua service binding đều không đi qua Access.
- Vì vậy:
  1. frego-web chuyển nguyên header `Cf-Access-Jwt-Assertion` sang frego-api.
  2. **frego-api tự kiểm JWT** cho mọi lệnh `admin.*`: chữ ký theo `kid`, `aud` của ứng dụng Access của web, `iss`, `exp` [CF-Access]. Sau đó tra `admin_users(email, admin_role, active)`.
  3. frego-api **không bao giờ tin header danh tính tự đặt** (`X-Admin-Email`, `X-Actor`…).
  4. **Fail-closed**: thiếu bước nào cũng trả 403.
  5. Test: gọi `admin.*` thẳng vào `api.frego.vn` không có JWT, hoặc có JWT sai `aud`, thì nhận 403.
- Cách thêm (chưa kiểm): đưa `admin.*` vào một named entrypoint chỉ gọi được qua service binding. Tài liệu chưa nói rõ named entrypoint có `fetch` và có bị gọi từ tên miền công khai hay không [W-RPC], nên chỉ là lớp phụ, kiểm ở S‑C3.

**IP người dùng khi đi qua web**
- IP thật có tới được frego-api qua service binding hay không: **chưa kiểm**. Tài liệu header chỉ nói về subrequest cùng zone: `CF-Connecting-IP` lấy từ `x-real-ip`, mà Worker gọi có thể sửa giá trị này [CF-hdr].
- Thiết kế:
  - frego-web gửi `X-Frego-Client-IP` kèm HMAC (khóa `CLIENT_IP_HMAC_KEY` chung giữa hai Worker và mốc thời gian);
  - frego-api chỉ tin header này khi HMAC đúng, còn lại dùng `CF-Connecting-IP` của chính nó.
- Kiểm ở S‑C3.

**OTP SMS ở Việt Nam**
- Tin phải có brandname và **mẫu đăng ký trước**, không chứa URL hay số điện thoại. Qua Twilio mất khoảng 5 tuần. Sender chưa đăng ký bị chặn từ 25/08/2025 [Twilio-VN].
- Đăng ký brandname cần giấy đăng ký kinh doanh, và chủ sản phẩm là người làm (CF4).
- Frego **tự sinh và tự kiểm mã**. Nhà cung cấp chỉ chuyển tin, qua interface `SmsSender`: `EsmsSender`, `FakeSender`, có thể thêm `StringeeSender`.
- eSMS có API đa kênh `MultiChannelMessage`: gửi ZNS, lỗi thì tự chuyển SMS [eSMS-multi]. Stringee Verify có kênh sms/voice [Stringee]. **Giá cả hai: chưa kiểm.**
- Mã: 6 số, hạn 5 phút, tối đa 5 lần sai mỗi mã, 3 mã mỗi số mỗi giờ.
- **Đếm lượt sai một cách nguyên tử:** trước khi so mã, chạy `UPDATE otp_challenges SET attempts=attempts+1 WHERE id=? AND attempts<5 AND expires_at>?now AND consumed_at IS NULL`. Đây là câu ghi duy nhất (R4). `changes = 0` thì từ chối. Mã đúng thì đánh dấu `consumed_at` có điều kiện.
- **Không khóa cứng theo số** (nếu khóa cứng, ai cũng khóa được số của nạn nhân):
  - đếm sai theo cặp (số, thiết bị/IP), có lùi dần (backoff);
  - chỉ khóa cứng khi lỗi tới từ nhiều nguồn, kèm cảnh báo cho người vận hành.
- Lưu `HMAC-SHA256(OTP_PEPPER, challengeId‖phone‖code)` và so bằng `timingSafeEqual`.
- `send-otp` luôn trả cùng một phản hồi. Gửi tin trong `ctx.waitUntil`.

**Chặn SMS pumping (từ ngoài vào trong)**
1. Chỉ nhận số di động +84, kiểm ở máy chủ.
2. Binding Rate Limiting làm lớp chặn thô. Chu kỳ chỉ 10 hoặc 60 giây, con số là gần đúng theo từng điểm Cloudflare, và tài liệu không khuyên khóa theo IP [CF-RL].
3. DO **`PhoneGate`** theo `HMAC(phone)`: chờ 60 giây mới gửi lại, tối đa 5 tin/ngày. Storage của DO "transactional, strongly consistent" [CF-DO].
4. DO **`IpGate`** với mức nới (ví dụ 20 tin/giờ), vì mạng di động VN dùng chung IP (CGNAT).
5. DO **`SmsBudget`** cho toàn hệ thống: trần theo giờ và theo ngày. Vượt trần thì chỉ gửi ZNS hoặc chặn có thông báo, và cảnh báo người vận hành.
   - **Rủi ro chấp nhận:** kẻ xấu đốt hết ngân sách thì không ai đăng nhập được. App không có Turnstile, nên đường gọi API trực tiếp luôn mở. Kiểm toàn vẹn app (Play Integrity / App Attest) là CF42.
6. Turnstile chỉ bật ở web; bắt buộc gọi Siteverify [CF-TS-sv]. Trong app RN, Turnstile phải chạy qua WebView [CF-TS-mobile], nên **chưa làm ở v1**.
   - Turnstile trong trình duyệt Zalo/Facebook: chưa kiểm.
   - Mức siết áp cho **mọi** yêu cầu không có token, vì kẻ tấn công không bao giờ gửi token.
7. Staging dùng `FakeSender` với số thử khó đoán. Có test chặn deploy production nếu `SMS_PROVIDER=fake`.

**Khách → tài khoản có số điện thoại**
- `POST /v1/auth/guest` tạo user `is_guest=1` cùng profile, consents, prefs và phiên.
  - Giới hạn bằng `IpGate` cộng DO **`GuestGate`** với trần toàn hệ thống mỗi giờ.
- `POST /v1/auth/phone/verify` khi đang có phiên khách: chạy một batch gồm `UPDATE users SET phone=?, is_guest=0 WHERE id=? AND is_guest=1`, cập nhật profile, đổi phiên.
  - Cột `phone` có UNIQUE, nên hai người tranh một số thì một bên quay lui.
  - **User id giữ nguyên.**
- Số đã có tài khoản thì đăng nhập vào tài khoản đó. Dữ liệu khách xử lý theo CF21; khuyên chỉ gộp bảng nhẹ (favorite_places, saved_places, recent_searches).
- **Một hàm `isGuest` duy nhất ở máy chủ**, đọc DB, không tin cờ trong token. Hàm này thay cho ba cách đang dùng (`auth.users.is_anonymous`, `auth.jwt()`, `_is_guest`).
- Bảng lệnh khai `deny: ['guest']` cho:
  - ensure_welcome_voucher, mã `cp:`, mã giới thiệu, submit_shop_photo, tải ảnh check-in;
  - **phần cộng điểm của report_price** (theo CF40), **redeem_reward**, **record_receipt**.
- **Xóa rồi đăng ký lại cùng số:** dùng `phone_tombstones(hmac_phone, welcome_claimed_at, referral_used_at)`, chỉ giữ HMAC, không giữ số. Bảng này được kiểm trong batch của quà chào mừng và giới thiệu. Cần pháp chế duyệt (CF45).

### 5.4 Phân quyền thay RLS

**Phải chuyển:**
- 69 policy trên bảng và 9 policy storage;
- 6 grant cột (`rls.sql:175,180-181,185-186,192`, `paused_by.sql:7`, `web_fixes.sql:67`) và các revoke;
- 2 view giấu cột (mục 4.2);
- máy trạng thái chiến dịch `_campaign_guard` (`paused_by.sql:9-37`).

**`POLICY` + `ScopedDb`:**
- Mặc định chặn. Bảng không có mục thì mọi thao tác bị từ chối.
- Mỗi mục có `read: { rows, columns }` theo vai, và `ScopedDb` chỉ `SELECT` đúng các cột đó. Ví dụ với `businesses`:
  - khách vãng lai và người dùng chỉ đọc tên, vị trí, ngành, logo;
  - `wallet_balance`, `committed`, `debt`, `contact_phone`, `invoice_email`, `offer_code_prefix`, `auto_topup` chỉ owner/accountant đọc được;
  - staff không đọc được.
- `list/get` thêm điều kiện vào WHERE: `user_id = actor`, `business_id = activeBusinessId` và vai trong `memberships[business_id]`, tiền tố `scope` của stats.
- `insert/update` kiểm danh sách cột, `check`, chuyển trạng thái hợp lệ, và ép giá trị bằng `force`. Ví dụ: tạo chiến dịch thì ép các bộ đếm về 0, sửa luôn G17.
- Các bảng **`deny-all` cho mọi vai** trong `ScopedDb`: `sessions`, `otp_challenges`, `email_challenges`, `admin_users`, `command_log`, `_guard`, `job_runs`, `job_chunks`, `payos_events`, `phone_tombstones`, cột token của `gmail_connections`. Test "mọi bảng có policy" chấp nhận `deny-all`, để không ai thêm policy rộng chỉ cho test xanh.
- Ghi `'trusted'` chỉ đi qua `SystemDb`. Một test grep chặn import `SystemDb` ngoài `commands/**`.
- Ảnh R2 dùng cùng bảng chính sách. Khóa ảnh do máy chủ đặt bằng **id ngẫu nhiên, không chứa `userId`**, vì DN có thể thấy ảnh check-in và ảnh tại quán.

**Lỗi trong chính sách hiện tại, KHÔNG chép nguyên:**

| Lỗi | Hướng sửa |
|---|---|
| `is_admin` cho `ops` vượt mọi vai (`rls.sql:22`) | CF23 |
| Owner được ghi `submitted_at, reject_reason, approved_at` (`rls.sql:186`); ghi được `status 'active'` (`:131`) | Bỏ khỏi danh sách cột của owner |
| Máy khách tự ghi `audit_logs` (`rls.sql:163`) | Nhật ký chỉ do lệnh ghi |
| `actor()` gán `'ops'` khi vai rỗng (`packages/core/src/services/admin-ops.ts:734`) | Fail-closed |
| `campaigns_admin`, `places_admin`, `support_admin`, `businesses_admin` cho mọi admin | Ghi theo vai (G18) |
| `trips_self_read` cho cả support (`rls.sql:107`) | Support đọc chuyến qua lệnh có ghi audit |
| Owner chèn `user_id` tùy ý vào thành viên (`rls.sql:121-122`) | Chỉ thêm thành viên bằng lời mời email đã xác minh |
| `businesses_member_read` cho mọi thành viên đọc mọi cột | Theo bảng cột ở trên; staff không thấy ví hay hóa đơn |

**Vai doanh nghiệp.** `business_members.role` hiện có owner/accountant (`schema.sql:151`); thêm `staff` theo P10.

| Lệnh | owner | accountant | staff |
|---|---|---|---|
| Tổng quan, báo cáo (số tổng) | ✓ | ✓ | ✗ |
| Hồ sơ quán, chiến dịch, quảng cáo, thành viên | ✓ | ✗ | ✗ |
| Ví: xem, báo chuyển khoản, hóa đơn | ✓ | ✓ | ✗ |
| Kiểm và xác nhận mã quầy (G09-B) | ✓ | CF25 | ✓, giới hạn 10 lần/phút qua DO |

- Không bảng nào có `user_id` người nhận (trips, redemptions, user_vouchers, shop_offer_codes) có policy cho vai biz.
- Phiên DN giữ `activeBusinessId`, chọn từ danh sách thành viên, thay cho `members[0]`. Vai **không** lưu trong phiên.

**Quản trị.**
- `canAdmin(role, action)` theo `ADMIN_ROLE_SCOPE` (`admin-ops.ts:57-61`). Vai null, vai lạ hoặc `active=false` thì trả false.
- Mọi lệnh `admin.*` ghi `audit_logs`, với `actorRole` lấy từ DB. `RoleGate` ở UI chỉ là lớp phụ.

**Test sinh tự động:**
1. Ma trận kỳ vọng **viết tay** (`permissions.expected.ts`): bảng × vai × thao tác × **cột**. Không suy ra từ `POLICY`, để test không tự đúng theo chính nó.
2. Bộ dữ liệu cố định gồm:
   - 2 người dùng, 1 khách;
   - 2 quán, mỗi quán có owner/accountant/staff;
   - 1 người là owner quán A đồng thời là staff quán B;
   - 4 admin (ops/accounting/support/null) và 1 admin bị khóa.
3. Chạy trên memory và D1 local.
4. Test đầy đủ:
   - mọi `TableName` có policy (kể cả `deny-all`);
   - mọi lệnh có `roles` không rỗng;
   - mọi hàm export của services đã đăng ký hoặc ghi là `internal`/`client`.
5. **Riêng tư DN:** chạy mọi lệnh `biz.*`, quét đệ quy kết quả và khóa ảnh. Không được có `userId`, `user_id`, `phone`, `referee*` hay tên người nhận.
6. **Riêng tư người dùng:** quét kết quả `user.*`, không được có `wallet_balance`, `contact_*` hay `phone` của người khác.
7. Lệnh × vai nằm ngoài danh sách → 403.
8. Owner A / staff B gửi `campaignId` của B trong lúc đang chọn quán A → 403.
9. Thu hồi thành viên thì request kế tiếp trả 403.

### 5.5 Gọi dữ liệu, chế độ chạy và tương thích bản app cũ

- Không làm `createHttpDb` dạng CRUD qua mạng. Lý do: phải dựng lại quyền cho mọi `ListOptions` trên 37 bảng, và `planTrip` có khoảng 6 `await` nối tiếp (`user.ts:1140-1171`).
- **Chế độ chạy khai rõ, không suy từ việc thiếu cấu hình:**
  - Mobile dùng `EXPO_PUBLIC_FREGO_MODE=demo|api`; web dùng biến `FREGO_MODE` của Worker.
  - Máy dev không đặt gì thì là `demo`, nên DEMO vẫn chạy ngay như CLAUDE.md yêu cầu.
  - Bản production (profile EAS production; env production của `frego-web` sau M10) **bắt buộc** `api`. Thiếu URL hoặc binding thì build hoặc khởi động thất bại, không âm thầm rơi về DEMO.
- Gom 4 file web đang gọi thẳng `db.*` về service.
- Mọi đường dẫn có tiền tố `/v1`. Tên phương thức là API công khai: CI chụp `api-surface.json`, đổi tên hay xóa phải qua PR có ghi chú. Header `X-App-Version` quá cũ thì trả 426.
- Test kiểu: mọi phương thức `server` đều `async` và trả JSON được, theo danh sách ở mục 2.5.

---

## 6. Giai đoạn

Mỗi giai đoạn kết thúc khi các lệnh sau xanh trên CI: `pnpm test`, `pnpm typecheck`, `pnpm lint`, và `pnpm --filter api test` (từ MC1a). Sau đó cập nhật `docs/progress.md`. Phần UI giữ tiêu chí so ảnh với bảng V32 của khối cũ.

**Nguyên tắc memory-first:** mọi lệnh mới viết trên `commands` và chạy được ngay trong DEMO, nên UI không phải chờ D1. Bản memory của `mark_opened` và `record_trip` v2 được làm **ngay sau khung `commands`** (tuần đầu của MC1a), không chờ tới MC2.

### 6.1 Danh sách

| GĐ | Nội dung | Test | Xong khi (đo được) | Phụ thuộc | Ước lượng (tuần công) |
|---|---|---|---|---|---|
| **M0a** (sửa nhẹ) | Tài sản 3D đã chép (B11). Làm B1 git (nền main), `.gitattributes`, `.node-version`, mẫu PR mới, sửa `.gitignore` toàn repo, đổi số quyết định 0002 trùng | CI hiện có | CI xanh trên PR đầu tiên; `git status` sạch | B1 | 0,5 |
| **MC0** (mới) | 6 spike ở mục 7, trên tài nguyên `frego-spike-*` | Số đo ghi vào `docs/research/` | Có báo cáo đủ 6 spike; chủ sản phẩm quyết ở **cổng G‑C** | CF1–CF6, CF19 | 1,5–2 |
| **M1'** (thay M1, chỉ DEMO) | `ADMIN_PERMISSIONS` + `canAdmin` fail-closed, sửa `admin-ops.ts:734`, G16 trong memory, `WebSession.adminRole`, `actor` riêng cho từng request web. Bỏ khỏi kế hoạch: migration `trusted_fixes`, `_service_fee()` và `sql-parity.test.ts` (chưa tồn tại, không có gì để xóa) | Kế toán gọi `set_user_status` bị từ chối; B dùng `uv:` của A thì lỗi; vai null không thấy nút ghi; 2 request song song không lẫn người | Đủ test trên; 3 vai DEMO thấy đúng nút | CF39 | 0,5–1 |
| **M0b'** (thay M0b) | Sau G‑C: D1 `frego-staging`, R2 staging, `frego-api` env staging, `frego-web-staging`, custom domain, secrets, Access chặn `staging.frego.vn`, Workers Paid. CI thêm các job `worker`, `config`, `build` api, `deploy-staging`. EAS: fingerprint, channel, environment, `blockedPermissions`. **Nộp brandname SMS ngay tuần 1, không chờ G‑C** | `wrangler deploy --dry-run`; `/v1/health` trả 200; job `config` chặn được cron production giả | Merge main thì staging tự deploy; `api.staging.frego.vn/v1/health` xanh; dev build Android mở được | G‑C, CF7, CF8, CF16 | 1–1,5 |
| **MC1a** (mới) | Tuần đầu: **khung `commands` + 2 bộ chạy (quyết định 0007)**, rồi bản memory của `mark_opened`/`record_trip` v2 (giao cho B dùng). Sau đó: baseline SQLite (gộp 14 migration, không CASCADE trên bảng tiền), seed SQLite, registry ràng buộc, `createD1Db`, `POLICY` (dòng + cột) + `ScopedDb` + `SystemDb`, khung `apps/api` (router thuần `fetch`, lỗi, allowlist), `src/remote` (client Proxy), `FREGO_MODE`, đổi `api.tsx`/`data.ts` sang chế độ `api`, ma trận vai. Phần lớn chạy trên workerd local, **chỉ phụ thuộc G‑C**; tiêu chí gọi staging là bước cuối | Ma trận vai (gồm cột) trên memory và D1; test đầy đủ policy; đối chiếu schema; quét riêng tư DN và người dùng | **0 ô sai** trong ma trận; services chạy cùng bộ test trên memory và D1 local; cuối giai đoạn: app preview gọi staging đọc được dữ liệu seed | G‑C (staging cho tiêu chí cuối: M0b') | 3,5–4,5 |
| **MC1b** (mới) | Đăng nhập: `PhoneGate`/`IpGate`/`EmailGate`/`GuestGate`/`SmsBudget`, phiên, khách, nâng cấp giữ id, thu hồi phiên, `EsmsSender`/`FakeSender`, mã email DN, **DN 0 Đăng ký**, lời mời gắn sau khi xác minh, JWT Access kiểm tại frego-api + `admin_users`, IP có HMAC, SecureStore trong app. Màn OTP, màn khách → số và màn đăng nhập DN giao B | Dò OTP và mã email: chặn đúng ngưỡng, gửi song song không vượt 5 lần thử; 2 người tranh 1 số thì chỉ 1 thắng; khách nâng cấp giữ voucher/chuyến; khách × lệnh điểm/quà → `guest`; phiên bị thu hồi trả 401 ngay; vai QT null → 403; `admin.*` gọi thẳng `api.frego.vn` → 403 | 5 luồng (OTP, khách, khách → số, đăng xuất, hết hạn) chạy trên dev build Android và web staging; web DN đăng nhập được **trong trình duyệt Zalo và Facebook trên máy thật** | MC1a, CF18–CF22 | 2,5–3,5 |
| **MC1c** (mới) | R2: `createR2FileStore`, `PUT /v1/uploads/*` (kiểm phiên, loại file, magic bytes, kích thước khi đọc stream, khóa ngẫu nhiên do máy chủ đặt), `GET /v1/files/*` HMAC hạn 1 giờ, `img.frego.vn` cho bucket công khai (chưa kiểm) | Khách tải ảnh bị chặn; người khác đọc ảnh riêng bị 403; file quá 2 MB bị chặn; khóa ảnh không có `userId` | Ảnh 5 MB lên dưới 5 giây trên 4G; ảnh riêng chỉ đọc qua URL ký | MC1a | 0,5 (giao B) |
| **MC1d** (mới) | Tách hàm chạy ở máy và ở máy chủ (mục 2.5): danh sách khoảng 133 phương thức; `planTrip` nhận tuyến từ app; explore giữ store trên máy | Test "phương thức `server` trả JSON được" theo danh sách; So giá chạy ở chế độ `api` với router trên app | Mọi màn của app chạy ở chế độ `api` trên staging | MC1a | 1–2 (một nửa giao B) |
| **MC2** (mới) | Chuyển 28 RPC và các hàm cộng điểm nội bộ thành `commands`. Ước lượng: 9 lệnh C + review_shop_photo khoảng 1 ngày/lệnh; phần giới thiệu 3–4 ngày; lệnh B khoảng 2 giờ/lệnh. Chuyển 58 chỗ ghi thẳng vào bảng tiền; `requestId` cho lệnh C; `config_version` + guard giả định; `points_day`; nạp tiền một chuyển trạng thái + `receivedAmount`; chuyển 124 phép kiểm SQL | Kịch bản chung trên 2 bộ chạy; test đồng thời (mục 4.5); bất biến kế toán; lỗi giữa chừng; kịch bản biên | 124 phép kiểm có mã T001–T124 xanh; test đồng thời 0 vi phạm bất biến trên D1 local **và** staging | MC1a | 4,5–6 (lệnh nhóm B có thể giao B) |
| **MC3** (mới, vận hành) | Khung cron + `job_runs` (lease)/`job_chunks`, gửi tin 5 phút (tối đa một lần), `release_expired_reservations`, `refresh_stats` (P12) chia khúc, payOS trên `frego-api` + đối soát chủ động, 4 cảnh báo, Workflow export ra R2, nhật ký tiền ngoài D1 mỗi giờ, diễn tập khôi phục có phát lại | 2 webhook giống nhau → cộng 1 lần; `data.code` vắng → không cộng; sai tiền → không cộng; D1 lỗi → 500; cron chạy 2 lần → không trùng; cron chết giữa chừng → lần sau trừ nốt | Cron chạy 3/3 đêm trên staging; diễn tập khôi phục + phát lại thành công, có ghi thời gian | MC2 | 1,5–2 (payOS, cảnh báo, export giao B) |
| **M2** (giữ) | Bộ thành phần v3.2, chỉ UI và DEMO | Như khối cũ | Như khối cũ | — | 2–3 (B) |
| **M3** (sửa) | Logic tiền giữ nguyên (P1–P4, P16, P20, P21). Viết `mark_opened`, `record_trip` v2 (giữ suất có hạn), `deduct_wallet_daily`, `release_expired_reservations`, hoàn tiền thành `commands`. Bản memory đã có từ MC1a. Phần web DN 2/3/5/6 và QT 7 giữ như cũ | Toàn bộ test M3 của khối cũ, cộng: chạy song song với cap; `amount` giả không có tác dụng; chọn hãng rồi quay lại thì không bị tính phí; hết hạn giữ thì trả suất | Như khối cũ, cộng 0 vi phạm bất biến trên D1 | Bản memory: MC1a. Bản D1: MC2. P1–P4, P16, CF26 | 1,5–2 |
| **M7** (sửa nhẹ) | `provider_promos` trong D1 + policy + lệnh | Ưu đãi hết hạn không hiện | Như cũ | M3 | 0,5 (giao B) |
| **M4** (giữ) | Đợt 1–2 (0a–0e, chọn chuyến) **làm trên DEMO** (OTP bất kỳ 6 số). Nối đăng nhập thật là một PR nhỏ sau MC1b. Đợt 3–5 chỉ cần bản memory của `markOpened`/`record_trip` mới, **không cần D1** | Như khối cũ | Như khối cũ | M2; đợt 3 sau MC1a (memory), M7 | 3–4 (B) |
| **M5-UI** (tách) | UI giữ nguyên như khối cũ, chạy trên DEMO | Test M5 cũ | Như cũ | M1' | 3 (B) |
| **M5-backend** (tách) | `data.ts`/`proxy.ts` bỏ `@supabase/ssr`, đọc phiên từ `frego-api`. `admin_ops` (G03, G05, G11, G14, G21) thành `commands`. Phần còn lại của M5 cũ (G10, G15, G20) giữ nguyên. Lớp quyền chặn support đọc `trips` | Ma trận QT 4 vai × mọi lệnh `admin.*` | Như cũ | MC1a, MC1b, M3 | 0,5–1 |
| **M6** (sửa) | `shop_offer_codes` + lệnh. Đếm lượt thử bằng DO hoặc D1, **không** dùng binding Rate Limiting [CF-RL]. UI DN 8, QT 2, Ví › Tại quán như M6 cũ | Test M6 cũ; kết quả không bao giờ có `userId` | Như cũ | M3, CF25 | 1,5–2,5 (backend khoảng 1, UI giao B) |
| **M8** (sửa nhẹ) | Viết lại `import-osm-pois.mjs` cho D1. Theo dõi dung lượng DB | Như cũ | Như cũ | M2, M3 | +3 (B) |
| **M9** (có điều kiện) | Bảng meetups, push_tokens trong D1 + policy. Cron nhắc hết hạn trước 3 ngày qua Expo Push (P19; `apps/mobile/src/lib/push.tsx` đang ghi "expo-notifications + Supabase") | Như cũ | Như cũ | Chốt P5, P19 | +3 |
| **M10** (sửa) | Xem chi tiết bên dưới | Diễn tập khôi phục + phát lại trên prod trước khi mở | frego.vn rời DEMO sau khi đủ checklist `docs/phat-hanh.md` | Tất cả | 1,5–2 |
| **MC4** (mới, cuối) | Gỡ Supabase: tag `supabase-final`, rồi PR xóa `supabase/`, `packages/core/src/supabase`, `@supabase/*`, job `db` CI. **Chỉ làm khi được duyệt** | typecheck sau khi gỡ | CI xanh, không còn Supabase | MC2 + 2 tuần staging xanh, CF17 | 0,5 |

**M10 gồm:**
- pháp lý nơi lưu dữ liệu;
- tài khoản Cloudflare riêng cho production (CF16b);
- tạo D1 prod và apply (**hỏi trước**), ghi bookmark Time Travel;
- export hằng ngày và nhật ký tiền ngoài D1;
- OTP thật;
- bật cron prod (**hỏi**);
- rà bảo mật đăng nhập;
- frego.vn thêm binding API và `FREGO_MODE=api` (**hỏi**);
- **chủ sản phẩm đổi URL webhook trên dashboard payOS** từ `frego.vn/api/payos/webhook` sang `api.frego.vn/v1/webhooks/payos`;
- chính sách xóa dữ liệu (P13/G23) ghi hạn tồn tại trong Time Travel (30 ngày) và trong bản export;
- hạ tầng ra mắt như khối cũ.

### 6.2 Thứ tự cho 2 người

Luồng A là backend. Luồng B là mobile và UI web.

| Tuần | Luồng A | Luồng B |
|---|---|---|
| 1–3 | MC0 + M1'. **Chủ sản phẩm nộp brandname SMS tuần 1.** Cổng G‑C cuối tuần 3 | M0a phần còn lại, M2 |
| 4 | Tuần đầu MC1a (khung `commands`, bản memory `mark_opened`/`record_trip` v2) song song với M0b' | Xong M2; M4 đợt 1–2 trên DEMO |
| 5–8 | MC1a phần còn lại, rồi MC1b (phần máy chủ) | MC1c; M4 đợt 3 trên memory; màn OTP, khách → số, đăng nhập DN; M5-UI bắt đầu |
| 9–15 | MC1d (phần máy chủ), MC2, M3 bản D1 | MC1d (phần app); M5-UI; M7; lệnh nhóm B của MC2 (nếu giao); payOS, cảnh báo, export của MC3 |
| 16–22 | MC3 phần còn lại; M5-backend, M6 backend; M10 backend | M4 đợt 4–5; M6 UI; nối app và web với staging |
| Sau | MC4 (khi được duyệt) | M8 (và M9 nếu chốt) |

**Cách rút ngắn đã tính sẵn trong bảng:**
- giao B các phần MC1c, M7, payOS/cảnh báo/export, màn đăng nhập, phần app của MC1d;
- MC1a chỉ phụ thuộc G‑C, không chờ M0b';
- bản memory của lệnh tiền làm trong tuần đầu MC1a.

**Muốn rút thêm:** giao B lệnh nhóm B của MC2, được khoảng 1–1,5 tuần trên đường găng.

### 6.3 Ước lượng lại (cộng từ bảng 6.1)

| Nhóm | Hạng mục | Tuần công |
|---|---|---|
| Phần dành cho C | MC0 1,5–2 · MC1a 3,5–4,5 · MC1b 2,5–3,5 · MC1c 0,5 · MC1d 1–2 · MC2 4,5–6 · MC3 1,5–2 · MC4 0,5 | **15,5–21** |
| Phần giữ từ kế hoạch cũ (đã ước lại) | M0a 0,5 · M1' 0,5–1 · M0b' 1–1,5 · M2 2–3 · M3 1,5–2 · M7 0,5 · M4 3–4 · M5-UI 3 · M5-backend 0,5–1 · M6 1,5–2,5 | **14–19** |
| Ra mắt | M10 | **1,5–2** |
| **Tổng** | | **31–42** (chưa gồm M8, M9) |

**So với bản Supabase:**
- M0a–M7 của bản Supabase là 14–16 tuần công (`docs/plan.md:215`).
- Cùng phạm vi đó (bỏ M10), bản C là 29,5–40.
- Chênh lệch khoảng **15,5–24 tuần công**: cận dưới 29,5 − 14, cận trên 40 − 16.
- So với con số 9–13 tuần đã báo, cao hơn vì con số đó (`so-sanh-db-cloudflare-supabase.md:100-107`) không gồm:
  - spike;
  - MC1d;
  - khung lệnh, test đồng thời và các lỗ hổng do phản biện tìm ra (khoảng 2–3 tuần; khoảng 1 tuần trong đó là lỗi có sẵn, bản Supabase cũng phải sửa);
  - vận hành (cron, sao lưu, đối soát).

**Tuần lịch:**
- **Luồng A (đường găng):** MC0 1,5–2 + M1' 0,5–1 + M0b' 1–1,5 + MC1a 3,5–4,5 + MC1b máy chủ 2–2,5 + MC1d máy chủ 0,5–1 + MC2 4,5–6 + MC3 phần A 1–1,5 + M3 1,5–2 + M5-backend 0,5–1 + M6 backend 1 + M10 1,5–2 + MC4 0,5 = 19,5–26,5 tuần công. Cộng 15% chờ duyệt, ra khoảng **22,5–30,5 tuần lịch**.
- **Luồng B:** khoảng 13–17 tuần công, nên còn dư sức để nhận thêm việc.
- **Kết luận:** 2 người mất khoảng **23–31 tuần lịch**, so với 9–11 tuần lịch của bản Supabase. v3.2 dời khoảng **3–5 tháng**. Cận dưới chỉ đạt khi giao B lệnh nhóm B của MC2.
- Làm 1 người: khoảng 36–48 tuần lịch.
- M8 cộng khoảng +0–1 tuần lịch (B làm song song). M9 cộng +1–2.
- Xét lại ước lượng sau MC1a.

---

## 7. Spike trước khi cam kết (MC0, khoảng 2 tuần)

**Điều kiện chung:**
- Cần quyền tạo D1, Worker, R2 tên `frego-spike-*` và cài thư viện **trong thư mục spike riêng** (CF2).
- Xóa tài nguyên sau khi xong, và việc xóa cũng phải hỏi trước.
- Không chạy gì trên staging, vì staging chỉ có sau G‑C.

| # | Spike | Cách làm | Đạt khi | Không đạt thì lùi |
|---|---|---|---|---|
| **S‑C1** (1 ngày) | Độ trễ TP.HCM → D1 và → DO | Worker đo, mở bằng điện thoại 4G Viettel/Vina/Mobi và wifi FPT/VNPT. 200 lượt đọc + 200 lượt ghi, lấy p50/p95. **Đo riêng ba đoạn:** (a) điện thoại → Worker; (b) Worker → D1 (`sql_duration_ms`, RTT, colo, `served_by_region` [3]); (c) So giá trọn gói **khi tắt router và geocoder**, để Valhalla/Goong không làm D1 trượt oan. Bốn cấu hình: không placement / Smart Placement / Placement Hint `region` (dạng `aws:<vùng>`, chọn vùng gần primary) [W3] / bản sao đọc (chỉ để đo, không bật ở staging) [7]. Smart Placement có tính lời gọi D1 không: chưa kiểm. Mốc so sánh: nếu đã có project Supabase thử nghiệm ở Singapore thì đo cùng kịch bản; không có thì bỏ, không tạo mới khi chưa hỏi | Đọc p95 ≤ 250 ms, ghi p95 ≤ 400 ms, So giá (c) p95 ≤ 1 s trên cả 3 nhà mạng (CF5) | D1 trượt mà DO `apac-se` [14] đạt → kho DO, vẫn một kho. Cả hai trượt → về A hoặc D |
| **S‑C2** (0,5 ngày) | Primary D1 thật sự ở đâu | Suy RTT bằng tổng thời gian trừ `sql_duration_ms` (cách suy này chưa kiểm). Tạo 2–3 DB `apac` xem có ổn định không | RTT từ colo VN tới primary p50 ≤ 50 ms | Primary rơi xa (ví dụ Tokyo, Úc) → **lý do đổi sang kho DO `apac-se`**, vì DO có gợi ý `apac-ne`/`apac-se` còn D1 chỉ có `apac` [6][14]. Gợi ý vùng D1 có đổi được sau khi tạo không: tài liệu chỉ nói đặt "khi tạo", **chưa kiểm**. Pháp chế cần tên nước → CF1 |
| **S‑C3** (2–3 ngày) | Đăng nhập tự viết trên Expo SDK 58 + web | Nguyên mẫu chạy trên **Expo Go** (dev build chỉ có ở M0b'). Expo Go SDK 58 có sẵn `expo-secure-store` hay không: chưa kiểm. Gồm: OTP với `FakeSender`; khách; nâng cấp giữ id; SecureStore (cần CF19); cookie `__Host-` trong trình duyệt Zalo/Facebook; mã email qua Email Service (phải đưa domain lên trước); JWT Access **kiểm tại frego-api**; gọi `admin.*` thẳng vào api → 403; **IP người dùng qua service binding** và header IP có HMAC; named entrypoint cho `admin.*` có gọi được từ tên miền công khai không | Đủ 5 luồng trên Expo Go và web; cookie sống qua lần mở lại trong Zalo/Facebook; CPU mỗi request trong giới hạn; các kiểm tra ranh giới tin cậy đều đạt | Better Auth ≥ 1.7.16 (phương án lùi, mục 5.2). DN không gửi được email → OTP SMS cho DN |
| **S‑C4** (3 ngày) | Tiền dưới tải và ngữ nghĩa D1 | Viết `mark_opened`, `deduct_wallet`, `redeem_reward`, `report_price` theo mẫu `_guard`. Kiểm trên D1 remote `frego-spike-*`: CHECK của `_guard` quay lui cả batch; định dạng lỗi; `changes()` trong batch; `RAISE(ABORT)` trong trigger; `RETURNING` trong batch; UPSERT có WHERE; REGEXP; tên migration timestamp; kịch bản `sum()` NULL; **dựng lại `profiles` rồi đếm `trips`**; hai đường khớp nạp tiền song song; `report_price` song song. Chạy 200 yêu cầu đồng thời × 10 lượt; so với DO `transactionSync()` [11] | 0 vi phạm bất biến; p95 ≤ 500 ms ở 50 rps; gửi lại `requestId` không ghi thêm | D1 trượt mà DO đạt → kho DO (không tách hai kho). Cả hai trượt → về A/D |
| **S‑C5** (1 ngày, kéo dài 3 đêm) | Cron và sao lưu | `frego-api` spike có `scheduled` chạy thật 3 đêm, gọi tay `/cdn-cgi/local/scheduled` [19]. Thử giết lượt chạy giữa chừng rồi cho chạy lại (lease). Workflow export khoảng 1 GB dữ liệu giả ra R2 [10]; đo thời gian chạy và thời gian DB bị chặn [9] | Cron 3/3 đêm, `job_runs` ghi đúng, chạy lại trừ nốt; export xong trong 15 phút, DB bị chặn dưới 1 phút | Export chậm → giảm dữ liệu trong DB (đưa sang R2 sớm hơn), dời giờ export |
| **S‑C6** (0,5 ngày) | Tải ảnh R2 từ app | Upload qua Worker (binding R2). Presigned URL cần khóa S3 và thư viện ký, không dùng được với tên miền riêng, không giới hạn được kích thước [R1] | Ảnh 5 MB lên dưới 5 giây trên 4G (Android/iOS/web) | Không cần lùi: chọn upload qua Worker |

`json_each` và việc D1 từ chối `SAVEPOINT` đã kiểm trên tài liệu [4][D1-JSON], nên không cần spike.

**Cổng G‑C** (cuối tuần 3):
- Đạt S‑C1, S‑C2, S‑C3 và S‑C4 → làm tiếp C.
- Pháp chế chưa trả lời tới G‑C → vẫn làm tiếp C, nhưng hạn chót trả lời là **trước MC2**, và chủ sản phẩm ký chấp nhận rủi ro.
- Pháp chế buộc lưu trong nước, hoặc spike trượt mà không có đường lùi DO → chủ sản phẩm chọn lại A hoặc D.

M2, M4 đợt 1–2 và M1' vẫn chạy trong thời gian này, vì không phụ thuộc backend (CF6, CF39).

---

## 8. Rủi ro

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| **Pháp lý nơi đặt dữ liệu.** D1 chỉ gợi ý được `apac`; jurisdiction chỉ có eu/us/fedramp [6]. DO chỉ là best-effort [14]. Bản sao đọc nằm ở mọi vùng. Luật 91/2025/QH15 có hiệu lực 01/01/2026, chuyển dữ liệu ra nước ngoài phải lập hồ sơ. Nguồn thứ cấp nói hạn 60 ngày, phạt tới 5% doanh thu [Law]; **chưa kiểm văn bản gốc và Nghị định 356/2025** | **Cao** | Hỏi pháp chế **trước MC1a** (CF1), hạn chót trước MC2. Tắt bản sao đọc. Giảm dữ liệu (P21, hạn lưu 12 tháng). Ghi log `served_by_region`. Hồ sơ nêu cả bản export R2 và Time Travel. Nếu luật buộc lưu trong nước thì cả A lẫn C đều không đạt |
| "Tốc độ tại VN" chưa chắc đạt: Cloudflare có điểm ở Hà Nội, TP.HCM, Đà Nẵng [CF-net], nhưng mọi lệnh ghi đều đi về primary | **Cao** | S‑C1, S‑C2 trước khi cam kết; đo từng đoạn. Gộp lượt gọi (services chạy cạnh D1) |
| **Lỗi tiền:** đọc rồi ghi ngoài batch; `sum()` NULL; ví thiếu chạm CHECK; cron chết giữa chừng; phí hay giá đổi giữa lúc phát và lúc dùng; giữ suất quá lâu | **Cao** | Chỉ `commands` ghi bảng tiền. Delta + CHECK + `_guard` + `config_version` + `requestId`. Giá trị lưu lúc phát mã; giữ suất có hạn. `job_runs` có lease, lần sau trừ bù. Bất biến kiểm hằng đêm. Kịch bản biên bắt buộc. Test đồng thời là điều kiện xong MC2/M3 |
| **Mất dữ liệu tiền do CASCADE khi dựng lại bảng cha** [5][SQ3] | **Cao** | Không CASCADE trên bảng tiền và sổ; CI chặn `DROP TABLE` bảng cha; thử trên bản sao và đếm dòng con |
| **Sót kiểm quyền khi mất RLS** (lọc dòng mà quên lọc cột; vai DN lẫn giữa các quán) | **Cao** | `POLICY` mặc định chặn, có cột đọc; `memberships` đọc lại mỗi request; test "mọi bảng có policy"; ma trận viết tay có cột; quét riêng tư DN và người dùng. Lớp quyền chạy cả ở DEMO nên lỗi lộ sớm |
| **Vượt Access cho lệnh quản trị** (gọi thẳng `api.frego.vn`) | **Cao** | frego-api tự kiểm JWT Access; không tin header danh tính; test 403 |
| **Tự làm đăng nhập:** SMS pumping, dò OTP/mã email, nối khách, khóa số người khác, phiên quản trị | **Cao** | Đếm lượt thử nguyên tử; backoff thay vì khóa cứng; các DO chặn; trần ngân sách SMS có ngắt tự động; Access cho QT; rà bảo mật trước M10 |
| Khách ẩn danh hàng loạt "cày" điểm rồi đổi quà | **Cao** | `deny: guest` cho lệnh điểm và quà (CF40); `GuestGate`; trần điểm theo ngày trong batch |
| Khớp nạp tiền theo số doanh nghiệp tự khai; khớp tay và webhook cùng lúc | **Cao** | `receivedAmount` + mã ngân hàng (CF41); một chuyển trạng thái chung |
| Khôi phục Time Travel xóa giao dịch thật đến sau mốc [8] | Trung bình–cao | Nhật ký tiền ngoài D1 mỗi giờ; quy trình khôi phục có bước phát lại và đối soát với sao kê payOS; diễn tập hằng tháng |
| Cron production chạy sớm do kế thừa cấu hình [W-cfg] | Trung bình–cao | `env.production` ghi `crons: []` tới M10; job CI `config` |
| Production rơi về DEMO khi thiếu cấu hình | Trung bình–cao | `FREGO_MODE` khai rõ; bản production thiếu API thì build hoặc khởi động thất bại; frego-web không giữ `PAYOS_*` |
| Brandname SMS mất khoảng 5 tuần [Twilio-VN] | Trung bình | Chủ sản phẩm nộp ngay tuần 1 (cần giấy đăng ký kinh doanh). Staging dùng `FakeSender` |
| Ngân sách SMS bị đốt hết, chặn mọi người đăng nhập | Trung bình | Rủi ro chấp nhận, có cảnh báo; ZNS dự phòng; CF42 |
| Khóa nhà cung cấp (D1/DO là công nghệ riêng) | Trung bình–cao | `Db` và `commands` tách nghiệp vụ khỏi kho; SQL thuần; export hằng ngày ra R2; cân nhắc một bản ngoài Cloudflare (hỏi) |
| Trần D1: 10 GB, 30 giây cho mỗi truy vấn hoặc batch, 100 tham số [1] | Trung bình | Cảnh báo ở 6 GB, đưa dần sang R2, chia khúc, `json_each` cho danh sách dài |
| DEMO (memory) chạy khác D1 (thứ tự, so chữ, bỏ dấu, kiểu boolean) | Trung bình | Một bộ kịch bản chạy trên cả hai bộ chạy; cột tìm kiếm đã bỏ dấu tính bằng TS; đổi kiểu theo registry |
| Cloudflare Email Service (trạng thái beta chưa kiểm) | Trung bình | Lùi về OTP SMS cho DN |
| Token CI đụng được production (GitHub Free, quyền cấp tài khoản) | Trung bình | CI ghi cứng `--env staging`, chặn tên `frego-prod`; tách tài khoản production ở M10 (CF16b) |
| Staging công khai (`api.staging`, `FakeSender`) | Thấp–trung bình | Chỉ dùng dữ liệu seed, không bao giờ nhận bản sao từ production (ghi vào 0004) |
| Ước lượng vượt con số đã báo (đã vượt: 3–5 tháng thay vì 2–3) | Trung bình | Cổng G‑C; giao việc cho B; xét lại sau MC1a |

---

## 9. Bản nháp sửa CLAUDE.md và quyết định mới (đề xuất, chờ duyệt; agent không tự sửa)

**Miễn trừ tạm thời, cần duyệt ngay tuần này (CF39).** Ghi thành một dòng trong `docs/progress.md` hoặc CLAUDE.md:
> Từ 05/12/2026 tới khi duyệt bản sửa CLAUDE.md (sau cổng G‑C): lệnh tin cậy mới hoặc sửa chỉ cần viết trên `packages/core/src/commands` (chạy trong DEMO). Không cần sửa SQL trong `supabase/migrations`.

Không có miễn trừ này thì M1' và bản memory của M3 phải chờ.

**"Cấu trúc"**: thay `supabase/: migration, RLS, seed` bằng
> `apps/api`: Worker API (đăng nhập, RPC có allowlist theo vai, commands, cron, R2, DO chặn OTP) · `apps/api/migrations`: migration D1 (SQLite).

**"Dữ liệu"**:
> Màn hình gọi services trong packages/core trên interface `Db`. Services chạy ở máy chủ (`apps/api`) trên `createD1Db`, sau lớp quyền `packages/core/src/policy` (`POLICY` lọc dòng và cột, `ScopedDb`). App và web gọi qua client RPC trong `packages/core/src/remote`; web gọi `apps/api` qua service binding. Hàm cần thiết bị (tìm đường, tìm địa chỉ, vị trí) ở lại app. Chế độ chạy khai bằng `FREGO_MODE` (`demo` mặc định trên máy dev → `createMemoryDb`, cùng services, cùng commands); bản production bắt buộc `api`.

**"Lệnh tin cậy"**:
> Lệnh tin cậy (cộng/trừ điểm, phát mã, giữ ngân sách, tính phí, trừ ví, khớp tiền) viết **một lần** trong `packages/core/src/commands`, chạy trên MemoryExecutor (DEMO) và D1Executor (một `batch()`). Mỗi lệnh phải:
> - kiểm quyền ở đầu;
> - cộng/trừ số dư theo delta, có CHECK;
> - đưa mọi giả định đọc trước vào guard trong batch;
> - có `requestId` chống gửi trùng (gắn với người gọi);
> - ghi audit ở máy chủ;
> - có test trên cả hai bộ chạy và test đồng thời.
>
> Bảng tiền và điểm chỉ ghi qua `commands`. Bảng tiền và sổ không dùng ON DELETE CASCADE.

**"Mọi bảng Supabase bật RLS"**:
> Mọi bảng phải có mục trong `packages/core/src/policy` (kể cả `deny-all`). Mặc định là từ chối; thiếu mục thì test đỏ. Vai:
> - người dùng chỉ thấy dữ liệu của mình; khách không nhận quà hay điểm;
> - doanh nghiệp (owner/accountant/staff của `business_members`, kiểm theo từng quán ở mỗi request) chỉ thấy số tổng, và API không bao giờ trả `user_id` hay số điện thoại người nhận mã;
> - quản trị có `admin_role` ops/accounting/support, xác thực bằng JWT Access kiểm tại `apps/api`; vai rỗng hoặc lạ thì không có quyền.

**"Lệnh"**:
> Thêm `pnpm dev:api`, `pnpm --filter api test` (D1 local trên workerd). Bỏ `pnpm db:test` sau MC4.

**"Không chạy migration trên production khi chưa hỏi"**:
> Không chạy khi chưa hỏi:
> - `wrangler d1 migrations apply --remote --env production`;
> - `wrangler d1 execute --remote` trên production;
> - `wrangler d1 time-travel restore`;
> - `wrangler deploy --env production`;
> - đổi binding, secret hoặc cron của production;
> - bật D1 read replication;
> - thêm binding API hoặc `FREGO_MODE=api` cho frego.vn.
>
> Trước mỗi migration production phải ghi bookmark Time Travel. Không `DROP TABLE` bảng cha khi chưa thử trên bản sao. Không commit `.dev.vars`.

**Thêm một dòng**:
> Cron và webhook chỉ gọi lệnh tin cậy, phải chống trùng và chạy lại được, và phải ghi `job_runs`.

**docs/decisions**
- Đổi `0002-web-cloudflare.md` thành `0003` (theo M0a; đổi tên file cần duyệt).
- `0004-moi-truong-build.md`: DEMO / local workerd / staging D1+R2 / production; danh sách secret; Access chỉ đặt trước `staging.frego.vn` và `/quan-tri`; `api.staging` công khai và chỉ chứa dữ liệu seed; quy tắc token CI; tài khoản riêng cho production.
- `0005-thuan-cloudflare.md`: B4 = C. Ghi lý do của chủ sản phẩm, hệ quả (dời 3–5 tháng), đường lui A/D theo cổng G‑C. Ghi rõ là thay phần "Phân quyền ở Postgres và Supabase" của 0001.
- `0006-dang-nhap.md`: tự viết; OTP; khách; DN email; ranh giới tin cậy QT (JWT kiểm tại frego-api); IP có HMAC; chặn pumping.
- `0007-lop-quyen-va-lenh-tin-cay.md`: `POLICY` (dòng + cột) / `ScopedDb` / `SystemDb`; `commands` và hai bộ chạy; `_guard`; `config_version`; `requestId`; không CASCADE trên bảng tiền; test đồng thời.
- Sửa đầu file 0001 và `0002-che-do-demo.md` (điều kiện DEMO thành `FREGO_MODE`): cần duyệt.

---

## 10. Câu cần chủ sản phẩm chốt

### Đã chốt (05/12/2026)
- **Hướng đi:** giữ C, nhưng chạy spike trước. Chủ sản phẩm đã biết v3.2 dời 3–5 tháng. Chỉ cam kết khi qua cổng G‑C.
- **CF2:** cho tạo tài nguyên `frego-spike-*` (D1, Worker, R2) và cài thư viện trong thư mục spike riêng. Xóa tài nguyên sau spike thì vẫn hỏi trước.
- **CF3:** dùng Workers Paid. Chủ sản phẩm tự nâng gói.
- **CF19:** thêm `expo-secure-store`, cài bằng `npx expo install` khi bắt đầu S‑C3.
- **CF39: KHÔNG miễn trừ.** Giữ quy tắc "sửa lệnh tin cậy thì sửa cả `memory.ts` lẫn SQL" cho tới khi duyệt bản sửa CLAUDE.md, tức sau cổng G‑C. Hệ quả:
  - M1' và bản memory của M3 phải chờ G‑C;
  - nếu làm trước G‑C thì phải sửa cả SQL Supabase.
  - Trong 3 tuần spike, luồng UI chỉ làm M0a, M2, M4 đợt 1–2.

### Các câu cũ thay đổi
- **Bỏ:** B4 cũ (gói Supabase), B9 (Postgres trên máy), phần pg_cron của P3.
- **B5 giữ ý**, chỉ đổi điều kiện DEMO thành `FREGO_MODE`.
- **B3:** không còn GitHub Environments (CF16).
- **Chỉ sửa chữ, không đổi ý:**
  - P16, P20 ("SQL + memory.ts" → "commands");
  - L7 ("bảng Supabase" → "bảng D1");
  - P12 ("RPC" → "lệnh/cron chia khúc trên D1, ngưỡng 5 lượt");
  - P19 ("Supabase" → "cron `frego-api`").
- **Giữ nguyên:** B2, B6–B8, B10, L2–L6, P1–P22 (trừ phần đã nêu), T1–T6.

### Nhóm 1: cần chủ sản phẩm trả lời

**Ưu tiên 1: tuần này (chặn MC0)**

| Mã | Câu | Lựa chọn | Khuyên |
|---|---|---|---|
| CF1 | Pháp lý nơi lưu dữ liệu | Hỏi pháp chế ngay / để tới M10 | **Hỏi ngay**: hồ sơ ghi "APAC, không xác định nước" có được không; nêu cả bản export R2 và Time Travel 30 ngày. Hạn chót trước MC2. Tắt bản sao đọc tới khi có trả lời |
| CF2 | Tài nguyên cho spike | Cho tạo D1/Worker/R2 `frego-spike-*` và cài thư viện trong thư mục spike / không | Cho phép; xóa sau spike (xóa cũng hỏi) |
| CF3 | Gói Cloudflare | Workers Paid 5 USD từ MC0 / Free | Paid. Chủ sản phẩm tự thanh toán |
| CF4 | SMS | Nộp brandname + mẫu "[Frego] Ma xac thuc: {OTP}. Het han sau 5 phut."; xin báo giá eSMS và Stringee; đăng ký OA Zalo + mẫu ZNS | **Làm ngay. Chủ sản phẩm làm, cần giấy đăng ký kinh doanh.** Twilio để dự phòng. Không phụ thuộc phương án |
| CF5 | Ngưỡng độ trễ S‑C1 | Theo mục 7 / chủ sản phẩm đặt | Đọc p95 ≤ 250 ms, ghi p95 ≤ 400 ms, So giá (tắt router) p95 ≤ 1 s |
| CF6 | Làm song song khi đang spike | M2, M4 đợt 1–2, M1' trên DEMO / dừng chờ G‑C | Làm song song |
| CF19 | Thêm thư viện `expo-secure-store` (cần cho S‑C3) | Thêm / không | Thêm, cài bằng `npx expo install` |
| CF39 | Miễn trừ tạm quy tắc "sửa một bên phải sửa bên kia" (mục 9) | Cho / không | Cho; không có thì M1' phải chờ |

**Ưu tiên 2: trước MC1b**

| Mã | Câu | Lựa chọn | Khuyên |
|---|---|---|---|
| CF21 | Số đã có tài khoản thì dữ liệu khách ra sao | Bỏ / gộp bảng nhẹ / gộp hết | Gộp bảng nhẹ, không gộp chuyến và mã |
| CF22 | Đăng nhập DN và QT | DN: mã email / mật khẩu / OTP SMS. QT: Access / mã + TOTP | DN dùng mã email (lùi về OTP SMS nếu Email Service không ổn); QT và cổng staging dùng Access |
| CF24 | Thời hạn phiên; khách không hoạt động; số bị cấp lại | 90 ngày app / 180 ngày khách / 7 ngày DN / QT theo Access | Như đề xuất. Tài khoản không dùng quá 180 ngày thì đăng nhập lại phải xác nhận thêm. Xóa khách không hoạt động thì hỏi riêng |
| CF25 | Accountant có được xác nhận mã quầy không (nối P10) | Có / không | Theo P10; mặc định không |
| CF40 | Khách (chưa có số) có được cộng điểm báo giá không | Không / có nhưng không đổi quà khi chưa có số | Không |
| CF45 | Giữ HMAC số điện thoại sau khi xóa tài khoản, để chặn nhận lại quà chào mừng/giới thiệu | Giữ (cần pháp chế duyệt) / không giữ | Giữ, chỉ HMAC, ghi vào chính sách xóa dữ liệu (P13/G23) |

**Ưu tiên 3: trước MC2 và M3**

| Mã | Câu | Lựa chọn | Khuyên |
|---|---|---|---|
| CF26 | Giữ ngân sách và ví lúc phát mã (`reserved`, `committed`), cụ thể hóa P2 phương án 3; **thời hạn giữ** | Làm, giữ 2 giờ / giữ tới cuối ngày VN / không làm | Làm, giữ **2 giờ**. Quá hạn mà mới mở app thì giữ lại suất; hết suất thì mở app không kèm mã, báo "Ưu đãi vừa hết suất". Lý do: mỗi lần "chọn hãng rồi thoát" không khóa ngân sách lâu, và không phát sinh nợ |
| CF29 | Cron trừ ví và gửi tin (thay P3) | Chỉ nút QT / cron staging ngay, prod ở M10 | Nút QT + cron staging; prod bật ở M10 (hỏi lại) |
| CF30 | Hạn lưu và ngưỡng dung lượng | Chuyến/thông báo 12 tháng rồi chuyển R2; cảnh báo 6 GB | Đồng ý (khớp P21) |
| CF41 | Kế toán nhập số tiền thực nhận và mã giao dịch ngân hàng khi khớp nạp tay | Làm / không | Làm. Hiện tại ví được cộng theo số doanh nghiệp tự khai |
| CF44 | Trần mỗi lần điều chỉnh điểm của support (thay CF27 cũ) | Ví dụ ±500 điểm/lần, ±2.000/ngày, vượt thì cần ops / không trần | Có trần; con số do chủ sản phẩm đặt |

**Ưu tiên 4: trước M10**

| Mã | Câu | Lựa chọn | Khuyên |
|---|---|---|---|
| CF16 | Token Cloudflare với GitHub Free | (a) cùng tài khoản, CI chỉ deploy staging, production chạy tay / (b) tách tài khoản Cloudflare cho production / (c) GitHub Team | (a) tới M10; **(b) là điều kiện của M10** |
| CF37 | Phát hành production | Script tay trên máy chủ sản phẩm / CI | Script tay, luôn hỏi trước |
| CF38 | Duyệt bản sửa CLAUDE.md (mục 9) | Duyệt / sửa | Duyệt sau cổng G‑C; trong lúc chờ dùng CF39 |

**Thư viện mới (CLAUDE.md bắt buộc hỏi; gom để duyệt một lần)**

| Mã | Câu | Lựa chọn | Khuyên |
|---|---|---|---|
| CF43 | Gói cho workspace `apps/api` | `wrangler`, `typescript`, `@cloudflare/vitest-plugin` + **Vitest 4** (bản lớn mới, chỉ trong `apps/api`; core giữ Vitest 3); kiểu sinh bằng `wrangler types` (không thêm `@cloudflare/workers-types`); gitleaks CLI ghim phiên bản trong CI | Thêm (devDependency), thay cho CF14 cũ |
| CF11 | Router API | Thuần `fetch` / Hono / itty-router | Thuần `fetch`, không thêm thư viện; xem lại khi quá khoảng 20 route |
| CF12 | Truy cập D1 | Tự viết bộ dịch / drizzle / kysely | Tự viết, để kiểm soát từng guard |
| CF13 | Kiểm dữ liệu vào | Hàm tự viết trong core / valibot / zod | Tự viết trước; hỏi lại nếu phình to |
| CF18 | Cách làm đăng nhập | Tự viết / Better Auth ≥ 1.7.16 / Firebase | **Tự viết**. Better Auth là phương án lùi (mục 5.2) |
| CF20 | `react-native-webview` cho Turnstile trong app | Thêm / chưa | Chưa ở v1 |
| CF31 | Nén ảnh trước khi tải | `quality` của image-picker / thêm `expo-image-manipulator` | Thử `quality` trước (có hay không: chưa kiểm) |
| CF42 | Kiểm toàn vẹn app (Play Integrity / App Attest) cho `send-otp` và `auth/guest` | Có / chưa | Xét sau MC1b nếu số OTP bất thường. Gói nào hợp SDK 58: chưa kiểm |

### Nhóm 2: kỹ thuật, trưởng nhóm quyết theo khuyến nghị nếu chủ sản phẩm không phản đối

| Mã | Câu | Khuyên |
|---|---|---|
| CF7 | Cấu trúc Worker | 2 Worker (`frego-api` + `frego-web`); web gọi bằng service binding `fetch` |
| CF8 | Tên miền | `api.frego.vn`, `api.staging.frego.vn`, `staging.frego.vn`, `img.frego.vn`; không dùng `frego.vn/api` |
| CF9 | Kho dữ liệu | Một D1. DO chỉ cho cổng chặn và bộ đếm. Chuyển sang DO chỉ khi S‑C1/S‑C2/S‑C4 trượt |
| CF10 | Cách gọi dữ liệu | Services lên máy chủ + client RPC; hàm cần thiết bị ở lại app (mục 2.5) |
| CF15 | Lịch sử migration | Gộp 1 baseline SQLite. Tên theo kết quả S‑C4; không được thì dùng 4 số và đổi số trước khi merge |
| CF17 | Gỡ Supabase | Tag rồi PR xóa sau MC2 và 2 tuần staging xanh (PR xóa vẫn cần duyệt) |
| CF23 | ops có trùm mọi vai như `rls.sql:22` không | Không; ai cần nhiều vai thì có nhiều dòng |
| CF28 | `requestId` cho lệnh tiền/điểm | Bắt buộc (đã thành quy tắc R1) |
| CF32 | Queues, Tail Workers, Logpush; cảnh báo | Chưa dùng; cảnh báo qua Workers Issues + email `send_email`. Ai nhận cảnh báo: câu 6 của bài so sánh; Sentry theo B8 |
| CF33 | Tương thích bản app cũ | `/v1`, chỉ thêm không xóa, `api-surface.json`, 426 |
| CF34 | Code Gmail (để sau) đang dùng supabase-js | Chuyển ở trạng thái tắt nếu dưới 1 ngày công; không thì gỡ cùng MC4 |
| CF35 | Đánh số decisions | 0003–0007 như mục 9; đổi tên file cần duyệt |
| CF36 | Analytics (L7) | Bảng sự kiện D1 tối thiểu, có policy. Workers Analytics Engine: chưa kiểm |

CF14 gộp vào CF43. CF27 bỏ khỏi danh sách câu hỏi, vì CHECK `points >= 0` đã thành quy tắc bắt buộc (R2); phần còn lại chuyển thành CF44.

### Lựa chọn giữa các phương án đã khảo sát

| Chỗ khác nhau | Chọn | Lý do |
|---|---|---|
| Đăng nhập tự viết hay Better Auth sau spike | Tự viết, Better Auth là phương án lùi | Có khuyến cáo bảo mật 11/2026; plugin ẩn danh xóa user ngoài giao dịch; nhu cầu hẹp |
| App gọi CRUD qua HTTP (`createHttpDb`) hay services trên máy chủ + RPC | Services trên máy chủ | Không phải dựng lại quyền cho mọi `ListOptions`; ít lượt đi về |
| Kiểm `meta.changes` / "version + thử lại" hay `_guard` + CHECK | `_guard` + CHECK + delta, thêm `config_version` cho cấu hình | `meta.changes` chỉ có sau khi batch commit [3] |
| Trừ ví bằng Workflow hay cron trực tiếp | Cron trực tiếp, chia khúc, có lease; Workflow chỉ dùng cho export | Đơn giản hơn; lịch hằng ngày có CPU và wall time 15 phút [W2] |
| Nhận việc cron bằng `RETURNING`/UPSERT hay PK `job_chunks` | UNIQUE/PK + mã nhận | `RETURNING` trong batch chưa kiểm (S‑C4) |
| Bản sao đọc bật hay tắt | Tắt tới khi pháp chế trả lời | Bản sao nằm ở mọi vùng |
| DN đăng nhập bằng OTP SMS hay mã email | Mã email, lùi về SMS | Chủ quán đã đăng ký bằng email; 3.000 email/tháng nằm trong gói Paid |

---

## Nguồn (truy cập 05/12/2026)

**D1, DO, Workers**
- [1] https://developers.cloudflare.com/d1/platform/limits/
- [2] https://developers.cloudflare.com/d1/worker-api/d1-database/
- [3] https://developers.cloudflare.com/d1/worker-api/return-object/
- [4] https://developers.cloudflare.com/d1/sql-api/sql-statements/ (đã kiểm lại: từ chối `BEGIN`, `COMMIT`, `END`, `ROLLBACK`, `SAVEPOINT`; khuyên dùng "single guarded `UPDATE … WHERE … RETURNING`")
- [5] https://developers.cloudflare.com/d1/sql-api/foreign-keys/ (đã kiểm lại: hoãn kiểm khóa ngoại không tắt CASCADE; xóa bảng cha có thể xóa dòng con)
- [D1-JSON] https://developers.cloudflare.com/d1/sql-api/query-json/ (`json_each`, ví dụ `IN (SELECT value FROM json_each(?))`)
- [6] https://developers.cloudflare.com/d1/configuration/data-location/
- [7] https://developers.cloudflare.com/d1/best-practices/read-replication/
- [8] https://developers.cloudflare.com/d1/reference/time-travel/
- [9] https://developers.cloudflare.com/d1/best-practices/import-export-data/
- [10] https://developers.cloudflare.com/workflows/examples/backup-d1/
- [11] https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/
- [12] https://developers.cloudflare.com/durable-objects/platform/limits/
- [13] https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/
- [14] https://developers.cloudflare.com/durable-objects/reference/data-location/
- [17] https://developers.cloudflare.com/workers/testing/vitest-integration/test-apis/
- [19] https://developers.cloudflare.com/workers/configuration/cron-triggers/
- [W1] https://developers.cloudflare.com/workers/platform/pricing/
- [W2] https://developers.cloudflare.com/workers/platform/limits/
- [W3] https://developers.cloudflare.com/workers/configuration/placement/ (đã kiểm lại: có `placement.region`; không áp cho RPC method hay named entrypoint)
- [W4] https://developers.cloudflare.com/workers/wrangler/environments/
- [W-cfg] https://developers.cloudflare.com/workers/wrangler/configuration/ (`triggers`, `workers_dev`, `preview_urls`, `routes` có kế thừa; `vars`, `services`, `durable_objects` không)
- [W-RPC] https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/
- [W6] https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- [W8] https://developers.cloudflare.com/fundamentals/api/reference/permissions/
- [W9] https://developers.cloudflare.com/workers/configuration/cron-triggers/ (chỉ nói lượt có thể lỡ trong lúc lan truyền; không nói về chạy trùng hay chạy bù)
- [CF-hdr] https://developers.cloudflare.com/fundamentals/reference/http-headers/ (chỉ đọc qua kết quả tìm kiếm; không nói về service binding)
- [D1] https://developers.cloudflare.com/d1/reference/migrations/
- [D2] https://developers.cloudflare.com/workers/wrangler/commands/d1/
- [R1] https://developers.cloudflare.com/r2/api/s3/presigned-urls/
- [R2] https://developers.cloudflare.com/r2/pricing/
- [L1] https://developers.cloudflare.com/workers/observability/logs/workers-logs/
- [L2] https://developers.cloudflare.com/observability/pricing/
- [L3] https://developers.cloudflare.com/workers/observability/issues/
- [L6] https://developers.cloudflare.com/email-routing/email-workers/send-email-workers/
- [V3] https://developers.cloudflare.com/changelog/post/2026-08-19-vitest-plugin/ · https://developers.cloudflare.com/workers/testing/vitest-integration/migration-guides/migrate-from-vitest-3-to-vitest-4/
- [O1] https://opennext.js.org/cloudflare/howtos/custom-worker
- [O3] https://opennext.js.org/cloudflare/cli
- [CF-net] https://www.cloudflare.com/network/

**SQLite**
- [SQ1] https://www.sqlite.org/lang_aggfunc.html (`sum()` trả NULL khi không có dòng)
- [SQ2] https://www.sqlite.org/lang_corefunc.html (`max()` nhiều đối số trả NULL nếu có đối số NULL)
- [SQ3] https://www.sqlite.org/foreignkeys.html

**Đăng nhập, email và bảo mật**
- [CF-crypto] https://developers.cloudflare.com/workers/runtime-apis/web-crypto/
- [CF-RL] https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- [CF-DO] https://developers.cloudflare.com/durable-objects/
- [KV] https://developers.cloudflare.com/kv/concepts/how-kv-works/
- [CF-TS-mobile] https://developers.cloudflare.com/turnstile/get-started/mobile-implementation/
- [CF-TS-sv] https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- [CF-Access] https://developers.cloudflare.com/cloudflare-one/identity/authorization-cookie/validating-json/
- [CF-ZT] https://www.cloudflare.com/plans/sase-zero-trust.md
- [CF-email] https://developers.cloudflare.com/email-service/api/send-emails/workers-api/
- [CF-email-price] https://developers.cloudflare.com/email-service/platform/pricing/ (Paid: 3.000 email/tháng, sau đó 0,35 USD/1.000; Free chỉ gửi tới địa chỉ đã xác minh; không ghi "beta")
- [Next-sec] https://nextjs.org/docs/app/guides/data-security
- [SecureStore] https://docs.expo.dev/versions/latest/sdk/securestore/
- [BA-db] https://better-auth.com/docs/concepts/database.md
- [BA-anon] https://better-auth.com/docs/plugins/anonymous
- [BA-src] https://raw.githubusercontent.com/better-auth/better-auth/main/packages/better-auth/src/plugins/anonymous/index.ts
- [BA-rate] https://better-auth.com/docs/concepts/rate-limit
- [Vercel-BA] https://vercel.com/kb/bulletin/better-auth-november-2026-security-release (đã kiểm lại: race giới hạn lượt thử thuộc plugin Email OTP)
- [Clerk-price] https://clerk.com/pricing

**SMS và pháp lý**
- [Twilio-VN] https://www.twilio.com/en-us/guidelines/vn/sms
- [eSMS-multi] https://developers.esms.vn/esms-api/ham-gui-tin/tin-mutichanel-zalo-greater-than-sms-otp-cskh
- [Stringee] https://developer.stringee.com/docs/verify-api
- [Law] Nguồn thứ cấp, chưa kiểm văn bản gốc: https://cms.law/en/int/legal-updates/demystifying-vietnam-s-new-laws-regulating-data-and-navigating-key-compliance-for-businesses · https://www.tilleke.com/insights/vietnams-new-personal-data-protection-law-a-closer-look/82/

**GitHub và Expo**
- [G1] https://docs.github.com/en/billing/concepts/product-billing/github-actions
- [G2] https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
- [E1] https://docs.expo.dev/eas/environment-variables/

**File trong repo làm căn cứ** (đều trong `G:/Dev/Frego`):
- Tài liệu: `docs/plan.md` (khối đầu, dòng 1–573), `docs/research/so-sanh-db-cloudflare-supabase.md`, `docs/ra-soat-v32-admin-dn.md`, `docs/decisions/0001-kien-truc.md`, `CLAUDE.md`
- Core: `packages/core/src/db/{types,schema,memory}.ts`, `packages/core/src/supabase/case.ts`, `packages/core/src/services/{user,business,admin-ops,explore,payos}.ts`
- Migration và test SQL: `supabase/migrations/*.sql` (14 file; riêng `20261122000100_schema.sql`, `20261122000300_rpc.sql`, `20261127000900_user_fixes.sql`, `20261127001200_v3_referral_cover_photo.sql`, `20261127000800_ad_banners.sql`, `20261127001100_gmail_receipts.sql` đã đọc lại để kiểm phản biện), `supabase/tests/rls.test.sql`
- App và web: `apps/mobile/src/lib/api.tsx`, `apps/mobile/src/app/chuyen/so-gia.tsx`, `apps/mobile/package.json`, `apps/web/src/lib/server/data.ts`, `apps/web/src/app/dang-nhap/actions.ts`, `apps/web/src/app/api/payos/webhook/route.ts`, `apps/web/wrangler.jsonc`
- Hạ tầng: `.github/workflows/ci.yml`, `.gitignore`

Không file nào trong repo bị sửa. Không chạy test hay typecheck, vì đây là việc tổng hợp kế hoạch và chỉ đọc.

---

## Ghi chú phản biện

### Đã nhận: phản biện bảo mật và tài chính

| Mục | Nhận | Đặt ở |
|---|---|---|
| A1 (i) `sum()` NULL | Nhận: `coalesce`, `EXISTS`, kịch bản "0 dòng chờ trừ" | 4.3a, 4.5 |
| A1 (ii) CHECK ví ≥ 0 mâu thuẫn với `debt` | Nhận: `max(0, …)` + `debt`; bỏ CHECK `committed <= wallet_balance`, thay bằng guard và bất biến | 4.3 R2, 4.3a |
| A1 (iii) `claimJobRun` chặn lần chạy bù | Nhận: `job_runs` có `status`/`lease_until`/`attempt`, mỗi lần thử có `runId` mới | 4.3a, S‑C5 |
| A2 | Nhận: frego-api tự kiểm JWT Access | 5.3 |
| A3 | Nhận: lọc cột khi đọc, bảng `deny-all`, quét riêng tư người dùng | 5.4 |
| A4 | Nhận: `reserved_cost`, CHECK `reserved`/`committed` ≥ 0 | 4.3b |
| A5 | Nhận: R10 guard giả định, `points_day`, `report_price` và `ensure_welcome_voucher` vào test đồng thời | 4.3, 4.5 |
| A6 | Nhận: thêm `deny: guest`, `GuestGate`, CF40 | 5.3, 10 |
| A7 | Nhận, kiểm lại trong repo: cascade ở `schema.sql:221,279,305,334,346`; `redemptions.user_voucher_id` không có ON DELETE ở `:357` | 4.1, R12, 3, S‑C4 |
| B1 | Nhận, đã kiểm [W-cfg]: `triggers`/`workers_dev`/`preview_urls`/`routes` kế thừa | 3 |
| B3, B4 | Nhận | 5.3 |
| B5 | Nhận, kiểm lại `rpc.sql:398-402` cộng `tx.amount` | 4.3, CF41 |
| B7 | Nhận | 3 Sao lưu, 8 |
| B8 | Nhận | 2.4, 5.4 |
| B9 | Nhận: `FREGO_MODE`. Vẫn giữ DEMO mặc định trên máy dev theo CLAUDE.md; chỉ bản production mới bắt buộc `api` | 5.5 |
| C1, C3, C4 | Nhận (C3 kèm CF45) | 4.3, 5.3 |
| C5 | Nhận: CF16(b) thành điều kiện M10 | 3, 10 |
| C6 | Nhận: rủi ro chấp nhận, CF42, siết mọi yêu cầu không có token | 5.3 |
| D1–D5 | Nhận | — |

### Đã nhận: phản biện của trưởng dự án

| Mục | Nhận | Đặt ở |
|---|---|---|
| 0 (4 view) | Nhận, kiểm lại trong migration | 4.2 |
| 1 (CF26 cần hạn giữ) | Nhận, đã kiểm `so-gia.tsx:51` → `openProvider` → `record_trip` | 4.3b, CF26 |
| 2 | Trùng A1(ii) | — |
| 3 | Nhận, kiểm lại `review_shop_photo` và `_referral_reward` trong `20261127001200_v3_referral_cover_photo.sql` | 4.3, MC2 |
| 4 (phụ thuộc chỉ có ở máy khách) | Nhận, kiểm lại `api.tsx:35-53`, `explore.ts:55-59` | 2.5, MC1d |
| 5 (Access chặn app preview) | Nhận | 2.1, 3 |
| 6 | Gộp với A2 | — |
| 7 (miễn trừ CLAUDE.md) | Nhận | CF39 |
| 8–10 (cộng sai, lịch quá tải, memory-first chưa xếp lịch) | Nhận: cộng lại từ bảng 6.1, tách M5, kéo bản memory lên | 6 |
| 11–15 (spike và cổng G‑C) | Nhận | 7 |
| 16–23 (sót so với kế hoạch cũ) | Nhận | 4.3, 5.3, 6.1 M9/M10, 10 |
| 24 | Nhận | CF43 |
| 25 | Nhận | M1' |
| 26 | Nhận, kiểm lại `wrangler.jsonc:15` | 2.2 |
| 27, 28 | Nhận | 4.5, 3 |
| 6 (Better Auth, Email Service) | Nhận: đã kiểm lại cả hai trang | 5.2, 5.3 |
| 7 (dễ đọc) | Nhận: tóm tắt bằng lời thường, thuật ngữ, chia nhóm câu hỏi, bỏ tên "nhánh" | 1, 10 |

### Đã bỏ hoặc điều chỉnh, và lý do

- **"SAVEPOINT: chưa kiểm" (phản biện bảo mật, mục E): bỏ.** Đã kiểm trên [4]: D1 từ chối `SAVEPOINT`. Bản nháp đúng.
- **"`json_each` chưa kiểm, thêm vào S‑C4": bỏ.** Đã kiểm trên [D1-JSON]: có `json_each`, kể cả mẫu `IN (SELECT value FROM json_each(?))`.
- **C2, `adjust_points` cắt về 0 bằng `min()`: điều chỉnh.** Chọn cách đơn giản hơn là từ chối khi trừ quá số dư. Bất biến vẫn giữ, không cần biểu thức đọc lại trong batch. Trần điều chỉnh thành CF44.
- **A5, thêm `version` cho `profiles`: không nhận.** `profiles` được ghi dày (điểm, tiết kiệm), nên version sẽ gây xung đột giả và phải thử lại nhiều. Thay vào đó, `profiles` dùng delta + CHECK. `config_version` chỉ áp cho cấu hình của `campaigns`/`businesses`/`rewards`, và chỉ tăng khi sửa cấu hình.
- **B6: hạ từ Cao xuống mức gia cố.** `payos_credit_topup` đã so số tiền với đơn (`route.ts:50-51`, `amount_mismatch`). Lỗ hổng chỉ còn khi `data.code` vắng. Vẫn sửa như đề xuất.
- **B2 và mục 6 của trưởng dự án ("`admin.*` chỉ nhận qua binding"): điều chỉnh.** Không dựa vào "chỉ qua binding" làm lớp chính, vì tài liệu chưa xác nhận named entrypoint có `fetch` hay có bị gọi từ tên miền công khai không [W-RPC]. Lớp chính là kiểm JWT tại frego-api; named entrypoint chỉ là lớp phụ, kiểm ở S‑C3. Với IP, chọn header có HMAC.
- **Mục 13 (mốc Supabase Singapore): điều chỉnh.** Chỉ đo nếu đã có project thử nghiệm. Không tạo tài nguyên mới khi chưa hỏi.
- **Mục 7 ("38 câu quá nhiều, chỉ 6 câu tuần này"): điều chỉnh.**
  - Tuần này có 8 câu, vì CF19 (cần cho S‑C3) và CF39 (miễn trừ) chặn việc ngay.
  - Các câu về thư viện **giữ ở nhóm chủ sản phẩm**, không giao trưởng nhóm, vì CLAUDE.md bắt buộc hỏi trước khi thêm thư viện. Đã gom thành CF43 để duyệt một lần.
- **Mục 9 (dời 2,5–4 tháng): điều chỉnh lên 3–5 tháng.** Sau khi thêm MC1d, phần giới thiệu và các sửa lỗi từ phản biện bảo mật, đường găng cộng lại ra 19,5–26,5 tuần công.
- **CF27: bỏ khỏi danh sách câu hỏi**, theo C2: CHECK `points >= 0` là quy tắc bắt buộc.
- **Phần còn chưa kiểm:**
  - cron có chạy trùng hay chạy bù không;
  - gợi ý vùng D1 có đổi được sau khi tạo không;
  - IP qua service binding;
  - Expo Go có `expo-secure-store` không;
  - trạng thái beta của Email Service;
  - payOS có gửi lại khi nhận 5xx không.

  Đều ghi "chưa kiểm" trong bài, và các chỗ có thể đo đã đưa vào spike.

---

# Kế hoạch code Frego v3.2 và hệ thống build — CHỜ DUYỆT (05/12/2026)

Lập bằng 5 nhánh khảo sát (app, dữ liệu, web, build, rủi ro), tổng hợp, 2 vòng phản biện. Chỉ đọc code: chưa sửa file code, chưa cài gói, chưa chạy migration. Đã kiểm lại: `G:/Dev/Frego` chưa phải git repo; repo `gatlas-workspace/frego` có 4 nhánh; `ci.yml` đã có; `runtimeVersion` đang là `sdkVersion`; app khai `RECORD_AUDIO`; `actor()` gán `ops` khi vai rỗng; SQL viết cứng phí 3000. Các số dòng `docs/plan.md:…` dưới đây trỏ vào khối cũ bên dưới, tính trước khi chèn khối này.

---

## 1. Mục tiêu, phạm vi, giả định

**Mục tiêu.** Có ba việc:
- App di động khớp 64 bảng V32 trên canvas "UI v3.2 · bản chốt để code".
- Cổng doanh nghiệp (DN 0–8) và quản trị (QT 1–13) khớp canvas web 05/12.
- Sửa các lỗ hổng G01–G24 trong `docs/ra-soat-v32-admin-dn.md`, cộng các lỗi tiền mới tìm thấy (mục 3.1).

Mỗi giai đoạn chạy được ở DEMO (`createMemoryDb`) và trên Supabase.

**GỒM**
- Bộ thành phần v3.2 cho app: token, chữ/giá/mã, nút, Ticket, Hero, Object3D, Sheet, trạng thái, chuyển động, NavBar 5 ô.
- **Giá dạng "~7.000đ"** (đã chốt `docs/plan.md:814`): hàm mới trong `format.ts`, đổi chỗ hiển thị app, web, landing.
- Dựng lại 24 màn cũ theo V32, thêm biến thể khách/trống/lỗi, thêm luồng 2a'.
- Khám phá 5a–5i, giai đoạn 1 (ghi khi mở app). Phần chạy nền: xem câu P18.
- Lệnh tin cậy: G01, G02/G06, G03, G05, G11, G14, G16, G17/G18, G21. Service: G10, G15, G19, G20.
- Phần dự phòng G04 ("Chưa có số liệu", ẩn ô dưới 5 lượt). Mục này đã xếp "không cần chốt" ở `docs/plan.md:41`.
- Web: G09-B mã tại quầy (đã chốt phương án B ở `docs/plan.md:64`), G12, CopyText có dự phòng cho Zalo/Facebook, trang `/moi` theo V32.
- Tiêu chí xong còn mở trong spec: OTP SMS thật, Analytics + UTM + sự kiện chuyển đổi, pháp chế duyệt chính sách (`docs/spec.md:74-77`).
- Hệ thống build: git, CI, staging, EAS, migration an toàn.

**CÓ ĐIỀU KIỆN** (chỉ làm khi chốt ở mục 8)
- Rủ bạn 5j1–5j6, Lịch hẹn 4j (G24), quyền danh bạ.
- Tin đẩy hệ thống cho 4f (P19, cần thư viện expo-notifications).
- `refresh_stats` (G04 phần tính số).
- Xóa dữ liệu theo yêu cầu 30 ngày (G23).
- Khách quen / tặng riêng (G08). Nếu làm thì phải xong trước M4 đợt 4.
- Khám phá ghi khi chạy nền (P18).

**ĐỂ SAU** (theo CLAUDE.md, không đưa vào kế hoạch): tab Ăn uống, Lưu trú, API đối tác, đọc biên nhận Gmail, thẻ tự nạp. Code Gmail đã có (`apps/web/src/app/api/gmail`) thì giữ tắt, không đặt biến môi trường. Công tắc tự nạp ở **DN 5 Ví** (canvas `WebDnVi`) thì ẩn.

**Giả định cần xác nhận**
- A1. Nới phạm vi từ "24 màn", "DN 0–7", "QT 1–12" (`CLAUDE.md`, `docs/spec.md:20`) sang 64 bảng, DN 0–8, QT 1–13. **Cần anh/chị đồng ý trước** (câu P22). Sau đó sửa `docs/spec.md` và `CLAUDE.md` (phạm vi, số màn, quy tắc giá "~") trong M0, mỗi bản đều chờ duyệt. Agent không tự sửa `CLAUDE.md`.
- A2. Giữ Expo SDK 58, Next 16, Cloudflare Workers, Supabase.
- A3. Phí 3.000đ/mã chỉ lấy từ `packages/core/src/brand.ts`. SQL thôi viết cứng (hiện ở `supabase/migrations/20261122000300_rpc.sql:152` và `20261127001300_honest_code_used.sql:38`).
- A4. Mốc tính phí đã chốt ở G01 (`docs/plan.md:62`): tính khi người dùng **mở app hãng kèm mã**. Tôi hiểu đó là lúc bấm "Mở app" ở màn Mở app (P1 hỏi thêm về "Chép mã"). Sửa câu `docs/spec.md:61` để định nghĩa rõ "mã được dùng = mở app hãng kèm mã".
- A5. Ước lượng tính cho một người làm, có trợ lý AI. Chỉ là ước lượng thô.

---

## 2. Hệ thống build đề xuất

| Hạng mục | Đã có | Thiếu / lệch | Đề xuất | Cần hỏi |
|---|---|---|---|---|
| **Git** | Repo `gatlas-workspace/frego`, 4 nhánh: main, ban-3-ui-v3, web-cloudflare, sua-loi-uu-tien | `G:/Dev/Frego` không phải git repo. Thiếu `.gitattributes` | `git init` → `remote add` → `fetch`, so diff, commit phần chênh lên nhánh `dong-bo-may`, mở PR. Không xóa file. Gộp `web-cloudflare` vào main. Thêm `.gitattributes` (`* text=auto eol=lf`) và mẫu PR có checklist: test, typecheck, đã sửa RPC cả JS lẫn SQL, đã cập nhật progress, **đã so ảnh với bảng V32 (người duyệt tích)** | B1 |
| **Nhánh** | — | — | Trunk-based. Mỗi task một nhánh `feat/…`/`fix/…`, PR, squash merge. Tag `app-vX.Y.Z` khi lên store | B2 |
| **CI** | `.github/workflows/ci.yml`: gitleaks, typecheck, test, kiểm seed, db:test, next build | gitleaks cần GITLEAKS_LICENSE nếu repo thuộc org (`ci.yml:16`). Lệnh cài Postgres có `|| true` (`ci.yml:31`); `run-local.sh:14-17` vẫn thoát mã 1 khi thiếu initdb, nên lỗi không bị nuốt, chỉ thông báo kém rõ. Không chạy lint, `cf:build`, expo-doctor. Thiếu `.node-version` (CI Node 22 ở `ci.yml:22`, máy Node 25) | **3 job chính**: `check` (typecheck + lint + test + parity + grep tìm `Pressable` thiếu `accessibilityRole`), `db` (seed diff + db:test + kiểm tên migration mới lớn hơn mọi tên trên main; bỏ `|| true` để lỗi cài hiện ngay), `build` (chỉ `pnpm --filter web cf:build`, vì nó đã chạy next build). Job `mobile` (expo-doctor + `expo export --platform web`) chỉ chạy khi `apps/mobile/**` hoặc `packages/core/**` đổi. Bật `concurrency`. Thêm `.node-version` = 22 | B3 |
| **Bảo vệ main** | Chưa có | — | Ruleset: check bắt buộc, cấm force-push | B3 |
| **Môi trường** | DEMO. Worker `frego-web` gắn frego.vn chạy DEMO | Chưa có staging, chưa có Supabase thật | **DEMO** (máy, Expo Go, frego.vn) → **Local** (db:test trên CI) → **Staging** (Supabase `frego-staging`, Worker `frego-web-staging` ở staging.frego.vn, EAS channel `preview`) → **Production** (Supabase `frego-prod`, EAS `production`). **frego.vn giữ DEMO (không khai biến Supabase) đến M10.** Ghi thành `docs/decisions/0004-moi-truong-build.md` | B4, B5 |
| **Bí mật** | `.env.example`. `.gitignore` chặn .env và file khóa ký | EAS chưa khai biến. Token build Cloudflare dùng chung dự án khác. payOS, webhook, key bản đồ chưa tách theo môi trường | Liệt kê đủ biến theo môi trường trong 0004: Supabase, payOS, `EXPO_PUBLIC_GOONG_API_KEY`, `GOOGLE_MAPS_ANDROID_KEY`, `EXPO_PUBLIC_ROUTING_URL`. **Staging dùng kênh payOS riêng hoặc để trống (chuyển khoản tay); mỗi môi trường một URL webhook.** `NEXT_PUBLIC_*` khai ở Build variables. EAS: `eas env`. GitHub Environments giữ SUPABASE_ACCESS_TOKEN, DB_PASSWORD, EXPO_TOKEN, CLOUDFLARE_API_TOKEN. `SERVICE_ROLE_KEY` chỉ ở Worker. Thêm `.claude/settings.local.json` vào `.gitignore` | Token Cloudflare riêng |
| **Auth staging** | — | Staging chưa có SMS, Phone OTP, Anonymous, tài khoản QT | Bật Phone OTP (nhà cung cấp SMS), Anonymous, tạo 3 tài khoản QT (ops/accounting/support) và 1 DN thử | Nhà cung cấp SMS |
| **EAS** | Profile development/preview/production (`apps/mobile/eas.json:12,21,26`) | `runtimeVersion.policy = "sdkVersion"` (`apps/mobile/app.json:84-86`). Development chưa có channel. Chưa có `environment`. Submit trống. Android khai `RECORD_AUDIO` không cần (`apps/mobile/app.json:34-35`) | Đổi sang `{"policy":"fingerprint"}`. Thêm `channel`, `environment`. Chặn `RECORD_AUDIO` bằng `blockedPermissions` ở dev build đầu tiên. Người thử dùng dev build / APK nội bộ. Merge main → `eas update --channel preview`. Production bấm tay | B6 |
| **Deploy web** | OpenNext + wrangler (`apps/web/wrangler.jsonc`), Workers Builds lấy `web-cloudflare` | Không có staging. README ghi Vercel | Production build lấy `main` (an toàn vì frego.vn chạy DEMO). Thêm `env.staging`. **Preview PR chạy chế độ DEMO** (không khai Supabase, không mang service role). Chỉ bản đã merge mới lên staging thật. Từ M10: web production chỉ deploy **sau** `db push` prod, bấm tay. Rollback `wrangler rollback` | staging.frego.vn |
| **Migration** | 14 migration, `supabase/tests/run-local.sh` | Chưa có `db push` tự động | **Không giữ số trước.** Tên migration theo thời điểm merge: rebase rồi đổi tên ngay trước merge; CI chặn tên nhỏ hơn bản mới nhất trên main. PR: db:test bắt buộc. Merge main: `db push` lên staging. Production: `workflow_dispatch` trên Environment `production`, `--dry-run` → backup → push, **luôn hỏi trước**. Chỉ expand/contract: code mới chạy được với schema cũ. Không sửa migration đã áp | — |
| **Theo dõi lỗi** | Cloudflare observability | Chưa có crash report | Tối thiểu: log Cloudflare, EAS Insights, `ErrorBoundary`. Đầy đủ: Sentry, lọc số điện thoại | B8 |
| **Máy dev** | Node 25, pnpm qua `npx -y pnpm@10.28.0` | Không có Postgres, Docker, Supabase CLI | Node 22 + pnpm 10.28. db:test bắt buộc trên CI, Postgres 16 trên máy là tùy chọn | B9 |
| **Tài liệu** | — | Hai quyết định cùng số 0002 (`docs/decisions/0002-che-do-demo.md`, `0002-web-cloudflare.md`) | Đổi `0002-web-cloudflare.md` thành `0003`. Thêm `docs/phat-hanh.md`: checklist phát hành app/web/DB, hạ tầng ra mắt (mục M10), cách rollback | — |

---

## 3. Kiến trúc

### 3.1 Dữ liệu: migration, RPC, RLS

Tên file migration đặt lúc merge (mục 2). Bảng dưới chỉ ghi tên gợi ý và thứ tự. Mỗi RPC tin cậy có **cả SQL và JS trong `packages/core/src/db/memory.ts`**, chạy chung một bộ kịch bản ở vitest và db:test. Mọi bảng mới bật RLS. **Mỗi migration ghi rõ cột nào DN được `grant update`** (danh sách hiện có ở `supabase/migrations/20261122000200_rls.sql:179-186`).

| Migration | Nội dung | G |
|---|---|---|
| `trusted_fixes` | `_service_fee()` thay số 3000. Trigger `_campaign_insert_guard` ép bộ đếm về 0, check `>= 0`. Tách policy `*_admin` (campaigns `rls.sql:132`, businesses, frego_codes) thành admin_read (`is_admin()`) và admin_write theo vai. `set_user_status` đổi sang `_require_admin('ops')` (`rpc.sql:380-385`). **Chuyển các lệnh update/insert trực tiếp trong `packages/core/src/services/admin.ts` (khoảng dòng 561, 1289, 1304, 1318, 1665, 1983, 1995) sang RPC.** RPC tự ghi `audit_logs`, lấy người làm và vai từ `auth.uid()`. **Bỏ policy `audit_admin_insert`** (`rls.sql:163`) | G17, G18 |
| `wallet_deduction` | `paused_by` nhận thêm 'wallet'. Hàm `_wallet_available()`. RPC `deduct_wallet_daily()` (vai accounting): **chống trùng chỉ bằng `redemptions.deducted_at`** (`schema.sql:368`), mỗi lần chạy xử lý mọi dòng chưa trừ có `used_at` trước 00:00 hôm nay giờ Asia/Ho_Chi_Minh, `for update`. Ghi trạng thái lỗi theo dòng để QT 7 "chạy lại dòng lỗi". **Sửa `_campaign_guard`** (`20261127000600_paused_by.sql:19-29`): chiến dịch dừng vì 'wallet' chỉ chạy lại được khi `_wallet_available()` > 0; guard không ghi đè 'wallet' thành 'business'. RPC hoàn tiền thủ công cho accounting (nếu P20 chọn làm) | G01, G19 |
| `campaign_rules` | `campaigns.days_of_week smallint[]` + grant update cho DN. Dựng lại `campaigns_public`. **Viết lại `record_trip`** (`20261127000900_user_fixes.sql`): kiểm bán kính, ngày, giờ, `daily_cap`, ngân sách, ví khả dụng, **giới hạn mỗi người mỗi chiến dịch mỗi ngày** (P16). **Lấy `amount` ở máy chủ** (campaigns, user_vouchers, public_codes), bỏ giá trị máy khách gửi. `record_trip` chỉ phát mã, **không** ghi redemption. **RPC mới `mark_opened(tripId)`**: idempotent, `for update`, ghi redemption, cộng `spent` và `used_count`, tính amount ở máy chủ. `mark_code_used` (`honest_code_used.sql:8`) chỉ đổi trạng thái/nhắc báo giá, không tính tiền lần hai. Điểm đến lưu **làm tròn hoặc chỉ mã ô lục giác** (P21). Đổi check constraint loại: `businesses.category` (`schema.sql:124`), `pois.kind` và `favorite_places.kind` (`20261204001400_explore.sql:16-17,53-54`), hoặc chuyển sang bảng tham chiếu loại; cập nhật seed và view. Trigger `_business_category_sync` | G02, G06, G14 |
| `admin_ops` | `admin_set_public_code_status`, `admin_reopen_public_code`, `admin_set_welcome_quota`, `admin_set_reward_active`, `admin_set_business_category` (DN không sửa được category), `send_due_broadcasts()` (`skip locked`, giờ yên lặng 22:00–7:00, **tối đa 2 tin ưu đãi chung/tuần** theo `docs/spec.md:66`). Admin đọc chuyến của người dùng qua RPC có ghi audit; support không đọc trực tiếp `trips` (sửa `trips_self_read`, `rls.sql:107`). Tất cả ghi `audit_logs` | G03, G05, G11, G14, G21 |
| `provider_promos` | Bảng `provider_promos` + RLS (anon đọc bản live, ops ghi) + seed Green SM | G12 |
| `shop_offer_codes` | `ad_banners` thêm `offer_title/from/to` (grant cho owner). `businesses.offer_code_prefix` (DN không sửa). Bảng `shop_offer_codes` (có user_id, **DN không có policy select**). RPC `my_shop_offers`, `check_shop_offer_code`, `use_shop_offer_code`, `shop_offer_stats`. Luật phát: một mã mỗi khách mỗi quán mỗi ngày, chỉ khi chuyến trong ngày đã `mark_opened` với mã `cp:` của quán. Giới hạn thử theo tài khoản **và** theo quán. Vai xác nhận theo P10 | G09-B |
| Có điều kiện | `push_tokens` (P19). `consents.contacts` (chỉ khi 5j được chốt, P5/P6). `meetups`, `meetup_members` (trạng thái pending/accepted/declined) (G24). `request_data_delete` (G23). `refresh_stats` (G04). `targeted_*` (G08) | Chờ chốt |

**Lỗi tiền đã kiểm trong code hiện tại**
- Mốc tính phí phụ thuộc app: `scheduleCodeUsed` gọi `simulateCodeUsed` sau khoảng 4 giây (`apps/mobile/src/components/screens/flow/openProviderApp.ts:55-64`, `apps/mobile/src/app/chuyen/mo-app.tsx:45`). Sửa: app gọi `mark_opened` khi bấm Mở app.
- `record_trip` chạy ngay khi bấm chọn hãng ở So giá (`apps/mobile/src/app/chuyen/so-gia.tsx:51` → `packages/core/src/services/user.ts:1303-1313`), trước popup 2c/2d. Vì vậy **không được** tính phí trong `record_trip`.
- `amount` do máy khách gửi: `user.ts:1311` → `record_trip` giữ nguyên item (`user_fixes.sql:43`) → `mark_code_used` cộng `spent` bằng `v_code->>'amount'` (`honest_code_used.sql:39,46-48`).
- Không có giới hạn theo người: dùng xong voucher là được phát voucher mới (`user_fixes.sql:31-41`).
- Vai quản trị fail-open: `actor()` gán 'ops' khi `adminRole` null (`packages/core/src/services/admin-ops.ts:734`).

### 3.2 Service core (`packages/core/src`)

- **Hàm dùng chung mới**
  - `format.ts`: hàm giá trung bình "~7.000đ". Trung bình = (thấp+cao)/2, làm tròn tới nghìn, 0,5 lên. Có nhãn đọc "khoảng 7.000 đồng". Quy tắc "mức giảm < đầu thấp" vẫn tính trên khoảng.
  - `rules/campaignOfferingAt(camp, ts)`: `vouchers.ts`, `explore.ts` và SQL cho cùng kết quả.
  - `ADMIN_PERMISSIONS` + `canAdmin(role, action)`: **null hoặc vai lạ = không có quyền**.
  - `remindText(offsets, startsAt)` cho 4j (có điều kiện).
- **`createUserService`**: `pickVehicle`/`attachForVehicle` cho 2a' (gọi `record_trip` ở bước chọn hãng). `markOpened(tripId)` thay cho việc app tự tính phí. `autoPromos` đọc `provider_promos`, DEMO dùng catalog làm dự phòng. `shopOffers` dùng `my_shop_offers`. Ràng buộc vị trí ↔ ghi khám phá. Dự phòng landmark (G15). Nối `createExploreService` vào `apps/mobile/src/lib/api.tsx`.
- **`createExploreService`**: bỏ `local.visits` (Đã đến chỉ tính từ trips). Ba tab Đề xuất / Gần đây / Hay đến. Đếm lượt theo ô lục giác của điểm đến.
- **`createBusinessService`**: `getOverview` thêm check-in, lượt thích, lần nhắc nạp. Form chiến dịch thêm `hoursMode`, `daysOfWeek`. `getWallet` lấy dòng trừ thật. Hồ sơ thêm landmark, giờ theo ngày, ghim. Mới: `withdrawAd`, `checkCounterCode`, `confirmCounterCode`, `listCounterCodesToday`.
- **`createAdminService` / `createAdminOpsService`**: `setPublicCodeStatus`, `reopenPublicCode`, `setBusinessCategory`, `runWalletDeduction`, `retryDeductionRow`, `setWelcomeQuota`, `setRewardActive`, `sendDueBroadcasts`, CRUD `provider_promos`. `remindTopup` ghi `campaign_events`. Mọi hàm ghi đi qua RPC và kiểm `canAdmin`.
- **Test parity** (`packages/core/test/sql-parity.test.ts`): (1) RPC trong `memory.ts` khớp `create function` trong migrations, có **allowlist** cho hàm nội bộ và trigger (`_require_admin`, `_gen_code`, `_campaign_guard`…); (2) `_service_fee()` bằng `brand.serviceFeePerCode`; (3) **một bộ kịch bản chung** (dữ liệu vào → kết quả mong đợi) chạy ở cả vitest và db:test.

### 3.3 Thành phần UI dùng chung

**App** (`apps/mobile/src/components/ui`, `components/motion`, `theme/tokens.ts`)
- Token v3.2, giữ alias tên cũ đến cuối M4.
- Chữ, giá, mã: `T`, `Price` (dùng hàm giá "~"), `Code`.
- Nút và chọn: `Button` (btn, btn-2, btn-o, white), `Selectable`, `FilterChip`, `Chip`.
- `Ticket` (gộp 4 thẻ vé cũ) theo quyết định đã chốt: markup v3.1, bỏ GC-07 (`docs/progress.md:192`); mã quán tặng có cuống hình xe kèm logo hãng (`:193`); icon quán 20px trước tên quán ở thân vé (`:194`). Màu cuống cam/tím theo câu T1.
- `Hero` (gộp PointsHero, VoucherHero), `Object3D`, `VehicleTile`, `ListRow`, `Avatar`, `AvatarStack`, `CheckRow`.
- `Sheet` (gộp 3 kiểu), `ExploreSheet`, `NavBar` 5 ô (nhãn 5 ô cùng một hàng).
- `StateView` (skeleton, trống, lỗi), `Toast`.
- Chuyển động: `Pop`, `FadeIn`, `PriceSwap`, `Shake`, `Celebrate`. Bỏ Float, Blink, Shimmer, Rise stagger.
- Tiện ích: `lib/haptics.ts` (expo-haptics **đã duyệt** ở `docs/plan.md:555,770`; bỏ qua trên web), `lib/openMaps.ts` (mở Apple/Google Maps của máy, dự phòng link web; `docs/progress.md:159`), chia sẻ địa điểm bằng `Share` của RN (`docs/plan.md:458`), `assets/3d/index.ts`.
- Icon mới thêm vào `packages/core/src/icons.ts`.

**Web** (`apps/web/src/components`)
- `CopyText` 3 bước: clipboard → execCommand → hộp chữ "Nhấn giữ để chép". Thay `CopyField.tsx` và `InviteCode.tsx`.
- `RoleGate` (ẩn hoặc khóa nút ngoài vai, kèm dòng "Chỉ …").
- `PinMap` chuyển sang thư mục dùng chung (DN 7 và QT 2 dùng).
- Token Segmented #5F5E5A (phạm vi theo T3).

**Dùng chung app và web**: `format.ts`, `icons.ts`, `brand.ts`, bảng ngành → loại → ảnh 3D (`catalog.ts`). Ảnh 3D có bản sao ở `apps/web/public/3d` cho `/moi` (và `/r` nếu làm 5j).

---

## 4. Các giai đoạn

Mỗi giai đoạn kết thúc bằng: `pnpm test`, `pnpm typecheck`, `pnpm lint`, db:test xanh trên CI. App chụp bản web 390×844, so với bảng V32, người duyệt tích trong mẫu PR. Web xem ở 1440 và 390. Cập nhật `docs/progress.md`. Lưu ý: `pnpm lint` của mobile chỉ là `tsc --noEmit` (`apps/mobile/package.json:53`), nên kiểm tiếp cận bằng grep CI.

### M0a · Cứu tài sản, git, CI (S, 2–3 ngày)
- **Xin phép làm ngay, không chờ duyệt cả kế hoạch (B11):** chép ảnh 3D, id Thiings, script tô màu xe, 12 xe đã tô, `v32.css`, tài liệu RECIPE/GUIDE/FLOW5J từ thư mục tạm của phiên (`…/scratchpad/{thiings,tint_out,v31kit,khampha}`) vào `tools/3d/` và `docs/design/v32/`. Ghi nguồn và giấy phép Thiings bản free vào `LICENSES.md`.
- Đồng bộ git, PR gộp `web-cloudflare`.
- Sửa `ci.yml` (3 job + mobile lọc theo paths), `.node-version`, `.gitattributes`, mẫu PR, đổi số quyết định 0002 trùng.
- Soạn bản sửa `docs/spec.md` và `CLAUDE.md` (phạm vi, giá "~", định nghĩa "mã được dùng") để anh/chị duyệt.
- **Xong khi:** CI xanh trên PR đầu tiên với đủ job; `git status` sạch; `tools/3d` có đủ file.

### M0b · Staging và EAS (M, khoảng 1 tuần, xong trước M3)
- Supabase staging + Auth staging (SMS, Anonymous, 3 vai QT). `env.staging` trong wrangler, staging.frego.vn. Nhập `pois` cho staging bằng `supabase/scripts/import-osm-pois.mjs`.
- EAS: fingerprint, channel, environment, `blockedPermissions` RECORD_AUDIO, sửa chuỗi quyền máy ảnh. Dev APK Android. iOS làm khi có tài khoản Apple, **không chặn việc khác**.
- **Xong khi:** dev build mở được trên một máy Android thật; staging.frego.vn chạy và đăng nhập OTP thử được.
- **Phụ thuộc:** B1–B7.

### M1 · Lệnh tin cậy nền và quyền quản trị (L, khoảng 1,5 tuần) — backend
- Migration `trusted_fixes`, gồm chuyển các lệnh ghi trực tiếp trong `admin.ts` sang RPC và ghi audit ở máy chủ.
- `memory.ts` cho G16: lọc `uv:` theo người dùng, tăng `usedCount`, kiểm ngân sách.
- `canAdmin` fail-closed; sửa `admin-ops.ts:734`. Web `WebSession.adminRole`; DEMO đăng nhập được 3 vai.
- Test parity (allowlist + bộ kịch bản chung).
- **Test:** chèn chiến dịch spent=-1 thì về 0; kế toán gọi `set_user_status` bị từ chối; B dùng `uv:` của A thì lỗi; tài khoản không có admin_role không thấy nút ghi; máy khách không insert được `audit_logs`; db:test cho từng vai (ops/accounting/support).
- **Xong khi:** test parity qua; 3 vai DEMO thấy đúng nút.

### M2 · Bộ thành phần v3.2 cho app (L, 2–3 tuần) — mobile, song song M1
- Script xuất ảnh 3D (`tools/3d/export.mjs`) + registry. Token, thành phần ở 3.3. Hàm giá "~" trong `format.ts` (có test). NavBar 5 ô, route `(tabs)/kham-pha` tạm là màn chờ. Cài expo-haptics (đã duyệt). Cập nhật `dev/thanh-phan` theo V32-ThanhPhan.
- **Xong khi:** gallery khớp V32-ThanhPhan (người duyệt tích); 24 màn cũ không vỡ; tổng ảnh 3D < 1,5 MB; bật "giảm chuyển động" thì không còn chuyển động lặp; grep CI không thấy `Pressable` thiếu `accessibilityRole`.

### M3 · Tiền: trừ ví, điều kiện phát mã, mốc tính phí (L, khoảng 2 tuần) — backend
- Migration `wallet_deduction` và `campaign_rules`. Dùng chung `campaignOfferingAt`.
- App: bỏ `scheduleCodeUsed` tính phí; màn Mở app gọi `markOpened` khi bấm Mở app (và Chép mã nếu P1 chọn).
- Web: DN 2 (cột khung giờ, ngày), DN 3 (form giờ/ngày), DN 5 Ví (dòng trừ thật, cảnh báo ví G19, ẩn tự nạp), DN 6 (khung giờ, ngày). QT 7: nút "Chạy trừ ví", "Chạy lại dòng lỗi", hoàn tiền (theo P20).
- **Test (vitest + db:test):**
  - Trừ ví: chạy hai lần không trừ thêm; mốc 23:59/00:01 giờ VN; bỏ lỡ 3 ngày thì lần chạy sau trừ đủ; ví thiếu một nửa xử lý theo P2; dừng 'wallet' thì chưa nạp không chạy lại được, nạp xong thì được.
  - record_trip: ngoài bán kính, ngoài giờ, sai ngày, quá cap, ví không đủ đều bị từ chối; **một người mở 5 lần chỉ nhận số mã theo P16**; gửi `amount` giả thì vẫn tính đúng số ở máy chủ.
  - mark_opened: **chọn hãng rồi quay lại thì không bị tính phí**; mở app hai lần chỉ tính một lần; `mark_code_used` sau đó không tính lần hai.
  - Số đối soát: cùng bộ seed, tính theo mốc cũ và mốc mới rồi so, ghi chênh lệch vào release note.
- **Phụ thuộc:** M1, M0b, P1–P4, P16.

### M7 · Ưu đãi chung của hãng G12 (M, khoảng 4 ngày) — ngay sau M3
- Migration `provider_promos`, mục mới trong QT 11, So giá (2b) và landing đọc từ bảng. Phần gửi tin qua QT 9 tách ra, làm sau migration `admin_ops` (M5).
- **Xong khi:** ưu đãi hết hạn không còn hiện ở So giá.

### M4 · App: luồng người dùng chính (L, 3–4 tuần) — mobile, sau M2
Năm đợt, mỗi đợt một PR:
1. **Bắt đầu:** 0a–0e, Quà chào mừng, ràng buộc công tắc vị trí ↔ ghi khám phá. **Không** thêm consent danh bạ (chuyển sang M9).
2. **Chọn chuyến:** Trang chủ có hàng chọn loại xe, 1g, 1b–1f. Giá dạng "~".
3. **Đặt xe:** 2a, **2a'** (đọc `provider_promos` từ M7), 2b, 2j, 2c, 2d/2i, 2e/2g/2h, 2f. Báo giá **giữ ô "Nhập số tiền bạn đã trả · +50"** (lệch ≤ 30%) và chip +10 (`docs/spec.md:64`, `docs/progress.md:267`); đánh dấu `docs/plan.md:798` là đã thay.
4. **Ví và điểm:** 3, 3b, 3h, 3c, 3d, 3i, 3e, 3f, Ví › Tại quán (nút Chỉ đường mở bản đồ máy). Thẻ "Vì bạn hay đến…" và 3c "Voucher tặng riêng" (`V32-ViVoucher`): nếu G08 được chốt thì làm sau G08; nếu không thì sửa canvas trước khi code (bỏ thẻ "Quà riêng", giữ mã theo vùng). Lịch sử có dòng +10.
5. **Tài khoản:** 4a–4i. 4f: phần tin trong app làm ngay; phần trạng thái quyền thông báo, nhắc hết hạn trước 3 ngày, nhắc báo giá theo P19. Hàng "Lịch hẹn" chỉ khi G24 được chốt.
- **Phụ thuộc:** đợt 3 sau M3 và M7.
- **Xong khi:** mỗi màn có ảnh so sánh được duyệt; không màn nào có hai nút tím đặc (checklist PR); vùng chạm ≥ 44; grep CI sạch.

### M5 · Web DN/QT nối canvas (L, khoảng 3 tuần) — web, sau M1
- `nav.ts`, token, `CopyText`, `RoleGate`.
- DN 0 Đăng ký, 1 Tổng quan, 2 Chiến dịch, 3 Tạo chiến dịch, 4 Báo cáo, 5 Ví, 6 Chi tiết chiến dịch, 7 Hồ sơ. QT 1–13 (gồm QT 13 Ảnh bìa).
- QT 2: hiện ghim cũ/mới và vùng tính lại khi đổi địa chỉ ("dời 120 m"), bán kính, khung giờ/ngày (G06, G15).
- QT 4: nhãn "Biên nhận email" theo trạng thái thật (đang tắt), như G21.
- G04 dự phòng: mọi biểu đồ đọc `stats` hiện "Chưa có số liệu" khi trống, ẩn ô dưới 5 lượt.
- Trang `/moi/[ma]` theo V32-TrangMoi (Inter, ảnh 3D ở `apps/web/public/3d`).
- Migration `admin_ops`. Service G10, G15, G19, G20.
- **Test:** mã 'checking' chưa lên app, bấm "Cho hiện" thì thấy; quota không giảm dưới số đã phát; `send_due_broadcasts` chỉ gửi người bật promo, không trùng, không quá 2 tin/tuần, không gửi trong giờ yên lặng; support không đổi được trạng thái mã và không đọc trực tiếp `trips`.
- **Xong khi:** thêm tiêu chí "stats trống thì không có ô nào hiện số mẫu".
- **Phụ thuộc:** DN 2/3/5/6 và QT 7 cần M3.

### M6 · Ưu đãi tại quầy G09-B (XL, khoảng 1,5 tuần) — web, core, app Ví
- Migration `shop_offer_codes`. DN 8 viết lại 2 cột, có panel xác nhận mã. QT 2 duyệt banner và ưu đãi cùng lúc, có 3 mục kiểm tay. App: Ví › Tại quán.
- **Test:** một khách một mã mỗi quán mỗi ngày; chỉ phát khi có chuyến đã `mark_opened` với mã của quán; mã hết hạn qua 00:00 giờ VN; dùng hai lần báo "đã dùng lúc …"; quán khác không kiểm được; kết quả không có userId; vượt giới hạn thử (theo tài khoản và theo quán) bị chặn; vai không được phép (theo P10) bị từ chối.
- **Phụ thuộc:** M3, P10.

### M8 · Khám phá giai đoạn 1 (XL, khoảng 3 tuần) — mobile và core
- Nối `createExploreService`. `ExploreMap` và `ExploreMap.web`, lớp lục giác (chỉ vẽ ô trong khung nhìn). Ghim 3D. Màn 5a–5i. Ghi "Khi mở app" bằng `watchPositionAsync`. Mở rộng `CategoryKey` lên 41 loại (đã có migration đổi constraint ở M3). Nút Chỉ đường và Chia sẻ ở 5b/5c.
- Nếu P18 giữ quyết định 04/12 (chạy nền): thêm khai báo quyền nền iOS/Android trong `app.json`, giải trình store, dùng `expo-task-manager` đã có (`apps/mobile/package.json:24`). Nếu hoãn: ghi `docs/decisions`, sửa `docs/plan.md:443`, quyết gỡ hay giữ `expo-task-manager`.
- **Phụ thuộc:** M2, M3, spike S2, pois trên staging.
- **Xong khi:** đo bằng Android Studio Profiler (hoặc Perf Monitor của RN) trên **một máy Android tầm trung có tên cụ thể** (ghi vào `docs/research/`): kéo/zoom ≥ 50 fps với 349 ô và 30 ghim. Test explore: Hay đến xếp đúng; Đã đến không cộng dữ liệu lưu trên máy.

### M9 · Rủ bạn và Lịch hẹn G24 (XL, khoảng 3 tuần) — CÓ ĐIỀU KIỆN
- Migration meetups, meetup_members (pending/accepted/declined, đổi ý), push_tokens nếu P19 chưa làm, consent danh bạ nếu P6 giữ. `services/meetup.ts`. Route `ru-ban/*`, `lich-hen`, `r/[ma]`. Web `/r/[ma]` có OG, noindex, CopyText. AASA, assetlinks. 5j4 có Từ chối/Đồng ý; 5j5 có "Đổi ý: từ chối" và xóa khỏi lịch khi từ chối (theo P7).
- **Phụ thuộc:** S1, S3, S5, S6; thư viện; sửa spec.
- **Xong khi:** chỉ thành viên thấy hẹn; `meetup_public` không lộ id; hủy hoặc từ chối thì thông báo cục bộ bị hủy; link /r mở được từ Zalo trên 2 nền tảng.

### M10 · Phần chờ chốt và phát hành
- **G04:** `refresh_stats` (job hoặc tính khi mở), ngưỡng 5.
- **G23**, **G08** (nếu chốt; G08 phải xong trước M4 đợt 4).
- **Hạ tầng ra mắt** (ghi vào `docs/phat-hanh.md`): tự chạy Valhalla (`docs/progress.md:55`), máy chủ tile riêng (`:47`), key Goong (`:61`), Google Maps Android key (`:48`), số tài khoản `brand.bank` (`:90`), khóa payOS thật, nhập `pois` cho prod (hỏi trước).
- **Pháp lý và đo lường:** pháp chế duyệt Chính sách dữ liệu và Điều khoản (Nghị định 13, có ghi khám phá); Analytics + UTM + sự kiện chuyển đổi (thư viện theo L7) nếu chưa làm sớm hơn; OTP SMS thật.
- **Phát hành:** tạo Supabase prod (hỏi trước khi push), `db push` prod, rồi mới deploy web production (frego.vn rời DEMO, theo B5). `eas submit` lên TestFlight / Play Internal. Gắn link store vào `brand.ts`.

**Tổng thô:** M0a–M7 khoảng 14–16 tuần công. Khám phá thêm 3 tuần. Rủ bạn và Lịch thêm 3 tuần. Hai người (mobile, backend/web) còn khoảng 9–11 tuần lịch.

---

## 5. Bản đồ chia việc song song

| Luồng | Sở hữu file (chỉ luồng này sửa) | Làm cùng lúc được với |
|---|---|---|
| **A · Backend/core** | `supabase/migrations/*`, `supabase/tests/*`, `packages/core/src/db/memory.ts`, `db/types.ts`, `db/schema.ts`, `services/*` (trừ explore khi làm M8), `rules/`, `format.ts` | B, C (C chỉ gọi service) |
| **B · Mobile UI** | `apps/mobile/src/theme`, `components/*`, `app/*`, `assets/3d`, `tools/3d`, `app.json`, `eas.json` | A, C |
| **C · Web** | `apps/web/src/app/*`, `apps/web/src/components/*`, `lib/nav.ts`, `globals.css`, `wrangler.jsonc`, `apps/web/public/3d` | A, B |
| **D · Hạ tầng** | `.github/*`, `.gitattributes`, `.node-version`, README, `docs/decisions/*`, `docs/phat-hanh.md` | Tất cả |

**Điểm nghẽn phải tuần tự**
- `memory.ts` và `db/types.ts`: mỗi lúc một nhánh sửa. Tên migration đặt lúc merge (không giữ số trước).
- `icons.ts`, `catalog.ts`: chỉ luồng B sửa, gộp sớm trong M2. Riêng bảng ngành → loại (P11) do luồng A sửa cùng migration constraint ở M3.
- `user.ts`: M3 (record_trip, markOpened) → M7 (provider_promos) → M4 đợt 3 (2a').

**Cặp chạy cùng lúc:** M0a + M1 + M2 · M3 + M4 đợt 1–2 · M7 + M4 đợt 2 · M5 + M4 đợt 3–5 · M6 + M8 (khác file, trừ phần Ví của app).

---

## 6. Spike nên làm trước (mỗi cái tối đa 0,5–1 ngày, ghi kết quả vào `docs/research/`)

| # | Spike | Trả lời câu hỏi | Chặn |
|---|---|---|---|
| S0 | Dev build Android (và iOS nếu có) với runtimeVersion fingerprint | Thoát được Expo Go không, luồng cũ còn chạy không | Phần native |
| S1 | db:test xanh trên CI, cài Postgres không có `|| true` | SQL tiền được kiểm trên Postgres thật | M1, M3 |
| S2 | 349 ô lục giác + 30 ghim ảnh trên react-native-maps, máy Android tầm trung có tên và iPhone, đo bằng Profiler | Giữ react-native-maps hay đổi MapLibre | M8 |
| S3 | Tấm kéo + cuộn danh sách trên bản đồ bằng Animated + PanResponder | Đạt thì giữ quyết định "không thêm Reanimated/gesture-handler" (`docs/plan.md:771`). Không đạt thì hỏi lại | M8, M9 |
| S4 | 40 ảnh 3D trong danh sách với RN `Image` | Đạt thì giữ "không thêm expo-image" (`docs/plan.md:771`). Không đạt thì hỏi lại | M2 |
| S5 | expo-calendar: quyền chỉ ghi và đầy đủ, tạo rồi xóa sự kiện | 5j5 có tự xóa khỏi lịch được không | M9 |
| S6 | Link /r dán vào Zalo, Messenger; AASA qua OpenNext | Universal link có bị trình duyệt trong app chặn | M9 |
| S7 | Một tin đẩy thật qua Expo Push (FCM, APNs) | Chi phí cấu hình push | M4 đợt 5 (nếu P19), M9 |
| S8 | Deep link `grab://`, `be://`, `xanhsm://` trên máy thật ở Việt Nam | Scheme đúng không, điểm đến Grab còn chạy không | M4 đợt 3 |
| S9 | `opennextjs-cloudflare build --env staging` trên Workers Builds | Staging chạy được bằng cờ env không | M0b |
| S10 | Landing, `/moi` trên WebView Zalo/Facebook iOS 16.x | Tailwind v4 có vỡ giao diện không | M5, M9 |

---

## 7. Rủi ro và cách giảm

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Mất ảnh 3D và script tô xe vì nằm trong thư mục tạm của phiên | Cao, có thể xảy ra ngay | Xin phép chép riêng ngay (B11), không chờ duyệt cả kế hoạch |
| Máy khách sửa `amount` để đổi số tiền trừ của DN (`honest_code_used.sql:39,46-48`) | Cao | Lấy amount ở máy chủ trong `record_trip` và `mark_opened`; test gửi amount giả |
| Một tài khoản (hoặc nhiều số) tiêu hết suất và ngân sách quán | Cao | Giới hạn mỗi người mỗi chiến dịch mỗi ngày (P16), kiểm cả SQL và JS |
| Tính phí khi khách chỉ chọn hãng rồi quay lại | Cao | `record_trip` chỉ phát mã; tính phí ở `mark_opened` khi bấm Mở app |
| Chiến dịch dừng vì ví được chạy lại khi chưa nạp (`paused_by.sql:19-29`) | Cao | Sửa `_campaign_guard` trong migration `wallet_deduction`, có db:test |
| Giấy phép Thiings bản free có thể cấm dùng thương mại | Cao | Mua gói Indie trước khi phát hành store hoặc OTA tới người dùng thật. Ghi `LICENSES.md` |
| OTA làm crash bản build cũ khi thêm mô-đun gốc | Cao | Đổi sang fingerprint trước khi thêm thư viện native |
| Lỗi SQL phần tiền (trừ hai lần, lệch ngày, bỏ lỡ ngày) | Cao | Chống trùng bằng `deducted_at`, `for update`, giờ Asia/Ho_Chi_Minh, db:test bắt buộc, bộ kịch bản chung |
| Migration merge sai thứ tự làm `db push` từ chối | Cao | Đặt tên lúc merge, CI kiểm tên tăng dần |
| Web production đi trước schema production | Cao | frego.vn giữ DEMO đến M10; sau đó deploy web chỉ sau `db push`; expand/contract |
| Siết RLS làm hỏng màn QT đang ghi trực tiếp (`admin.ts`); DEMO không bắt được vì memory không có RLS | Trung bình | Chuyển sang RPC trong M1; db:test từng vai |
| Vai quản trị null thành 'ops' (`admin-ops.ts:734`) | Trung bình | `canAdmin` fail-closed, có test |
| Mở rộng 41 loại địa điểm gãy insert vì check constraint | Trung bình | Đổi constraint hoặc bảng tham chiếu ở M3, có db:test |
| Lộ tọa độ điểm đến của từng chuyến cho mọi vai QT | Trung bình | Làm tròn/lưu ô lục giác, đọc qua RPC có audit, ghi thời hạn lưu vào spec (P21) |
| Staging dùng chung kênh payOS thật, webhook cộng nhầm môi trường | Trung bình | Kênh riêng hoặc để trống; mỗi môi trường một URL webhook |
| Dời mốc tính phí làm số đối soát khác trước | Trung bình | Test so sánh mốc cũ/mới trên cùng seed; ghi release note |
| Hiệu năng bản đồ Android | Cao | Spike S2, chỉ vẽ ô trong khung, ẩn lục giác khi tấm mở, tắt `tracksViewChanges` sau khi ảnh tải |
| Chính sách Play về danh bạ, vị trí nền | Cao | Chỉ bảng chia sẻ hoặc bộ chọn 1 liên hệ; vị trí nền theo P18 |
| Play hỏi quyền `RECORD_AUDIO` không cần (`app.json:34-35`) | Thấp | `blockedPermissions` ở dev build đầu tiên |
| iOS từ chối vì chuỗi quyền máy ảnh sai mục đích | Trung bình | Sửa trong M0b |
| Trình duyệt Zalo/Facebook: iOS ≤ 16.3 vỡ Tailwind v4, chép bị chặn | Trung bình | `CopyText` 3 bước, spike S10, chốt T4 |
| Đổi token toàn cục làm lệch màn chưa chuyển | Trung bình | Alias, so ảnh từng màn, xóa alias cuối M4 |
| `CLAUDE.md` và spec lệch canvas (24 màn, khoảng giá, DN 0–7) khiến agent sau làm theo bản cũ | Trung bình | Soạn bản sửa trong M0a, chờ duyệt (P22) |
| Thiếu máy thật hoặc tài khoản store | Trung bình | Một Android tầm trung và một iPhone; iOS không chặn việc khác |

---

## 8. Câu cần chủ sản phẩm chốt

Danh sách đầy đủ, kèm lựa chọn và khuyến nghị, ở trường `decisions`. Mã nhóm: **B** hệ thống build, **L** thư viện hoặc dịch vụ, **P** sản phẩm và tiền, **T** thiết kế.

**Đã chốt (05/12/2026)**
- B11: chép tài sản ngay. **Đã làm:**
  - `tools/3d/`: ảnh Thiings, 12 xe bản K, công cụ tô màu;
  - `docs/design/v32/`: v32.css, RECIPE, GUIDE, FLOW;
  - `LICENSES.md`.
- B1: lấy nhánh **main** làm nền. Gộp lần lượt `web-cloudflare`, `ban-3-ui-v3`, `sua-loi-uu-tien`, mỗi nhánh một PR.
- B3: GitHub **Free**, giữ kỷ luật PR, chạy gitleaks bằng CLI. Không có branch protection, nên production migration luôn hỏi trước rồi bấm tay.
- B4: **chọn C, chuyển hẳn sang Cloudflare.**
  - Gồm: D1 và/hoặc Durable Objects, Workers API, R2, tự làm đăng nhập. Bỏ Supabase.
  - Lý do của chủ sản phẩm: chi phí, gom một nhà cung cấp, tốc độ tại VN.
  - Bản so sánh: `docs/research/so-sanh-db-cloudflare-supabase.md`. Bản này khuyên A; chủ sản phẩm đã đọc và chọn C.
  - Hệ quả đã biết:
    - khoảng 9–13 tuần công viết lại;
    - v3.2 dời khoảng 2–3 tháng;
    - phải sửa quy tắc RLS/RPC trong `CLAUDE.md`, bản sửa chờ duyệt.
  - Các mục 2, 3.1, 4 ở trên đang viết cho Supabase. Chúng sẽ được thay bằng bản thiết kế cho C.

**Thứ tự cần trả lời:**
1. Ngay: B11 (chép tài sản 3D), P22 (nới phạm vi).
2. Trước M0: B1–B7.
3. Trước M2: L2, L4, T1–T3, T6.
4. Trước M3: P1–P4, P16, P20, P21, P11.
5. Trước M4 đợt 4–5: P14, P19.
6. Phần còn lại khi tới giai đoạn tương ứng.

Câu đã bỏ vì đã chốt trong tài liệu: expo-haptics (`docs/plan.md:555,770`), +10/+50 điểm (`docs/spec.md:64`, `docs/progress.md:267`), chọn phương án G09 (`docs/plan.md:64`), mốc tính phí G01 (`docs/plan.md:62`; chỉ còn hỏi chi tiết ở P1).

### Ghi chú phản biện

**Đã nhận** (tóm tắt): tách `mark_opened` khỏi `record_trip`; amount lấy ở máy chủ; giới hạn theo người; sửa `_campaign_guard`; đặt tên migration lúc merge; frego.vn giữ DEMO đến M10; preview PR chạy DEMO; chuyển ghi trực tiếp `admin.ts` sang RPC và bỏ insert audit từ máy khách; `canAdmin` fail-closed; đổi check constraint loại; grant cột theo từng migration; bảo vệ tọa độ chuyến; chống trùng bằng `deducted_at` và xử lý ngày bỏ lỡ; M7 ngay sau M3; consent danh bạ sang M9; payOS và key theo môi trường; tách M0a/M0b; tiêu chí đo được; parity có allowlist và kịch bản chung; CI 3 job + mobile lọc paths; giới hạn 2 tin/tuần; chặn RECORD_AUDIO; chép tài sản ngay; giá "~"; tin đẩy 4f thành câu chốt; xác nhận lại chạy nền; sửa số màn DN (DN 5 Ví, DN 6 Chi tiết), thêm DN 2/DN 5, QT 2 đổi địa chỉ, QT 7 chạy lại và hoàn tiền, QT 13; G04 dự phòng vào M5; vai xác nhận mã quầy; nhánh G08 cho Ví; giữ ô +50; sửa CLAUDE.md (có duyệt); OTP, analytics, pháp chế; hạ tầng ra mắt và nhập pois; đặc tả Ticket; `/moi` V32; Chỉ đường và Chia sẻ; ghi expo-haptics đã duyệt; Gmail giữ tắt; trạng thái thành viên hẹn; câu bản đồ nhóm 1–2.

**Nhận một phần / bỏ, kèm lý do:**
- "Đưa mốc tính phí thành câu P bắt buộc trước M3": **bỏ phần hỏi lại**. G01 đã chốt "tính phí khi người dùng mở app hãng kèm mã" (`docs/plan.md:62`). Câu `docs/spec.md:61` không mâu thuẫn nếu định nghĩa "được dùng = mở app kèm mã"; vẫn sửa câu spec cho rõ. Chỉ giữ câu P1 về việc "Chép mã" có tính là mở hay không.
- "Chuyển G09-B sang CÓ ĐIỀU KIỆN, mặc định phương án A": **bỏ**. Chủ sản phẩm đã chọn B ngày 05/12 (`docs/plan.md:64`). Phần "hỏi trước khi nới phạm vi, không tự sửa CLAUDE.md" thì nhận (P22).
- "`|| true` nuốt lỗi" trong bản cũ là nhận định sai của tôi; phản biện đúng vì `supabase/tests/run-local.sh:14-17` tự thoát mã 1. Đã sửa câu chữ; vẫn bỏ `|| true` để lỗi cài hiện rõ.
- "Đưa tin đẩy vào phạm vi chính": **nhận một phần**. Thêm thư viện phải hỏi trước theo CLAUDE.md, nên chuyển thành câu P19 + L6 thay vì tự đưa vào GỒM.
- Mục "Chạy song song một tuần trên staging": nhận góp ý, thay bằng test so sánh mốc cũ/mới trên seed.

### Danh sách câu cần chốt (kèm khuyến nghị)

#### B11 · Cho phép chép ngay tài sản thiết kế (ảnh 3D, id Thiings, script tô xe, 12 xe đã tô, v32.css, RECIPE/GUIDE/FLOW5J) từ thư mục tạm của phiên vào tools/3d/ và docs/design/v32/, không chờ duyệt cả kế hoạch?
- Đồng ý, chép ngay (chỉ thêm file, không xóa gì)
- Chờ duyệt cả kế hoạch rồi mới chép
**Khuyên:** Đồng ý chép ngay; thư mục tạm có thể bị xóa bất cứ lúc nào

#### P22 · Nới phạm vi từ '24 màn, DN 0–7, QT 1–12' (CLAUDE.md, docs/spec.md:20) sang 64 bảng V32, DN 0–8, QT 1–13; sửa CLAUDE.md và spec (phạm vi, giá dạng ~) sau khi anh/chị duyệt bản sửa?
- Đồng ý nới phạm vi, duyệt bản sửa CLAUDE.md và spec trong M0a
- Giữ 24 màn, chỉ dựng lại giao diện theo V32
- Nới một phần (chọn bảng cụ thể)
**Khuyên:** Đồng ý nới phạm vi; anh/chị duyệt bản sửa CLAUDE.md và spec trước khi code

#### B1 · Đồng bộ git: biến G:/Dev/Frego thành bản clone thật của gatlas-workspace/frego (không xóa file; commit phần chênh qua PR). Lấy nhánh nào làm nền?
- Nền web-cloudflare (mới nhất, 94634e0), gộp vào main
- Nền main, gộp lần lượt web-cloudflare, ban-3-ui-v3, sua-loi-uu-tien
- Giữ cách chép tay như hiện nay
**Khuyên:** Nền web-cloudflare, mở PR gộp vào main; sau đó Workers Builds deploy từ main

#### B2 · Quy trình nhánh
- Trunk-based: chỉ main được deploy, mỗi task một PR, squash merge
- Thêm nhánh develop cho staging, main cho production
**Khuyên:** Trunk-based; staging tự deploy từ main, production bấm tay

#### B3 · Repo GitHub private hay public, gói gì? (branch protection, người duyệt Environment, gitleaks)
- Private, gói Free: không có protection, chạy gitleaks bằng CLI
- Private, gói Team (~4 USD/người/tháng): có protection và người duyệt
- Public: protection miễn phí
**Khuyên:** Private gói Team nếu ngân sách cho phép; nếu không thì Free + gitleaks CLI + kỷ luật PR

#### B4 · Môi trường và Supabase
- 2 project Free (staging + prod), tự tạm dừng khi không dùng
- Staging Free + Prod Pro (~25 USD/tháng, có backup)
- Chỉ một project, chưa có staging
**Khuyên:** Staging Free ngay; Prod Pro khi mở cho người dùng thật

#### B5 · frego.vn chạy gì cho tới khi có bản thật? Staging đặt ở đâu?
- Giữ DEMO ở frego.vn (không khai biến Supabase) tới M10, staging ở staging.frego.vn
- DEMO chuyển sang demo.frego.vn ngay, frego.vn chỉ là landing
**Khuyên:** Giữ DEMO ở frego.vn tới M10 để merge main không bao giờ chạm schema thật; staging ở staging.frego.vn; khi ra mắt mới chuyển DEMO sang demo.frego.vn

#### B6 · EAS: đổi runtimeVersion sang 'fingerprint', chặn quyền RECORD_AUDIO, chuyển người thử sang development build / APK nội bộ?
- Đồng ý, build lại mọi kênh
- Giữ sdkVersion và tăng runtimeVersion bằng tay
- Giữ Expo Go, bỏ các tính năng cần native
**Khuyên:** Đồng ý; OTA preview tự động khi merge main, production bấm tay

#### B7 · Tài khoản Apple Developer (99 USD/năm) và Google Play (25 USD) dưới pháp nhân công ty
- Tạo ngay
- Chỉ Google Play trước, iOS để sau
- Để sau cả hai
**Khuyên:** Tạo cả hai ngay; iOS không chặn các việc khác nếu chậm

#### B8 · Theo dõi lỗi
- Sentry cho app và web (thêm thư viện, gói Free)
- Tạm dùng log Cloudflare + EAS Insights + ErrorBoundary
**Khuyên:** Tạm dùng log + EAS Insights tới khi có người dùng thật; thêm Sentry trước khi lên store

#### B9 · Môi trường test SQL
- Chỉ chạy db:test trên CI (bắt buộc)
- Cài thêm Postgres 16 trên máy dev
- Docker + Supabase CLI trên máy dev
**Khuyên:** CI bắt buộc; cài Postgres 16 trên máy nếu muốn chạy nhanh trước khi đẩy

#### B10 · ESLint cho app mobile (npx expo lint, cài eslint-config-expo)?
- Thêm
- Chưa, lint mobile vẫn là tsc, kiểm tiếp cận bằng grep CI
**Khuyên:** Chưa thêm; dùng grep CI cho accessibilityRole, xem lại sau M4

#### L2 · Tấm kéo trên bản đồ Khám phá: plan.md:771 đã chốt không thêm Reanimated/gesture-handler. Nếu spike S3 cho thấy PanResponder giật trên Android thì sao?
- Giữ quyết định cũ, chấp nhận hoặc đơn giản hóa tương tác
- Khi S3 không đạt thì thêm reanimated + gesture-handler (không thêm @gorhom)
**Khuyên:** Giữ quyết định cũ; chỉ hỏi lại nếu S3 không đạt tiêu chí đo được

#### L3 · Bản đồ native
- Giữ react-native-maps (Apple/Google) + Leaflet web
- Google Maps cả iOS (cần key)
- Chuyển MapLibre RN (thêm mô-đun gốc, viết lại MapSurface/PickMap)
**Khuyên:** Giữ react-native-maps; chỉ đổi nếu spike S2 không đạt

#### L4 · expo-image: plan.md:771 đã chốt dùng Image có sẵn. Nếu spike S4 không đạt thì sao?
- Giữ Image có sẵn với require tĩnh
- Khi S4 không đạt thì thêm expo-image
**Khuyên:** Giữ Image có sẵn; chỉ hỏi lại nếu S4 không đạt

#### L5 · Ảnh 3D Thiings: mua gói Indie (49 USD) khi nào? Có commit ảnh vào git?
- Mua ngay, commit ảnh đã xuất (<1,5 MB), ảnh gốc ngoài git
- Code bằng ảnh 320px bản free, mua trước khi phát hành
- Không dùng Thiings, vẽ lại
**Khuyên:** Mua trước khi phát hành store hoặc OTA tới người dùng thật (theo plan.md:553); commit ảnh đã xuất, ghi LICENSES.md

#### L6 · Thư viện expo-notifications (tin đẩy hệ thống và thông báo cục bộ) cho 4f và nhắc báo giá
- Cài ở M4 đợt 5
- Không cài, chỉ tin trong app
**Khuyên:** Theo câu P19; nếu P19 chọn làm thì cài ở M4 đợt 5

#### L7 · Analytics + UTM + sự kiện chuyển đổi (docs/spec.md:75): dùng gì?
- Thư viện analytics bên ngoài (ví dụ PostHog, cần hỏi gói và chính sách dữ liệu)
- Tự ghi sự kiện vào bảng Supabase (không thêm thư viện)
- Để sau phát hành
**Khuyên:** Tự ghi sự kiện tối thiểu (so giá → mở app hãng → báo giá) vào bảng có RLS; xem lại thư viện khi có người dùng thật

#### P1 · Mốc tính phí đã chốt là 'mở app hãng kèm mã' (plan.md:62). Ghi redemption bằng RPC mark_opened ở màn Mở app (không phải lúc chọn hãng ở So giá). Bấm 'Chép mã' (không mở app) có tính là dùng không?
- Chỉ bấm 'Mở app' mới tính
- Cả 'Mở app' và 'Chép mã' đều tính
**Khuyên:** Chỉ 'Mở app' tính; Chép mã không tính để DN không trả cho mã chưa chắc dùng

#### P2 · Ví không đủ khi trừ hằng ngày
- Trừ tới 0, phần thiếu ghi nợ, dừng chiến dịch paused_by='wallet'
- Cho số dư âm
- record_trip từ chối phát mã khi ví khả dụng < mức giảm + phí, nên không bao giờ thiếu
**Khuyên:** Kết hợp: record_trip từ chối khi ví khả dụng không đủ; nếu vẫn thiếu thì trừ tới 0, ghi nợ, dừng 'wallet'; chỉ chạy lại được khi đã nạp

#### P3 · Chạy trừ ví và gửi tin đến hạn tự động bằng pg_cron?
- Bật pg_cron (00:05 trừ ví, mỗi 5 phút gửi tin)
- Trước mắt chỉ bấm nút trên QT
**Khuyên:** Nút bấm trên QT ở M3/M5 (lần chạy sau tự trừ các ngày bỏ lỡ); bật pg_cron khi lên production (hỏi lại trước)

#### P4 · Đổi khung giờ / ngày trong tuần của chiến dịch đang chạy có phải duyệt lại?
- Có
- Không
**Khuyên:** Không (chỉ đổi giờ, không đổi tiền hay vị trí); ghi vào campaign_events

#### P16 · Giới hạn mã quán tặng cho mỗi người
- 1 mã mỗi người mỗi chiến dịch mỗi ngày
- 1 mã mỗi người mỗi chiến dịch mỗi tuần
- Không giới hạn theo người (chỉ daily_cap chung)
**Khuyên:** 1 mã mỗi người mỗi chiến dịch mỗi ngày, kiểm trong SQL và memory.ts

#### P20 · QT 7 canvas ghi 'Hãng báo không có chuyến thì hoàn lại' và có nút 'chạy lại dòng lỗi'. Làm hoàn tiền thủ công?
- Làm RPC hoàn tiền cho vai accounting (SQL + memory.ts, ghi audit)
- Bỏ chữ 'hoàn lại' trên canvas, chỉ làm chạy lại dòng lỗi
**Khuyên:** Làm RPC hoàn tiền thủ công cho accounting; không tự động

#### P21 · Lưu điểm đến của chuyến cho Khám phá và kiểm phát mã
- Lưu tọa độ làm tròn (~100 m) hoặc chỉ mã ô lục giác; QT đọc qua RPC có ghi nhật ký; thời hạn lưu 12 tháng
- Lưu tọa độ chính xác
**Khuyên:** Làm tròn hoặc chỉ mã ô; thời hạn lưu ghi vào spec và chính sách dữ liệu

#### P5 · Phạm vi Rủ bạn (5j) và Lịch hẹn (4j)
- Làm đủ: spec mới, expo-calendar, expo-notifications, backend hẹn, push, /r
- Làm bản gọn: mời bằng link + nhắc cục bộ, không push, không danh bạ
- Để sau
**Khuyên:** Bản gọn sau M8: link /r, nhắc cục bộ, lịch tùy chọn; push để vòng sau

#### P6 · Danh bạ ở 0e và 5j2 (mục đích 'Kết nối danh bạ' đang chờ chốt, progress.md:168)
- Đối chiếu SĐT đã băm để tìm bạn (cần đồng ý riêng, khai Play)
- Chỉ bộ chọn 1 liên hệ của hệ thống + bảng chia sẻ
- Bỏ hẳn danh bạ và công tắc 'Kết nối danh bạ'
**Khuyên:** Chỉ bảng chia sẻ + bộ chọn 1 liên hệ; bỏ công tắc 'Kết nối danh bạ'

#### P7 · Nhắc hẹn và lịch trên iOS nếu quyền 'chỉ ghi' không xóa được sự kiện
- Xin quyền lịch đầy đủ và sửa câu riêng tư
- Bỏ tự xóa khỏi lịch; nhắc bằng thông báo của Frego
**Khuyên:** Nhắc bằng thông báo của Frego, lịch chỉ thêm, không tự xóa

#### P8 · Link mời hẹn
- Route riêng /r/[mã] (mã ≥ 8 ký tự, có hạn) trên frego.vn
- Gộp vào /moi/[mã]
**Khuyên:** /r/[mã] riêng trên frego.vn

#### P9 · Chia sẻ Zalo/Messenger
- Hai nút riêng (cần app_id Meta, đăng ký Zalo developer)
- Một nút 'Gửi lời mời' mở bảng chia sẻ của máy + 'Chép link'
**Khuyên:** Một nút bảng chia sẻ + Chép link

#### P10 · Mã ưu đãi tại quầy (G09-B, đã chọn B): ai được kiểm/xác nhận mã? Canvas ghi 'khách đưa mã cho nhân viên quầy' nhưng business_members.role chỉ có owner/accountant (schema.sql:151)
- Owner + accountant xác nhận
- Thêm vai 'staff' chỉ được kiểm và xác nhận mã
- Chỉ owner
**Khuyên:** Thêm vai 'staff' chỉ kiểm/xác nhận mã (không xem ví, không sửa gì); giới hạn 10 lần kiểm mỗi phút theo tài khoản và theo quán; không tính phí; tiền tố do Frego đặt

#### P11 · Ngành và loại trên bản đồ: 6 ngành canvas và 41 loại địa điểm, trong khi constraint hiện là cafe|book|gym|cake|bowl|tea (schema.sql:124) và 8 loại pois (explore.sql:16-17)
- Chốt 6 ngành cho DN + bảng map sang 41 loại, đổi constraint (hoặc bảng tham chiếu)
- Giữ CategoryKey hiện tại
**Khuyên:** Chốt 6 ngành + bảng map ở catalog.ts; đổi constraint trong migration M3

#### P12 · Phần tính số stats (G04). Phần dự phòng 'Chưa có số liệu' làm ở M5 bất kể câu này
- RPC refresh_stats chạy hằng đêm hoặc bấm tay, ẩn ô có dưới 5 lượt
- Tính trực tiếp khi mở báo cáo
- Chưa làm
**Khuyên:** refresh_stats với ngưỡng 5 ở M10

#### P13 · Xóa dữ liệu (G23)
- Giữ tự xóa ngay như code, sửa chữ canvas
- Theo v3.2: gửi yêu cầu, xử lý trong 30 ngày, QT 12 có nút xóa
**Khuyên:** Giữ tự xóa ngay, sửa chữ canvas

#### P14 · Khách quen / tặng riêng (G08). Thẻ 'Vì bạn hay đến…' ở Ví, màn 3c và 'đã đến 3 lần' ở KhamPhaQuan cần dữ liệu này
- Làm (luật số chuyến 30 ngày, DN bật/tắt và đặt số suất), xong trước M4 đợt 4
- Để sau; sửa canvas trước khi code: bỏ thẻ 'Quà riêng', giữ mã theo vùng
**Khuyên:** Để sau; sửa canvas trước M4 đợt 4

#### P15 · Ma trận quyền quản trị (G18)
- ops là siêu vai, canvas 'Chỉ Kế toán' chỉ là gợi ý
- Tách hẳn: trừ ví và hoàn tiền chỉ accounting, duyệt/khóa chỉ ops; mọi vai xem trang nhưng ẩn nút; vai null không có quyền
**Khuyên:** Tách hẳn theo canvas, fail-closed; nhắc nạp ví thuộc accounting

#### P17 · Ưu đãi chung của hãng (G12) có trừ vào giá sau giảm ở So giá?
- Chỉ là dòng ghi chú
- Trừ vào giá (cần thêm cap và loại xe)
**Khuyên:** Chỉ ghi chú

#### P18 · Khám phá ghi khi chạy nền: plan.md:443 (đã duyệt 04/12) chốt làm cùng giai đoạn 1, nhưng canvas V32-QuyenDuLieu chỉ ghi 'Khi mở app' và Play/App Store khắt khe với vị trí nền
- Giữ quyết định 04/12: làm chạy nền trong M8 (khai quyền nền, giải trình store)
- Đổi: chỉ 'Khi mở app' trong bản này, chạy nền để sau (ghi decisions, sửa plan.md:443, quyết gỡ hay giữ expo-task-manager)
**Khuyên:** Đổi: chỉ 'Khi mở app' trong bản này, khớp canvas và giảm rủi ro duyệt store

#### P19 · Màn 4f: trạng thái quyền thông báo của máy, nhắc voucher hết hạn trước 3 ngày, nhắc báo giá sau chuyến
- Làm đủ: expo-notifications, bảng push_tokens có RLS, job nhắc hết hạn, nhắc báo giá bằng thông báo cục bộ, tôn trọng giờ yên lặng
- Bản gọn: chỉ thông báo cục bộ (nhắc báo giá, hết hạn), chưa có push từ máy chủ
- Chỉ tin trong app, sửa chữ canvas 4f
**Khuyên:** Bản gọn ở M4 đợt 5; push từ máy chủ làm cùng M9 hoặc sau phát hành

#### T1 · Điểm thiết kế treo ảnh hưởng thành phần chung: chiều cao nút 52 hay 56; viền ô nhập #C9CDD8 (~1,6:1); gộp cuống cam/tím về một màu (progress.md:277); So giá bỏ thẻ tím?
- Nút 48 thường, 56 cho cặp Chỉ đường/Đặt xe; viền ô nhập đạt 3:1; giữ hai màu cuống; So giá bỏ thẻ tím
- Giữ nguyên canvas
**Khuyên:** Phương án 1; chốt trước M2

#### T2 · Luồng 2a' (chọn loại xe ở Trang chủ)
- Chế độ của /chuyen/gan-voucher?xe=…
- Route riêng
**Khuyên:** Chế độ của /chuyen/gan-voucher; gọi record_trip ở bước chọn hãng

#### T3 · Đổi --color-muted toàn web sang #5F5E5A hay chỉ cho Segmented?
- Toàn web
- Chỉ Segmented
**Khuyên:** Toàn web (tương phản tốt hơn), rà bằng grep trước

#### T4 · Phiên bản iOS tối thiểu cho trang công khai trong Zalo/Facebook (Tailwind v4 cần Safari 16.4+)
- iOS 16.4+
- Hỗ trợ cả iOS cũ hơn bằng CSS dự phòng cho landing, /moi, /r
**Khuyên:** iOS 16.4+, quyết lại sau spike S10

#### T5 · Sidebar quản trị: giữ mục 'Ảnh tại quán' (canvas không có)?
- Giữ
- Chuyển vào Duyệt
**Khuyên:** Chuyển vào tab của Duyệt cho khớp canvas

#### T6 · plan.md mục 9 (bản đồ nhóm 1–2 theo concept Khám phá) vẫn CHỜ DUYỆT; các màn V32 nhóm 1–2 chưa áp concept này. Apple Maps trên iOS không đổi được kiểu nền
- Làm ở M4 đợt 2 (iOS giữ nền Apple, chỉ đổi ghim và lớp phủ)
- Bỏ, giữ bản đồ nhóm 1–2 như V32 hiện tại
**Khuyên:** Bỏ trong bản này; xem lại sau M8 khi lớp bản đồ Khám phá đã ổn

---

# Kế hoạch: nối app v3.2 với quản trị và cổng doanh nghiệp — CHỜ DUYỆT (05/12/2026)

Báo cáo đầy đủ (ma trận 25 tính năng, 24 lỗ hổng đã kiểm chứng): `docs/ra-soat-v32-admin-dn.md`. Mã G01–G24 dưới đây theo báo cáo đó.

## Tóm tắt
- Đã khớp: ảnh bìa Trang chủ, popup quảng cáo, nạp ví.
- Lỗi nặng nhất không nằm ở màn hình mà ở lệnh tin cậy:
  - ví doanh nghiệp chưa bao giờ bị trừ (G01);
  - máy chủ phát mã quán mà không kiểm vùng, giờ hay giới hạn mỗi ngày (G02);
  - mã công khai thêm mới không bao giờ lên app (G03);
  - bảng số liệu `stats` chỉ có dữ liệu mẫu (G04);
  - tin hẹn gửi của quản trị không tới app (G05).
- Mọi lệnh tin cậy sửa ở cả `memory.ts` (JS) và `supabase/migrations` (SQL), kèm test vitest và `db:test`. Không chạy migration trên production.

## Đợt 1 · Sửa lệnh tin cậy (code, không cần chốt sản phẩm)
1. **G01 · Trừ ví.** Thêm RPC `deduct_wallet_daily(day)`:
   - gom `redemptions` của ngày trước có `deducted_at is null`, theo chiến dịch;
   - mỗi chiến dịch ghi 1 dòng `wallet_transactions` kind `deduction`, số tiền = −(tổng giảm + phí dịch vụ lấy từ `brand.ts`);
   - trừ `wallet_balance`, đặt `deducted_at`;
   - ví về 0 thì tạm dừng chiến dịch.

   Cách chạy trước mắt: nút "Chạy trừ ví" ở QT 7, quyền accounting. Tự chạy lúc 00:05 bằng pg_cron thì hỏi trước.
2. **G02 · Kiểm điều kiện khi phát mã quán.** `record_trip` nhận tọa độ điểm đến và kiểm:
   - `radius_m`, `starts_at`/`ends_at`;
   - khung giờ hoặc giờ mở cửa đúng theo ngày;
   - `daily_cap`, ngân sách.

   `memory.ts` kiểm thêm ngân sách và kiểm mã `uv:` có thuộc người dùng không.
3. **G03 · Mã công khai.** QT 3 thêm nút "Cho hiện" (checking → live) và "Cho hết hạn". Có RPC quyền ops, ghi `audit_logs`.
4. **G05 · Gửi tin hẹn giờ.** RPC `send_due_broadcasts`: tạo `notifications` cho người bật tin khuyến mãi, đặt `sent`, ghi số người nhận thật. Gọi khi mở QT 9 và có nút "Gửi tin đến hạn". pg_cron thì hỏi sau.
5. **G16 · memory.ts khớp SQL.** Sửa `mark_code_used` cho khớp: kiểm `userId`, tăng `usedCount` của mã Frego.
6. **G17 · Chặn chèn bộ đếm.** Trigger `before insert` trên `campaigns` ép các bộ đếm về 0, thêm check `>= 0`.
7. **G18 · Phân quyền quản trị theo `admin_role`.**
   - Web đọc `adminRole` và ẩn hoặc chặn thao tác ngoài vai.
   - RLS duyệt và tạm dừng chiến dịch chỉ cho ops.
   - `set_user_status` chỉ cho ops.

## Đợt 2 · Bổ sung màn DN và QT (code + vẽ canvas, không cần chốt)
- **G06** DN 3: chọn "Giờ mở cửa" hoặc "Khung giờ riêng" (dùng `hours_from/hours_to` đã có), thêm `days_of_week`, đưa vào `campaigns_public`.
- **G10** DN 1 và DN 4: thêm ô "Check-in có ảnh" (`business_checkin_count`) và "Người thích quán" (`place_like_counts`), chỉ số tổng, có trong CSV.
- **G04 (phần nhỏ)** Biểu đồ DN và QT có đường dự phòng, hoặc hiện "Chưa có số liệu" khi `stats` trống.
- **G11** QT 8: hiện "Đã phát X / Y suất" của quà chào mừng, cho ops nâng quota. Cần xử lý báo khi còn dưới 10 suất.
- **G15** DN 7 Hồ sơ:
  - sửa ghim (dùng lại PinMap), địa danh gần quán, giờ mở cửa theo ngày;
  - đăng ký thêm ô địa danh;
  - app: địa danh rỗng thì không hiện "Gần ".
- **G14 (phần nhỏ)** Đổi ngành ở DN 7 thì tính lại loại địa điểm. QT 5 cho ops sửa loại.
- **G19** "Nhắc nạp ví" ghi vào `campaign_events` và hiện cảnh báo ở Tổng quan DN. Đổi chữ "Đã gửi email" thành "Đã nhắc trong cổng doanh nghiệp".
- **G20** Badge và Cần xử lý đếm thêm: ảnh tại quán chờ duyệt, lượt giới thiệu bị giữ, phiếu hỗ trợ mở, mã đang kiểm tra.
- **G21** QT 8:
  - nhãn luật "Biên nhận email" theo trạng thái thật;
  - nút Chạy/Tạm dừng cho từng quà đổi điểm.
- **G12** Bảng `provider_promos` thay ưu đãi hãng ghi cứng trong `catalog.ts`. QT 11 thêm mục "Ưu đãi chung".

## Đợt 3 · Sửa canvas app v3.2 cho khớp code và spec (không cần chốt)
- **G07** Cùng quán thì cùng HSD; HSD theo hạn chiến dịch còn hiệu lực, không dùng ngày đã qua.
- **G13** 4h dùng khóa `personalized`, mặc định tắt như 0e.
- **G22** V32-BaoGia thêm lại ô "Nhập số tiền bạn đã trả · +50 điểm". Lịch sử thêm 1 dòng báo một chạm +10. Thống nhất số mã dùng được giữa các màn.

## Đã chốt (05/12/2026)
- Phạm vi: **làm canvas trước**, tức vẽ bổ sung màn DN, QT và sửa canvas app. Code các đợt 1–2 chờ duyệt sau.
- G01: tính phí khi người dùng mở app hãng kèm mã, như code hiện tại.
- G07: mã đã tặng hết hạn theo hạn chiến dịch. Không thêm cột hạn riêng.
- G09: chọn (B), làm mã quầy thật.
  - Mỗi khách một mã (tiền tố quán + 3 ký tự), dùng một lần, hết hạn cuối ngày.
  - Nhân viên xác nhận ở ô "Xác nhận mã tại quầy" trên cổng DN.
  - QT duyệt ưu đãi cùng banner.
  - Khi code thì thêm: cột ưu đãi vào `ad_banners`, bảng `shop_offer_codes` và RPC xác nhận (SQL + memory.ts).

## Cần bạn chốt trước khi làm (câu 2, 3, 5 đã chốt ở trên)
1. **G04 · Số liệu `stats`.** Tạo bằng job hằng đêm (pg_cron, cần bật extension) hay tính trực tiếp khi mở báo cáo?
2. **G01 · Mốc tính phí.** Tính khi người dùng mở app kèm mã (như hiện nay) hay khi có báo giá xác nhận?
3. **G07 · Hạn mã.** Mã đã tặng có hạn riêng (ví dụ 7 ngày) hay theo hạn chiến dịch?
4. **G08 · Khách quen / tặng chủ động** ("Vì bạn đã đến quán 3 lần").
   - Hiện lượt đến chỉ lưu trên máy. Muốn làm thì phải đưa số lượt đến lên máy chủ, tức đổi quyết định riêng tư.
   - Nếu làm: luật do Frego đặt ở QT 8; DN chỉ bật/tắt và đặt số suất.
5. **G09 · Ưu đãi tại quầy (MAY-2T1).**
   - (A) Giữ quyết định 27/11 (ưu đãi nằm trong banner) và sửa canvas.
   - (B) Thêm mã quầy, giờ và lượt dùng vào banner.
6. **G23 · Xóa dữ liệu.**
   - Giữ tự xóa ngay như code hiện tại, rồi sửa chữ canvas.
   - Hoặc theo v3.2: gửi yêu cầu, xử lý trong 30 ngày, QT 12 có nút xóa.
7. **G24 · Rủ bạn 5j và Lịch hẹn 4j.** Cần:
   - thư viện `expo-calendar`;
   - quyền Danh bạ;
   - chọn link `/r/[ma]` riêng hay dùng chung `/moi/[ma]`.

   Sẽ làm cùng đợt code app v3.2, không làm trong đợt này.
8. **G19 · Email thật cho DN.** Cần chọn nhà cung cấp email, tức thêm thư viện.
9. **G14 · Trang quản trị địa điểm.** Có cần `/quan-tri/dia-diem` không? Kế hoạch cũ chỉ nhập địa điểm bằng script.

## Kiểm tra
- Mỗi RPC có test vitest (memory) và `db:test` (SQL), cùng kịch bản cho hai bên.
- Chạy `pnpm test`, `pnpm db:test`, `pnpm typecheck`, `pnpm lint` và báo kết quả.
- Chạy web trên preview: DN tạo chiến dịch có khung giờ riêng; QT cho hiện mã công khai, rồi app thấy mã; chạy trừ ví, rồi ví DN giảm đúng số.

# Kế hoạch: sửa lỗi ưu tiên sau đợt thử vai trò (27/11/2026)

Trạng thái: **đã làm xong 27/11/2026** (chưa chạy test SQL local, chưa thử Google/PayOS thật — xem docs/progress.md). Nguồn: đợt thử người dùng / doanh nghiệp / quản trị ngày 27/11/2026 (tóm tắt ở docs/progress.md).

## Nhóm A · Người dùng (app)

1. **Điểm đón sửa được** — ô Điểm đón ở Trang chủ và Chọn điểm đến bấm được: tìm địa chỉ (dùng lại `searchPlaces`), "Chọn trên bản đồ", "Vị trí hiện tại". `planTrip` nhận điểm đón tự do (`geo:`), không cần migration. Vị trí thật: xem câu hỏi 1.
2. **Ưu đãi tại quán không mất** — Ví có tab "Tại quán": các chuyến đã xem popup quảng cáo có banner đã duyệt, còn trong ngày → mở lại được để đưa nhân viên. Lấy từ `trips.ad_viewed_at` + `ad_banners_public` (không cần bảng mới).
3. **Tính năng chưa làm không được giả vờ chạy** — Gmail, liên kết Grab/Be/Green SM (app), tự nạp từ thẻ (cổng DN), "+50 điểm khi đọc biên nhận email" (landing): xem câu hỏi 2.
4. **Khách chưa đăng nhập không lấy được mã tài trợ** — xem câu hỏi 3.
5. **Mã tự nhập** — mã chưa biết: hiện trong danh sách "Mã bạn nhập" (chưa xác minh) và vẫn còn ô nhập để thử mã khác.
6. **Đổi điểm hỏi lại** trước khi trừ điểm; **Đăng xuất** hỏi lại.
7. **Sửa hồ sơ** từ Tài khoản (mở lại màn Thông tin); "Ngày sinh không tồn tại" báo đúng lỗi.
8. **Tìm kiếm**: từ đã gõ xong phải khớp nguyên từ, chỉ từ cuối khớp đầu từ ("nha tho duc ba" không ra Sân bay); bỏ trùng giữa địa điểm có sẵn và gợi ý bản đồ.
9. **Dữ liệu mẫu**: FREGO20 không vừa "đã dùng" vừa còn trong Ví; "Mở app" trên web thử deep link trước rồi mới tới trang tải app.

## Nhóm B · Cổng doanh nghiệp + quản trị (web)

10. **Trạng thái chiến dịch**: đã duyệt nhưng chưa tới ngày bắt đầu → "Đã duyệt · chạy từ dd/mm" (không phải "Đang chạy"), không được chọn làm chiến dịch chính.
11. **Khớp nạp tiền**: mỗi lần "Tôi đã chuyển khoản" tạo nội dung chuyển khoản riêng (VD FREGO CPM1024-2); ở quản trị mỗi dòng chờ có nút "Khớp 5.000.000đ" riêng, hỏi lại trước khi cộng, không tự nhảy sang dòng kế.
12. **Kiểm tra tự động khi duyệt**: đổi địa chỉ → không báo "Đạt: địa chỉ khớp"; ghi rõ "quay lại chờ duyệt vì đổi địa chỉ"; bỏ mâu thuẫn ảnh chiến dịch.
13. **Duyệt doanh nghiệp**: thiếu giấy phép/ảnh mặt tiền → cảnh báo + hỏi lại; hiện email, số điện thoại.
14. **Số liệu lệch**: điểm cộng tháng (186.400 vs 86.200), hóa đơn vs "Đã chi", lượt xem quảng cáo vs mã đã dùng (ghi rõ khoảng thời gian), badge Duyệt tính cả banner, Nhà sách Gió chờ duyệt mà có chiến dịch chạy, địa chỉ quản trị cập nhật theo hồ sơ.
15. **Nút chết**: Lọc/Sắp xếp, Chia sẻ/ngôi sao/… ở thanh trên, Tải PDF → ẩn hoặc làm chạy; bỏ "Z" ở tên ảnh, lỗi "Chọn ảnh banner." còn sau khi đã chọn.
16. **Nạp ví trên điện thoại**: hiện số tài khoản, tên ngân hàng, nút Chép nội dung (có dự phòng khi không chép được, cho trình duyệt Zalo/Facebook).

## Để đợt sau (đề xuất)

- Xóa tài khoản + tải dữ liệu của tôi (cần RPC + migration SQL).
- Trả lời yêu cầu hỗ trợ ở quản trị (cần bảng tin nhắn).
- Đăng ký doanh nghiệp: bước ghim bản đồ sau khi gửi.

## Kiểm tra

- Test mới trong `packages/core` cho: tìm kiếm, trạng thái chiến dịch chưa tới ngày, khớp nạp tiền theo từng dòng, điểm cộng tháng, mã tự nhập, ưu đãi tại quán, khách không lấy được mã tài trợ.
- SQL tương ứng trong `supabase/migrations` nếu đổi RPC (sửa một bên phải sửa bên kia); `pnpm db:test` chưa chạy được trên máy này (thiếu Postgres 16).
- `pnpm test`, `pnpm typecheck`, `pnpm lint`, thử lại các luồng trên trình duyệt (app 375×812, web 1440 + 390).

## Đẩy code và bản Expo

- Thư mục này chưa phải git repo. Cách làm: clone `github.com/gatlas-workspace/frego` vào thư mục tạm, chép code hiện tại sang (theo .gitignore, không .env), commit lên **nhánh mới** `sua-loi-uu-tien`, push. Không đẩy thẳng `main`.
- Expo: máy chưa đăng nhập EAS. Bạn tự chạy `npx eas-cli login` (tài khoản gatlas.workspace) hoặc đặt biến `EXPO_TOKEN`; sau đó tôi chạy `eas update --branch preview` (Expo Go) và `eas deploy` (bản web).

## Đã chốt (27/11/2026)

- Điểm đón: **thêm `expo-location`** (web: định vị trình duyệt), vẫn sửa tay được.
- Tính năng "để sau" được **chủ dự án yêu cầu làm luôn** (thay quy định "Không tự làm phần để sau" trong CLAUDE.md cho các mục dưới):
  - **Gmail**: dựng đủ (đăng nhập Google, đọc và bóc biên nhận Grab/Be/Green SM ở máy chủ), chỉ bật khi có `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`; chưa có key → "Sắp có". Scope `gmail.readonly` cần Google thẩm định trước khi mở cho mọi người.
  - **PayOS** cho nạp ví doanh nghiệp: tạo link VietQR, webhook tự khớp tiền (kiểm chữ ký), chỉ bật khi có `PAYOS_CLIENT_ID`/`PAYOS_API_KEY`/`PAYOS_CHECKSUM_KEY`; chưa có → luồng chuyển khoản + khớp tay như cũ (đã sửa lỗi). Bỏ "tự nạp từ thẻ đã lưu" (PayOS không trừ thẻ định kỳ).
  - **Liên kết Grab/Be/Green SM** → đổi thành "Đã cài app" (chỉ ghi nhận để ưu tiên mã); biết mã đã dùng qua biên nhận Gmail hoặc người dùng báo.
- Khách chưa đăng nhập: **bắt đăng nhập** khi bấm "Nhận mã giảm giá" (vẫn so giá được). Chặn cả ở RPC SQL (tài khoản ẩn danh không phát mã).
- Phạm vi: **làm hết**, gồm xóa tài khoản + tải dữ liệu, trả lời hỗ trợ ở quản trị, bước ghim bản đồ khi đăng ký doanh nghiệp.

## Chia việc (cùng một thư mục, mỗi bên giữ file riêng)

- **App người dùng + core user** (phiên chính): mục 1, 2, 4–9, xóa tài khoản, sửa hồ sơ. Migration `20261127000900_*`.
- **Web doanh nghiệp + quản trị + PayOS** (agent): mục 10–16, trả lời hỗ trợ, ghim bản đồ khi đăng ký. Migration `20261127001000_*`.
- **Gmail + màn Liên kết** (agent): mục 3 phần Gmail và "Đã cài app". Migration `20261127001100_*`.

## Câu hỏi đã hỏi

1. Vị trí thật cho điểm đón: thêm thư viện `expo-location` hay chỉ cho sửa tay?
2. Tính năng chưa làm (Gmail, liên kết hãng, tự nạp thẻ): ẩn hẳn hay hiện "Sắp có"?
3. Khách chưa đăng nhập bấm "Nhận mã giảm giá": bắt đăng nhập hay giới hạn số mã?
4. Phạm vi đợt này: nhóm A + B như trên, hay thêm cả phần "để đợt sau"?

---

# Kế hoạch: popup quảng cáo nhà tài trợ sau khi chọn hãng ở So giá

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (chưa chạy test SQL local, chưa thử Storage thật — xem docs/progress.md) — quy tắc giá so với **đầu thấp**; quán chưa có banner duyệt → **popup gọn**.

## Ý tưởng (chủ dự án, 27/11/2026)

Ở màn 2b So giá, bấm một hãng có gắn **voucher của quán tài trợ** → hiện popup quảng cáo của đúng quán đó → bấm tiếp mới sang màn Mở app hãng. Hãng không gắn voucher tài trợ (mã Frego như FREGO20, mã công khai, không mã) thì đi thẳng như hiện nay.

## Dữ liệu đang có

- Chiến dịch: `name` (tên nội bộ, VD "Xe máy cuối tuần", không phải lời quảng cáo), `image_url` (ảnh chiến dịch; phần tải ảnh lên chưa làm, mọi chiến dịch mẫu đều chưa có ảnh).
- Quán: tên, ngành, địa chỉ, giờ mở cửa, logo (chưa có), tọa độ → khoảng cách tới điểm đến.

## Đã chốt (27/11/2026)

- **Banner quảng cáo riêng**: doanh nghiệp đăng ở cổng DN, **Frego duyệt** ở quản trị (cần migration, form cổng DN, bước duyệt).
- Nút "Tiếp tục" trên popup **bấm được ngay**.
- **Đếm lượt xem quảng cáo** làm luôn (chỉ số liệu tổng cho doanh nghiệp).
- **Quy tắc mới**: mã giảm giá chỉ dùng được khi số tiền giảm **nhỏ hơn giá dự kiến** của chuyến.

## Việc cần làm

### 1. Quy tắc "mã nhỏ hơn giá dự kiến" (core)
- `ineligibleReason` (`vouchers.ts`): mã giảm số tiền cố định (và mã % có mức trần) bị loại nếu mức giảm ≥ **đầu thấp** khoảng giá dự kiến của hãng + loại xe đó. Lý do hiện ở "Không hợp chuyến này": "Grab · mã giảm 20.000đ, không nhỏ hơn giá dự kiến 12.000–14.000đ". Chưa có bảng giá (VD Green SM ở khu vực này) → không chặn, như hiện nay.
- Áp dụng cho mọi loại mã (Frego, tài trợ, công khai). Bộ tự gắn sẽ chọn mã khác hợp hơn nếu có.
- Hiện chỉ đánh giá mã trong core (SQL không kiểm tra lại) → chỉ sửa JS. Cập nhật spec "Quy tắc nghiệp vụ" + test.

### 2. Cơ sở dữ liệu (migration mới, JS `memory.ts` + SQL, có test SQL)
- Bảng `ad_banners`: `business_id`, `image_url`, `title` (≤ 40 ký tự), `body` (≤ 120 ký tự), `status` (`pending` / `approved` / `rejected` / `replaced`), `reject_reason`, `submitted_at`, `reviewed_at`, `reviewed_by`. Mỗi quán hiện **1 banner đã duyệt mới nhất**; gửi banner mới thì banner cũ vẫn chạy tới khi bản mới được duyệt.
- RLS: chủ quán / kế toán (business_members) xem & gửi banner của quán mình (chỉ được tạo `pending`, không tự duyệt); quản trị `ops` duyệt; người dùng app chỉ đọc qua view công khai `ad_banners_public` (chỉ `approved`).
- Ảnh: Supabase Storage — bucket riêng tư `ad-uploads/<business_id>/…` (chủ quán tải lên, quản trị xem), khi duyệt thì chép sang bucket công khai `ad-banners` (server action quản trị). JPG/PNG/WebP, ≤ 1 MB, gợi ý 1200×675 (16:9). DEMO: lưu ảnh dạng data URL trong bộ nhớ.
- Lượt xem: cột `trips.ad_viewed_at`, `campaigns.ad_view_count`; RPC `record_ad_view(trip_id)` (security definer): chỉ chủ chuyến, chuyến có mã của quán tài trợ, mỗi chuyến tính 1 lần. Không lưu ai xem.

### 3. Cổng doanh nghiệp
- Trang mới **Quảng cáo** (`/doanh-nghiep/quang-cao`): tải ảnh, tiêu đề, nội dung; xem trước đúng như popup trong app; gửi duyệt; thấy trạng thái (Chờ duyệt / Đang chạy / Bị từ chối + lý do).
- Báo cáo + Chi tiết chiến dịch: thêm số **Lượt xem quảng cáo**.

### 4. Quản trị
- Trang Duyệt: thêm mục **Banner quảng cáo** (xem ảnh + chữ, Duyệt / Từ chối kèm lý do), ghi nhật ký như các bước duyệt khác.

### 5. App (màn 2c, mới)
- So giá → bấm hãng → ghi chuyến, phát mã (như cũ) → nếu mã gắn ở hãng đó là **của quán tài trợ** (kể cả tặng riêng trong ví) thì hiện popup quảng cáo, ghi 1 lượt xem → "Nhận mã giảm giá" (bấm được ngay; trước đây là "Tiếp tục mở app Grab") → màn Mở app. Có nút đóng (cũng sang Mở app, không mất mã). Nhãn "Tài trợ" rõ ràng.
- Nội dung: banner đã duyệt (ảnh + tiêu đề + nội dung) + tên quán, địa chỉ, khoảng cách tới điểm đến, "Voucher −10.000đ chuyến này là quà của …".
- Hãng không gắn mã tài trợ → đi thẳng như hiện nay.

### 6. Kiểm tra
- `pnpm test`, `pnpm db:test` (cần Postgres local), `pnpm typecheck`, lint web; xem web 375×812 (app) và 1440 (cổng DN, quản trị); đóng gói Android. Cập nhật spec, progress.

## Còn cần chốt

- Quán có voucher tài trợ nhưng **chưa có banner được duyệt**: hiện popup gọn (tên quán, địa chỉ, "voucher là quà của …") hay **không hiện popup**?
- Quy tắc mới so với **đầu thấp** khoảng giá (an toàn: giá sau giảm luôn > 0) — đúng ý bạn?
- Migration chạy trên Supabase **local** và test SQL; **không** chạy lên production khi chưa hỏi.

---

# Kế hoạch: gợi ý địa chỉ khi gõ + chọn điểm đến trên bản đồ

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (Goong chưa thử với key thật; xem docs/progress.md) — chọn **Goong** (bạn tạo key). Bộ tìm địa chỉ đổi được nhà cung cấp: có `EXPO_PUBLIC_GOONG_API_KEY` thì dùng Goong, chưa có thì tạm dùng Photon.

## Hiện trạng

- Ô "Bạn muốn đi đâu?" chỉ tìm trong ~11 địa điểm mẫu (`searchPlaces`), nên gõ "571 hoàng sa" thì báo không thấy.
- Nút "Chọn trên bản đồ" ở màn Tìm kiếm chỉ hiện dòng "chưa có trong bản này".

## Đã thử (27/11/2026, mạng VNPT)

| Dịch vụ | Kết quả |
| --- | --- |
| **Photon** `photon.komoot.io` (OSM, thongtincty đang dùng: Photon → Nominatim) | Vào được. Có giới hạn TP.HCM thì tìm tốt địa danh và tên đường ("Landmark 81", "Chợ Tân Định", "Bitexco", "Hoàng Sa"). **Thiếu số nhà**: "571 hoàng sa" chỉ ra đường Hoàng Sa. Đổi tọa độ thành địa chỉ (reverse) chạy tốt, VD "Hẻm 82 Lý Chính Thắng, Xuân Hòa" |
| Nominatim `nominatim.openstreetmap.org` | Không vào được (DNS VNPT chặn `*.openstreetmap.org`) |
| Goong (Việt Nam) | Chưa thử (cần key). Thường có số nhà tốt hơn OSM; tính phí theo lượt |

## Việc cần làm

1. **core `geocoding.ts`**: `createPhotonGeocoder({ baseUrl })` với `search(q, gần điểm)` (giới hạn khung TP.HCM, ưu tiên gần vị trí) và `reverse(lat, lng)`. Kết quả thành `Place` có `id = "geo:<lat>,<lng>"`, tên + địa chỉ tiếng Việt ("Hẻm 82 Lý Chính Thắng, Xuân Hòa"). Có test (fetch giả). Địa chỉ máy chủ: `EXPO_PUBLIC_GEOCODING_URL` (mặc định Photon công cộng khi thử; ra mắt: tự chạy Photon hoặc dùng Goong).
2. **Gợi ý khi gõ**: `searchPlaces` = địa điểm mẫu trước, rồi kết quả Photon (bỏ trùng), chờ người dùng ngừng gõ 300 ms và gõ từ 2 ký tự mới hỏi. Kết quả là **con đường** (không có số nhà) → mở màn chọn trên bản đồ tại đường đó để ghim đúng nhà.
3. **Màn "Chọn trên bản đồ"** (`/chon-tren-ban-do`): bản đồ toàn màn (web: Leaflet + Positron; app: react-native-maps), ghim cố định giữa màn, kéo bản đồ để đặt ghim. Dừng kéo → đổi tọa độ thành địa chỉ, hiện ở thẻ dưới đáy kèm nút "Đến đây", cùng nút về vị trí và nút +/−. Bấm "Đến đây" → lập chuyến → màn Gắn voucher.
4. **Lập chuyến tới địa chỉ tự do**: `planTrip` nhận thêm một `Place` (không chỉ id). Chuyến lưu `destPlaceId = "geo:…"` và `destLabel`, không cần migration.
5. **Tìm gần đây**: địa chỉ tự do chưa lưu vào "Tìm gần đây", vì bảng này cần địa điểm có trong `places`. Bản DEMO (JS) sửa cho giống SQL: chỉ lưu khi địa điểm có thật (quy tắc sửa một bên phải sửa bên kia).
6. **Quyền riêng tư**: thêm vào Chính sách dữ liệu một câu: chữ bạn gõ khi tìm điểm đến và điểm chọn trên bản đồ được gửi tới máy chủ tìm địa chỉ.
7. Kiểm tra: test, typecheck, web 375×812, đóng gói Android.

## Chưa làm

- "Chọn trên bản đồ" ở màn Thêm địa điểm (Nhà, Công ty): lưu địa điểm riêng cần thêm bảng hoặc migration.
- Lưu địa chỉ tự do vào "Tìm gần đây" (cần migration).

---

# Kế hoạch: nền bản đồ như thongtincty + đường đi thật

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (cả A và B; **dùng số đường thật** cho km, phút và giá — xem mục cuối; chi tiết ở docs/progress.md) · Nghiên cứu: `docs/research/tim-duong.md`

## A. Màu nền bản đồ giống thongtincty

- thongtincty web dùng nền **CARTO Positron** (cần key CARTO; không có key thì ô bản đồ chỉ hiện chữ "API KEY REQUIRED"). App thongtincty dùng bản đồ mặc định của Apple/Google.
- **Web của app Frego**: dùng kiểu **Positron** của **OpenFreeMap** (cùng thiết kế Positron, dữ liệu OSM, miễn phí, không key; đã thử vào được từ mạng VNPT: style, tile vector, font, sprite). Đổi nhãn sang tên tiếng Việt (`name`), vì mặc định kiểu này ưu tiên `name_en`. Bỏ lớp lọc màu CSS hiện tại.
  - Cần 2 thư viện: `maplibre-gl` (vẽ bản đồ vector bằng WebGL) + `@maplibre/maplibre-gl-leaflet` (gắn vào Leaflet, giữ nguyên ghim, cụm, vòng tròn đã làm).
  - Máy không có WebGL → tự quay về nền OSM raster như hiện tại.
- **App iOS/Android**: giữ bản đồ mặc định Apple/Google như app thongtincty.

## B. Đường đi thật thay đường thẳng

1. `packages/core/src/routing.ts`: `createValhallaRouter({ baseUrl })` → `{ coords, km, minutes, source }`; giải mã polyline6; xe máy → chi phí `motorcycle`, ô tô 4 / 6–7 chỗ → `auto`; hết 6 giây hoặc lỗi → trả đường thẳng, `source: 'estimate'`. Có test (fetch giả).
2. Địa chỉ máy chủ trong biến môi trường `EXPO_PUBLIC_ROUTING_URL` (mặc định khi phát triển: FOSSGIS Valhalla `https://valhalla1.openstreetmap.de`). Trước khi ra mắt đổi sang Valhalla tự chạy, không sửa code.
3. App: hỏi đường một lần cho mỗi chuyến + loại xe, nhớ kết quả (react-query), không gọi lặp → đúng giới hạn 1 lượt/giây của FOSSGIS. Màn Gắn voucher: đường xe máy. Màn So giá: theo tab loại xe đang chọn.
4. Bản đồ (web + app): vẽ đường theo phố, nét liền màu chính có viền trắng (kiểu Grab). Khung nhìn ôm cả đường. Khi đang dùng đường thẳng thì vẽ nét đứt như bây giờ.
5. Quyền riêng tư: thêm vào bản nháp Chính sách dữ liệu (web) một câu: tọa độ điểm đi/đến được gửi tới máy chủ tìm đường để vẽ đường đi.
6. Kiểm tra: `pnpm test`, `pnpm typecheck`, xem trên web 375×812, đóng gói Android.

## Đã chốt thêm khi duyệt

- **Dùng số đường thật** cho dòng "x km · khoảng y phút" và giá ước tính (đường xe máy); lỗi mạng thì quay về cách cũ (đường chim bay × 1,6).

## Chưa làm

- Hướng dẫn rẽ từng bước, thời gian theo kẹt xe.

---

# Kế hoạch: bản đồ thật + quán tài trợ quanh điểm đến

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (trừ thử trên máy thật; xem docs/progress.md)

Đã chốt: thêm `react-native-maps`; bản web của app dùng **Leaflet + nền OpenStreetMap**; bán kính tìm quán quanh điểm đến **1 km**. Google Maps API key cho Android: chưa có — cấu hình đọc từ biến môi trường, tạm kiểm tra trên web/iOS.

## Bối cảnh

- Màn 2 Gắn voucher và 2b So giá đang dùng `MapRoute`: hình SVG vẽ tay, không theo tọa độ thật.
- Dữ liệu đã đủ: `TripPlan.origin`, `TripPlan.dest` có lat/lng; quán (`businesses_public`) có lat/lng, địa chỉ; chiến dịch (`campaigns_public`) có `radius_m`, giờ, mức giảm, `offering`. Không cần migration.
- Đã xong (27/11): kéo/chạm thanh kéo để thu gọn tấm trượt, bản đồ giãn ra hết màn.

## Cách làm theo dự án thongtincty (đã tham khảo)

| Phần | thongtincty | Frego làm theo |
| --- | --- | --- |
| Bản đồ trong app (iOS/Android) | `react-native-maps`: Apple Maps trên iOS (không cần key), Google Maps trên Android | Giống vậy |
| Cách tách nền tảng | `MapSurface.tsx` (file duy nhất import `react-native-maps`) + `MapSurface.web.tsx` | Giống vậy |
| Bản web của app | Nền phẳng, tự chiếu tọa độ, vẽ marker lên trên (không kéo, không chụm) | Giống vậy (không thêm thư viện). Tùy chọn: Leaflet + nền OSM như web thongtincty |
| Nền bản đồ web | Leaflet + CARTO Positron (từ 23/09/2026 cần key) / OSM | Chỉ dùng nếu chọn tùy chọn Leaflet ở trên |

## Việc cần làm

1. **Thư viện** (cần bạn đồng ý): `react-native-maps` qua `EXPO_OFFLINE=1 npx expo install react-native-maps`.
   - Android cần Google Maps API key (`android.config.googleMaps.apiKey` trong app.json, đọc từ biến môi trường, không commit key). iOS dùng Apple Maps, không cần key.
2. **packages/core** — `geo.ts`: `regionFor(points, padding)` (khung nhìn ôm điểm đi, điểm đến và các quán), `projectToView` cho bản web. Có test.
3. **packages/core** — `createUserService().nearbySponsors(plan)`: quán có chiến dịch đang `offering` trong bán kính 1 km quanh điểm đến (đã chốt). Trả view model: tên, ngành (icon), địa chỉ, khoảng cách tới điểm đến ("cách điểm đến 350 m"), mức giảm ("−20.000đ Grab ô tô"), giờ tặng, vùng tặng mã (tâm + bán kính), `destInside` (điểm đến đã nằm trong vùng → mã đã được gắn). Không trả gì về người nhận mã (đúng phân quyền doanh nghiệp). Chạy trên cả `createMemoryDb` và `createSupabaseDb` (chỉ đọc view công khai, không RPC mới). Có test.
4. **apps/mobile** — `components/map/`: `MapSurface.tsx` (react-native-maps: điểm đi, điểm đến, đường nối, ghim quán, vòng tròn vùng tặng mã) + `MapSurface.web.tsx` (nền phẳng như thongtincty). `MapHeader` dùng `MapSurface` thay `MapRoute`; giữ `MapRoute` cho các màn khác đang dùng làm nền trang trí.
5. **Ghim quán**: chạm ghim → thẻ nhỏ trên bản đồ: tên, địa chỉ, mức giảm, giờ, "Điểm đến nằm trong vùng tặng mã" hoặc "Đi tới quán này". Bấm "Đi tới quán này" → lập lại chuyến với điểm đến là quán (dùng luồng chọn điểm đến hiện có). Ghim là nút thật, có nhãn đọc màn hình, vùng chạm ≥ 44px.
6. **Kiểm tra**: `pnpm test`, `pnpm typecheck`, mở bản web ở 375×812 và 320×568, thử kéo tấm trượt, chạm ghim. Trên máy thật cần dev build (EAS) hoặc Expo Go.
7. Cập nhật `docs/spec.md` (thêm tính năng vào bảng), `docs/progress.md`.

## Chưa làm trong đợt này

- **Đường đi thật theo đường phố**: cần dịch vụ chỉ đường (Goong / Google Directions / OSRM tự dựng), tốn phí hoặc phải dựng máy chủ. Đợt này vẽ đường nối thẳng giữa điểm đi và điểm đến, ghi rõ "Quãng đường ước tính".
- Tìm địa chỉ thật (geocoding) khi gõ điểm đến: thongtincty dùng Photon → Nominatim; để đợt sau.
- Bản đồ quán tài trợ toàn màn ở Trang chủ.

## Cần bạn chốt

- Đồng ý thêm `react-native-maps`? Bản web của app: nền phẳng (không thêm gì) hay Leaflet + OSM (thêm `leaflet`, `react-leaflet`)?
- Bán kính tìm quán quanh điểm đến: 1,5 km?
- Có Google Maps API key cho Android chưa (hoặc tạm chỉ kiểm tra trên iOS và web)?

# Kế hoạch: giới thiệu bạn bè (referral) — CHỜ DUYỆT

## Mục tiêu
Người dùng có mã giới thiệu riêng, chia sẻ cho bạn. Bạn tải app, đăng nhập bằng số điện thoại, nhập mã. Khi bạn mới **báo giá thật chuyến đầu tiên**, cả hai được cộng điểm; điểm dùng để đổi voucher ở màn Điểm thưởng như hiện nay (500 điểm → Be xe máy −10.000đ…).

## Tham khảo
- Xanh SM: người được giới thiệu điền mã khi đăng ký, hai bên cùng nhận quà; cấm tạo nhiều tài khoản, mua bán mã, dùng bot; hãng có quyền dừng chương trình.
- Thực hành chống gian lận: chỉ thưởng khi có hành động thật (không thưởng lúc đăng ký), có trần số lượt, giữ để kiểm tra khi bất thường.
- Pháp lý VN: chỉ **một tầng** (không thưởng cho người giới thiệu của người giới thiệu) và thưởng gắn với việc người mới thật sự dùng dịch vụ, tránh dáng dấp đa cấp (NĐ 40/2018). Thể lệ hiển thị trong app. Việc có cần thông báo khuyến mại với Sở Công Thương (NĐ 81/2018, sửa bởi NĐ 128/2024 và NĐ 239/2026) cần người phụ trách pháp lý xác nhận trước khi chạy thật.

## Quy tắc đề xuất (số nằm trong `POINTS_RULES.referral`, đổi được)
| Mục | Đề xuất |
|---|---|
| Người giới thiệu nhận | 200 điểm / bạn đạt điều kiện |
| Người mới nhận | 100 điểm khi đạt điều kiện |
| Điều kiện đạt | Lần báo giá đầu tiên được cộng điểm (một chạm, nhập số tiền hợp lệ hoặc biên nhận) trong 30 ngày kể từ khi nhập mã |
| Nhập mã khi nào | Trong 7 ngày đầu sau khi tạo tài khoản; mỗi tài khoản 1 lần, không đổi được |
| Ai được nhập | Tài khoản đăng nhập số điện thoại (khách ẩn danh không được); không tự giới thiệu; không nhập mã của người đăng ký sau mình |
| Trần | Người giới thiệu tối đa 10 lượt được thưởng mỗi tháng (giờ VN); vượt thì lượt đó "giữ lại để kiểm tra" |
| Tài khoản khóa | Không cộng; lượt chuyển "giữ lại để kiểm tra" (held) để quản trị xem ở QT 8 |
| Điểm giới thiệu | Không tính vào trần 300 điểm báo giá/ngày |

## Việc cần làm
1. **Dữ liệu** (`packages/core` + migration mới `supabase/migrations/2026112700xx_referrals.sql`)
   - `profiles.referral_code` (6–7 ký tự, bỏ ký tự dễ nhầm 0/O/1/I, duy nhất), sinh khi tạo hồ sơ; điền cho tài khoản cũ.
   - Bảng `referrals(id, referrer_id, referee_id unique, status pending|rewarded|held|expired|rejected, created_at, qualified_at, rewarded_at, note)`, bật RLS: người dùng chỉ đọc dòng mình là người giới thiệu hoặc người được giới thiệu; doanh nghiệp không thấy; quản trị ops/support đọc, ops sửa trạng thái.
   - RPC (viết cả JS trong `memory.ts` lẫn SQL): `apply_referral_code({code})`, `my_referrals()` (tên bạn che bớt: "Lan N.", trạng thái, điểm), cộng thưởng ngay trong `report_price` và nhánh biên nhận Gmail khi đây là lần báo giá được cộng điểm đầu tiên; `admin_set_referral_status` cho QT.
   - Thông báo `points` cho người giới thiệu: "Lan N. vừa hoàn tất chuyến đầu, bạn được +200 điểm".
2. **Dịch vụ** `createUserService`: `myReferral()` (mã, link, số bạn, điểm đã nhận, danh sách), `applyReferralCode(code)`; `createAdminService`: thống kê + danh sách cần kiểm tra.
3. **App** (`apps/mobile`)
   - Màn mới `gioi-thieu.tsx`: mã lớn + "Chép mã" (có phương án dự phòng khi không chép được), "Chia sẻ" bằng `Share` có sẵn của React Native (không thêm thư viện), 3 bước cách nhận thưởng, danh sách bạn với trạng thái, thể lệ ngắn.
   - Ô "Mã giới thiệu · nếu có" (ô thường, không làm nổi) ở cuối màn Thông tin (`thong-tin.tsx`) khi tạo tài khoản mới — chỉ tài khoản mới thấy, đã xác thực OTP; không hiện ở chế độ sửa từ Tài khoản (`?tu=tai-khoan`). Mở từ link `/moi/<mã>` thì điền sẵn. Mã hợp lệ vẫn được ghi nhận khi bấm "Bỏ qua, điền sau". Ai bỏ qua vẫn nhập được ở màn Giới thiệu trong 7 ngày đầu.
   - Lối vào: hàng "Giới thiệu bạn bè · +200 điểm" ở Tài khoản và mục "Cách kiếm điểm" trong Điểm thưởng.
4. **Web** (`apps/web`): trang `/moi/[ma]` hiện mã, nút chép (có dự phòng cho trình duyệt Zalo/Facebook), nút tải app; chưa làm tự điền mã sau khi cài (deferred deep link — để sau).
5. **Quản trị**: trên trang Điểm và mã (QT 8) thêm khối "Giới thiệu": số lượt tháng này, điểm đã phát, danh sách "giữ lại để kiểm tra" với nút Duyệt/Từ chối.
6. **Canvas UI v3** (tùy chọn): thêm 1 bảng "Giới thiệu bạn bè" cùng phong cách.
7. **Kiểm tra**: vitest cho apply (mã sai, tự giới thiệu, quá 7 ngày, nhập lần 2, khách ẩn danh), thưởng khi báo giá đầu (đúng một lần, cả hai bên), trần 10/tháng, tài khoản khóa, hết hạn 30 ngày, RLS; chạy `pnpm test`, `pnpm typecheck`, `pnpm lint`; thử trên web của app.

## Chưa làm trong đợt này
Tự điền mã sau khi cài từ link (cần Play Install Referrer/deep link), nhận diện thiết bị trùng, thưởng bằng tiền mặt.

## Cần bạn chốt
- Mức thưởng 200/100 điểm và điều kiện "báo giá chuyến đầu" có ổn không?
- Có vẽ thêm màn Giới thiệu trên canvas UI v3 không?

# Kế hoạch: đưa UI v3 vào code (bản 3.0) — ĐÃ DUYỆT 27/11/2026 (làm hết 6 GĐ, thưởng giới thiệu 200/100, làm luôn ảnh tại quán)

## Mục tiêu
App người dùng (`apps/mobile`) đổi sang giao diện UI v3 trên canvas (29 màn, trang "UI v3 · gọn, chuyên nghiệp"), kèm các tính năng mới đã vẽ: giới thiệu bạn bè, ảnh bìa Trang chủ đổi được ở quản trị (QT 13), Ví lần đầu, Tài khoản khách, trang mời `/moi/[ma]`. Không thêm thư viện: hiệu ứng dùng `Animated` có sẵn của React Native.

## Nguyên tắc tối ưu code
- **Token trước, màn sau:** sửa `theme/tokens.ts` theo v3 (bo góc thẻ 16, viền 1px `#E8EAF2` thay bóng đổ đậm, nền `#F5F6FA`), để phần lớn màn đổi theo mà không sửa từng chỗ.
- **Thành phần dùng chung thay vì style rời:** thêm `HeroHeader` (dải màu + ảnh bìa), `SegmentTabs` (tab có huy hiệu số), `PriceOption` (hàng giá kiểu So giá v3), `EmptyState`, `ReferralCodeField`; màn chỉ ghép thành phần.
- **Một bộ hiệu ứng nhỏ** trong `components/motion/`: `Rise` (hiện dần, có thứ tự), `SlideUp` (tấm trượt), `Pop`, `Shimmer` (một vòng lặp dùng chung cho mọi khung xương), `Fill` (thanh tiến độ), `pressScale` cho `Button`/`ListRow`. Tất cả `useNativeDriver: true`, tắt khi máy bật "giảm chuyển động" (`AccessibilityInfo`).
- **Danh sách dài dùng `FlatList`** (Thông báo, Lịch sử, Ví công khai); danh sách ngắn giữ `map`. Hàng danh sách bọc `memo`, hàm xử lý ổn định để không vẽ lại cả danh sách khi bấm.
- **Truy vấn:** giữ React Query, dùng `select` để màn chỉ nhận phần cần; ảnh bìa và mã giới thiệu cache dài (`staleTime`).
- **Tách màn quá dài** (`lien-ket.tsx` 417 dòng, `ma/[id].tsx`, `tim-kiem.tsx`) thành phần con khi đụng tới.
- Thành phần v2 không còn dùng sau khi chuyển (`Banner`, `DealRow`, `Shortcut`…) sẽ liệt kê để bạn duyệt xóa, không tự xóa.

## Giai đoạn
**GĐ 1 · Nền tảng** — token v3, bộ hiệu ứng, `HeroHeader` + `UiBannerTrangChu` (SVG Sài Gòn tím, cảnh dự phòng khi không có ảnh), `SegmentTabs`, `EmptyState`, sửa `Button`/`ListRow`/`Sheet` cho nhấn thu nhỏ và trượt lên.

**GĐ 2 · Luồng đặt xe (hàng 1–2 canvas)** — Trang chủ (ảnh bìa, lời chào + nút điểm một hàng, ưu đãi cuộn ngang có dừng đúng thẻ), Tìm kiếm, Điểm đón, Chọn trên bản đồ, Thêm địa điểm (chỉnh nhẹ), Gắn voucher (đầu nhóm gọn), So giá (mã + chip số tiền giảm cạnh giá, "tới nơi ~giờ", khung xương khi đổi loại xe, tuyến đường vẽ dần), Khách: đăng nhập để nhận mã quán, Quảng cáo, Mở app, Báo giá.

**GĐ 3 · Ví, điểm, tài khoản (hàng 3–4)** — Ví (tab + huy hiệu, Ví lần đầu trống), Chi tiết voucher/mã, Điểm thưởng (thanh điểm chạy, dòng Giới thiệu), Tài khoản (thẻ Giới thiệu), Tài khoản khách, Lịch sử, Liên kết, Thông báo, Cài đặt thông báo; onboarding (Chào mừng có thẻ trôi nhẹ, ô OTP nhấp nháy, ô mã giới thiệu cuối màn Thông tin).

**GĐ 4 · Giới thiệu bạn bè (theo mục kế hoạch referral ở trên)** — core + `memory.ts` + migration SQL (`referrals`, `profiles.referral_code`, RPC `apply_referral_code`, `my_referrals`, cộng thưởng trong `report_price`), màn `gioi-thieu.tsx`, trang web `/moi/[ma]`, test vitest.

**GĐ 5 · Ảnh bìa đổi được** — bảng `app_banners` (ảnh, thời gian hiện, lớp phủ, trạng thái) + kho ảnh Supabase Storage (đọc công khai, chỉ quản trị ops ghi), RPC `active_banner`, `createAdminOpsService` thêm CRUD; web quản trị trang `/quan-tri/anh-bia` (QT 13) có tải ảnh, kiểm 1170×630 ≤ 500 KB, lớp phủ, tương phản; app đọc ảnh đang hiện, lỗi thì dùng SVG mặc định.

**GĐ 6 · Kiểm tra** — `pnpm test`, `pnpm typecheck`, `pnpm lint`; chạy bản web của app và web quản trị, so từng màn với canvas; cập nhật `docs/progress.md`.

**GĐ 5b · Ảnh tại quán +50 điểm** — người dùng có chuyến dùng mã của quán chụp ảnh tại quán (máy ảnh + vị trí), ảnh vào kho riêng tư `checkin-photos`; máy chủ kiểm: chuyến của chính người đó, trong 24 giờ sau chuyến, vị trí lúc chụp cách quán ≤ 150 m, mỗi chuyến một ảnh, mã băm ảnh không trùng ảnh cũ; ảnh vào hàng chờ duyệt ở web quản trị, duyệt thì cộng 50 điểm (ghi sổ điểm), từ chối có lý do. Quán tài trợ chỉ thấy số lượt check-in, không thấy ảnh hay người chụp.

## Chưa làm trong đợt này
- Tự điền mã sau khi cài app từ link (deferred deep link).

# Kế hoạch: Khám phá — bản đồ, nơi yêu thích và bản đồ khám phá (04/12/2026, bản 2) — ĐÃ DUYỆT 04/12/2026

Tham khảo cơ chế của app Bump (thả tim địa điểm, lượt đã đến, lớp mờ mở dần khi đi qua), **giữ giao diện Frego, không chép hình của Bump**.
Thiết kế: canvas UI v3, hàng **5 · Khám phá** (bản 1796373331): 5a bản đồ + lớp ô khám phá + nơi yêu thích, 5b quán đang tặng mã, 5c địa điểm bất kỳ, 5d địa điểm của bạn (quanh đây / yêu thích / đã đến), 5e bản đồ khám phá của tôi + cài đặt ghi, 5f lần đầu chưa bật vị trí, bảng thanh điều hướng 5 ô.

## Đã chốt
- Nhãn "Khám phá", nút tròn tím 56 px nổi giữa thanh điều hướng (5 ô).
- Quán tặng mã hiện theo khung nhìn, kéo/phóng tự tải lại.
- Bản 2 (yêu cầu 04/12/2026): người dùng **thả tim** địa điểm để lưu, nơi đã thích **nổi bật riêng** trên bản đồ; **lớp lục giác mờ** phủ chỗ chưa đi qua, **mở dần** khi người dùng đi qua (vị trí ghi liên tục).

## Ba lớp trên bản đồ
1. **Quán đang tặng mã** — như bản 1 (viên thuốc có số tiền). Dữ liệu: `activeCampaigns()`.
2. **Địa điểm** — mọi nơi (quán, công viên, bảo tàng, ga…). Bấm vào → tấm thông tin: thích / bỏ thích, "Bạn đã đến N lần", tổng số người thích, giờ mở cửa, và nếu nơi đó nằm trong vùng tặng của quán gần thì báo mã nhận được. Nút chính luôn là **"Đặt xe tới đây"** (luồng Gắn voucher có sẵn) — đây là chỗ Khám phá dẫn về việc chính của Frego.
3. **Lớp ô khám phá** — lưới lục giác cạnh ~150 m; ô đã đi qua thì trong, ô sát rìa mờ nhẹ, còn lại phủ tím mờ; nút bật/tắt lớp ở đầu màn.

## Dữ liệu và quyền riêng tư
- **Nguồn địa điểm** (cần bạn chọn, câu 1): đề xuất nhập điểm quan tâm OpenStreetMap khu TP.HCM vào bảng `pois` của Frego (miễn phí, được lưu, ghi nguồn OSM), cộng Goong để tìm địa chỉ bất kỳ rồi thả tim. **Không đề xuất Google Places**: điều khoản Google không cho hiển thị dữ liệu Places trên bản đồ không phải Google (Frego đang dùng nền OSM/Positron), hạn chế lưu lại dữ liệu và tính tiền mỗi lần gọi.
- **Nơi yêu thích**: bảng mới `favorite_places` (user_id, place_ref `poi:`/`biz:`/`geo:`, tên, toạ độ, ngành, created_at), bật RLS chỉ chủ tài khoản; view/RPC `place_like_counts` chỉ trả **tổng số** người thích (không lộ ai thích). Viết cả `memory.ts` lẫn migration SQL + test SQL.
- **Lượt đã đến**: (a) từ chuyến đặt qua Frego có điểm đến cách nơi đó ≤ 80 m (dữ liệu `trips` đã có); (b) khi bật ghi khám phá: dừng ≥ 5 phút trong 60 m — **chỉ lưu trên máy**.
- **Ô khám phá**: chỉ lưu **mã ô** (không lưu toạ độ, đường đi, giờ) trong AsyncStorage trên máy; nút "Xóa dữ liệu khám phá". Lưới lục giác tự viết trong `packages/core/src/hexgrid.ts` (không thêm thư viện H3).
- **Pháp lý**: vị trí qua dịch vụ định vị là **dữ liệu cá nhân nhạy cảm** theo Nghị định 13/2023 → đồng ý riêng `consents.exploreTracking` (tách khỏi quyền vị trí để chọn điểm đón), thông báo rõ mục đích, tắt và xóa được bất cứ lúc nào; cập nhật chính sách dữ liệu (cần pháp chế duyệt).

## Giai đoạn
**GĐ 1 · phát hành qua EAS update (không thêm mô-đun gốc)**
1. Core: `exploreShops({bounds, near, filter})` (bản 1), `explorePlaces({bounds})` (pois + nơi yêu thích + quán), `placeDetail(ref)`, `likePlace/unlikePlace`, `myPlaces({tab})`, `visitCounts()` từ chuyến; `hexgrid.ts` (toạ độ ↔ mã ô, đỉnh lục giác, ô lân cận); icon `compass`, `hexagon`, `heart`.
2. Dữ liệu: migration `favorite_places`, `pois` + view `place_like_counts`; script nhập OSM (Overpass/Geofabrik → SQL seed) chạy tay; dữ liệu mẫu DEMO vài chục điểm quanh Quận 1.
3. App: `NavBar` 5 ô + route `(tabs)/kham-pha`; `ExploreMap(.web)` vẽ 3 lớp (ô khám phá vẽ bằng polygon trong khung nhìn, chỉ các ô đang thấy); chip lọc; tấm thông tin dùng `Sheet`; màn `dia-diem-cua-ban` (5d), `ban-do-kham-pha` (5e) chỉ có "Tắt / Khi mở app"; xin quyền theo 5f.
4. Ghi ô khi mở app: `watchPositionAsync` (đã có expo-location), lấy mẫu mỗi ~50 m, chỉ khi người dùng đã đồng ý.
5. Kiểm tra: vitest (hexgrid, lọc khung nhìn, thích/bỏ thích, đếm lượt đến từ chuyến, quyền riêng tư của tổng lượt thích), `pnpm db:test` cho migration, typecheck, lint; chạy bản web: 6 màn so với canvas.

**GĐ 2 · cần build native mới (sau khi GĐ 1 chạy ổn)**
6. Ghi **cả khi chạy nền**: thêm `expo-task-manager` (thư viện mới, cần bạn đồng ý) + `startLocationUpdatesAsync`; iOS xin "Luôn cho phép", Android dịch vụ nền có thông báo cố định; khai báo quyền vị trí nền trên Google Play và giải trình App Store. Thêm lựa chọn "Cả khi chạy nền" ở 5e.
7. Lượt đến do dừng ≥ 5 phút; tỉ lệ khám phá theo quận (cần ranh giới quận OSM rút gọn đóng gói trong app).

## Trả lời 4 câu (04/12/2026) — đang làm
1. **Nguồn địa điểm**: chọn **OSM nhập vào Frego (bảng `pois`) + Goong để tìm địa chỉ**. Không thay hẳn Goong bằng OSM vì: dữ liệu OSM ở VN thiếu số nhà, số hẻm (gõ "28/9 Lương Văn Can" ít khi ra đúng); máy chủ OSM công cộng có hạn mức (Nominatim cấm gợi ý khi gõ, Photon công cộng chỉ để thử). Chưa có key Goong thì app vẫn tạm dùng Photon như hiện nay. Nếu sau này muốn bỏ Goong: tự chạy máy chủ Photon với dữ liệu OSM VN, chấp nhận địa chỉ kém hơn. Nền bản đồ web đã là OSM (OpenFreeMap).
2. **Ghi chạy nền**: đồng ý → làm luôn cùng GĐ 1: `expo-task-manager`, `startLocationUpdatesAsync`, khai báo quyền nền iOS/Android trong app.json. Phần chạy nền chỉ có hiệu lực ở **bản build native mới**; bản EAS update vẫn chạy ghi "Khi mở app".
3. **Nơi yêu thích trên máy chủ** + **bấm số lượt thích để xem danh sách người thích**. Quyền riêng tư: danh sách chỉ hiện **tên đã che** ("Lan N.") của người **tự bật** "Hiện tên tôi khi thích địa điểm" (mặc định tắt, ở màn Bản đồ khám phá); người còn lại gộp thành "và N người khác". RPC `place_likers` trả dữ liệu này, không lộ user id.
4. Giữ đề xuất bản 1.

Bổ sung (góp ý canvas 5a): bản đồ Khám phá vẽ **vòng bán kính 1 km** quanh vị trí của bạn (viền nét đứt màu thương hiệu, nhãn "1 km"); thẻ dưới bản đồ đổi thành "Trong vòng 1 km" và chỉ đếm nơi trong vòng. Tab "Quanh đây" dùng cùng bán kính `NEARBY_RADIUS_M = 1000`.
Bấm nút "Khám phá" ở trên hoặc thẻ "Trong vòng 1 km" (giống Bump): bảng "Quanh đây" trượt lên trên bản đồ (bản đồ dịch lên để vẫn thấy chấm vị trí), 3 tab: **Đề xuất** (nơi trong 1 km chưa thích, gần nhất trước, thẻ viền nét đứt, khoảng cách dưới icon, nút tim "Thêm vào bản đồ của bạn"), **Gần đây** (nơi đã thích, mới nhất trước, nhãn "Mới" cho nơi vừa thêm, tim đặc để bỏ), **Hay đến** (nơi đến nhiều nhất, "5 lần"). Mỗi thẻ: icon loại (huy hiệu tim nếu đã thích), tên, địa chỉ, nhãn mã đang tặng. Bấm thẻ mở chi tiết; thu gọn bằng cách chạm vào bản đồ phía trên hoặc thanh ngang trên đầu bảng (không có nút X); nút danh sách cạnh các tab mở "Địa điểm của bạn" (5d: quanh đây, yêu thích, đã đến); nút bản đồ gấp ở góc phải trên đầu màn mở "Bản đồ khám phá của bạn" (5e: ô đã mở, cài đặt ghi). Khi bảng mở, **ẩn lớp ô lục giác** để bản đồ rõ (vẫn giữ vòng 1 km và các ghim).

Bổ sung theo ảnh Bump gửi kèm: **xác nhận nơi vừa ghé** — khi ghi khám phá phát hiện dừng ≥ 5 phút trong 60 m, màn Khám phá hiện thẻ "Bạn đã ở quanh … trong 3 giờ 40 phút"; bấm → tấm danh sách địa điểm gần đó (có ô tìm) → chọn → **"Thêm vào bản đồ của tôi"** (thả tim + tính 1 lượt đến), nút thùng rác bỏ lượt dừng. Lượt dừng chỉ lưu trên máy.

Bổ sung sau khi rà luồng canvas (04/12/2026, bản 1796379174):
- **Nút Khám phá** giữa thanh điều hướng dùng **biểu tượng Frego** (quạt vé màu + vé trắng có chốt, không chữ) thay icon la bàn. Khi code `NavBar`: vẽ lại bằng SVG như canvas, hoặc dùng ảnh `BrandLogo kind="frego"` cắt bỏ nền.
- Thêm 3 màn Khám phá theo kế hoạch đã duyệt:
  - **5g** đồng ý ghi khám phá: là một bước riêng, tách khỏi quyền vị trí (`consents.exploreTracking`).
  - **5h** lượt dừng chờ xác nhận ("Bạn đã ở đâu?").
  - **5i** danh sách người thích: tên đã che, chỉ hiện người tự bật hiện tên.
- **5b, 5c**: nút tim chỉ có icon (không chữ "Đã thích"), cạnh đó là nút chia sẻ địa điểm (dùng `Share` có sẵn của React Native).

## Không làm đợt này
Bảng xếp hạng "khách ghé thăm hàng đầu" và bạn bè (Frego chưa có danh sách bạn bè), chia sẻ bản đồ khám phá, đồng bộ ô khám phá lên máy chủ.

## Cần bạn chốt
1. **Nguồn địa điểm**: OSM nhập vào Frego + Goong để tìm (đề xuất) / Google Places / chỉ quán tài trợ + địa chỉ người dùng tự thả tim?
2. **Ghi chạy nền** (GĐ 2): đồng ý thêm `expo-task-manager`, build native mới và khai báo với Google Play / App Store?
3. **Nơi yêu thích lưu trên máy chủ** (đồng bộ nhiều máy, có tổng lượt thích công khai) — đề xuất có; ô khám phá và lượt đến do dừng thì chỉ trên máy.
4. Giữ các đề xuất bản 1: quán ngoài giờ tặng mã hiện mờ + "Tặng từ 13:00"; mở Khám phá không đổi điểm đón; khách chưa đăng nhập xem được (thả tim cần đăng nhập); phóng quá xa thì nhắc phóng gần.

# Phụ lục chuyển động chi tiết cho v3.1 (04/12/2026) — gộp vào "Kế hoạch: UI v3.1" ở cuối file; chỗ nào khác nhau thì theo kế hoạch UI v3.1

Nguồn: 4 video TikTok bạn gửi (nguyên tắc chuyển động của Emil Kowalski: animate, animate-expo, tìm chỗ nên có hiệu ứng) + rà toàn bộ hiệu ứng đang có trong `apps/mobile`. Không vẽ trang minh hoạ riêng trên canvas (đã gỡ trang thử ngày 04/12/2026 theo yêu cầu); kiểm tra trực tiếp trên bản web của app khi code.

## Nguyên tắc (mỗi hiệu ứng phải qua 4 câu)
1. **Tần suất**: thao tác lặp nhiều lần mỗi ngày (bấm tab, cuộn danh sách, chọn giá) thì không có hiệu ứng hoặc rất ngắn.
2. **Mục đích**: phản hồi thao tác, giữ hướng không gian (tấm trượt ra từ đâu thì về đó), báo trạng thái đổi, tránh đổi cảnh giật, giải thích. "Cho đẹp" chỉ dùng ở khoảnh khắc hiếm (đăng nhập xong, đổi điểm thành công).
3. **Tốc độ**: dưới 300 ms (riêng tấm trượt 300 ms); vào dùng ease-out, không bao giờ ease-in.
4. **Chức năng**: số liệu (giá, điểm, số lượt) không nhảy, không đếm chạy; chỉ animate `transform` và `opacity`; không scale từ 0 (bắt đầu 0.95–0.97).
- Giảm chuyển động: giữ đổi độ mờ và màu, bỏ dịch chuyển. Rung (haptic): tối đa một lần mỗi sự kiện, không bao giờ là phản hồi duy nhất.

## Token (`theme/tokens.ts`)
- `motion = { press: 120, fast: 180, base: 240, sheet: 300, exit: 220, stagger: 40 }` (thay 180/420/550/70 hiện tại).
- Đường cong: `out` = bezier(0.23, 1, 0.32, 1); `inOut` = bezier(0.77, 0, 0.175, 1); `sheet` = bezier(0.32, 0.72, 0, 1). Bỏ đường cong rời bezier(0.2, 0.8, 0.2, 1).

## Bỏ hoặc giảm (đang làm sai nguyên tắc)
- Thẻ trôi lơ lửng (`Float`) ở `HomeHero`, `EmptyState`, `WelcomeIllustration`, `gioi-thieu`: bỏ (ở `HomeHero` còn sửa lỗi ghi đè `rotate`).
- Xe chạy lặp ở `HomeHero`: thành hình tĩnh.
- Danh sách hiện lần lượt (`Rise` stagger) ở So giá, Gắn voucher, Ví, Thông báo, Lịch sử, Giới thiệu, thẻ tìm kiếm Trang chủ: bỏ, danh sách hiện ngay. Chỉ giữ cho ảnh tại quán vừa gửi.
- `Pop` quanh nhãn "Rẻ nhất": bỏ.
- Thanh tiến độ chạy khi mở màn: mặc định không chạy; chỉ chạy 300 ms khi giá trị thật sự đổi (vừa đổi điểm).
- Camera bản đồ: lần khớp khung đầu không animate; tôn trọng giảm chuyển động.

## Viết lại thành phần chuyển động (`components/motion/`)
- `Pop`: mờ 0→1 + scale 0.96→1, 160 ms ease-out, không lò xo, bỏ prop `delay`.
- `pressScale`: 0.97 khi nhấn (vào 110 ms, ra 150 ms); trên web dùng CSS transition `transform 120ms`.
- `Toggle`: 160 ms ease-out, lớp tím có độ mờ theo vị trí núm; giảm chuyển động thì đổi ngay.
- `PushHost` (banner thông báo trong app): vào 300 ms `sheet` + mờ 150 ms; ra 200 ms ease-out.
- Mới `FadeIn`: 150 ms độ mờ, dùng khi nội dung thay khung xương.
- Sửa lỗi đọc "giảm chuyển động" muộn: đọc trước khi cây màn hình vẽ (trong `WhenApiReady`).
- Mới `useSheetMotion` dùng chung cho `ModalSheet` và `SheetModal`: vào trượt từ chiều cao đo được về 0 trong 300 ms `sheet`, nền tối 0→0.32 trong 200 ms; ra 220 ms rồi mới gọi `onExited`; đổi hướng giữa chừng được. Màn `quang-cao`, `mo-app`, `bao-gia` dùng `animation: 'fade'`. Nút Back Android và vuốt iOS đi qua cùng đường đóng. Bỏ các `setTimeout 80ms`.

## Khoảnh khắc được thêm
| Chỗ | Hiệu ứng | Rung |
|---|---|---|
| OTP sai mã (không phải lỗi mạng) | lắc ngang ~280 ms | Error |
| OTP đúng | dấu tích 240 ms, nội dung 240 ms trễ 60 ms | Success |
| Kéo bản đồ chọn điểm | ghim nhấc lên 150 ms (−12 px, bóng dưới đất), hạ 200 ms; dòng "Thả tay…" hiện khi đang kéo | — |
| Thẻ quán tài trợ trên bản đồ | vào mờ + trượt 8→0, 220 ms; ra 180 ms; đổi ghim thì thay nội dung, không chạy lại | — |
| Chép mã | `Pop` "Đã chép" | Success / Error khi lỗi |
| Báo giá xong | dòng trạng thái 240 ms | Success |
| Gắn voucher: ghi chú | 200 ms | — |
| Đổi điểm thành công | dòng trạng thái 200 ms + chip + thanh điểm chạy 300 ms | Success |
| Tab loại xe | không hiệu ứng | Selection |

## Khám phá (khi code màn 5a–5i)
- `ExploreSheet` (bảng Quanh đây): mở bằng lò xo (stiffness 400, damping 32, mass 1); kéo bằng `PanResponder`, kéo quá thì chống dần; thả nhanh (vy > 0.5) hoặc kéo quá 30% thì đóng, đóng 220 ms `sheet`. Bản đồ dịch lên theo bảng (0 → −240 px).
- Lớp ô lục giác: web mờ dần 200 ms khi bảng mở; native đổi ngay.
- Bấm ghim khác: thay nội dung ngay, không mờ chéo.
- Nút tim: thích → màu đổi ngay, icon 0.85→1 trong 160 ms; bỏ thích chỉ đổi màu.
- Thẻ "vừa ghé": vào 220 ms; thông báo "Hoàn tác" ở lại ít nhất 6 giây, dừng đếm khi đang focus.
- Hộp xin quyền: vào 260 ms, ra 180 ms.
- Không chấm vị trí nhấp nháy; ghim, giá, số lượt đứng yên.

## Bỏ khỏi danh sách (đã cân nhắc, không làm)
Minh hoạ chào mừng chạy một lần, thu gọn bằng `LayoutAnimation` ở So giá, rung ở hàng giá và nút Gắn, hiệu ứng "Đã liên kết", kéo tấm So giá (làm `ExploreSheet` trước), xe chạy 900 ms.

## Chỉnh UI cho khớp canvas v3
- Thanh điều hướng: phẳng, 5 ô, nút Frego nổi giữa (hiện 4 ô, bo tròn, có bóng).
- Trang chủ: thẻ tìm kiếm bo 20, thêm nhóm chọn Loại xe; Trang chủ khách theo canvas.
- Chọn trên bản đồ: chế độ điểm đón dùng vòng xanh dương; chấm vị trí người dùng `#2563EB` (hiện `#10B981`).
- So giá: trạng thái lỗi có icon 56 px; hộp đăng nhập ghi số tiền; "Mở app" đã lưu là link; bộ đếm quán tài trợ hiện cả khi thu gọn.
- Ghim quán tài trợ là viên thuốc có số tiền.
- **Báo giá**: bỏ ô nhập số tiền đã trả; nút dưới mở Khám phá. **Điểm thưởng**: dòng "Nhập số tiền đã trả +50" đổi thành "Chụp ảnh khi ghé quán tài trợ +50"; hộp xác nhận ghi "Sau khi đổi còn X điểm".
- Ví: thêm trạng thái mã không còn dùng được; thẻ "Tại quán" đủ chi tiết.
- Tài khoản: khối điều khoản và liên hệ. Onboarding: thanh nút cố định dưới đáy.
- Web của app: vòng focus-visible 3 px `#8B8AF0`.
- Web `apps/web`: giữ nguyên (đã tôn trọng prefers-reduced-motion).

## Thư viện
- Không thêm `react-native-reanimated` / `gesture-handler`: `Animated` + `PanResponder` đủ cho mọi thứ trên. Chỉ xem lại nếu `ExploreSheet` giật khi chuyển giữa cuộn và kéo.
- **`expo-haptics`** (cần bạn đồng ý): rung nhẹ khi thành công/lỗi như bảng trên. Cần build native mới; bọc trong `lib/haptics.ts` (bỏ qua trên web, try/catch) nên bản EAS update chạy trên bản build cũ vẫn an toàn, chỉ không rung.

## Thứ tự làm
1. Token + đường cong. 2. Bỏ Rise/Float/Pop sai chỗ. 3. `useSheetMotion`. 4. `pressScale`, `Toggle`, `PushHost`, `FadeIn`. 5. Khoảnh khắc được thêm (rung sau khi bạn đồng ý `expo-haptics`). 6. Chỉnh UI khớp canvas. 7. Khám phá theo kế hoạch đã duyệt.
Kiểm tra: `pnpm test`, `pnpm typecheck`, `pnpm lint`; chạy bản web của app với và không "giảm chuyển động", so từng màn với canvas.

## Cần bạn chốt
1. Duyệt các hiệu ứng và danh sách bỏ/giữ ở trên.
2. Thêm `expo-haptics` (cần build native mới) — có / để sau?

# Kế hoạch: UI v3.1 — lấy cảm hứng từ Bump, giữ chất Frego (04/12/2026) — CHỜ DUYỆT

Đã chốt với bạn (04/12/2026):
- Icon 3D: ~~tạm dùng Microsoft Fluent Emoji 3D~~ → **đổi sang Thiings (thiings.co)** (04/12/2026, bạn chốt sau khi thấy Fluent xấu và xem bảng so sánh Noto 3D / 3dicons / Thiings). Lúc thiết kế cứ dùng; **trước khi phát hành bạn mua gói Indie 49$ trọn đời** (doanh nghiệp doanh thu < 200.000$/năm, dùng thương mại, không cần ghi nguồn). Chi tiết ở mục 2.
- Font: **giữ Be Vietnam Pro**, dùng thang chữ mới.
- **Thêm `expo-haptics`.**
- **Vẽ 4 màn mẫu v3.1 trên canvas trước, duyệt rồi mới code.**

Phần chuyển động chi tiết (tấm trượt, công tắc, OTP, ghim, Khám phá) nằm ở phụ lục phía trên. Chỗ nào phụ lục khác kế hoạch này thì theo kế hoạch này.

## 1. Mục tiêu
- App có chiều sâu và vui hơn mà vẫn nhanh:
  - vật thể 3D ở danh mục, xe, trạng thái trống và khoảnh khắc thưởng;
  - thẻ bớt viền, nổi lên bằng bóng;
  - chữ phân cấp rõ, số tiền to và đậm;
  - chuyển động có mục đích.
- Màn dùng nhiều lần mỗi ngày (so giá, gắn mã, mở app) phải nhanh bằng hoặc hơn v3. Chỉ khoảnh khắc hiếm mới được "vui".

**Lấy cảm hứng, không chép Bump**
- Học các cách sau:
  - vật 3D thay icon nét ở chỗ trang trí;
  - chiều sâu bằng bóng thay viền;
  - mỗi màn có một thẻ nổi bật;
  - số to, đậm.
- Không lấy những thứ sau:
  - bàn tay 3D, sticker hay ảnh người cắt rời;
  - viền sticker trắng quanh vật;
  - chữ tiêu đề nghiêng, đậm, nổi khối;
  - màu xanh điện, gradient cầu vồng hay óng ánh;
  - bố cục màn của Bump.
- Vật 3D không thả rời trên bản đồ như Bump: trên bản đồ, vật nằm trong **ghim hình cuống vé** của Frego.
- Người dựng hình, nếu sau này đặt làm, không được lấy ảnh Bump làm mẫu.
- Dấu ấn riêng của Frego:
  - màu tím `primary`;
  - hình **cuống vé răng cưa** lặp ở voucher, quà, điểm;
  - **"bấm lỗ vé"** là chuyển động riêng của khoảnh khắc thưởng (mục 5B).

## 2. Icon 3D (Thiings — chốt 04/12/2026)
- **Nguồn:** thiings.co (hơn 13.000 vật 3D cùng một phong cách bóng mềm, có cả món Việt: phở, bánh mì, gỏi cuốn, lì xì).
  - Canvas dùng ảnh 320px (`thiings-assets.com/i/<id>/320.webp`); app dùng bản gốc `original.png` rồi xuất đúng cỡ.
  - Danh sách id đã chọn: lưu cùng asset trong `apps/mobile/assets/3d/LICENSES.md` khi code.
- **Giấy phép:**
  - bản miễn phí chỉ cho dùng **cá nhân, phi thương mại, phải ghi nguồn** → đủ cho thiết kế, **không đủ để phát hành**;
  - **trước khi đưa app lên store, bạn mua gói Indie 49$ trọn đời** (doanh nghiệp doanh thu < 200.000$/năm; > 200.000$ là gói Business 199$). Gói này cho dùng thương mại, không cần ghi nguồn; cấm bán lại icon rời;
  - lưu hóa đơn/giấy phép vào hồ sơ dự án; `LICENSES.md` ghi nguồn, ngày tải, id từng file.
- **Lưu ý đã biết:**
  - icon do AI tạo → quyền tác giả của chính icon yếu, người khác cũng dùng được cùng icon; không dùng làm logo hay nhận diện thương hiệu;
  - không đổi được màu (trừ xe, xem dưới) → màu thương hiệu nằm ở **ô nền** chứa vật (primarySoft, deal, good), không nằm ở vật;
  - **xe tô màu hãng (chốt 04/12/2026, giống v3):**
    - chỉ thân xe mang màu hãng (Grab `providerGrab`, Be `providerBe`, Green SM `providerGsm`); kính, đèn, lốp, yên, dải LED giữ màu gốc;
    - tab loại xe (Trang chủ, So giá) dùng tím Frego `providerOther`; hàng giá và thẻ giá tốt nhất dùng màu hãng của hàng đó;
    - luôn kèm logo hãng (người mù màu đỏ–lục khó tách Grab với Be nếu chỉ nhìn màu);
    - xe gốc phải là xe trắng (xe máy đổi sang Thiings "Electric Moped" trắng, id kaBSEJzbjHojCOCrUzgUsaN1itpk2d);
    - **cách tô** (bản K = H + sửa viền đèn; H qua 3 vòng chấm, K qua 2 vòng):
      - mặt nạ thân xe = điểm ảnh sáng và gần như không màu (độ sáng 0,40→0,56, độ màu < 0,07→0,17);
      - đổi màu theo dải: độ sáng giữa của thân xe = đúng mã màu hãng, chỗ sáng pha trắng 35% (Be 28%, Frego 26%), chỗ tối = màu hãng tối, lệch sắc nhẹ (Be −8°, Grab −6°, Green SM +10°), độ tương phản 0,65;
      - thêm mặt nạ bảo vệ vẽ tay theo toạ độ ảnh 320px (kính lái, cụm đèn 7 chỗ, cụm LED và phuộc xe máy);
      - vùng "chỉ giữ mảng tách rời" cho phản chiếu kính và đĩa phanh;
      - viền đèn (sửa lỗi đèn bị vỡ/lem ở bản H): chỉ trong 1–2 điểm ảnh giáp thân xe, tỷ lệ "là thân xe" = 1 − (độ màu − 0,05) / (độ màu lớn nhất của lõi đèn trong bán kính 2 − 0,05), làm gắt bằng smoothstep 0,2→0,7; nhờ vậy vòng trắng quanh đèn biến mất mà vành đèn vẫn giữ màu;
      - làm mịn mặt nạ 2 lượt (trung bình 3×3) ở điểm ảnh sáng (> 0,5), ít màu (< 0,22), ngoài vùng bảo vệ, để lấp chấm lẻ do phản chiếu đèn mà không tạo lốm đốm;
      - thêm vùng bảo vệ cho đèn pha phía xa của 7 chỗ (mép trái);
    - **cho app: xuất sẵn 12 ảnh PNG** (3 xe × Grab/Be/Green SM/Frego) bằng script, đọc màu từ `brand.ts`/tokens; không tô lúc chạy (RN không có mask + blend ổn định);
    - đổi màu hãng thì chạy lại script;
    - độ lệch màu thân xe so với mã hãng (ΔE): Green SM 1,3; Grab, Be 3,2–3,9; Frego 4,9–5,8;
  - **cân tỷ lệ 3 loại xe** (đo phần có hình trên ảnh 320px: xe máy trắng 233×281, ô tô 4 chỗ 259×184, 7 chỗ 305×242): trong `Object3D` có bảng chỉnh riêng từng vật — xe máy `scale .87` + dịch xuống 0,4%, ô tô 4 chỗ `scale 1.12` + dịch xuống 4,9%, 7 chỗ `scale 1` + dịch xuống 1,6% — để thứ bậc xe máy < 4 chỗ < 7 chỗ và đáy bánh xe nằm cùng một đường. Khi xuất asset cho app có thể cắt lại khung ảnh thay cho bảng chỉnh này;
  - đổi bộ khác sau này không phải sửa code: chỉ đổi file, giữ tên.
- **Phương án dự phòng miễn phí (đã kiểm giấy phép):** Google Noto 3D Emoji (github googlefonts/noto-emoji, `3D/png/512`, OFL-1.1/Apache-2.0) phủ gần đủ danh sách dưới; 3dicons.co (CC0) cho quà, ví, xu, ghim, chuông, khóa.
- **Danh sách vật (tên Thiings):**

| Nhóm | Vật Thiings | Dùng ở |
|---|---|---|
| Danh mục quán (6) | Reusable Coffee Cup, Closed Book, Matcha Cake, Pho, trà sữa (đang chọn), Convenience Store | DealCard, SponsorCard, QuangCaoGon, NotifItem, ghim quán (trong ghim cuống vé) |
| Xe (3) | Electric Moped (trắng; thay Motor Scooter đỏ để tô màu hãng), Car (trắng, id BUdFzT6W46HCgNoa5ncDJwdfqXzfqq — không dùng "Electric Car" vì có trụ sạc), SUV (trắng) | PriceOption, VehicleTabs, GiftTicket, mo-app. Luôn kèm **huy hiệu logo hãng chính thức** |
| Thưởng (5) | Wrapped Gift, Coupon, Coins, Wallet, Red Envelope (lì xì) | banner quà ở Trang chủ, Ví, Điểm thưởng, Giới thiệu, quà chào mừng |
| Trạng thái (6) | dấu tích (đang chọn), Hourglass, Map Pin, chuông (đang chọn), Closed Padlock, Compass | Ví trống/khách, MaKhongConDung, Thông báo trống, xin quyền vị trí |
| Báo giá (3) | Chart Decreasing (rẻ hơn), Balance Scale (bằng), Chart Increasing (đắt hơn) | VerdictTiles |

- **Kích thước:**
  - ba cỡ hiển thị: 40 (hàng), 56 (thẻ, cuống vé), 112 (hình chính màn);
  - mỗi vật chỉ xuất đúng cỡ đang dùng, ở @2x/@3x;
  - tổng dung lượng dưới 1,5 MB;
  - web (`/moi`, landing) dùng bản sao trong `apps/web/public/3d`.
- **Component `Object3D`:**
  - dùng `Image` có sẵn với `require` tĩnh;
  - đặt `aria-hidden` và `importantForAccessibility="no-hide-descendants"` để trình đọc màn hình bỏ qua;
  - tên vật luôn có ở chữ bên cạnh;
  - **không bấm được**, kể cả không có "chạm để lắc".
- **Quy tắc dùng:**
  - tối đa 1 vật cỡ 112 mỗi màn, 1 vật mỗi thẻ;
  - mọi nút thao tác vẫn dùng icon nét (`Icon.tsx`): thanh điều hướng, quay lại, đóng, chép, mũi tên.

## 3. Thẻ (card)
**Token mới**
- Màu và bóng suy ra từ `brand.ts` và `tokens.ts`, không viết mã màu rời.
- Bo góc: sm 12 · md 16 · lg 20 · xl 24 · sheet 28 · full.
- Độ nổi (sẽ chỉnh trên canvas):
  - **e0:** viền 1px `line`, không bóng. Dùng cho danh sách và mọi thẻ bấm được nằm trên nền xám, để mép thẻ vẫn thấy rõ.
  - **e1:** bóng xám nhẹ 2 lớp kèm viền 1px `lineSoft`.
  - **e2:** bóng trung tính đậm hơn, chỉ dùng cho thẻ nổi bật.
  - **e3:** bóng hướng lên, dùng cho tấm trượt.
  - e2 và e3 tối đa 1 phần tử mỗi màn.
  - Android máy yếu dùng `elevation` dự phòng; đo bằng Perf Monitor.
- Lưới 4/8. Lề màn 20, khoảng cách giữa thẻ 12, padding thẻ 16.

**Các biến thể**

| Biến thể | Thành phần | Bo góc | Nền, bóng | Kích thước |
|---|---|---|---|---|
| Thẻ vé | GiftTicket, RewardTicket, VoucherTicket, CodeCard | 20 | Trắng, e1. Cuống vé nền deal, gradient nhẹ một tông. Khuyết răng cưa Ø16 kèm đường đứt | Cao ≥ 104. Cuống rộng 96, vật 56. Số tiền 20/26 đậm 800 |
| Thẻ địa điểm, ưu đãi | DealCard, SponsorCard | 20 | Trắng, e1. Dải màu danh mục cao 64; vật 56 tràn qua mép dải | Thẻ không bọc nút: thân thẻ mở chi tiết, nút "Đặt xe" (≥ 44) là nút riêng, không lồng trong thẻ bấm được |
| Thẻ nổi bật (1 mỗi màn) | PointsHero, "Giá tốt nhất sau voucher", VoucherHero | 24 | Gradient **một tông** từ primary sang primaryDeep, không ánh xanh, không viền phát sáng. Chữ trắng; điểm sáng nhất ≥ 4.5:1 | Padding 20. Số chính 36/46 đậm 800 |
| Hàng giá | PriceOption | 16 | e0, viền 1.5. Khi chọn: viền primary và nền primarySoft (độ dày viền giữ nguyên) | Cao ≥ 72. Xe 56. Giá 17/22 đậm 800, căn phải |
| Tấm trượt | Sheet, ModalSheet | 28 (góc trên) | Trắng, e3, nền tối 0.32 | Tay nắm 36×4 trong vùng chạm 44. **Luôn có nút "Đóng"** và `onAccessibilityEscape` |
| Chip | "Rẻ nhất", "−20.000đ", lọc | full | 4 tông. Chữ trên primarySoft dùng `primary`, không dùng `onPrimarySoft` (chỉ 1.16:1) | Hình viên cao 28. Nếu bấm được thì vùng chạm thật là `minHeight: 44` bọc ngoài (hitSlop không chạy trên web) |
| Danh sách | ListCard, ListRow | 16 | e0 | Mỗi hàng cao ≥ 64 |

- Sửa tương phản đang không đạt:
  - good trên goodSoft 3.98:1, bad trên badSoft 4.06:1;
  - thêm token `goodInk` và `badInk` đạt ≥ 4.5:1.
- Nhấn: thẻ scale 0.98, nút 0.97.

## 4. Chữ: giữ Be Vietnam Pro, thang chữ mới
Bump không công bố font; mình chỉ học cách phân cấp: số to và đậm, tiêu đề giãn chữ âm, chữ phụ nhạt màu.

| Vai trò | Cỡ / dòng | Đậm | Giãn chữ |
|---|---|---|---|
| Hero (điểm, quà) | 36/46 | 800 | −0.8 |
| Display | 30/38 | 800 | −0.6 |
| Tiêu đề tab | 26/33 | 800 | −0.5 |
| Tiêu đề màn | 20/26 | 700 | −0.3 |
| Mục | 17/22 | 700 | −0.2 |
| Tiêu đề thẻ | 15/20 | 600 | −0.1 |
| Thân | 15/22 | 400 | 0 |
| Phụ | 13/19 | 400–500 | 0 |
| Nhãn, chip | 12/16 | 600–700 | +0.1 |
| Badge | 11/14 | 700 | +0.2 |
| Giá hero | 32/40 | 800 | −0.8. Chữ "đ" 0.6×, đậm 700 |
| Giá trên thẻ | 20/26 | 800 | −0.4 |
| Giá cũ (gạch ngang) | 13/18 | 500 | `muted` **đậm đủ, không giảm opacity** (giảm còn 2.4:1) |

Quy tắc:
- Dòng ≥ 1.25 × cỡ chữ.
- Tiêu đề lớn có `paddingTop` cho dấu chồng trên chữ hoa.
- Không VIẾT HOA TOÀN BỘ tiêu đề.
- Số lớn đặt `maxFontSizeMultiplier` 1.3 và thử ở cỡ chữ hệ thống lớn nhất.
- Bỏ chữ 10–11px, trừ badge.
- Màn được sửa thì dùng `<T variant>` thay cho `size={n}`.
- Be Vietnam Pro không có chữ số đều độ rộng, nên giá căn phải.
- Landing và `/moi` giữ Inter, không dùng kiểu tiêu đề nghiêng nổi khối.

## 5. Chuyển động
- **Token:** press 120 · fast 180 · base 240 · sheet 300 · exit 220 ms.
- **Đường cong:** ease-out `(0.23, 1, 0.32, 1)`, sheet `(0.32, 0.72, 0, 1)`.
- **Cấm:**
  - ease-in;
  - scale từ 0 (tối thiểu 0.9 kèm opacity);
  - vòng lặp trôi vô hạn (bỏ Float);
  - danh sách hiện lần lượt;
  - số đếm lên;
  - tab trượt;
  - lò xo ngoài lúc kéo hoặc quán tính;
  - shimmer khi không tải.

**A. Thao tác lặp nhiều lần: ngắn hoặc không có**

| Khoảnh khắc | Chuyển động | ms | Mục đích |
|---|---|---|---|
| Nhấn nút, thẻ | scale 0.97 / 0.98 | 120 vào, 180 ra | phản hồi chạm |
| Chọn hàng giá, tab hãng | đổi màu viền, nền | 180 | báo đã chọn |
| Gắn voucher → giá đổi | giá cũ gạch ngang (màu muted, không mờ); giá mới hiện dần và dịch lên 4 px, không lăn số. Trình đọc màn hình đọc "Giá cũ 26.000đ, sau giảm 21.000đ" | 180 + 240 | "giá thấy là giá sau giảm" |
| Sắp lại hàng giá | đổi chỗ tức thì; hàng rẻ nhất tô nền primarySoft 1 lần | 240 | không mất chỗ đang xem |
| Badge "Rẻ nhất" | hiện dần + scale 0.9→1 | 180 | báo kết quả |
| Chép mã | icon chép thành dấu tích, chữ "Đã chép" (có thông báo cho trình đọc màn hình), rung nhẹ | 180 | xác nhận |
| Mở app hãng | gọi deeplink ngay, hiệu ứng chạy song song | trễ ≤ 200 | không làm chậm việc chính |
| Tấm trượt | mở theo đường cong sheet; kéo thì bám tay; thả dùng lò xo không nảy | 300 / 220 | giữ không gian |
| Toast | hiện dần + dịch 8→0 | 240 / 220 | báo tin |
| Mã sai | lắc ngang ±6 px, 3 nhịp, rung error | 240 | báo lỗi |
| Bản đồ chuyến | ghim rơi −8→0; đường đi tự vẽ; 1 lần mỗi lần tải | 240 / 300 | cho thấy vị trí |
| Ghim quán đang chọn | 2 nhịp lan sóng rồi dừng | 2 × 480 | đánh dấu lựa chọn |

**B. Khoảnh khắc hiếm: được vui hơn, chỉ ở đây**
- Các khoảnh khắc:
  1. **Quà chào mừng sau OTP** (1 lần mỗi tài khoản):
     - hộp quà 3D nảy 0.92→1.06→1 (180 + 180);
     - cuống vé FREGO20 **bấm lỗ** rồi trượt ra (300);
     - confetti nhẹ;
     - rung success.
  2. **Nhận điểm sau báo giá:**
     - chip "+10 điểm" bay tới tổng điểm (300) rồi mờ (220);
     - đồng xu 3D nảy 1 lần;
     - tổng điểm đổi ngay, không đếm lên;
     - rung success.
  3. **Đổi điểm thành công:**
     - vé 3D bấm lỗ + nảy;
     - confetti nhẹ.
  4. **Giới thiệu thành công:** nảy + confetti nhẹ.
  5. **Voucher đầu tiên vào Ví:** vật 3D nảy 1 lần.
- "Bấm lỗ vé" là chuyển động riêng của Frego: vòng tròn đục ở cuống vé hiện ra (scale 0.9→1, 120), cuống tách ra 4 px (180).
- "Nảy" dùng chuỗi timing, không dùng lò xo.
- Mỗi khoảnh khắc ≤ 1,2 s.
- Confetti:
  - 16–20 mảnh hình vé nhỏ hoặc tròn, màu tím, cam deal và trắng, không emoji;
  - rơi và mờ trong 900 ms;
  - `pointerEvents="none"`, tự kết thúc;
  - trên web chỉ 10 mảnh.
- Không âm thanh. Mỗi sự kiện chạy 1 lần (lưu cờ).

**Giảm chuyển động (`useReducedMotion` sẵn có; web `prefers-reduced-motion`)**
- Mọi chuyển động thành opacity 120 ms hoặc tức thì.
- Tắt: confetti, nảy, lắc, lan sóng ghim, ghim rơi, đường đi tự vẽ (vẽ sẵn).
- Mã sai chỉ còn viền đỏ và chữ báo lỗi.

**Rung (`expo-haptics`, đã đồng ý)**
- Chỉ 4 chỗ: chép mã (nhẹ), gắn voucher thành công (success), nhận/đổi điểm và nhận quà (success), mã sai (error).
- Bọc trong `lib/haptics.ts`:
  - bỏ qua trên web;
  - có try/catch, để bản cài cũ nhận EAS update vẫn chạy, chỉ không rung.
- Rung không bao giờ là phản hồi duy nhất.

## 6. Thư viện
- **Thêm:** `expo-haptics`, cài bằng `cd apps/mobile && EXPO_OFFLINE=1 npx expo install expo-haptics`. Cần build native mới để có rung.
- **Không thêm:** Reanimated, gesture-handler, Lottie, Rive, Skia, expo-image.
  - Animated với native driver, PanResponder, expo-linear-gradient, react-native-svg và Image là đủ.
  - Chỉ xét Reanimated nếu kéo tấm trượt bị giật trên Android máy yếu; đây là tiêu chí phải qua khi kiểm tra.

## 7. Màn ưu tiên (top 10)
1. **Trang chủ:**
   - lời chào 30/38;
   - thẻ tìm kiếm e1;
   - banner quà chào mừng thành thẻ vé có hộp quà 3D;
   - DealCard thẻ địa điểm có vật 3D, số 24;
   - bỏ stagger và Float.
2. **So giá + Gắn voucher:**
   - xe 3D kèm logo hãng;
   - hàng giá theo bảng mục 3;
   - chuyển giá cũ → giá mới;
   - thẻ nổi bật "Giá tốt nhất sau voucher".
3. **Ví voucher:** thẻ vé bo 20, cuống deal có vật 3D, mã 20/800.
4. **Ví trống, Ví khách:** vé 3D cỡ 112, tiêu đề 24/800.
5. **Chi tiết voucher, chi tiết mã, mã không còn dùng:**
   - VoucherHero thành thẻ nổi bật;
   - mã hết hạn dùng đồng hồ cát 3D kèm lý do bằng chữ.
6. **Mở app:** xe 3D kèm logo hãng; mã 28/36 đậm 800; chép mã có dấu tích và rung nhẹ.
7. **Xác nhận OTP + quà chào mừng:** khoảnh khắc B1.
8. **Điểm thưởng + Báo giá:**
   - PointsHero gradient một tông, đồng xu 3D, số 36;
   - 3 vật 3D cho rẻ hơn / bằng / đắt hơn;
   - chip "+10 điểm" bay;
   - bỏ ô nhập số tiền đã trả (theo canvas).
9. **Giới thiệu + `/moi`:** hộp quà 3D thay icon đang trôi; giữ cách chép dự phòng.
10. **Bản đồ chuyến, quảng cáo gọn:**
    - ghim cuống vé chứa vật 3D cỡ 40;
    - SponsorCard thẻ địa điểm;
    - popup thành tấm trượt bo 28.

Thanh 5 tab và Khám phá: cơ chế theo kế hoạch Khám phá riêng (đã duyệt); giao diện đã chuyển sang v3.1 trên canvas (04/12/2026, xem mục 8 bước 0). Thanh điều hướng giữ icon nét.

## 8. Thứ tự làm và kiểm tra
0. **Canvas trước:**
   - tải ảnh Thiings cần dùng (320px cho canvas);
   - thêm trang "UI v3.1" gồm 4 màn mẫu theo đúng màn app (Trang chủ, So giá + Gắn voucher, Ví, Quà chào mừng) và 1 bảng thành phần (thẻ, chip, chữ, vật 3D);
   - so cạnh Bump để chắc không giống;
   - (04/12/2026) đã chuyển thêm 38 màn còn lại của nhóm 0–4 sang v3.1 trên cùng trang để duyệt cả luồng;
   - (04/12/2026) đã chuyển nốt nhóm 5 Khám phá (12 màn) và bảng thanh 5 tab sang v3.1: viên quán tặng mã có vật 3D, tim dùng màu đỏ của bộ màu (#D63A3A), chấm vị trí màu Frego không nhấp nháy, bảng Quanh đây có tiêu đề + nút Đóng; mọi liên kết trong v3.1 trỏ tới màn v3.1. Nhãn "Khám phá" trên thanh điều hướng được căn ngang các tab khác (trước lệch 3px). Khi code `NavBar`: căn nhãn cả 5 ô cùng một hàng;
   - (04/12/2026, chủ dự án chốt) giá xe hiện **một số trung bình có dấu ~** thay cho khoảng: "5.000–9.000đ" → "~7.000đ". Trung bình = (thấp + cao) / 2, làm tròn tới nghìn (0,5 nghìn làm tròn lên). Giá cũ gạch ngang cũng dùng ~. Trình đọc màn hình đọc "khoảng 7.000 đồng". Đã đổi trên canvas v3.1 (9 màn). Khi code: thêm hàm định dạng giá trung bình trong `format.ts`, đổi chỗ hiển thị trong app/web; quy tắc ẩn mã "mức giảm < đầu thấp khoảng giá" (spec) vẫn tính trên khoảng bên trong, chỉ đổi chữ báo lỗi;
   - bạn duyệt.
1. **Token:** chữ, bo góc, độ nổi, chuyển động, `goodInk`/`badInk`. Sửa ở `tokens.ts`, `globals.css` và CSS trên canvas.
2. **`components/motion`:**
   - đổi thời lượng;
   - bỏ Float và stagger;
   - sửa Pop;
   - thêm PressScale, PriceSwap, Bounce, Punch (bấm lỗ vé), Confetti, Shake, tất cả qua `useReducedMotion`;
   - thêm `lib/haptics.ts`.
3. **`Object3D` + asset Thiings (`original.png` → xuất đúng cỡ) + `LICENSES.md` + mục "Giấy phép" (ghi Thiings Indie và các thư viện mã nguồn mở).**
4. **Thành phần:** Card, Chip, Sheet theo mục 3.
5. **Màn 1 → 10** theo mục 7.
6. **Web:** `/moi` và landing.

Kiểm tra sau mỗi bước:
- `pnpm test`, `pnpm typecheck`, `pnpm lint`.
- Bản web của app và Expo Go (iOS, Android máy yếu).
- Đo tương phản mọi cặp chữ/nền mới, phải ≥ 4.5:1.
- Bật Reduce Motion và kiểm từng khoảnh khắc.
- Thử cỡ chữ hệ thống lớn nhất.
- Chuỗi có dấu chồng trên chữ hoa ("ẤN ĐỂ NHẬN ỖNG ỮA") ở mọi cỡ display trên Android, xác nhận không bị cắt dấu.
- Mở app hãng trễ ≤ 200 ms.
- Asset < 1,5 MB.
- `/moi` mở trong trình duyệt Zalo, Facebook.
- Cập nhật `docs/progress.md`.

## Nguồn
- Ảnh cửa hàng của Bump:
  - App Store: https://apps.apple.com/us/app/-/id6471519217
  - Google Play: https://play.google.com/store/apps/details?id=co.amo.android.location
- Phân tích ảnh cửa hàng: https://www.floow.design/aso-screens/bump
- Case study của Anagram cho amo: https://www.anagram.club/projects/amo
- Podcast Dive Club với Julien Martin (amo).
- Thiings, bảng giá và giấy phép: https://www.thiings.co/pricing
- Noto 3D Emoji (dự phòng): https://github.com/googlefonts/noto-emoji/tree/main/3D/png/512
- 3dicons (CC0, dự phòng): https://3dicons.co
- Mã nguồn react-native-web: kiểm thấy `hitSlop` không có trong Pressable.

**Chưa kiểm chứng:**
- font Bump dùng;
- chuyển động của Bump trên video thật;
- kích thước của Bump (ước lượng từ ảnh quảng cáo);
- dấu tiếng Việt bị cắt trên Android.

## 9. Canvas: bản đồ nhóm 1 và 2 theo concept Khám phá (5) — CHỜ DUYỆT (04/12/2026)
Góp ý trên canvas: "nâng cấp các bản đồ ở 1. và 2. cùng concept như ở 5." Chỉ sửa board V31 trên canvas, chưa đụng mã app.

Concept 5 đem sang (lấy nguyên từ `V31-KhamPha`):
- Nền bản đồ: đường trắng trên nền xám nhạt, công viên xanh, sông xanh nhạt, tên đường/địa danh chữ xám.
- Chấm vị trí màu Frego, không nhấp nháy; nút "về vị trí của tôi" tròn trắng.
- Quán đang tặng mã là viên trắng có vật 3D và số tiền ("−10.000đ"); địa danh thường là icon nét trong ô xám.
- KHÔNG đem lớp ô lục giác và vòng 1 km (riêng của Khám phá), trừ khi bạn muốn.

Board sẽ sửa:
| Board | Hiện tại | Sau khi sửa |
|---|---|---|
| 1b Chọn điểm đến (`V31-TimKiem`) | bản đồ phẳng | nền mới, quán tặng mã gần đó là viên 3D |
| 1c Đổi điểm đón (`V31-DiemDon`) | bản đồ phẳng | nền mới, chấm vị trí Frego |
| 1d Chọn trên bản đồ (`V31-ChonTrenBanDo`) | bản đồ phẳng + ghim | nền mới, ghim giữa giữ nguyên chức năng |
| 1e Thêm địa điểm (`V31-ThemDiaDiem`) | bản đồ phẳng | nền mới |
| 1f Chọn điểm đón trên bản đồ (`V31-ChonDiemDonBanDo`) | bản đồ phẳng | nền mới, chấm vị trí Frego |
| 2j Bản đồ chuyến (`V31-BanDoChuyen`) | ghim quán tài trợ | nền mới, ghim quán thành viên 3D như 5 |

Kiểm tra: `check31.py` cho từng board; xem ở 390×844; ghim/nút vẫn bấm được (vùng chạm ≥ 44); chữ trên bản đồ đạt 4.5:1; publish rồi trả lời thread.

Cần bạn chốt:
1. Có đem lớp ô lục giác / vòng 1 km sang nhóm 1–2 không? (đề xuất: không)
2. Danh sách board ở trên đã đủ chưa?

---

# Kế hoạch: thiết lập skill và vault Obsidian (2026-12-05) — ĐÃ DUYỆT, ĐÃ LÀM

- Đề xuất đầy đủ, có phản biện: `docs/research/de-xuat-skill-vault.md`.
- Chủ sản phẩm chốt 2026-12-05: vault = `docs/`, link Markdown tương đối; kế hoạch mới nối vào cuối file này (không tạo `docs/plans/<tên>.md`); không thêm quy tắc quyền trong `.claude/settings.json`; vendor `wrangler`, `workers-best-practices` kèm NOTICE.
- Đã làm: xem mục "2026-12-05 · Thiết lập skill và vault Obsidian" ở cuối `docs/progress.md`.
- Để sau (theo đề xuất §5, §8): skill `lenh-tin-cay`, `api-d1` (rút ra sau lệnh, bảng, route thật đầu tiên ở MC1a); `docs/checklists/vai-tro-rieng-tu.md` (sau MC1a); dời khối cũ của plan.md và mục cũ của progress.md sang lưu trữ (sau MC0, cần duyệt).

---

# Kế hoạch: v3.2 trên Supabase (phương án A), hoãn khối C — CHỜ DUYỆT (2026-12-05)

Khối này chỉ ghi chỗ **đổi** và chỗ **thêm**. Phần không nhắc tới thì làm theo các khối gốc. Khối này lệch khối trên thì theo khối này.

**Tên gọi tắt**
- **Khối C**: khối đầu `docs/plan.md`, "Kế hoạch code v3.2 theo phương án C (thuần Cloudflare)".
- **Khối Supabase**: khối "Kế hoạch code Frego v3.2 và hệ thống build" (`docs/plans/README.md` gọi là "khối v3.2").
- **Khối Nối app**: khối "Kế hoạch: nối app v3.2 với quản trị và cổng doanh nghiệp".
- **Bài nghiên cứu**: `docs/research/so-sanh-db-cloudflare-supabase.md`.
- **PA‑B1, PA‑D**: phương án hạ tầng B1 (Worker + Hyperdrive) và D (PlanetScale) ở bài nghiên cứu §2. Khác mã quyết định **B1** (git nền main) ở khối Supabase §8.

**Về trích dẫn**
- Số dòng chỉ để tham khảo, đo ngày 05/12/2026.
- Migration ghi tên rút gọn, đều nằm trong `supabase/migrations/`.
- Số `docs/plan.md:N` trong khối Supabase đã lệch, phải cộng 1.780. Số `plan.md:N` trong bài nghiên cứu và khối C phải cộng 1.207. Vì vậy khối này trích theo khối và mục.

## 1. Quyết định và phạm vi

- **B4 đổi từ C sang A cho tới khi ra mắt v3.2 (M10).**
  - Chủ sản phẩm nói ngày 05/12/2026: "Theo tôi chúng ta nên làm ở supabase trong giai đoạn này cho nhanh nên cập nhật lại plan cho tôi."
  - Lý do đổi: **cho nhanh**.
- **Kiến trúc A** (bài nghiên cứu §2, §5):
  - Supabase đặt ở Singapore: Postgres, Auth, Storage.
  - Cloudflare Workers tiếp tục chạy web `frego-web` và webhook payOS.
- **Khối C được HOÃN, không hủy.**
  - Xét lại sau ra mắt (M10).
  - Điều kiện và thời điểm xét lại do chủ sản phẩm chốt (câu 2, mục 9).
  - Gợi ý từ bài nghiên cứu §5.6: muốn bỏ hẳn Postgres; đội đã lớn hơn; chấp nhận dời lịch; pháp chế không đòi chốt nước lưu dữ liệu.
- **Đường trung gian vẫn mở** (bài nghiên cứu §5.6):
  - PA‑B1 nếu S11 đo thấy chậm;
  - PA‑D nếu chi phí hoặc độ tin cậy của Supabase thành vấn đề.
- **Khối C chỉ dùng làm nguồn tham khảo**, không làm theo:
  - §4.3: mẫu lệnh tiền;
  - §4.4: các chỗ `memory.ts` lệch SQL;
  - §4.5: kịch bản test;
  - §5.3: danh sách lệnh chặn khách;
  - §5.4: lỗi quyền.
- **Khối này không tự chốt câu còn mở.** Việc gắn với một câu chưa chốt (CF40, CF41, CF44, P2, P13, P15…) ghi là "nếu …". Khi chưa có câu trả lời thì việc đó chưa làm.

**Ba lý do từng chọn C** (khối Supabase §8, "Đã chốt", ý B4). Bảng chỉ để đối chiếu, không thay quyết định của chủ sản phẩm.

| Lý do | Số liệu | Ý nghĩa trong giai đoạn này |
|---|---|---|
| **Chi phí** | Ở mức 1.000 người: A khoảng **30–35 USD/tháng** (Supabase Pro 25 + Workers Paid 5); C khoảng 5 USD (bài nghiên cứu §3.2). Staging chung organization Pro thêm khoảng 10 USD/tháng (chưa kiểm). PITR khoảng 100 USD/tháng. Tiền SMS OTP là khoản lớn nhất ở cả hai phương án | A đắt hơn khoảng 300–360 USD/năm, chưa gồm staging và PITR. Đổi lại, không phải làm thêm 15,5–24 tuần công của C (khối C §6.3) |
| **Một nhà cung cấp** | A dùng 2 nhà. Supabase giữ dữ liệu, đăng nhập, ảnh. Cloudflare chạy web, webhook, Send SMS Hook, và giữ bản `pg_dump` trên R2 nếu làm | Chưa gom được trong v3.2. Giữ sẵn đường chuyển (mục 3) |
| **Tốc độ tại VN** | **Chưa đo bên nào.** D1 chỉ gợi ý được vùng `apac`, không chốt nước (khối C §4.1). Supabase chốt được Singapore | Đo bằng S11 (mục 5) |
| **Cho nhanh** (lý do hôm nay) | Bài nghiên cứu §4.1 ước việc riêng của A là 4–6 ngày. Con số này chưa gồm các lỗi tiền có sẵn (khối C §6.3) | So với khối Supabase: dài thêm khoảng 3–4,5 tuần lịch (mục 4). So với C: vẫn sớm hơn khoảng 2–3 tháng |

## 2. Khối nào còn hiệu lực, khối nào hoãn

| Khối / mục | Trạng thái | Ghi chú |
|---|---|---|
| Khối C (toàn bộ) | **HOÃN** | Gồm: MC0 (S‑C1…S‑C6), cổng G‑C, MC1a–MC1d, MC2, MC3, MC4, M1', M0b'; bản D1 của M3/M5/M7/M8; `apps/api`, D1, Durable Objects, R2 `frego-private`/`frego-public`; tên miền `api.*`, `img.*`; quyết định dự kiến 0005–0007; bản nháp sửa CLAUDE.md ở §9 |
| Khối Supabase §1 | Hiệu lực | A2 ("giữ … Supabase") đúng trở lại. A1 ("Agent không tự sửa `CLAUDE.md`") vẫn áp |
| Khối Supabase §2 | Hiệu lực, có sửa | Hàng "Bí mật" và "Migration": bỏ GitHub Environments (M0a, mục 4). Hàng "Bảo vệ main" hết hiệu lực theo B3 (GitHub Free): thay bằng kỷ luật PR và mẫu PR có checklist |
| Khối Supabase §3.1 | Hiệu lực, có bổ sung | Mục 4 (M1, M3, M5). Hàng `trusted_fixes` mở rộng việc tách policy admin (M1 ý 3) |
| Khối Supabase §3.2 | Hiệu lực | **Giữ test parity** (`packages/core/test/sql-parity.test.ts`) |
| Khối Supabase §3.3 | Hiệu lực, không đổi | — |
| Khối Supabase §4 | Hiệu lực, có bổ sung | Mục 4 |
| Khối Supabase §5 | Hiệu lực, có sửa | M1 chờ S1. M0b tách phần A/B. M0b và M1 nối tiếp trên luồng A (mục 4) |
| Khối Supabase §6 | Hiệu lực | Thêm S11 (mục 5) |
| Khối Supabase §7 | Hiệu lực, có bổ sung | Mục 8 |
| Khối Supabase §8 | Hiệu lực, trừ 5 chỗ | (1) Ý B4 "chọn C… sẽ được thay bằng bản thiết kế cho C" bị khối này thay. (2) Câu "B4 · Môi trường và Supabase" đổi thành câu 12 (gói Supabase), vì mã B4 đang mang hai nghĩa. (3) P3 theo câu 21. (4) Khuyến nghị B1 "nền web-cloudflare" đã bị thay bằng "nền main". (5) B11 đã xong, M0a không còn việc chép tài sản |
| Khối C §10 "Các câu cũ thay đổi" | Hết hiệu lực | P12, P16, P19, P20, L7 quay về chữ cũ ("SQL + `memory.ts`", "bảng Supabase"). B9 và phần pg_cron của P3 có nghĩa trở lại |
| Khối Nối app, Đợt 1–2 | **Đã gộp** vào khối Supabase | G01, G02 → M3. G03, G05 → M5 (`admin_ops`). G16, G17, G18 → M1. G12 → M7. Đợt 2 → M3/M5/M7. Phần code chưa làm (grep không ra `deduct_wallet_daily`, `mark_opened`, `canAdmin`, `_service_fee`). Còn treo hai câu chưa có mã: G19 (nhà cung cấp email cho DN, là thêm dịch vụ) và G14 (có làm trang `/quan-tri/dia-diem` không) |
| Khối Nối app, Đợt 3 | Đã làm (canvas) | — |
| Khối "thiết lập skill và vault" | Đã làm | Các mốc "Để sau" (MC1a, MC0) đổi hay không: chờ câu 9 |
| Các khối cũ hơn | Không đổi | — |

## 3. Kiến trúc A (ngắn)

- **App** (Expo) dùng supabase-js qua `createSupabaseDb`, nối Supabase Singapore (`apps/mobile/src/lib/api.tsx`).
  - Đăng nhập: Phone OTP và Anonymous.
  - Dữ liệu: RLS và RPC `security definer`.
  - Ảnh: Storage.
- **Web**: Next chạy trên Worker `frego-web` (OpenNext, `apps/web/wrangler.jsonc`), dùng `@supabase/ssr` (`apps/web/src/lib/server/data.ts`).
  - `trustedServerDb()` (service_role) chỉ dùng cho webhook và lệnh hệ thống.
- **Webhook payOS**: giữ ở `frego.vn/api/payos/webhook` (`apps/web/src/app/api/payos/webhook/route.ts`), gọi `payos_credit_topup`.
  - Bỏ bước đổi URL sang `api.frego.vn` của khối C.
  - Mỗi môi trường một URL webhook (khối Supabase §2, hàng "Bí mật").
- **Send SMS Hook**: một route trong `frego-web` (bài nghiên cứu câu 7; chờ câu 15).
  - Kiểm chữ ký Standard Webhooks bằng Web Crypto. Không thêm thư viện.
  - Hook chỉ giới hạn theo số điện thoại. Payload của Hook không có IP người dùng (theo tài liệu Supabase, chưa kiểm). Vì vậy giới hạn theo IP dùng rate limit và CAPTCHA của Supabase Auth.
- **pg_cron** chạy trong Postgres:
  - trừ ví lúc `5 17 * * *` (UTC, tức 00:05 giờ VN);
  - `send_due_broadcasts` mỗi `*/5 * * * *`, nếu tin chỉ ghi vào hộp tin trong app;
  - cron chỉ gọi **lối vào hệ thống**: hàm chỉ grant cho service_role, actor là `'system'` (bài nghiên cứu §5.2);
  - cách bật pg_cron theo câu 21. Migration không chạy riêng được cho một môi trường, và Postgres trên CI không có pg_cron (`.github/workflows/ci.yml:31` chỉ cài `postgresql-16 postgresql-contrib-16`).
- **Worker `frego-cron`**: chỉ làm khi phải gọi API ngoài, ví dụ tin đẩy theo P19 (bài nghiên cứu §5.2).
- **R2**: chỉ giữ bản `pg_dump` hằng ngày và bản sao bucket `checkin-photos`, nếu làm (bài nghiên cứu §5.5; câu 3).
- **DEMO**: `createMemoryDb` giữ nguyên (`docs/decisions/0002-che-do-demo.md`).
- **Quy tắc thường trực**: sửa lệnh tin cậy thì sửa cả `memory.ts` lẫn SQL (CLAUDE.md, mục "Cấu trúc"). Không còn mốc G‑C.
- **Đề xuất thêm 3 quy tắc** (2 quy tắc đầu theo bài nghiên cứu §4.2 dòng A). Cần duyệt vì phải sửa CLAUDE.md:
  1. Cron và webhook chỉ gọi RPC, không chứa logic tiền.
  2. RPC mà cron hoặc webhook gọi phải `revoke … from public, anon, authenticated` và chỉ `grant execute … to service_role`, giống `web_fixes.sql:61-62`.
  3. Hàm `security definer` mới mà không phải RPC công khai phải revoke khỏi `public, anon, authenticated`. Có test bắt (M1 ý 2).
- **Giữ đường sang PA‑B1/C** (bài nghiên cứu §5.3). Đưa vào checklist PR:
  - mọi lệnh tiền hoặc điểm đi qua RPC;
  - chỉ gọi Supabase qua `createSupabaseDb`, không thêm chỗ gọi thẳng mới. Ngoại lệ đang có: route Gmail (tính năng để sau) và các lời gọi `*.auth.*`;
  - không đặt logic tiền vào Edge Function hay Realtime;
  - `supabase/tests` phải chạy được trên Postgres thường.

## 4. Giai đoạn: chỉ ghi phần thêm hoặc sửa so với khối Supabase §4

**Quy ước**
- Mỗi giai đoạn vẫn kết thúc theo đoạn mở đầu của khối Supabase §4.
- Mọi test tiền chạy ở cả vitest (memory) và db:test (SQL), dùng chung một bộ kịch bản (khối Supabase §3.2).
- **(a)**: bắt buộc trước ra mắt. Gồm lỗi tiền và lỗi quyền đang có trong code.
- **(b)**: có thể dời sau ra mắt. Chủ sản phẩm chọn ở câu 3.
- Việc ghi "đã có trong khối Supabase" thì không cộng vào ước lượng.

### Thứ tự và người làm

Thay cho chuỗi tuyến tính. Phụ thuộc giữ theo khối Supabase §4: M0b xong trước M3; M5 sau M1, riêng DN 2/3/5/6 và QT 7 cần M3; M4 đợt 3 sau M3 và M7; M6 song song M8.

- **Luồng A** (backend/web, đường găng): M0a (+S1) → M1 → M0b phần A (+S11) → M3 → M7 → M5 → M6 → M10.
- **Luồng B** (mobile): M2 → M0b phần B (EAS, dev build; B sở hữu `app.json`, `eas.json` theo khối Supabase §5) → M4 đợt 1–2 → M4 đợt 3 → M4 đợt 4–5 → M8 → (M9).
- **Khác khối Supabase §5:**
  - M1 chờ S1 xanh.
  - M0b và M1 cùng người, nên nối tiếp nhau, không song song.
- **Cách rút ngắn:** giao B phần UI web của M5, như khối C §6.2 đã giao "M5-UI" cho B. Luồng B rảnh khoảng tuần 7–10 (ước).

**Lịch tuần cho 2 người** (ước, chưa kiểm):

| Tuần | Luồng A | Luồng B | Chủ sản phẩm |
|---|---|---|---|
| 1 | M0a, S1 | M2 | Duyệt khối; trả lời câu 1–10; nộp brandname SMS; hỏi pháp chế; tạo tài khoản store, Expo, organization Supabase |
| 1–4 | M1 | M2 (tới khoảng tuần 3), rồi M0b phần B (cần B6, B7) | Trả lời câu 11–20 |
| 4–6 | M0b phần A, S11 | M4 đợt 1–2 trên DEMO | Pháp chế trả lời trước khi mời người thử thật lên staging |
| 6–9 | M3 | Xong M4 đợt 1–2; nhận UI web M5 nếu chọn | Brandname xong khoảng tuần 6. Trả lời câu 21–25 trước tuần 6 |
| 9–10 | M7 | M4 đợt 3 (sau M3, M7) | P17 |
| 10–14 | M5 | M4 đợt 4–5 | — |
| Sau | M6, M10 | M8, (M9) | — |

- **Hạn brandname:** nộp tuần 1. Phải xong trước M10 (OTP thật). Trước đó, staging dùng số thử.
- **Hạn pháp chế (CF1):** trả lời trước khi staging có dữ liệu của người thử thật, khoảng tuần 5–6. Trễ thì không mời người thử thật; code vẫn làm tiếp trên DEMO và staging nội bộ.

### M0a · Tài sản, git, CI (thêm (a) 0,5–1 ngày)
- **Quyết định:** ghi B4 = A, số file theo câu 4. Nội dung:
  - lý do của chủ sản phẩm;
  - C hoãn, điều kiện xét lại theo câu 2;
  - cách giữ đường chuyển theo bài nghiên cứu §5.3.
- **CI:** bổ sung hàng "CI" của khối Supabase §2, theo khối C §3:
  - `permissions: contents: read`;
  - `concurrency` có cancel-in-progress;
  - gitleaks CLI ghim phiên bản (B3).
  - Hiện trạng: `.github/workflows/ci.yml` mới có 1 job `check`, chưa chạy lint, còn `|| true` ở bước cài Postgres (dòng 31).
- **Bí mật (sửa khối Supabase §2):** GitHub Free không có environment secrets cho repo private (khối C §10, CF16). Vì vậy:
  - dùng repository secrets;
  - CI chỉ `db push` lên staging;
  - `db push` production bấm tay, luôn hỏi trước (B3, CF37).
- **Đồng bộ tài liệu** (mục 7): một dòng việc riêng, 1–1,5 ngày (ước). Không chặn tiêu chí xong của M0a.
- **Xong khi:** như khối Supabase, cộng **S1 xanh**: job db chạy `supabase/tests/run-local.sh` trên CI, không còn `|| true`.

### M0b · Staging và EAS (thêm (a) 2–3,5 ngày, (b) 1 ngày; ước)

**Phần A (luồng A)**
- **Staging** theo câu 12. **Workers Paid** theo câu 14.
- **Send SMS Hook** ở `frego-web` (1–2 ngày, bài nghiên cứu §4.1):
  - hàm kiểm chữ ký viết thuần trong `packages/core/src/services/`, cạnh `verifyPayosWebhook` (`payos.ts:57`);
  - trong lúc chờ brandname, staging dùng số điện thoại thử của Supabase Auth (chưa kiểm).
- **Chặn SMS pumping** (a; 0,5–1 ngày; bài nghiên cứu §3.4 mục 4):
  - Hook chỉ nhận số +84;
  - Hook giới hạn theo số. Bộ đếm lưu theo câu 16;
  - giới hạn theo IP: cấu hình rate limit và CAPTCHA của Supabase Auth (đổi cấu hình Auth phải hỏi);
  - Turnstile theo câu 17;
  - log không chứa số điện thoại hay OTP.
- **S11** (0,5 ngày), làm sau khi có staging (mục 5).
- **Sao lưu** (b; khoảng 1 ngày): GitHub Action chạy `pg_dump` và sao bucket ảnh ra R2. Cần R2 bucket và secret DB trong GitHub, phải hỏi.

**Phần B (luồng B)**
- EAS như khối Supabase M0b: fingerprint, channel, environment, `blockedPermissions`, dev APK. Cần B6, B7.

**Test**
- Hook trả 401 khi sai chữ ký.
- Hook từ chối số không phải +84.
- Hook từ chối khi vượt giới hạn theo số.
- Snapshot log không có chuỗi số điện thoại.

**Xong khi**
- Như khối Supabase ("staging.frego.vn chạy và đăng nhập OTP thử được").
- Cộng thêm: Hook gửi được OTP qua nhà cung cấp tới một số +84 thật. Nếu chưa có brandname thì ghi rõ phần này dời tới trước M10.
- Nếu làm sao lưu: có một bản `pg_dump` trên R2 khôi phục được vào staging.

### M1 · Lệnh tin cậy nền và quyền QT (thêm (a) 4,5–6,5 ngày, (b) 1–1,5 ngày; ước)

1. **Test "mọi bảng public bật RLS".**
   - Assert `pg_class.relrowsecurity` trong `supabase/tests/rls.test.sql`.
   - Lý do: `rls.sql:171` grant mọi bảng cho authenticated.
2. **Test quyền gọi hàm.**
   - Duyệt `pg_proc` của schema public. Hàm `security definer` nào cũng phải có `has_function_privilege('anon'/'authenticated', …, 'execute') = false`, trừ allowlist RPC công khai.
   - Lý do: hiện phải revoke tay từng hàm (`rpc.sql:467-468`, `v3_referral_cover_photo.sql:757-761`). Grep `has_function_privilege` trong `supabase/tests` ra 0 kết quả.
   - `supabase/tests/auth-stub.sql` thêm grant mặc định cho anon/authenticated/service_role giống Supabase. Hiện file này chỉ tạo role. Supabase cấp sẵn những quyền này (theo tài liệu, chưa kiểm).
   - Đưa vào checklist lệnh tin cậy.
3. **Tách policy admin và thu quyền xóa** (mở rộng `trusted_fixes`; ma trận theo P15, câu 19).
   - Các policy `for all` cho mọi admin: `places_admin` (`rls.sql:71`), `profiles_admin_update` (`:92`), `businesses_admin` (`:117`), `members_admin` (`:123`), `stats_admin` (`:157`), `support_admin` (`:161`).
   - Accounting được `for all` trên `wallet_transactions` và `invoices` (`:143`, `:146`). Ops được tính là mọi vai (`rls.sql:22`).
   - `rls.sql:171` cấp DELETE mọi bảng. `rls.sql:189` chỉ thu lại ở `user_vouchers`, `trips`, `points_ledger`, `code_votes`, `redemptions`.
   - Hậu quả: support tự thêm mình làm owner một quán được; accounting xóa cứng được dòng nạp `done` và hóa đơn; admin xóa quán thì kéo theo ví và hóa đơn (CASCADE, M3 ý 8).
   - Sửa:
     - `revoke delete` trên `wallet_transactions`, `invoices`, `businesses`, `campaigns` cho authenticated; sửa qua RPC có audit;
     - tách theo vai cả 6 policy trên.
   - **Test:** ma trận `bảng × vai × thao tác`; support không insert được `business_members`; accounting không delete được `wallet_transactions`.
4. **Chặn khách** (khối C §5.3).
   - `redeem_reward` (`rpc.sql:235-257`) chưa chặn khách. Theo cả hai lựa chọn của CF40, khách đều không được đổi quà. Vì vậy việc này bắt buộc.
   - Phần cộng điểm của `report_price` (`v3_referral_cover_photo.sql` khoảng dòng 368–447): theo CF40 (câu 19).
   - Memory cũng chưa chặn: `memory.ts:617`, `:705`.
   - Gom về một cách nhận diện khách: `_is_guest` (`v3_referral_cover_photo.sql:12-16`). Hiện có 4 cách khác nhau:
     - `user_fixes.sql:20`;
     - `welcome_quota.sql:11` (chỉ xét `is_anonymous`);
     - `_is_guest`;
     - memory dùng `!phone` (`memory.ts:366`).
   - **Test (hai bên):**
     - khách đổi quà thì nhận lỗi tiếng Việt, điểm không đổi;
     - khách báo giá thì theo CF40;
     - tài khoản email không có số: `ensure_welcome_voucher` trả null, `record_trip` có `cp:` bị từ chối.
5. **Tài khoản bị khóa vẫn dùng được lệnh tiền.**
   - Hiện chỉ `report_price`, `record_receipt`, `submit_shop_photo` kiểm `locked` (`v3_referral_cover_photo.sql:390, 480, 665`). Bên memory: `memory.ts:621, 968, 1152`.
   - `redeem_reward`, `record_trip`, `mark_code_used`, `ensure_welcome_voucher` không kiểm. Tài khoản bị khóa vẫn đổi quà và nhận mã `cp:` được, tức là DN vẫn bị tính tiền.
   - Sửa: `_require_active_user()` ở cả SQL và `memory.ts`. Gọi ở `record_trip`, `mark_opened` (M3), `redeem_reward`, `ensure_welcome_voucher`, `apply_referral_code`.
   - **Test (hai bên):**
     - user `locked` gọi `redeem_reward` thì nhận lỗi tiếng Việt, điểm không đổi;
     - user `locked` gọi `record_trip` có `cp:` thì không phát voucher, `issued_count` không đổi.
6. **Điểm không âm.**
   - Thêm CHECK `profiles.points >= 0` (`schema.sql:60`).
   - `adjust_points` (`rpc.sql:410-419`) từ chối khi trừ quá số dư (khối C, Ghi chú phản biện C2).
   - Trần mỗi lần: nếu duyệt CF44 (câu 19), con số do chủ sản phẩm đặt.
   - **Test:** số dư 50, trừ 100 thì lỗi, số dư vẫn 50.
7. **Trần 300 điểm/ngày bị vượt khi báo song song.**
   - Tổng trong ngày đang được đọc mà không khóa profile (`v3_referral_cover_photo.sql:393-395`).
   - Sửa: `for update` trên `profiles` trước khi tính tổng.
   - Dựng **khung test hai phiên psql** (`pg_sleep`) ngay ở M1. M3 dùng lại.
   - **Test:** báo song song hai chuyến khác nhau thì tổng trong ngày vẫn ≤ 300.
8. **`ensure_welcome_voucher` phát trùng khi gọi song song** (`welcome_quota.sql:16`: `exists` mà không khóa).
   - Sửa: `select … from profiles where id = u for update` trước bước `exists`, giống `redeem_reward` (`rpc.sql:247`).
   - Không dùng UNIQUE `(user_id, frego_code_id)` đầy đủ, vì `redeem_reward` chèn cùng `frego_code_id` mỗi lần đổi (`rpc.sql:249-251`). `user_vouchers` cũng không có cột phân biệt quà chào mừng (`schema.sql:219-236`).
   - **Test:**
     - hai phiên gọi cùng lúc chỉ ra 1 voucher;
     - đổi cùng một quà 2 lần vẫn được.
9. **`admin_set_referral_status` cộng điểm không điều kiện** (`v3_referral_cover_photo.sql:343-346`).
   - Hàm cho chuyển mọi lượt chưa `rewarded` sang `rewarded`.
   - `_referral_reward` (`:206-230`) không kiểm trần 10 lượt/tháng.
   - Sửa (câu 19): chỉ cho `held` → `rewarded`. Ngoại lệ ghi vào audit.
   - **Test (hai bên):** lượt `pending` hoặc `expired` không chuyển sang `rewarded` được.
10. **`memory.ts` lệch SQL** (khối C §4.4).
    - Thêm: `rpc()` không quay lui khi lỗi (`memory.ts:322-327`). Sửa: chụp trạng thái trước, có lỗi thì khôi phục.
    - Đã có trong khối Supabase M1, không cộng thêm: kiểm ngân sách, kiểm vai.
    - **Test:** `record_trip` của memory lỗi ở mục thứ hai thì không còn voucher thừa.
11. **Audit gắn người làm.**
    - Khối Supabase §3.1 ghi "lấy người làm và vai từ `auth.uid()`". Nhưng `audit_logs` không có cột người làm (`schema.sql:383-389`), và các RPC viết cứng vai: `rpc.sql:404` ('accounting'), `:417` ('support').
    - Sửa: thêm cột `actor_id` trong `trusted_fixes`; vai đọc từ `profiles`.
    - **Test (hai bên):** ops gọi `confirm_topup` thì audit ghi `actor_id` của ops và vai `ops`.
12. **Phiên web** (`data.ts:41-55, 99-106`).
    - `WebSession.adminRole` đã có trong khối Supabase M1.
    - Thêm: `actor` riêng cho từng request. Lý do: DEMO dùng chung một MemoryDb và gọi `setUser` theo request.
    - **Test:** hai request song song của hai vai không bị lẫn người.
13. **`request_id`** (b, câu 20) cho `redeem_reward`, `adjust_points`.
    - Tham số là tùy chọn, để bản app cũ vẫn chạy (CF33).
    - **Test:**
      - gọi lại cùng `request_id` thì chỉ trừ một lần và trả kết quả cũ;
      - người khác dùng cùng `request_id` thì không đọc được kết quả.

### M2 · Bộ thành phần v3.2
- Không đổi.

### M3 · Tiền (thêm (a) 5–7 ngày, (b) khoảng 1 ngày; ước)
1. **Lối vào hệ thống** (bài nghiên cứu §5.2).
   - `deduct_wallet_daily_system()` chỉ grant cho service_role.
   - Hàm bọc có `_require_admin('accounting')` cho nút trên QT 7.
   - Bảng `job_runs`, mỗi lượt chạy một dòng.
   - Lý do: `_require_admin` cần `auth.uid()` (`rpc.sql:15-20`), mà pg_cron không có.
   - Lịch cron theo câu 21.
   - **Test:**
     - service_role gọi được; anon và authenticated bị từ chối;
     - mỗi lượt ghi đúng một dòng `job_runs`;
     - QT 7 hiện lần chạy gần nhất và số dòng lỗi.
2. **`_campaign_guard`: đã có trong khối Supabase §3.1** (`wallet_deduction`), không cộng thêm.
   - Chỉ ghi rõ: lỗi đang ẩn. CHECK `paused_by` chưa có `'wallet'` (`paused_by.sql:5`), còn guard cho chạy lại mọi `paused_by` khác `'frego'` (`:19-29`).
   - Thêm `'wallet'` mà không sửa guard thì lỗi xảy ra ngay.
3. **Số dư ví không âm.**
   - `wallet_balance` chưa có CHECK (`schema.sql:133`; grep ra 0 kết quả). Checklist `docs/checklists/lenh-tin-cay.md` §3 ghi đây là bất biến bắt buộc.
   - Sửa: thêm CHECK `wallet_balance >= 0` trong `wallet_deduction`. Phần thiếu xử lý theo P2 (ghi nợ hay dừng).
   - **Test:** ví còn 5.000đ mà phải trừ 20.000đ thì số dư không âm, phần thiếu xử lý theo P2.
4. **N1: một voucher `uv:` bị tính tiền hai lần.**
   - `record_trip` dùng lại voucher đang `active` cho chuyến mới (`user_fixes.sql:31-32, 43`).
   - `mark_code_used` cập nhật voucher mà không lọc `status='active'`, và cộng `spent` mỗi lần (`honest_code_used.sql:34-39`). Memory làm giống hệt (`memory.ts:556-574`).
   - Sửa:
     - UNIQUE `redemptions(user_voucher_id)` cho dòng khác null;
     - UNIQUE `redemptions(trip_id)`;
     - `mark_opened` chỉ nhận voucher đang `active`.
   - **Test:** chọn hãng hai lần rồi mở cả hai chuyến thì DN chỉ bị trừ một lần.
5. **Máy chủ không kiểm hạn voucher.**
   - Nhánh `uv:` của `record_trip` chỉ lọc `status = 'active'` (`user_fixes.sql`).
   - `mark_code_used` không kiểm hạn hay trạng thái chiến dịch (`honest_code_used.sql:34-39`).
   - Không job nào chuyển voucher sang `expired`. Memory chỉ gán `expiresAt` (`memory.ts:501, 731, 796`), không đọc lại.
   - Sửa: `record_trip` (nhánh `uv:`) và `mark_opened` kiểm `expires_at > now()`, ở cả hai bên.
   - Voucher đã phát có dùng được khi chiến dịch đang dừng vì ví hay không: theo P2 (câu 23).
   - **Test:**
     - voucher hết hạn 1 phút: `record_trip` báo "Mã không còn dùng được"; `mark_opened` không tạo redemption; `spent` không đổi;
     - mốc 23:59/00:01 giờ VN, dùng `_now()` đổi được trong test (khối C R6).
6. **Nạp tay cộng theo số DN tự khai** (nếu duyệt CF41, câu 22).
   - `confirm_topup` cộng `tx.amount` (`rpc.sql:398-402`).
   - DN tự khai số tiền (`business.ts:889`).
   - RLS cho mọi thành viên chèn dòng `pending` (`rls.sql:141-142`).
   - Sửa: kế toán nhập số thực nhận và mã giao dịch ngân hàng. `confirm_topup` và `payos_credit_topup` dùng chung bước `pending → done`.
   - Khớp tay và webhook chạy song song: Postgres đã khóa dòng (`rpc.sql:399`, `web_fixes.sql:37`). Vẫn thêm test.
   - **Test:**
     - DN khai 10.000.000đ, kế toán nhập 1.000.000đ thì ví chỉ +1.000.000đ;
     - khớp tay và webhook song song trên cùng đơn thì chỉ cộng một lần.
7. **Webhook payOS.**
   - Hiện `paid = body.code === '00' && (d.code === undefined || d.code === '00')` (`route.ts:37`). Khi `data.code` vắng, trường `code` ngoài cùng (không có chữ ký) quyết định.
   - Sửa (a): chỉ tin `data.code === '00'`. Tách thành hàm thuần trong `packages/core/src/services/payos.ts`.
   - Lưu bản thô vào bảng `payos_events`: (b).
   - **Test (vitest):** `code='00'` mà thiếu `data.code` thì không cộng tiền.
8. **CASCADE trên bảng tiền và xóa tài khoản** (khối C R12).
   - Đang có cascade:
     - `trips.user_id` (`schema.sql:279`), `points_ledger.user_id` (`:305`);
     - `campaigns.business_id` (`:158`), `wallet_transactions.business_id` (`:334`), `invoices.business_id` (`:346`).
   - Mọi admin xóa được quán (`rls.sql:117`), nên ví và hóa đơn bị xóa theo.
   - `redemptions.user_voucher_id` không có ON DELETE (`:357`). Vì vậy `delete_my_account` (`user_fixes.sql:83`) có thể hỏng với người đã dùng voucher (chưa chạy thử).
   - Sửa trong M3: chỉ đổi ON DELETE sang `SET NULL` hoặc `RESTRICT`, để xóa tài khoản không hỏng và không mất số tiền.
   - Xóa tài khoản là ẩn danh hóa hay xóa hẳn: theo P13/CF45 (câu 24), chờ pháp chế.
   - **Test:** xóa tài khoản đã dùng voucher thì thành công; `spent`, `wallet_balance`, Σredemptions không đổi.
9. **Bất biến kế toán** chạy sau mọi kịch bản trong db:test (khối C §4.5 mục 5, chỉnh cho Postgres).
   - Σ`points_ledger` = `profiles.points`.
   - `spent` khớp Σredemptions.
   - `wallet_balance` (trừ nợ, nếu P2 chọn ghi nợ) = Σnạp − Σtrừ + Σhoàn.
   - Công thức cụ thể chưa kiểm.
10. **Test đồng thời hai phiên.**
    - Đã tính trong 1,5–2 ngày của bài nghiên cứu: trừ ví, `mark_opened`, `payos_credit_topup`.
    - Thêm: `redeem_reward`, `report_price` (khối C §4.5 mục 4).
11. **`request_id`** cho RPC hoàn tiền (P20): (b), câu 20. `mark_opened` đã idempotent theo chuyến.
12. **Giữ suất 2 giờ (CF26):** chỉ làm nếu P2 chọn phương án 3. Chưa ước.

### M7 · Ưu đãi chung của hãng
- Không đổi.

### M4 · Luồng người dùng
- Không đổi.
- Riêng đợt 1, nếu chốt CF21 (khách chuyển lên số điện thoại mà giữ dữ liệu):
  - hiện `verifyOtp` đăng nhập thẳng (`api.tsx:167-189`);
  - `profiles.phone` chỉ được gán lúc tạo tài khoản, vì trigger chỉ chạy `after insert` (`auth.sql:2-19`). Khách đã đổi sang số vẫn bị `_is_guest` coi là khách;
  - thêm trigger `after update` trên `auth.users` để đồng bộ `phone`;
  - **Test:** khách đổi sang số điện thoại thì không còn là khách;
  - chưa ước lượng.

### M5 · Web DN/QT (thêm (a) 1,5–2,5 ngày; ước)
- **`send_due_broadcasts` qua lối vào hệ thống.**
  - `send_due_broadcasts_system()` chỉ grant cho service_role, ghi `job_runs`.
  - Hàm bọc `_require_admin('ops')` cho nút QT. Bảng `broadcasts` thuộc ops (`rls.sql:165`).
  - Đánh dấu "đã gửi" trong cùng giao dịch, dùng `skip locked`.
  - **Test:**
    - anon và authenticated bị từ chối;
    - hai lượt chạy song song không gửi trùng.
- **Quyền DN ở lớp database.**
  - Owner ghi thành viên tùy ý (`rls.sql:121-122`).
  - Mọi thành viên đọc mọi cột `businesses` (`rls.sql:115`).
  - Thay `members[0]` bằng `activeBusinessId` (`data.ts`).
  - **Test:**
    - accountant không thêm được thành viên;
    - kết quả service DN không có `user_id` hay `phone`.
- **Lời mời DN gắn theo email trước khi email được xác minh** (`auth.sql:11-13`).
  - Sửa: chỉ gắn sau khi xác minh.
  - **Test:** user chưa xác minh email thì chưa thành thành viên.
- **`my_referrals` ghi ngầm khi đọc** (`perform _referral_expire_for`, `v3_referral_cover_photo.sql` khoảng dòng 302).
  - Sửa: tính hết hạn lúc đọc, không ghi.
  - **Test:** gọi đọc không đổi dữ liệu bảng.
- **Các chỗ ghi thẳng bảng tiền** (`business.ts:1174, 1197, 1309, 1319`): chuyển sang RPC khi sửa tới màn tương ứng.

### M6, M8
- Không đổi.

### M9 · Rủ bạn, Lịch hẹn (CÓ ĐIỀU KIỆN)
- Không đổi.
- Cộng khoảng 1 ngày cho Worker `frego-cron` nếu có tin đẩy (P19).

### M10 · Phát hành
**Thêm vào khối Supabase M10**
- Supabase production gói Pro (hỏi trước).
- Bật lịch pg_cron ở production (hỏi trước, câu 21).
- Ngưỡng bật PITR (câu 12).
- Đủ 3 cảnh báo: cron lỗi, payOS 5xx, OTP tăng bất thường.
- Thử khôi phục một lần trên staging (0,5 ngày, ước). Nếu có `payos_events` thì có bước phát lại.
- Đối soát payOS cho đơn `pending` quá 30 phút (tùy chọn).
- CF19 nếu được chốt.
- Pháp chế (CF1, CF45).
- **Checklist `docs/phat-hanh.md`:** bản production (EAS và `frego-web`) phải có biến Supabase. Lý do: `api.tsx:31` tự rơi về DEMO khi thiếu biến.

**Xong khi** (thêm)
- Mỗi cảnh báo đã được kích thử một lần và tới đúng người nhận.
- Lần thử khôi phục có ghi thời gian và kết quả.

### Ước lượng mới (thô, chưa kiểm)

| Giai đoạn | Khối Supabase | Thêm (a) | Thêm (b) |
|---|---|---|---|
| M0a | 2–3 ngày | 0,5–1 ngày | — |
| M0b | khoảng 1 tuần | 2–3,5 ngày | 1 ngày (sao lưu) |
| M1 | khoảng 1,5 tuần | 4,5–6,5 ngày | 1–1,5 ngày (`request_id`) |
| M3 | khoảng 2 tuần | 5–7 ngày | khoảng 1 ngày (`payos_events`, `request_id` hoàn tiền) |
| M5 | khoảng 3 tuần | 1,5–2,5 ngày | — |
| Đồng bộ tài liệu | — | 1–1,5 ngày | — |
| Các giai đoạn khác | như khối Supabase | 0 | — |

- **Phần thêm (a):** 14,5–22 ngày, tức khoảng 3–4,5 tuần công. **Phần (b):** 3–3,5 ngày.
- **M0a–M7: khoảng 17–20,5 tuần công** (chỉ tính nhóm a), so với 14–16 ở khối Supabase §4. Nếu làm cả nhóm b thì cộng khoảng 0,6–0,7 tuần.
- **Hai người: khoảng 12–15,5 tuần lịch**, so với 9–11. Lý do: phần thêm nằm hết trên luồng A, cũng là đường găng. Giao B phần UI web của M5 thì rút được khoảng 1–2 tuần (ước).
- **Chưa gồm trong tổng** (có điều kiện):
  - CF21;
  - CF26;
  - PA‑B1 làm trước M3 (+2 tuần, bài nghiên cứu §4.1);
  - `frego-cron` (+1 ngày).
- Khám phá thêm 3 tuần, Rủ bạn thêm 3 tuần, như cũ.
- **So với C** (khối C §6.3), cùng phạm vi M0a–M7:
  - tuần công: C 29,5–40 (không gồm M10); A 17–20,5;
  - tuần lịch: C 23–31, đã gồm M10 (1,5–2) và MC4 (0,5). A cộng M10 theo cùng ước của khối C thì khoảng 13,5–17,5.

## 5. Spike

- **Bỏ (hoãn cùng C):** S‑C1…S‑C6 và cổng G‑C.
- **Giữ:** S0–S10 (khối Supabase §6).
  - **S1 làm đầu tiên.** Nó chặn M1 và M3, và db:test chưa từng chạy cho các migration gần đây.
- **Thêm S11: đo độ trễ** (bài nghiên cứu §5.4; khoảng 0,5 ngày; sau M0b phần A).
  - Đo cả màn So giá, từ `planTrip` tới compare. Lấy p50/p95 trên 4G của Viettel, Vina và Mobi.
  - Bắt buộc đo đường (a): điện thoại → Supabase Singapore.
  - Đường (b) Worker/Hyperdrive và (c) D1 là tùy chọn. Hai đường này cần tài nguyên `frego-spike-*` (câu 10).
  - Dùng cách đo của S‑C1: đo riêng từng đoạn, tắt router và geocoder.
  - **Ngưỡng phải chốt trước khi đo** (câu 18). Không tự đặt.
  - **M3 không chờ S11.** Nếu S11 trượt:
    - M3 vẫn làm trên Postgres;
    - PA‑B1 dời tới sau M10 (bài nghiên cứu §4.1: "Không dời nếu làm sau M10");
    - nếu chọn PA‑B1 trước M3 thì lịch dài thêm khoảng 2 tuần, và thư viện `pg` phải hỏi trước (bài nghiên cứu §4.2, dòng B1).
- Skill `spike-report` sửa cho S0–S11 hay không: theo câu 9.

## 6. Các quyết định CF đã chốt

| CF | Nội dung (khối C §10 "Đã chốt") | Với A |
|---|---|---|
| CF2 | Cho tạo tài nguyên `frego-spike-*` và cài thư viện trong thư mục spike | **Giữ nguyên như đã chốt** tới khi có câu 10. Có thể cần cho S2, S5, S7 (cài thư viện trong thư mục spike) và S11 đường (b)/(c) (tài nguyên). Xóa tài nguyên vẫn phải hỏi |
| CF3 | Workers Paid, chủ sản phẩm tự nâng gói | **Còn hiệu lực.** Chi phí A đã tính 5 USD này (bài nghiên cứu §3.2). Không còn gấp từ tuần này. Thời điểm bật: câu 14 |
| CF19 | Thêm `expo-secure-store` | **Còn được duyệt, nhưng chưa cài.** App đang dùng `@react-native-async-storage/async-storage` 2.2.0 (`apps/mobile/package.json:10`). Phiên Supabase để ở AsyncStorage, không mã hóa (`api.tsx:101-103`). Dùng hay bỏ: câu 26 |
| CF39 | Không miễn trừ tới cổng G‑C | **Hết là câu hỏi.** "Sửa lệnh tin cậy thì sửa cả `memory.ts` lẫn SQL" thành quy tắc thường trực của A (CLAUDE.md, mục "Cấu trúc") |

- **Câu CF còn mở mà vẫn có nghĩa với A:**
  - CF1, CF4;
  - CF5 (thành ngưỡng S11);
  - CF16 ý (a) và ý (b);
  - CF21, CF23 (= P15), CF24, CF25 (= P10), CF26;
  - CF29 (thành P3);
  - CF30, CF32, CF33, CF35;
  - CF36 (quay về L7);
  - CF37, CF40, CF41, CF44, CF45.
- Các câu CF khác hoãn cùng C.

## 7. Đồng bộ tài liệu

**Lưu ý chung**
- Agent không tự sửa `CLAUDE.md`. Bản sửa soạn sẵn để duyệt (khối Supabase §1, giả định A1; bài nghiên cứu §4.2).
- Đổi tên file, và sửa giữa `plan.md` hoặc `progress.md`, phải hỏi trước (CLAUDE.md "Dừng lại hỏi khi", mục 5).
- Sửa tại chỗ một dòng thì không làm lệch số dòng (`docs/journal/known-issues/chung.md`, mục "Số dòng plan.md lệch…").

**A. Làm ngay sau khi duyệt khối này (câu 1)**
- **Đã làm ngay 2026-12-05** (chỉ ghi trạng thái theo quyết định B4 = A của chủ sản phẩm, sửa tại chỗ, không thêm dòng): dòng 1 `docs/plan.md` (khối C ghi HOÃN); `docs/README.md` dòng 22, 24, 25; `docs/plans/README.md` (trạng thái khối 1, khối v3.2, khối Nối app; thêm hàng khối 14, 15); `docs/progress.md` dòng 3, tiêu đề dòng 333 và mục bàn giao cuối file; `CLAUDE.md` dòng 14 (chỉ câu trạng thái, chưa thêm 3 quy tắc ở mục 3). Phần còn lại của nhóm A dưới đây vẫn chờ duyệt.
- **`docs/README.md`** dòng 22, 24, 25:
  - khối C hoãn;
  - khối Supabase hiệu lực cả UI lẫn backend.
- **`docs/plans/README.md`:**
  - dòng 8, 13: số dòng, số khối;
  - dòng 17: thêm trạng thái `hoan`;
  - dòng 21: khối C ghi `hoan`;
  - dòng 22: khối Supabase ghi `hieu-luc`;
  - dòng 23: khối Nối app "gộp vào khối v3.2 (§3.1, §4)", bỏ "rồi khối C";
  - thêm hàng cho khối 14 (skill và vault) và khối này.
- **`docs/decisions/README.md`:**
  - dòng 16: 0001 phần Postgres/RLS tiếp tục hiệu lực;
  - dòng 17: đề xuất `FREGO_MODE` hoãn cùng C;
  - dòng 33, 35, 39: B4 = C và "Hướng đi C" ghi hoãn; CF39 thành quy tắc thường trực;
  - thêm dòng "B4 = A".
- **`docs/checklists/README.md`** dòng 7–8: bỏ S‑C4, CF39, MC1a.
- **`docs/checklists/lenh-tin-cay.md`:**
  - dòng 8–16: đổi nguồn sang khối Supabase §3.1, §3.2, §4 M1/M3 và khối này;
  - §2: viết R1–R12 cho Postgres (`for update`, `RAISE EXCEPTION`, `FOUND`, `skip locked`);
  - thêm "quyền gọi hàm" (M1 ý 2);
  - §4: "Nhánh CF39" đổi thành "Hai bên: `memory.ts` và SQL"; phần "Sau G‑C" ghi hoãn;
  - §5–§6: bỏ D1 và Vitest 4;
  - phụ lục S‑C4 đổi thành test đồng thời M3 trên Postgres.
- **Known Issues:**
  - `docs/journal/known-issues/README.md` dòng 12–13;
  - `tien-quyen.md`: thêm trạng thái "hết hiệu lực" dưới mục CF39 (dòng 11); dòng 34, 37: M1' đổi thành M1;
  - `chung.md`: dòng 23 (B9 có nghĩa lại); dòng 25, 26, 28 (nguồn khối C §3 → khối Supabase §2); thêm trạng thái dưới mục dòng 47, không xóa.
- **`docs/templates/plan.md`** dòng 46: bỏ "(khi CF39 còn hiệu lực)".
- **`docs/progress.md`:**
  - nối mục bàn giao mới vào cuối, ghi B4 = A và bước tiếp theo theo mục 10;
  - sửa tại chỗ dòng 3 và tiêu đề dòng 333, không thêm dòng.

**B. Chờ câu 4 (số file quyết định)**
- `docs/decisions/README.md` dòng 18–25.
- `docs/templates/decision.md` dòng 8.

**C. Chờ câu 9 (mốc skill và vault)**
- `.claude/skills/README.md` dòng 16, 20, 23, 27, 28.
- `.claude/skills/spike-report/SKILL.md`: viết lại cho S0–S11; mục "Riêng S‑C4" đổi thành "Riêng S11".
- `.claude/skills/session-handoff/SKILL.md` dòng 36, 63, 71–72, 81–82, 85.
- `docs/templates/spike.md`.
- Sửa tại chỗ `docs/plan.md` dòng 2670 (mốc "Để sau").
- `.claude/skills/VENDOR-cloudflare-skills-NOTICE.md` dòng 62.
- Ghi chú đầu file `docs/research/de-xuat-skill-vault.md`.

**D. `CLAUDE.md`** (bản sửa chờ duyệt riêng)
- Dòng 14: đổi câu "Đang chuyển sang thuần Cloudflare… CF39".
- Dòng 38: theo câu 10.
- Dòng 39: thêm `supabase db push`, `supabase link`, đổi cài đặt Auth/Storage/pg_cron vào danh sách phải hỏi.
- Dòng 46: bỏ "sau này `commands`".
- Dòng 47: hàng "`apps/api`, D1, R2" đổi thành Worker `frego-web`, webhook payOS, Workers Builds, deploy.
- Dòng 48: hàng "Spike MC0" đổi thành "Spike S0–S11".
- Thêm 3 quy tắc ở mục 3.

**E. Tùy chọn**
- `docs/journal/known-issues/supabase.md` (câu 28).
- `cloudflare.md` dòng 8.
- `giao-dien.md` dòng 40–41.
- `known-issues/README.md` dòng 22.

## 8. Rủi ro: thay đổi so với khối Supabase §7

**Thêm**

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| SMS pumping làm tốn tiền SMS | Cao | Hook chỉ nhận +84 và giới hạn theo số; rate limit, CAPTCHA của Supabase Auth; Turnstile (câu 17); cảnh báo OTP tăng bất thường (M0b, M10) |
| Khách vãng lai cày điểm và đổi quà | Cao | Chặn đổi quà; điểm báo giá theo CF40; gom về `_is_guest` (M1) |
| Tài khoản bị khóa vẫn đổi quà, nhận mã `cp:` | Cao | `_require_active_user()` ở cả hai bên (M1) |
| Admin xóa cứng dòng nạp, hóa đơn, quán; support tự làm owner của quán | Cao | Tách policy theo vai, `revoke delete` (M1); bỏ CASCADE (M3) |
| Hàm `security definer` mới gọi được qua `/rpc` khi quên revoke | Cao | Test `has_function_privilege`; auth-stub giống Supabase (M1) |
| Kế toán khớp nạp tay theo số DN tự khai (`rpc.sql:398-402`) | Cao | Nếu duyệt CF41: cộng theo số thực nhận, có mã giao dịch ngân hàng (M3) |
| Một voucher `uv:` bị tính tiền hai lần (N1); voucher hết hạn vẫn bị tính tiền | Cao | UNIQUE `redemptions(user_voucher_id)`; chỉ nhận voucher `active` và còn hạn (M3) |
| Ví âm khi trừ song song hoặc khi ví thiếu | Cao | CHECK `wallet_balance >= 0`; phần thiếu theo P2 (M3) |
| pg_cron không có `auth.uid()`, trừ ví báo lỗi | Cao nếu bỏ sót | Lối vào hệ thống chỉ grant service_role (M3, M5) |
| Migration bật pg_cron làm đỏ db:test trên CI, hoặc tự áp lên production | Trung bình | Theo câu 21 (khuyên cách 1) |
| Webhook tin trường `code` không có chữ ký (`route.ts:37`) | Trung bình. Chưa có tiền thật, frego.vn còn DEMO | Chỉ tin `data.code` (M3) |
| Trần 300 điểm/ngày bị vượt khi báo song song; QT cộng thưởng giới thiệu không điều kiện | Trung bình | Khóa profile, test hai phiên; chỉ `held` → `rewarded` (M1) |
| Staging gói Free bị tạm dừng, làm hỏng `db push` trên CI | Trung bình | Câu 12 |
| Bản production âm thầm rơi về DEMO khi thiếu biến (`api.tsx:31`) | Trung bình | Checklist phát hành (M10) |
| Độ trễ tại VN chưa đo | Trung bình | S11; M3 không chờ; PA‑B1 sau M10 nếu cần (mục 5) |
| Hai bản logic (`memory.ts` và SQL) lệch nhau lâu dài | Trung bình | Test parity có allowlist, kịch bản chung, `rpc()` của memory quay lui khi lỗi (M1) |
| Backup Supabase không gồm Storage | Trung bình | `pg_dump` và bản sao ảnh ra R2 (câu 3); diễn tập khôi phục |
| Dữ liệu cá nhân lưu ở Singapore | Chưa rõ | Hỏi pháp chế tuần 1 (CF1), có hạn trả lời (mục 4). Nếu luật buộc lưu trong nước thì mọi phương án đều phải xét lại |
| Phần thêm làm chậm "cho nhanh" | Trung bình | Tách nhóm (b) để dời được (câu 3); giao B phần UI web M5 |

**Sửa hàng cũ**
- "Lỗi SQL phần tiền": thêm cách giảm `job_runs`, test hai phiên, bất biến kế toán.
- "Chiến dịch dừng vì ví được chạy lại": ghi rõ lỗi đang ẩn, vì CHECK chưa có `'wallet'` (`paused_by.sql:5`).
- "Thiếu máy thật hoặc tài khoản store": B7 chuyển lên câu cần trả lời ngay (câu 7).

## 9. Câu cần chủ sản phẩm chốt (theo thứ tự cần trả lời)

**Ngay (tuần này)**
1. **Duyệt khối này?** B4 = A tới ra mắt đã do chủ sản phẩm chốt ngày 05/12. Câu này duyệt phần chi tiết: C hoãn; khối Supabase có hiệu lực lại; các sửa lỗi ở mục 4.
   - **Khuyên:** duyệt.
2. **Điều kiện và thời điểm xét lại C.**
   - **Khuyên:** xét lại sau M10, theo số đo thật (S11, chi phí tháng, sự cố). Gợi ý của bài nghiên cứu §5.6 chỉ để tham khảo.
3. **Nhóm (b): làm trước ra mắt hay dời?** Gồm: sao lưu `pg_dump` ra R2, `request_id`, `payos_events`.
   - **Khuyên:** làm sao lưu trước M10, vì ảnh check-in hiện không có bản sao. `request_id` và `payos_events` dời được.
4. **Số file quyết định.** Hai nguồn lệch nhau:
   - khối Supabase §2 hàng "Tài liệu" và `docs/decisions/README.md` dòng 18–19: đổi `0002-web-cloudflare.md` thành 0003;
   - bài nghiên cứu §6 câu 8: hoặc B4 lấy 0003, hoặc đổi `0002-che-do-demo.md` thành 0003 rồi B4 lấy 0005.
   - **Khuyên:** đổi `0002-web-cloudflare.md` thành 0003, theo mục lục hiện có. B4 = A lấy `0005-giu-supabase.md`. 0006–0007 ghi "hoãn cùng C". Đổi tên file phải duyệt.
5. **Nhà cung cấp SMS và brandname** (CF4, bài nghiên cứu câu 2).
   - **Khuyên:** tuần này xin báo giá eSMS và Stringee. Nộp brandname và mẫu tin OTP bằng giấy đăng ký kinh doanh. Việc này mất khoảng 5 tuần.
6. **Pháp chế về nơi lưu dữ liệu** (CF1, bài nghiên cứu câu 5).
   - **Khuyên:** hỏi tuần 1, nêu cả bản `pg_dump` trên R2. Hạn trả lời: trước khi mời người thử thật lên staging.
7. **B7: tài khoản Apple Developer và Google Play** dưới pháp nhân công ty, cộng tài khoản Expo.
   - **Khuyên:** tạo ngay (khối Supabase §8, B7). iOS chậm thì không chặn việc khác.
8. **P22** (nới phạm vi): như khối Supabase §8.
9. **Mốc skill và vault** (khối "thiết lập skill và vault" đã duyệt):
   - đổi các mốc MC0/MC1a sang M1?
   - skill `api-d1` bỏ, hay thay bằng skill migration/RLS cho Supabase?
   - `spike-report` mở rộng cho S0–S11?
   - **Khuyên:** đổi sang M1; thay `api-d1` bằng skill migration/RLS; mở rộng `spike-report`.
10. **CF2 còn áp dụng cho spike nào trong S0–S11?**
    - **Khuyên:** giữ cho cả S0–S11. S11 chỉ đo đường (a) trước; đo (b)/(c) khi (a) vượt ngưỡng.

**Trước M0b**
11. **B2, B5, B6:** như khối Supabase §8. B5: frego.vn giữ DEMO tới M10.
12. **Gói Supabase** (bài nghiên cứu câu 3; thay câu "B4 · Môi trường và Supabase" cũ).
    - **Khuyên:**
      - staging chung organization Pro (khoảng +10 USD/tháng, chưa kiểm);
      - production Pro từ M10;
      - bật PITR khi tổng số dư ví DN vượt 100.000.000đ.
13. **Token Cloudflare riêng** (khối Supabase §2, hàng "Bí mật") **và CF16 (b)** (tách tài khoản Cloudflare cho production).
    - **Khuyên:** token riêng ngay. (b) xét trước M10. Với A, Cloudflare không giữ dữ liệu tiền, nên (b) nhẹ hơn ở C.
14. **CF3 Workers Paid: bật lúc nào?**
    - **Khuyên:** bật khi dựng staging ở M0b. Chưa kiểm OpenNext có vượt 10 ms CPU của gói Free không.
15. **Send SMS Hook đặt ở đâu** (bài nghiên cứu câu 7).
    - **Khuyên:** Worker `frego-web`, dùng Web Crypto, không thêm thư viện.
16. **Bộ đếm giới hạn OTP theo số lưu ở đâu?**
    - Lựa chọn:
      - bảng Postgres, ghi qua RPC chỉ grant service_role;
      - binding Rate Limiting hoặc KV của Cloudflare (thêm tài nguyên, phải hỏi).
    - **Khuyên:** bảng Postgres, vì không thêm tài nguyên.
17. **Turnstile** là dịch vụ ngoài. Bản cho app có thể cần `react-native-webview` (thư viện mới).
    - **Khuyên:** M0b dùng Turnstile cho web, kèm CAPTCHA của Supabase Auth. Với app, quyết sau khi có số liệu OTP.
18. **Ngưỡng S11** (CF5).
    - **Khuyên:** p95 của màn So giá ≤ 300 ms (đề xuất của bài nghiên cứu, chưa kiểm). Chốt trước khi đo.

**Trước M1**
19. **P15, CF40, CF44, và các sửa quyền mới** (M1 ý 3, 5, 9).
    - **Khuyên:**
      - ma trận quyền fail-closed;
      - khách không được cộng điểm;
      - `adjust_points` có trần mỗi lần;
      - chặn tài khoản bị khóa;
      - tách policy admin, `revoke delete`;
      - chỉ `held` → `rewarded`.
20. **`request_id` chống gửi trùng** (làm rộng phạm vi, nhóm b).
    - **Khuyên:** làm cho `redeem_reward` và `adjust_points` ở M1, RPC hoàn tiền ở M3. Tham số là tùy chọn (CF33).

**Trước M2:** L2, L4, T1–T3, T6, như khối Supabase §8.

**Trước M3**
21. **P3 và cách bật pg_cron** (bài nghiên cứu câu 4).
    - Cách 1: migration chỉ tạo hàm và lối vào hệ thống. Lịch `cron.schedule` đặt tay trên từng môi trường; production hỏi trước.
    - Cách 2: migration có guard theo extension, và db:test bỏ qua phần này.
    - **Khuyên:** cách 1, cộng nút trên QT 7. Chạy thử một lần trên staging.
22. **CF41:** khuyên làm.
23. **P2**, gồm:
    - phần ví thiếu (ghi nợ hay dừng);
    - voucher đã phát có dùng được khi chiến dịch dừng vì ví không;
    - CF26: chỉ làm nếu chọn phương án 3.
24. **P13/CF45:** xóa tài khoản là ẩn danh hóa hay xóa hẳn. Chờ pháp chế. M3 chỉ sửa ON DELETE.
25. **P1, P4, P16, P20, P21, P11:** như khối Supabase.

**Theo giai đoạn**
26. **CF19 `expo-secure-store`: dùng cho phiên Supabase hay bỏ?**
    - **Khuyên:** giữ duyệt, quyết ở M10 khi rà bảo mật đăng nhập. Trước đó dành 0,5 ngày kiểm giới hạn kích thước giá trị với SDK 58 (chưa kiểm). Bỏ nếu phải thêm thư viện khác.
27. **M9 có giữ không?**
    - **Khuyên:** giữ CÓ ĐIỀU KIỆN như khối Supabase. Quyết sau P5–P9. Chỉ làm `frego-cron` nếu P19 làm tin đẩy.
28. **Có tạo `docs/journal/known-issues/supabase.md` không?**
    - **Khuyên:** có.
29. **B9:** giữ "db:test chỉ chạy trên CI, Postgres trên máy là tùy chọn" (khối Supabase §2, hàng "Máy dev").
    - **Khuyên:** giữ.
30. **CF21** (trước M4 đợt 1). **P14, P19** (trước M4 đợt 4–5). **P17** (trước M7). **T3–T5** (trước M5). **P10** (trước M6). **P18, L3** (trước M8).
31. **Trước M10:**
    - người nhận cảnh báo (bài nghiên cứu câu 6). Khuyên: email cho một người cố định. Nếu cần dịch vụ gửi email mới thì phải hỏi;
    - R2 bucket và secret DB cho `pg_dump`;
    - B8, L5, L7;
    - CF45, P12, P13;
    - G19 (email cho DN), G14 (`/quan-tri/dia-diem`).

## 10. Bước tiếp theo ngay

- **Chủ sản phẩm:**
  - duyệt khối này và trả lời câu 1–10;
  - nộp brandname SMS;
  - hỏi pháp chế;
  - tạo tài khoản Apple/Google Play, Expo, và organization Supabase. Chủ sản phẩm tự đăng nhập; agent không nhập mật khẩu hay token.
- **Luồng A** (backend/web), sau khi được duyệt:
  - M0a: git nền main, CI theo mục 4, S1 xanh;
  - đồng bộ tài liệu nhóm A ở mục 7, soạn bản sửa `CLAUDE.md` để duyệt;
  - rồi làm M1 bản Supabase, sửa cả `memory.ts` lẫn SQL;
  - M0b phần A khi có câu 11–18; S11 sau M0b.
- **Luồng B** (mobile): M2, rồi M0b phần B (khi có B6, B7), rồi M4 đợt 1–2 trên DEMO.
- **Cuối phiên:** chạy skill `session-handoff`, nối bàn giao vào cuối `docs/progress.md`.

---

# Kế hoạch: dựng toàn bộ front-end v3.2 trước (2026-12-05) — ĐANG LÀM

Chủ sản phẩm yêu cầu 05/12/2026: "kiểm tra code cũ đã triển khai rồi thực hiện toàn bộ front-end trước", "triển khai dưới dạng components và có thể tái sử dụng cũng như đồng nhất hệ thống". Backend Supabase (khối "v3.2 trên Supabase") làm sau.

## Đã chốt (05/12/2026)
- **Phạm vi:** app 64 bảng V32, **gồm cả Rủ bạn và Lịch hẹn (M9)**; web DN 0–8, QT 1–13; landing, `/moi`, `/r`. Tức là P22 (nới phạm vi) được chọn. Bản sửa câu phạm vi và quy tắc giá trong `CLAUDE.md`, `docs/spec.md` soạn riêng, chờ duyệt.
- **Thiết kế: theo đúng canvas.** Gồm T1–T6, L2, L4 và các câu DeXuat: bảng V32/Web* thắng khi lệch code. Không đổi chiều cao nút, viền ô, màu cuống, thẻ tím So giá so với bảng.
- **Dữ liệu:** UI dựng trên DEMO, gọi service sẵn có, thêm hàm đọc mới khi cần (có test). Phần cần lệnh tiền/điểm/quyền mới: nút khoá hoặc ẩn, không giả lập tiền, không báo thành công cho việc chưa ghi (`docs/research/ra-soat-frontend-v32.md` §3.3).
- **Git:** nhánh cục bộ `dong-bo-may` trên nền `origin/web-cloudflare` (đã gồm main và 2 nhánh kia). Mỗi đợt một commit cục bộ. Push vẫn hỏi.

## Nguyên tắc thành phần (bắt buộc)
- Màn chỉ ghép từ thành phần dùng chung: app `apps/mobile/src/components/ui`, `components/motion`; web `apps/web/src/components/web`. Không dựng lại nút, vé, chip, thẻ, trạng thái trong file màn.
- Kiểu chữ, màu, bo, bóng chỉ lấy từ token (`apps/mobile/src/theme/tokens.ts`, `apps/web/src/app/globals.css`), theo `docs/design/v32/v32.css` và `RECIPE32.md`. Không mã màu rời.
- Thành phần thiếu thì thêm vào thư viện trước, có mặt trong bảng `dev/thanh-phan`, rồi màn mới dùng.
- Tên thành phần theo khối Supabase §3.3: T, Price, Code, Button, Selectable, FilterChip, Chip, Ticket, Hero, Object3D, VehicleTile, ListRow, Avatar, AvatarStack, CheckRow, Sheet, ExploreSheet, NavBar, StateView, Toast, Pop, FadeIn, PriceSwap, Shake, Celebrate; web CopyText, RoleGate, PinMap.

## Đợt (chi tiết, ước lượng và file sở hữu: báo cáo rà §4)
0. Nền tảng app (0a token/chữ/giá "~" → 0b nút, chip, chọn → 0c ảnh 3D → 0d chuyển động, trạng thái, Sheet → 0e Ticket, Hero → 0f NavBar 5 ô → 0g hàm đọc core → 0h bảng thành phần) và nền tảng web (0w).
1. App khởi đầu, tài khoản, thông báo. 2. App chuyến. 3. Ví, điểm, lịch sử. 4. Khám phá. 5. Web DN. 6. Web QT. 7. Web công khai. 8. Rủ bạn, Lịch hẹn.
- Thư viện chưa cài (`expo-haptics`, Reanimated, `expo-calendar`, danh bạ…) không tự cài; hỏi khi tới đợt cần.

## Tiêu chí xong mỗi đợt
- `typecheck`, `test`, `lint` xanh; hàm đọc mới có test.
- Ảnh 390×844 (app web) hoặc khổ bảng (web) đặt cạnh bảng; chỗ còn lệch ghi thành danh sách.
- grep: không màu rời, không Float/Rise/Blink/Shimmer trong file đã sửa, `Pressable` nào cũng có `accessibilityRole`.
- Không xoá file; code chết chỉ báo.

---

# Đợt 9: sửa lệch giao diện theo báo cáo so sánh v3.2 (06/12/2026) — ĐANG LÀM

Chủ sản phẩm yêu cầu 06/12/2026: "Chỉnh sửa lại cho nó đồng nhất như thiết kế", sau báo cáo `docs/research/so-sanh-giao-dien-v32-2026-12-06.md` (36 lệch vừa, 121 lệch nhỏ đã qua phản biện). Nằm trong khối "dựng toàn bộ front-end v3.2" ở trên (đã chốt: bảng V32/Web* thắng khi lệch code).

## Làm
1. Thành phần dùng chung trước, chỉ thêm (không đổi hành vi cũ): icon thanh điều hướng theo bảng, icon thiếu (`pinOff`, `zoomIn`…), `Halo` nhận tông màu, khoảng cách khối trống 6, nút viền chữ đỏ, chữ ngắn "Tự giảm N%, không cần mã" trong catalog.
2. Các nhóm màn sửa song song, mỗi nhóm chỉ sửa file của mình: app tài khoản, app chuyến, app ví, app Khám phá (gồm SS-01 tên ghim chồng nhau), app Rủ bạn, web nền tảng, web doanh nghiệp, web quản trị A, web quản trị B.
3. Mỗi nhóm có một lượt phản biện so lại với bảng, sửa tiếp nếu còn lệch.
4. `test`, `typecheck`, `lint` xanh; chụp so vài màn đã sửa; commit cục bộ trên `dong-bo-may`, không push.

## Không làm trong đợt này (chờ chốt hoặc cần lệnh ghi mới)
- Cần lệnh ghi hoặc migration: QT2-02 (lưu địa chỉ cũ khi đổi địa chỉ), QT5-01 (lời nhắc nạp ví vào cổng DN).
- Chờ chủ sản phẩm: G-MK-02 (Green SM có nhận sẵn điểm đến không), QT8-01/QT8-02 (mã Frego đã dùng có gồm quà chào mừng không), QT7-01, QT8-07, QT10-01, QT6-01, DN-DK-02, RB-13; chiều cao nút 52/56 và kiểu nút đóng tấm (câu mở trong `DECISIONS.md`).
- Lệch có chủ ý cần ghi thành quyết định: WP-01, WP-02, LD-01, LD-02, LD-03.
- Không sửa lệnh tin cậy (`memory.ts`, RPC SQL): câu lỗi TK-04, TK-05 sửa ở tầng màn hình.

---

# Kế hoạch: QT 14 · Quản lý địa điểm (bảng `pois`) — CHỜ DUYỆT (2026-12-06)

Chủ sản phẩm hỏi ngày 2026-12-06 "trong admin có chức năng quản lý nó không?" (bảng địa điểm riêng của Frego, tức các chấm màu trên bản đồ Khám phá), rồi yêu cầu "Viết kế hoạch". Hiện chưa có trang này. Địa điểm chỉ vào bảng bằng script nhập OpenStreetMap chạy tay (`supabase/scripts/import-osm-pois.mjs`) hoặc sửa thẳng trong cơ sở dữ liệu.

Khối này trả lời phần "trang `/quan-tri/dia-diem`" của câu **G14** (khối "Nối app v3.2…" mục câu hỏi, câu 9; khối 15 §9 câu 31). Phần còn lại của G14 (doanh nghiệp đổi ngành thì tính lại loại; QT 5 cho ops sửa loại) vẫn nằm ở M3 và M5 của khối 15.

## Mục tiêu
- Vận hành (vai `ops`) xem, tìm, thêm, sửa, ẩn và hiện lại địa điểm trong bảng `pois` ngay trên `/quan-tri/dia-diem`, không cần lập trình viên.
- Mọi thay đổi có nhật ký ghi ở máy chủ: người làm, vai, lúc nào, đổi gì.
- Sửa xong thì app thấy ngay: tên, loại (màu chấm) và vị trí ghim trên Khám phá. Nơi đã ẩn không còn ghim với người chưa thích nó.

## Hiện trạng (kiểm 2026-12-06, số dòng để tham khảo)
- **Bảng `pois`** (`supabase/migrations/20261204001400_explore.sql` mục 1):
  - Cột: `id text` (không có mặc định), `name`, `kind` (8 loại), `address`, `district`, `lat`, `lng`, `opening_hours`, `source` ('osm' | 'frego'), `osm_id`. Chưa có cột ẩn, ngày sửa hay người sửa.
  - Quyền: `pois_read` cho mọi người đọc. `pois_admin for all` cho `is_admin('ops')` ghi, và `authenticated` có quyền `insert, update, delete`, tức ops đang ghi thẳng qua PostgREST, không có audit ở máy chủ.
  - `supabase/tests/rls.test.sql` (dòng ~603–608) khẳng định ops thêm, sửa, xoá thẳng được.
- **Nơi đã thích** (`favorite_places`):
  - Trỏ tới địa điểm bằng chuỗi `poi:<id>`, không có khoá ngoại, và CHÉP tên, loại, toạ độ lúc thích.
  - Quản trị không đọc được bảng này (có ca test). Policy thêm chỉ kiểm `user_id = auth.uid()`.
- **"Đã đến"** tính theo khoảng cách ≤ 80 m từ điểm đến của chuyến, không theo id.
- **Dịch vụ quản trị** `createAdminOpsService` (`packages/core/src/services/admin-ops.ts`):
  - Ghi thẳng bảng rồi tự ghi `audit_logs` từ máy khách. `actor()` cho qua khi thiếu vai (fail-open, KI `tien-quyen.md`).
  - Hướng đã nhận (khối v3.2 §3.1 hàng `trusted_fixes`; khối 15 M1): lệnh ghi quản trị chuyển sang RPC, audit ghi ở máy chủ, `canAdmin` fail-closed. Chưa làm.
- **`audit_logs`** (`20261122000100_schema.sql`, dòng ~383–389): chỉ có `actor_name`, `actor_role`, `action`, không có `actor_id` hay cột đối tượng.
  - Lịch sử kiểu `getFareHistory` lọc tiền tố chuỗi `action` trong 500 dòng mới nhất.
  - Khối 15 §4 M1 ý 11 định thêm cột `actor_id`.
- **Kiểm vai:** `is_admin(null)` cho qua cả admin có `admin_role` rỗng; `is_admin('ops')` chỉ đúng với ops.
- **Interface `Db`:** không có tìm chữ, bỏ qua dòng (offset) hay đếm. Memory DB so `where` bằng `===`.
- **Script nhập OSM** dùng `on conflict (id) do update` ghi đè name, kind, address, district, lat, lng, opening_hours. Vì vậy nhập lại sẽ xoá bản sửa tay và tạo lại dòng đã xoá.
- **Web:**
  - Trang quản trị là Server Component gọi service, ghi bằng server action.
  - Đã có `Table`, `Tabs`, `Drawer`, `Dialog`, `Segmented`, `RoleGate`, `PinMap` (chọn vị trí bằng kéo bản đồ, đang dùng ở DN 7). Chưa có ô chọn (`Select`) trong `components/web`.
  - Chưa có bảng canvas cho trang này (`docs/design/v32/FLOW_WEB.md`: trang địa điểm QT không vẽ khi chưa chốt).
- **DEMO:** web và app là hai kho riêng.
  - Web dùng một memory DB trong tiến trình server (`apps/web/src/lib/server/data.ts`, `g.__fregoDemoDb`).
  - App tạo memory DB riêng, lưu AsyncStorage (`apps/mobile/src/lib/api.tsx`).
  - Hệ quả: ẩn trên web DEMO không làm mất ghim trong app DEMO.
- **Repo:** không có trigger tự cập nhật `updated_at`. CI (`.github/workflows/ci.yml`) chỉ chạy khi push lên `main` hoặc khi có pull request.

## Giả định
- Bảng `pois` thật sẽ có cỡ vài nghìn dòng OSM cho TP.HCM, nên danh sách cần tìm và phân trang ở máy chủ. Chưa kiểm: chưa chạy nhập trên Supabase thật.
- Việc sửa địa điểm không đụng tiền hay điểm, nhưng đụng quyền và audit, nên theo checklist `docs/checklists/lenh-tin-cay.md` và CF39 (sửa cả `memory.ts` lẫn SQL).

## Câu cần chủ sản phẩm chốt
1. **Bỏ một địa điểm: ẩn hay xoá?**
   - (a) Ẩn (cột `hidden`), hiện lại được.
   - (b) Xoá hẳn.
   - **Khuyến nghị (a):** nếu xoá thì lần nhập OSM sau tạo lại dòng, và người đã thích mất tấm chi tiết.
2. **Người đã thích một nơi bị ẩn thì sao?**
   - (a) Nơi đó vẫn còn trong "Yêu thích" và vẫn có ghim của riêng họ (dựng từ bản chép). Tấm chi tiết có dòng "Địa điểm này không còn hiện trên bản đồ" và họ bỏ thích được. Người khác không thấy ghim và không thích mới được.
   - (b) Nơi đó biến mất với mọi người.
   - **Khuyến nghị (a):** không lấy mất dữ liệu riêng của người dùng.
3. **Dòng OSM đã sửa tay thì lần nhập sau làm gì?**
   - (a) Giữ bản sửa tay (script bỏ qua dòng có `edited_at`).
   - (b) Theo OSM.
   - **Khuyến nghị (a).**
4. **Cách ghi:**
   - (a) RPC kiểm vai fail-closed, tự ghi audit ở máy chủ, JS tương ứng trong `memory.ts`. Thu quyền ghi thẳng của `authenticated` trên `pois`. Đúng hướng M1.
   - (b) Ghi thẳng qua RLS như các trang QT hiện có, audit ghi từ máy khách. Nhanh hơn, nhưng M1 phải làm lại.
   - **Khuyến nghị (a).**
5. **Quyền theo vai** (ma trận quyền chung P15 còn chờ chốt; khối 15 §9 câu 19):
   - (a) Cả ba vai `ops`, `accounting`, `support` xem được, kể cả nơi đã ẩn và lịch sử. Chỉ `ops` thêm, sửa, ẩn. Admin có vai rỗng bị chặn.
   - (b) Chỉ `ops` vào được trang này.
   - **Khuyến nghị (a).** P15 chốt khác thì sửa theo P15.
6. **Làm lúc nào?** Khối front-end đang làm đã chốt: backend làm sau, phần cần quyền mới thì khoá nút.
   - (a) Làm trọn ngay (SQL, `memory.ts`, web), đi trước M1, theo đúng khuôn M1.
   - (b) Đợt này chỉ dựng UI đọc bằng DEMO, nút ghi khoá; RPC và migration làm sau M1 hoặc trong M5.
   - (c) Chờ duyệt khối 15 rồi mới làm.
   - **Khuyến nghị (a):** khối nhỏ, không đụng tiền. Làm theo khuôn M1 ngay thì M1 không phải làm lại.
7. **Thiết kế:**
   - (a) Dựng bằng thành phần web có sẵn theo khuôn Kho mã (QT 3) và Bảng giá (QT 10), chụp ảnh để duyệt, không vẽ canvas.
   - (b) Vẽ bảng `WebQtDiaDiem` trên canvas trước.
   - **Khuyến nghị (a):** đây là màn bảng dữ liệu, không có chi tiết thị giác mới.
8. **Phạm vi:** thêm "QT 14 · Địa điểm" vào phạm vi phiên bản. `CLAUDE.md` và `docs/spec.md` đang ghi QT 1–12; khối front-end đã chốt QT 1–13. Bản sửa `CLAUDE.md` và spec sẽ đưa bạn duyệt riêng.
9. **Chạy CI cho SQL:** `db:test` chỉ chạy trên CI khi push hoặc mở PR. Cho phép push nhánh `dong-bo-may` (hoặc mở PR) khi xong bước 1 không? Chưa được phép thì khối ghi "SQL chưa kiểm, chờ CI" và chưa coi là xong.
10. **Màu chấm** (câu đang mở từ 2026-12-06): nơi Frego chưa thả tim giữ chấm màu theo loại hay đổi sang xám như điểm nền. Câu này không chặn khối này. Nhưng nếu bảng sẽ có hàng nghìn dòng OSM thì nên chốt trước khi nhập.

## Phạm vi
**Gồm**
- **Danh sách địa điểm:**
  - Tìm theo tên hoặc địa chỉ.
  - Lọc theo loại, quận, nguồn (OSM / Frego) và trạng thái (Đang hiện / Đã ẩn).
  - Phân trang.
  - Cột: Tên, Loại, Quận, Nguồn, Lượt thích, Trạng thái.
- **Thêm địa điểm** (nguồn `frego`): tên, loại, địa chỉ, quận, giờ mở cửa (chữ tự do như OSM), vị trí chọn trên bản đồ `PinMap`.
- **Sửa một địa điểm** (cả dòng OSM): cùng các ô như trên. Sửa xong thì dòng được đánh dấu "đã sửa tay".
- **Ẩn và hiện lại**, có hộp xác nhận nêu số người đã thích.
- **Lịch sử thay đổi** của từng địa điểm.
- **Nguồn OSM:** ghi dòng "© OpenStreetMap contributors" có liên kết giấy phép (ODbL).
- **Chặn thật ở máy chủ:**
  - Quyền theo câu 5. Ở web, vai chỉ xem thấy nút khoá "Chỉ Vận hành".
  - Không ghi thẳng bảng.
  - Không thích mới một nơi đã ẩn.

**Để sau**
- Mở rộng 41 loại (P11, M3, M8). Bản này giữ 8 loại hiện tại.
- Nhập OSM từ giao diện: vẫn chạy script tay.
- Ảnh địa điểm, gộp hai dòng trùng, sửa hàng loạt, xuất CSV.
- Đồng bộ bản chép trong "Yêu thích" khi đổi tên: danh sách Yêu thích vẫn hiện tên lúc thích.
- Cột `actor_id` trong `audit_logs`: để M1 ý 11 thêm, M1 bổ sung cho 3 RPC của khối này.

## Các bước
Mỗi bước có bước kiểm tra riêng. Bước 1 và 2 đi cùng nhau (CF39). Đọc `docs/checklists/lenh-tin-cay.md` và KI `tien-quyen.md` trước bước 1.

| # | Bước | Kiểm tra |
|---|---|---|
| 1 | **Migration mới** `…_poi_admin.sql` (tên đặt theo giờ merge). **Cột:** `hidden boolean not null default false`, `edited_at timestamptz`, `updated_at timestamptz not null default now()`. **Quyền:** `pois_read` đổi thành `using (not hidden)`; bỏ `pois_admin`; `revoke insert, update, delete on public.pois from authenticated` (`service_role` của script nhập giữ nguyên). **Thích:** `favorite_places_self_insert` thêm điều kiện ref `poi:<id>` phải trỏ tới nơi đang hiện. **Bốn RPC `security definer`**, mỗi hàm `revoke execute from public` rồi `grant` cho `authenticated` (mẫu cuối `explore.sql`): (1) `admin_list_pois`: tìm, lọc, phân trang, trả tổng và `like_count` đếm `favorite_places` theo `'poi:' \|\| id`; cho admin đang hoạt động có vai ops/accounting/support, vai rỗng bị chặn. (2) `admin_poi_history(id)`: cùng quyền đọc, trả mọi dòng audit có tiền tố `Địa điểm <id>:`, không giới hạn 500. (3) `admin_save_poi`: thêm hoặc sửa; tự sinh id `frego-…`; kiểm tên 1–200 ký tự, loại thuộc danh sách hợp lệ, toạ độ trong khung Việt Nam; gán `edited_at = now()` và `updated_at = now()`. (4) `admin_set_poi_hidden`: gán `updated_at`. Hai RPC ghi dùng `_require_admin('ops')`. **Audit ghi trong RPC:** `action` theo khuôn `Địa điểm <id>: <việc> "<tên>"` (id bất biến nên đổi tên không mất lịch sử); `actor_name` và `actor_role` lấy từ `profiles`, không viết cứng. Câu lỗi tiếng Việt | `db:test` trên CI: (a) ops thêm, sửa, ẩn được qua RPC; (b) ops `insert`, `update`, `delete` thẳng bị chặn: sửa ca `rls.test.sql` dòng ~603–608 theo quyết định ở câu 4, đây là đổi hành vi có chủ ý, không phải sửa expected cho test qua; (c) accounting, support đọc được cả dòng ẩn qua `admin_list_pois` nhưng ghi bị chặn; (d) admin vai rỗng, người dùng và anon bị chặn ở cả 4 RPC; (e) anon và người dùng không thấy dòng ẩn; (f) người dùng không thích mới được nơi ẩn; (g) audit ghi đúng tên và vai. Không thêm dòng ẩn vào seed (ca `expect_explore` đếm mọi dòng); các ca tự tạo dòng ẩn |
| 2 | **`memory.ts` và kiểu:** (1) Khai 4 RPC (args, result) trong interface `Rpcs` ở `packages/core/src/db/types.ts`, viết JS tương ứng trong `memory.ts` với cùng kiểm vai và cùng câu lỗi. (2) Bù cột cho dữ liệu DEMO cũ đã lưu, ở chỗ `data.pois ??= []`: `hidden ??= false`, `editedAt ??= null`. (3) Thêm `hidden`, `editedAt`, `updatedAt` vào `Poi` trong `packages/core/src/types.ts`; cập nhật `poi()` trong seed; sinh lại `supabase/seed.sql`. Kịch bản test chung chưa có (`sql-parity.test.ts` thuộc M1), nên viết tay một bảng ca (dữ liệu vào → mong đợi) dùng cho cả vitest lẫn `supabase/tests`, và ghi chú để M1 đưa các ca này vào bộ parity | vitest chạy đủ các ca (a)–(g) của bước 1 trên memory DB; `typecheck` xanh |
| 3 | **`explore.ts`:** (1) Lọc nơi ẩn ngay trong câu truy vấn, không lọc sau `limit`: `db.list('pois', { where: { hidden: false }, … })` ở `pins`, `myPlaces`, `nearby`, `rows`. (2) `resolve('poi:x')` không đọc được poi (Supabase: RLS ẩn; memory: `hidden`) thì dựng từ dòng `favorite_places` của chính người dùng (name, address, kind, lat, lng; giờ mở cửa rỗng), kèm cờ `hidden` để tấm chi tiết hiện dòng "không còn hiện trên bản đồ". (3) `like` từ chối nơi ẩn với câu lỗi rõ. (4) Vòng nơi đã thích trong `pins` giữ ghim cho chính người đã thích (câu 2a) | Test dịch vụ dùng chung một memory DB: ẩn một nơi thì khách không còn ghim; người đã thích vẫn thấy ghim, thấy trong Yêu thích, mở được tấm chi tiết, bỏ thích được; người khác thích mới bị từ chối |
| 4 | **`admin-ops.ts`:** thêm `getPoisPage`, `getPoiHistory`, `savePoi`, `setPoiHidden`. Tất cả gọi RPC, không ghi thẳng bảng, không `log()` từ máy khách | Test dịch vụ: câu lỗi; lịch sử còn nguyên sau khi đổi tên |
| 5 | **Script nhập OSM:** `on conflict (id) do update … , updated_at = now() where pois.edited_at is null`. Không đụng `hidden` | Chạy với `--input` mẫu, đọc SQL sinh ra |
| 6 | **Web `/quan-tri/dia-diem`:** (1) Theo skill `v32-man-hinh`; đọc `docs/design/v32/README.md`, `FLOW_WEB.md`, KI `giao-dien.md`. (2) Thanh bên: thêm `'diadiem'` vào `AdminNavKey`, mục "Địa điểm" trong `ADMIN_NAV` nhóm Dữ liệu (`lib/nav.ts`), key trong `ADMIN_GROUPS` và `diadiem: 'pin'` trong `DESIGN_ICON` (`Sidebar.tsx`). (3) Thành phần thiếu thì thêm vào `components/web` và trang `dev/thanh-phan` trước (nguyên tắc thành phần của khối front-end): ô chọn lọc loại và quận (chưa có `Select`), cảnh báo trùng tên trong 100 m. (4) Trang danh sách: `Table`, ô tìm `?q`, `Tabs ?trang-thai`, lọc `?loai`, `?quan`, `?nguon`, phân trang `?trang`. (5) `?chon=<id>` mở khung sửa cột phải; `?them=1` mở `Drawer` thêm. (6) `PinMap` chế độ `hideActions` ghi lat/lng. (7) Ẩn và hiện qua `Dialog` xác nhận; khung lịch sử. (8) Server action trả lỗi theo từng ô | Ảnh 1440 và 390 so với QT 3 và QT 10 ở 4 chỗ: thanh lọc, bảng, khung cột phải, Drawer. Bàn phím, nhãn, vùng chạm 44, tương phản 4.5:1, một nút chính mỗi trang, không mã màu rời |
| 7 | **Thử tay DEMO (web):** ops thêm một nơi → thấy trong danh sách; sửa, ẩn, hiện lại → lịch sử đủ; đăng nhập vai accounting → nút ghi khoá. Phần "biến mất trên Khám phá" kiểm bằng test ở bước 3 vì hai kho DEMO tách nhau | Ghi kết quả vào `docs/progress.md` |
| 8 | **Tài liệu:** `docs/design/v32/DECISIONS.md` (QT 14 dựng không có canvas, theo khuôn QT 3/QT 10); `docs/progress.md`; gotcha "hai kho DEMO tách nhau" nếu chưa có; bản sửa phạm vi `CLAUDE.md` và `docs/spec.md` đưa duyệt riêng (câu 8) | — |

## Rủi ro
| Rủi ro | Cách giảm |
|---|---|
| Dời toạ độ làm số "Đã đến" của người dùng đổi theo cả quá khứ, vì "Đã đến" tính theo khoảng cách | Hộp xác nhận khi dời quá 80 m; ghi trong lịch sử |
| Đổi tên: ghim mang tên mới, nhưng danh sách "Yêu thích" vẫn giữ tên cũ (bản chép) | Chấp nhận ở bản này (Để sau) |
| Thêm một nơi trùng với nơi đã có | Cảnh báo khi có nơi cùng tên trong 100 m, không chặn |
| Làm RPC trước M1 nên lệch kiểu với các trang QT cũ | Theo đúng khuôn M1 (RPC, audit máy chủ, fail-closed); M1 chuyển các trang cũ theo cùng mẫu và thêm `actor_id` |
| M3 đổi ràng buộc `pois.kind` (bảng tham chiếu, 41 loại) trong khi `admin_save_poi` kiểm 8 loại | Lấy danh sách loại từ một nguồn: SQL đọc check constraint hoặc bảng tham chiếu, JS dùng `PoiKind`. Khi M3 đổi thì sửa cả hai bên |
| Thu quyền ghi thẳng làm gãy chỗ khác đang ghi `pois` bằng `authenticated` | Trước khi revoke: grep `'pois'` trong `packages/core` và `apps/`. Hiện chỉ script nhập (`service_role`) ghi |
| Chưa được push nên `db:test` chưa chạy | Câu 9; chưa có CI xanh thì ghi "SQL chưa kiểm" |

## Tiêu chí xong
- Chạy `test`, `typecheck`, `lint` và báo kết quả.
- Có SQL: `db:test` xanh trên CI (CF39). Chưa được push thì khối chưa xong.
- Ca quyền theo câu 5, fail-closed ở cả `memory.ts` lẫn SQL. Ghi thẳng bảng `pois` bị chặn.
- Nơi ẩn không còn trên bản đồ Khám phá với người chưa thích. Người đã thích vẫn mở được và bỏ thích được.
- Lịch sử từng địa điểm còn nguyên sau khi đổi tên.
- Ảnh trang ở 1440 và 390 khớp khuôn QT 3/QT 10 ở 4 chỗ đã nêu.
- Không chạy migration hay nhập OSM lên production khi chưa hỏi (B3).

## Liên quan
- G14: khối "Nối app v3.2 với quản trị và cổng doanh nghiệp", mục câu hỏi, câu 9; khối 15 §9 câu 31; `docs/ra-soat-v32-admin-dn.md` mục G14.
- Nguồn địa điểm OSM, không Google Places: khối Khám phá (bản 2), mục "Trả lời 4 câu (2026-12-04)", câu 1.
- Hướng RPC và audit máy chủ: khối v3.2 §3.1 hàng `trusted_fixes`; khối 15 §4 M1 (ý 3: thu quyền xoá, tách policy quản trị; ý 11: `actor_id`).
- Ma trận quyền: khối 15 §9 câu 19 (P15).
- Khối front-end: "dựng toàn bộ front-end v3.2 trước", mục "Đã chốt" (dữ liệu, git) và "Nguyên tắc thành phần".
- Bảng `pois`: `supabase/migrations/20261204001400_explore.sql`. Nơi dùng: `packages/core/src/services/explore.ts`. Cách vẽ: `docs/design/v32/DECISIONS.md` #34, #35, #38, #39.
- Quyết định liên quan (`docs/decisions/README.md`): CF39 (sửa cả `memory.ts` lẫn SQL), B3 (migration production hỏi trước, bấm tay).

# Kế hoạch: Chỉ đường trong app + avatar chạy theo tuyến (Khám phá, Đặt xe) — ĐÃ CHỐT CÂU HỎI, CANVAS CHỜ DUYỆT (2026-12-06)

Chủ sản phẩm yêu cầu ngày 2026-12-06: bấm "Chỉ đường" ở tấm chi tiết Khám phá thì vẽ tuyến từ vị trí hiện tại tới nơi đã chọn, giống bản đồ Đặt xe, thay vì mở Google Maps ngay; kèm hiệu ứng avatar của người dùng chạy từ từ dọc tuyến tới điểm đến, áp dụng cả ở Đặt xe.

## Hiện trạng (kiểm 2026-12-06, số dòng để tham khảo)
- **Chỉ đường đang mở Google Maps** là quyết định đã chốt: `docs/design/v32/DECISIONS.md` #20, #26; `docs/progress.md` (canvas `1796404421-1fcf`: "Khi code app: nút Chỉ đường mở app bản đồ của máy"); khối v3.2 (`lib/openMaps.ts`, chưa làm). Code: `apps/mobile/src/app/(tabs)/kham-pha.tsx` (`onDirections` = `Linking.openURL` Google Maps); cùng kiểu ở `ShopOfferCard.tsx`, `MeetupParts.tsx` (Rủ bạn), không đổi trong khối này.
- **Hiệu ứng avatar chạy theo tuyến chưa từng được ghi** trong `docs/`. Gần nhất: "xe chạy 900 ms" nằm trong "Bỏ khỏi danh sách (đã cân nhắc, không làm)" của phụ lục chuyển động v3.1 (đã thay thế). Đã có trên canvas V32 (chưa code): đường tuyến "tự vẽ" 300 ms (`.draw`) và ghim đích "rơi" 240 ms (`.drop`) ở V32-BanDoChuyen, V32-SoGia, V32-GanVoucher. Luật chung: không vòng lặp vô hạn, khoảnh khắc hiếm tối đa 1,2 s chạy 1 lần, giảm chuyển động thì vẽ sẵn (GUIDE.md "Chuyển động"; khối v3.1 §5).
- **Tìm đường** (`packages/core/src/routing.ts`): Valhalla (`motor_scooter` | `auto`, không có đi bộ), 5 s, lỗi trả `null` thì nơi gọi vẽ đường thẳng nét đứt (`source: 'estimate'`). Máy chủ `EXPO_PUBLIC_ROUTING_URL`, mặc định FOSSGIS công cộng (1 lượt/giây, chỉ để thử). `router` chỉ nằm trong `createUserService`; chưa có hàm công khai tìm đường giữa 2 điểm bất kỳ (`routeLine` cần một `TripPlan`).
- **Bản đồ Đặt xe** `components/map/MapSurface(.web).tsx`: vẽ tuyến 2 lớp (trắng 10 + tím 5), ghim đi/đến (`markers.tsx`), khớp khung `fitPoints`. Không có gì chạy dọc tuyến. Dùng ở `chuyen/ban-do.tsx` (Bản đồ chuyến), `MapHeader.tsx` (So giá, Gắn voucher), `TripMapBackdrop.tsx` (nền tĩnh quang-cao, mo-app).
- **Bản đồ Khám phá** `components/explore/ExploreMap(.web).tsx`: chưa vẽ polyline; `ExploreMapHandle` chỉ có `focus`, `zoomIn`. Vị trí `me` từ `useExploreLocation` (lấy 1 lần; theo dõi liên tục chỉ khi đã đồng ý ghi khám phá). Ghim trên web là lớp RN-Web đặt theo `latLngToContainerPoint`; native là `Marker` của react-native-maps (cần `tracksViewChanges` khi đổi hình).
- **Chuyển động**: chỉ `Animated` + `PanResponder`, không có `react-native-reanimated` (quyết định giữ ở L2). `useReducedMotion()` trong `components/motion`.
- **Avatar**: `Profile.avatarUrl` + `initials` (`getMe()`), thành phần `ui/Avatar` (36–76, `ring`). Khách (chưa đăng nhập) không có hồ sơ.
- **Chưa có hàm** lấy điểm nằm trên tuyến theo tỷ lệ quãng đường (cần cho avatar chạy).

## Câu cần chủ sản phẩm chốt
1. **Google Maps còn không?** Đề xuất: chế độ chỉ đường trong app có thêm nút phụ "Mở Google Maps" (app không dẫn đường từng ngã rẽ). Sửa DECISIONS #20.
2. **Tuyến theo phương tiện nào?** Đề xuất: xe máy (`motor_scooter`, giống Đặt xe, có sẵn). Đi bộ cần thêm costing `pedestrian`, để sau.
3. **Avatar chạy bao lâu, mấy lần, tới nơi thì sao?** Đề xuất: chạy 1 lần mỗi khi vẽ tuyến mới, 2,4 s, chậm dần lúc đầu và cuối; tới nơi thì dừng ở điểm đích, có nút nhỏ "Xem lại" để chạy lại. Vượt luật tối đa 1,2 s vì yêu cầu "chạy từ từ". Giảm chuyển động: avatar đứng sẵn ở điểm xuất phát, không chạy.
4. **Đặt xe chạy hiệu ứng ở đâu?** Đề xuất: Bản đồ chuyến (`ban-do.tsx`) và đầu So giá/Gắn voucher (`MapHeader`), mỗi tuyến mới chạy 1 lần; không chạy trên nền tĩnh quang-cao, mo-app. Ở Đặt xe avatar chạy từ điểm đón (không phải GPS).
5. **Chưa cho quyền vị trí** (hoặc từ chối): đề xuất hiện thẻ xin quyền như Khám phá; vẫn từ chối thì mở Google Maps như cũ.
6. **Khách chưa đăng nhập**: avatar là chấm tím có icon người (không có ảnh, chữ cái).
7. **Vẽ canvas trước** (bảng mới `V32-KhamPhaChiDuong`: tấm chỉ đường có quãng đường, thời gian, nút Đặt xe + Mở Google Maps, nhãn "Đường ước tính" khi không tìm được đường) rồi mới code, như QT 14? Đề xuất: có.
8. **Đường tuyến tự vẽ** (`.draw` 300 ms có sẵn trên canvas, chưa code) làm luôn trong khối này, chạy trước avatar? Đề xuất: có.

## Phạm vi
- Gồm: Chỉ đường trong app ở tấm chi tiết Khám phá (5b, 5c); avatar chạy theo tuyến ở Khám phá và Đặt xe (theo câu 4); đường tự vẽ; bảng canvas mới; quyết định mới thay #20.
- Không gồm: dẫn đường từng ngã rẽ, theo dõi vị trí trong lúc đi, tuyến đi bộ, Chỉ đường ở Ví voucher và Rủ bạn (vẫn Google Maps), thư viện mới (không thêm reanimated).
- Quyền riêng tư: toạ độ vị trí hiện tại gửi tới máy chủ tìm đường (như Đặt xe đang làm); không lưu tuyến (giữ cam kết "không lưu đường đi" của Khám phá).

## Các bước
1. **Core** (`packages/core`): `geo.ts` thêm `polylineLengthM(coords)` và `pointAlong(coords, t)` (t 0..1 theo quãng đường). Dịch vụ người dùng thêm `routeBetween(from, to, vehicle)` trả `{ coords, km, minutes, source }`, dùng chung bộ nhớ đệm `roadRoute`; lỗi thì đường thẳng `estimate` với số từ `estimateRoute`. Vitest cho cả hai (tuyến 1 điểm, 2 điểm trùng, t ngoài 0..1, đường dài).
2. **Hiệu ứng dùng chung** (`components/map/useTravel.ts`): `Animated.Value` 0 tới 1 (JS driver, vì toạ độ bản đồ không chạy native), mỗi khung lấy `pointAlong`; `key` đổi thì chạy lại; giảm chuyển động thì không chạy. Thành phần `TravelerMarker` (Avatar 36 có `ring`, bóng nhẹ; khách là chấm tím icon người).
3. **Khám phá, bản đồ**: `ExploreMapProps` thêm `route` (`TripRouteLine`) và `traveler`; handle thêm `fitRoute(coords, bottomInset)`. Web: `Polyline` Leaflet (cùng kiểu MapSurface) + `Placed` cho avatar. Native: `Polyline` + `Marker` avatar (`tracksViewChanges` khi ảnh đang tải và trong lúc chạy).
4. **Khám phá, màn**: bấm Chỉ đường thì sang trạng thái chỉ đường (đang tải: nút quay; xong: vẽ tuyến, khớp khung trên phần bản đồ không bị tấm che, chạy hiệu ứng). Tấm đổi nội dung theo bảng canvas (câu 7): "Xe máy · 2,3 km · khoảng 9 phút" (có nhãn cho trình đọc màn hình), nút Đặt xe + Mở Google Maps (câu 1), nút Xem lại (câu 3). Quay lại, đổi ghim, đóng tấm thì bỏ tuyến. Chưa có quyền vị trí: câu 5.
5. **Đặt xe**: `MapSurface` thêm `traveler` (bật ở các chỗ theo câu 4) và đường tự vẽ khi có tuyến mới. Không đổi hành vi khớp khung hiện có.
6. **Tài liệu**: DECISIONS (thay phần Chỉ đường của #20; ghi luật chuyển động mới), canvas (câu 7), progress, gotcha nếu có.

## Rủi ro
- FOSSGIS công cộng 1 lượt/giây và có lúc chậm: bộ nhớ đệm theo cặp điểm + khoá nút khi đang tải; lỗi thì đường ước tính nét đứt có ghi rõ.
- Native: đổi `coordinate` của `Marker` mỗi khung trên Android có thể giật (marker là ảnh chụp). Giảm còn khoảng 30 lần/giây, chỉ bật `tracksViewChanges` lúc chạy; cần thử máy thật. Web đã có lớp đặt ghim theo pixel nên mượt hơn.
- Vị trí `me` có thể cũ (khi chưa đồng ý ghi khám phá chỉ lấy 1 lần): lấy lại vị trí ngay khi bấm Chỉ đường.
- Hiệu ứng 2,4 s đi ngược luật tối đa 1,2 s: cần chủ sản phẩm chấp nhận (câu 3).

## Tiêu chí xong
- Vitest cho `pointAlong`, `polylineLengthM`, `routeBetween`; `pnpm test`, `typecheck`, `lint` đạt.
- Thử `localhost:8081/kham-pha` (390×844): bấm Chỉ đường thấy tuyến, avatar chạy 1 lần tới đích, Xem lại chạy lại, đổi ghim bỏ tuyến, giảm chuyển động thì không chạy; Bản đồ chuyến Đặt xe có avatar chạy theo câu 4; console không lỗi.
- Ghi rõ phần chưa kiểm: iPhone/Android thật (marker chạy), trình duyệt Zalo/Facebook.

## Liên quan
- `packages/core/src/routing.ts`, `services/user.ts` (`roadRoute`, `routeLine`), `geo.ts`.
- `apps/mobile/src/components/map/*` (MapSurface, markers, `fitPoints`), `components/explore/*` (ExploreMap, mapTypes, PlaceDetail, ExploreSheet).
- DECISIONS #20, #26, #42; GUIDE.md "Chuyển động"; khối v3.1 §5 và phụ lục chuyển động (đã thay thế, chỉ để tham khảo luật).

## Đã chốt (chủ sản phẩm, 2026-12-06)
1. Bỏ hẳn Google Maps ở Khám phá: Chỉ đường chỉ vẽ tuyến trong app, không có nút "Mở Google Maps". Thay phần Chỉ đường của DECISIONS #20. Ví voucher và Rủ bạn không đổi.
2. Tuyến xe máy (`motor_scooter`, giống Đặt xe).
3. Avatar chạy 1 lần mỗi tuyến mới, 2,4 s, chậm dần đầu và cuối, tới đích thì dừng ở đó; có nút "Xem lại". Giảm chuyển động: không chạy, avatar đứng ở điểm xuất phát. Ngoại lệ có chủ ý cho luật tối đa 1,2 s.
4. Đặt xe: chạy ở Bản đồ chuyến và bản đồ đầu So giá, Gắn voucher (từ điểm đón), mỗi tuyến mới 1 lần; không chạy ở nền tĩnh quang-cao, mo-app.
5. Chưa có quyền vị trí: chỉ hiện thẻ xin quyền (và nút mở Cài đặt nếu đã từ chối); không vẽ tuyến khi không có vị trí.
6. Khách chưa đăng nhập: avatar là chấm tím có icon người.
7. Vẽ bảng canvas `V32-KhamPhaChiDuong` trước, chủ sản phẩm xem rồi mới code.
8. Đường tuyến tự vẽ 300 ms (`.draw`) chạy trước, rồi avatar mới chạy.
- Bước 4 đổi theo câu 1 và 5: tấm chỉ đường có quãng đường, thời gian, nút Đặt xe, nút Xem lại; không có Google Maps.
- Canvas đã vẽ 2026-12-06 (bản canvas `1796534831-4138`, trang "UI v3.2 · bản chốt để code", hàng thứ hai của mục 5): 5k1 `V32-KhamPhaChiDuong` (tuyến xe máy, avatar chạy, Xem lại), 5k2 `V32-KhamPhaChiDuongUocTinh` (khách, đường ước tính nét đứt), 5k3 `V32-KhamPhaChiDuongViTri` (xin quyền vị trí), 5k4 `V32-KhamPhaChiDuongTuChoi` (đã từ chối, mở Cài đặt). Bản chép ở `docs/design/v32/canvas/`.
- Giả định trên bảng, chờ chủ sản phẩm duyệt: đang chỉ đường thì ẩn ghim khác; tên nơi đến đặt cạnh chấm (không dùng bong bóng để khỏi che tuyến); đường ước tính thì avatar vẫn chạy; máy bật giảm chuyển động thì ẩn nút Xem lại; tấm chỉ đường không vuốt lên (chỉ một tầng nội dung).
- Góp ý chủ sản phẩm 2026-12-06 sau khi xem bảng 5k (thay các câu đã chốt ở trên chỗ khác nhau; bảng 5k1–5k4 và bản chép `docs/design/v32/canvas/` đã sửa theo, canvas bản `1796535477-8f90`):
  - Câu 8 đổi: đường không vẽ trước nữa. Đường vẽ dần CÙNG LÚC với avatar chạy từ điểm xuất phát tới đích, avatar luôn ở đầu đường; 2,4 s, chậm dần đầu và cuối, 1 lần mỗi tuyến mới, tới đích thì đứng lại. Giảm chuyển động: đường vẽ sẵn cả tuyến, avatar đứng ở điểm xuất phát. Đặt xe (Bản đồ chuyến, So giá, Gắn voucher) dùng cùng hiệu ứng, thay đường tự vẽ 300 ms (`.draw`) ở các bảng đó.
  - Câu 3 đổi: bỏ nút "Xem lại" (không có cách chạy lại).
  - Câu 1 đổi: Chỉ đường vẫn vẽ tuyến trong app trước; tấm chỉ đường có nút phụ "Google Maps" (icon `external`) mở Google Maps để được dẫn đường từng ngã rẽ, như `Linking.openURL` hiện có ở `kham-pha.tsx`. Nút chính vẫn là Đặt xe. DECISIONS #20 sửa theo: không mở Google Maps ngay, mở qua nút này.
  - Tấm chỉ đường (bước 4): hàng 1 "Xe máy" với vật 3D xe máy của dự án (`Object3D name="bike"` không hãng = `assets/3d/veh-bike-other.png`, cỡ 40 trong ô 48 nền tím nhạt), không dùng icon nét tự vẽ; hàng 2 "1,2 km · 5 phút", không có chữ "khoảng"; bỏ dòng "Từ vị trí của bạn." và câu "Tuyến gợi ý…". Trình đọc màn hình đọc "Xe máy, 1,2 km, 5 phút" (đường ước tính đọc thêm "đường ước tính"). Khách dùng icon `user`; thẻ xin quyền dùng vật 3D ghim như 5f. Đường ước tính: nhãn "Đường ước tính" hiện khi đường vẽ xong.
- Cách code đổi theo (bước 1, 2, 3, 5): một giá trị tiến độ t (0 tới 1, chậm dần đầu và cuối, JS driver) điều khiển cả hai: avatar ở `pointAlong(coords, t)`, đường vẽ là phần tuyến từ đầu tới t (thêm `sliceAlong(coords, t)` ở `geo.ts`, có vitest). Cắt toạ độ thay cho mẹo nét đứt nên đường ước tính nét đứt cũng vẽ dần được. Tuyến vẫn lấy từ `roadRoute` (Valhalla `motor_scooter`) như Đặt xe; khung bản đồ khớp theo cả tuyến, không theo phần đã vẽ.
- Rủi ro thêm: native đổi toạ độ `Polyline` mỗi khung trong 2,4 s (cùng nhịp khoảng 30 lần/giây như avatar). Android vẽ lại lớp tuyến; iOS (Apple Maps) gỡ rồi thêm lại lớp tuyến mỗi lần đổi, có thể nháy: thử cả iPhone và Android thật, nháy thì hạ nhịp cập nhật đường (15–20 lần/giây). Thêm "đường vẽ dần" vào phần chưa kiểm cạnh "marker chạy".
- Tiêu chí xong bổ sung: ở `localhost:8081/kham-pha` bấm Chỉ đường thấy đường vẽ dần cùng avatar (avatar luôn ở đầu đường) rồi dừng ở đích; nút Google Maps mở Google Maps tới đúng nơi; giảm chuyển động thì đường vẽ sẵn, avatar ở điểm xuất phát; không còn nút Xem lại.

---

# Kế hoạch: sửa CI bước SQL của PR #1 (chờ duyệt, 2026-12-06)

## Hiện trạng (kiểm 2026-12-06, số dòng để tham khảo)
- Nhánh `dong-bo-may` (ad031a7) đã đẩy lên, PR #1 mở, CI đỏ ở bước "Migration, seed, RLS trên Postgres 16" trong `.github/workflows/ci.yml`. Chưa gộp.
- Vì CI đỏ nên chưa gộp, frego.vn (nhánh `web-cloudflare`, chậm 25 commit) và frego.expo.app đều là bản cũ.
- Chạy lại bước này trên máy bằng PGlite (Postgres trong Node, thư mục nháp ngoài repo, mỗi câu lệnh tự commit như `psql -f`): migration đều qua, nhưng có 8 câu lỗi ở `seed.sql` và `supabase/tests/rls.test.sql`. Thử bộ sửa bên dưới trên bản sao thì migration, seed và toàn bộ 124 assert đều qua.

## Nguyên nhân
1. **RPC `record_ad_view`** (`supabase/migrations/20261127000800_ad_banners.sql`): biến khai báo tên `code` trùng cột `user_vouchers.code`, nên câu `select campaign_id into cid from user_vouchers where id = substr(code->>'refId', 4) ...` báo lỗi 42702 "column reference code is ambiguous" khi mã quán dạng `uv:`. Đây là lỗi thật của lệnh tin cậy. Bản JS `record_ad_view` trong `packages/core/src/db/memory.ts` không có lỗi này.
2. **Script sinh seed** (`packages/core/scripts/gen-seed-sql.ts`, hàm `lit()`): mảng rỗng hoặc mảng chuỗi luôn ghi thành `'{}'` (cú pháp mảng Postgres). Cột `jsonb` (`trips.attached`) nhận `'{}'` thành object rỗng thay vì mảng, nên các truy vấn `attached @> '[...]'` và `jsonb_array_elements` hỏng trên 5 chuyến mẫu.
3. **Thiết lập test trong `rls.test.sql`** (thêm ở commit c72846a2, chưa từng xanh):
   - Khoảng dòng 116–117: test sửa tên đổi Minh Anh thành "Minh Anh Nguyễn" mà không trả lại, nên các assert sau ở dòng 343 và 580 (đang mong "Minh A.", đúng với seed) đều trượt.
   - Khoảng dòng 279: `(select id from public.trips limit 1)` khi đang là Gia Huy giờ lấy được chuyến của chính Gia Huy (`trip-qt-gh-1`), nên câu "không ghi lượt xem cho chuyến người khác" không còn thử đúng điều nó muốn thử.
   - Dòng 409–439: khối ảnh tại quán đóng vai Gia Huy (0002) và lấy "chuyến tài trợ mới nhất", trong khi chú thích nói chuyến đó tạo ở khối `record_ad_view`, mà khối ấy đóng vai Minh Anh (0001). Khối duyệt ảnh (khoảng dòng 456) và assert dòng 482 (`active_home_cover`) hỏng theo.

## Các bước (giữ nguyên mọi giá trị expected)
1. **F1, lệnh tin cậy**: thêm migration mới `supabase/migrations/20261206001500_fix_record_ad_view.sql`, `create or replace function public.record_ad_view` y như bản cũ, chỉ đổi tên biến `code` thành `v_item`. Không sửa file migration cũ, vì chưa biết nó đã chạy trên Supabase nào chưa. `memory.ts` không đổi (JS không có lỗi này); ghi rõ trong chú thích đầu migration. Test tái hiện: assert hiện có trong `rls.test.sql` (bỏ F1 thì báo đúng lỗi 42702).
2. **F2, seed**: viết test tái hiện trước, thêm assert ở đầu `rls.test.sql`: `assert (select count(*) from public.trips where jsonb_typeof(attached) <> 'array') = 0, 'seed: trips.attached luôn là mảng JSON'` (đã thử: trượt với seed cũ). Sau đó sửa `lit()` nhận thêm tên cột: cột thuộc tập `JSONB_COLUMNS = {attached, auto_topup, notify_prefs, open_hours}` luôn dùng `JSON.stringify`; các cột `text[]` (conditions, interests, notes, reasons, vehicle_classes, vehicle_prefs) giữ như cũ. Chạy `pnpm db:seed:gen` để sinh lại `supabase/seed.sql` (dự kiến chỉ 5 dòng trips đổi `'{}'` thành `'[]'`). CI kiểm `git diff --exit-code supabase/seed.sql` nên phải sinh bằng script, không sửa tay.
3. **F3**: dòng khoảng 279 đổi thành `perform public.record_ad_view(jsonb_build_object('tripId', 'trip-today'));` (chuyến của Minh Anh, thử đúng ca "người khác").
4. **F4**: sau assert "sửa được tên gọi" thêm `update public.profiles set display_name = 'Minh Anh';` để trả lại tên trong seed. Không đổi chữ "Minh A." ở các assert sau.
5. **F5**: khối ảnh tại quán đóng vai Minh Anh (0001), chọn chuyến bằng `attached @> '[{"code":"MAY7K2Q"}]'` (chuyến Cà phê Mây tạo ở khối `record_ad_view`), đổi đường dẫn storage và chú thích theo; khối duyệt ảnh đổi `user_id` và phần kiểm điểm sang 0001. Số điểm mong đợi giữ nguyên.
6. **Kiểm trên máy**: chạy lại bằng PGlite trong thư mục nháp; `npx -y pnpm@10.28.0 test`, `typecheck`, `lint`.
7. **Đẩy lên** (cần chủ sản phẩm cho phép `git push`): commit vào `dong-bo-may`, chờ CI chạy trên Postgres 16 thật.
8. **Sau khi CI xanh** (mỗi bước hỏi riêng): gộp PR #1; cập nhật nhánh `web-cloudflare` để frego.vn tự build; `expo export --platform web` rồi `eas deploy --prod` cho frego.expo.app.

## Rủi ro
- PGlite báo PostgreSQL 19, CI dùng 16: kết quả trên máy chỉ để tham khảo, phải chờ CI xác nhận.
- Nếu migration `20261127000800` đã chạy trên một dự án Supabase nào đó thì migration mới (bước 1) vẫn áp được, không cần sửa lịch sử. Không chạy migration trên production khi chưa hỏi.
- Đổi `lit()` có thể làm đổi thêm dòng seed ngoài trips nếu có cột jsonb khác chứa mảng rỗng: xem diff `seed.sql` trước khi commit, báo lại nếu đổi quá 5 dòng.

## Tiêu chí xong
- PGlite: migration, seed và toàn bộ `rls.test.sql` (124 + 1 assert mới) qua.
- `pnpm test`, `typecheck`, `lint` đạt.
- CI của PR #1 xanh ở mọi bước, kể cả `git diff --exit-code supabase/seed.sql`.

## Câu cần chủ sản phẩm chốt
1. Duyệt sửa RPC `record_ad_view` bằng migration mới (bước 1), thay vì sửa thẳng file cũ.
2. Duyệt đổi thiết lập test F3–F5 (không đổi expected) và thêm assert seed.
3. Cho phép `git push` lên `dong-bo-may` sau khi kiểm trên máy xong.

## Liên quan
- `docs/checklists/lenh-tin-cay.md`; KI `docs/journal/known-issues/tien-quyen.md`.
- `supabase/tests/run-local.sh`, `supabase/tests/auth-stub.sql`, `.github/workflows/ci.yml`.
