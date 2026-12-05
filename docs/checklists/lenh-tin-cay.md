---
type: note
status: hieu-luc
---

# Checklist lệnh tin cậy (tiền, điểm, suất)

Dùng khi viết hoặc sửa lệnh cộng/trừ điểm, phát mã, giữ ngân sách, tính phí, trừ ví, khớp tiền. Dùng cho spike S‑C4 và mọi lệnh tiền trước MC1a.
Nguồn chính: [plan.md](../plan.md) khối C (khối đầu file, "Kế hoạch code v3.2 theo phương án C"). Khối C ngoài phần đã chốt vẫn "CHỜ DUYỆT". Số dòng ghi trong ngoặc chỉ để tham khảo, đo ngày 2026-12-05.
Đề xuất lập file này: [de-xuat-skill-vault.md](../research/de-xuat-skill-vault.md) §5, §8 (gói 2).

## 1. Trước khi viết hoặc sửa lệnh: đọc gì

- [ ] [spec.md](../spec.md) mục "Quy tắc nghiệp vụ": tiền doanh nghiệp (phí mỗi mã, trừ 00:05, ví hết thì dừng), điểm (trần 300/ngày, giá quà).
- [ ] plan.md khối C §4.3 (mẫu lệnh, R1–R12, mã giả 4 lệnh khó), §4.4 (hai bản lệch nhau), §4.5 (test), §8 (dòng "Lỗi tiền", "CASCADE", "Khách cày điểm", "Khớp nạp tiền").
- [ ] plan.md khối C §10 "Đã chốt" (CF39) và các câu tiền còn chờ: CF26 (giữ 2 giờ), CF40 (khách không cộng điểm), CF41 (`receivedAmount`), CF44 (trần điều chỉnh điểm).
- [ ] Code hiện tại của lệnh ở **cả hai bên**: `packages/core/src/db/memory.ts` và RPC trong `supabase/migrations/`. Danh sách RPC: `packages/core/src/db/types.ts` (interface `Rpcs`, khoảng dòng 50–163).
- [ ] Phí: `brand.serviceFeePerCode` trong `packages/core/src/brand.ts` (đang là 3000).
- [ ] Phép kiểm SQL liên quan trong `supabase/tests/rls.test.sql`.
- [ ] Known Issues vùng tiền: [tien-quyen.md](../journal/known-issues/tien-quyen.md).

## 2. Danh sách kiểm khi viết lệnh

Nguồn: plan.md khối C §4.3 "Quy tắc viết batch" và §9 "Lệnh tin cậy" (bản nháp, chờ duyệt).

- [ ] Kiểm quyền ở đầu lệnh. Vai rỗng hoặc lạ thì không có quyền (khối C §9).
- [ ] Lệnh điểm và quà: `deny: guest` (khối C §8 dòng "Khách ẩn danh"; phần cộng điểm báo giá theo khuyến nghị CF40, còn chờ chốt).
- [ ] **R1** `requestId` bắt buộc cho lệnh nhóm C. App/trình duyệt sinh UUID, gửi lại giữ nguyên. `command_log` PK `(actor_id, command, request_id)`. Trùng → trả kết quả cũ **theo đúng actor**. Trùng mà khác `args_hash` → 409.
- [ ] **R2** Số dư, bộ đếm chỉ ghi kiểu delta `SET x = x + ?`. Không đọc ra TS rồi ghi số tuyệt đối.
- [ ] **R3** Điều kiện trạng thái là `_guard` đặt ngay trước câu ghi. PK `(req, seq)`, `CHECK (ok = 1)`, câu cuối batch xóa `_guard` của `req`. Guard hỏng → đọc lại trạng thái để báo lỗi đúng.
- [ ] **R4** Chỉ dùng `meta.changes` khi UPDATE có điều kiện là câu ghi duy nhất. Không dùng `changes` để quyết định câu sau trong cùng batch.
- [ ] **R5** Có UNIQUE theo thực thể (ví dụ `redemptions(trip_id)`, `user_vouchers(user_id, campaign_id, issued_vn_day)`, **`user_vouchers(user_id, frego_code_id)` cho quà chào mừng**, `points_ledger(trip_id, kind)`, `points_ledger(request_id)`, `wallet_transactions(order_code)`). Đây là lớp chặn chính, vì `command_log` bị xóa sau 7 ngày.
- [ ] **R6** `now` và mốc ngày VN là tham số, không gọi giờ hệ thống bên trong lệnh.
- [ ] **R7** Tên CHECK, UNIQUE, guard đổi sang câu tiếng Việt (câu đã có trong `memory.ts`).
- [ ] **R8** Mỗi batch ≤ khoảng 100 câu, chạy < 1 giây. Việc hàng loạt thì chia khúc.
- [ ] **R9** Phí lấy từ `brand.serviceFeePerCode` **lúc phát mã**, lưu vào `reserved_cost`. Không viết cứng 3000.
- [ ] **R10** Mọi giả định đọc ở bước `read` mà ảnh hưởng tiền đều được kiểm lại trong batch (chiến dịch `active`, quán chưa khóa, ví khả dụng, quà `active`, chuyến chưa báo giá). Cấu hình (`amount`, `cost`, `budget`) kiểm bằng `config_version = ?`; chỉ tăng `config_version` khi sửa cấu hình. Số trừ lấy bằng biểu thức SQL trên giá trị đã lưu.
- [ ] **R11** Việc nền (cron, gửi tin, payOS) nhận việc bằng `claim=?token`; câu sau chỉ đụng dòng có token đó.
- [ ] **R12** Không `ON DELETE CASCADE` trên bảng tiền và sổ.
- [ ] Ghi audit ở máy chủ; vai lấy từ DB (khối C §4.3 "Các lệnh điểm khác", §9).
- [ ] `mark_opened`, `release_expired_reservations`, `redemptions.fee` chỉ dùng số đã lưu (`reserved_cost`), không tính lại theo `amount` hay phí hiện tại (khối C §4.3 mục (b)).
- [ ] `adjust_points`: số âm vượt số dư thì **từ chối**, không cắt về 0; có trần mỗi lần (CF44).
- [ ] Nạp tiền: `confirm_topup` và webhook dùng chung một bước chuyển `pending → done` với `credit_run=:token`; cộng theo số thực nhận, không theo số doanh nghiệp tự khai (CF41).
- [ ] Có test trên cả hai bộ chạy và test đồng thời (mục 5). Xong mỗi task: `pnpm test`, `pnpm typecheck` và báo kết quả (CLAUDE.md "Lệnh").

## 3. Bất biến kế toán phải giữ

CHECK có tên trong bảng (khối C §4.3 R2):
- `wallet_balance >= 0`, `points >= 0` (bắt buộc; hiện chưa có trong migration, đã grep 2026-12-05), `reserved >= 0`, `committed >= 0`, `debt >= 0`.
- `spent + reserved <= budget`; `campaign_day.issued <= cap`; `issued_count <= quota`; `points_day.earned <= 300`.
- `committed <= wallet_balance` **không** làm CHECK; kiểm bằng guard "ví khả dụng" lúc phát mã và bằng kiểm hằng đêm.

Kiểm sau mọi kịch bản và hằng đêm (khối C §4.5 mục 5):
- [ ] Σ`points_ledger.delta` = `points`.
- [ ] `wallet_balance − debt` = Σnạp − Σtrừ + Σhoàn.
- [ ] `spent` = Σ(amount + fee) của `redemptions`.
- [ ] `issued_count` = số voucher đã phát.
- [ ] `committed` = Σ`reserved_cost` của mã đang giữ + Σ(amount + fee) của `redemptions` chưa trừ.
- [ ] `reserved` = Σ`reserved_cost` của mã đang giữ.
- [ ] `mark_opened` chuyển `reserved` sang `spent`: tổng không đổi (khối C §4.3 mục (b)).

## 4. Nhánh CF39: KHÔNG miễn trừ

Nguồn: plan.md khối C §10 "Đã chốt (05/12/2026)" mục CF39; CLAUDE.md mục "Cấu trúc".

**Tới cổng G‑C** (cuối tuần 3 của MC0; khối C §7 "Cổng G‑C"):
- [ ] Sửa lệnh tin cậy thì sửa **cả** `packages/core/src/db/memory.ts` **và** SQL trong `supabase/migrations/`.
- [ ] `pnpm db:test` (`bash supabase/tests/run-local.sh`) chạy trên CI. Máy dev không có Postgres hay Docker (`psql`, `pg_ctl`, `docker` không có trên PATH, kiểm 2026-12-05). CI cài Postgres 16 ở bước "Migration, seed, RLS" (`.github/workflows/ci.yml`).
- [ ] M1' và bản memory của M3 **chờ G‑C**. Trong 3 tuần spike, luồng UI chỉ làm M0a, M2, M4 đợt 1–2.
- Lưu ý: khối C §3 (bảng hệ thống build, hàng Git), §6.1 (dòng M1'), §6.2 (tuần 1–3), §7 (câu sau cổng G‑C), §9 (đoạn "Miễn trừ tạm thời… (CF39)") và §10 Nhóm 1 (CF6, CF39 ở ưu tiên 1; CF38 ở ưu tiên 2) còn ghi theo hướng có miễn trừ. Mục "Đã chốt" ở §10 thắng. Danh sách kèm số dòng: [tien-quyen.md](../journal/known-issues/tien-quyen.md).

**Sau G‑C** (khi bản sửa CLAUDE.md theo khối C §9 được duyệt, CF38):
- [ ] Lệnh viết **một lần** trong `packages/core/src/commands`, chạy trên MemoryExecutor (DEMO) và D1Executor (một `batch()`). Thư mục này chưa có (kiểm 2026-12-05).
- [ ] Bản memory của `mark_opened` và `record_trip` v2 làm ngay sau khung `commands` (tuần đầu MC1a; khối C §6 "memory-first").
- [ ] Bảng tiền và điểm chỉ ghi qua `commands`; chuyển dần 58 chỗ ghi thẳng ở services (khối C §4.3).
- [ ] Kịch bản chung `packages/core/test/commands/*.scenario.ts` chạy trên cả 2 bộ chạy (khối C §4.5 mục 2).

## 5. Test và nguồn ca mẫu

Nguồn: plan.md khối C §4.5; §4.4.

- [ ] Ca mẫu (đáp án) lấy từ: [spec.md](../spec.md) "Quy tắc nghiệp vụ"; R1–R12 và mã giả ở khối C §4.3; 124 phép kiểm SQL đánh mã T001–T124.
- [ ] **Không** lấy kết quả hiện tại của `memory.ts` làm đáp án, vì hai bản đang lệch (§4.4). Ca mà `memory.ts` đang cho kết quả sai thì ghi chú "lỗi đã biết §4.4".
- [ ] **Cấm** sửa ca mẫu hoặc giá trị expected để test qua. Test đỏ vì lỗi đã biết thì để đỏ hoặc đánh dấu rõ, rồi hỏi.
- [ ] Các lệch đã biết ở §4.4: memory không quay lui khi lỗi; thiếu kiểm ngân sách khi phát mã; không kiểm `uv:` thuộc người dùng (G16); không kiểm vai quản trị; nhận diện khách khác SQL; SQL viết cứng phí 3000. Lỗi chung cả hai bản: `report_price`, `redeem_reward` không chặn khách; `confirm_topup` cộng theo số tự khai.
- [ ] T001–T124: `supabase/tests/rls.test.sql` có đúng 124 dòng `assert` (đếm 2026-12-05). Mã T001–T124 và bảng đối chiếu **chưa gán** trong file; assert về RLS → test API theo vai, assert về RPC → kịch bản lệnh.
- [ ] Giữ 131 ca vitest của core chạy trên memory (số 131: theo khối C §4.5, chưa kiểm).
- [ ] Scenario `*.scenario.ts` **không import vitest**, chỉ export hàm nhận `expect` (tránh xung đột Vitest 3 và 4).
- [ ] Test đồng thời (D1 local, chạy lại trên staging): 20 `redeem_reward` song song đủ điểm cho 3 → đúng 3; cùng `requestId` 5 lần → 1 dòng sổ; `requestId` của A do B gửi → không trả kết quả của A; `mark_opened` 2 lần → 1 redemption; payOS 2 lần → cộng 1; `confirm_topup` song song webhook → cộng 1; 2 lượt trừ ví cùng lúc → mỗi dòng trừ 1 lần; 50 người, cap 30 → đúng 30 mã; `report_price` song song cùng chuyến → cộng 1, nhiều chuyến → ≤ 300/ngày; `ensure_welcome_voucher` song song → 1 voucher; dừng chiến dịch giữa `record_trip` → không phát mã.
- [ ] Kịch bản biên: 0 dòng chờ trừ (`sum()` NULL); ví thiếu một nửa (P2); đổi `amount`/phí giữa lúc phát và lúc mở app; 100 lần chọn hãng không mở app → ngân sách còn nguyên sau hạn giữ; lượt trừ ví chết giữa chừng → lần sau trừ nốt; xóa tài khoản không đổi số liệu tiền; khách × mọi lệnh điểm/quà → lỗi `guest`.
- [ ] Lỗi giữa chừng: ép CHECK ở câu cuối hỏng → không có gì thay đổi, trên cả hai bộ chạy.

## 6. Rủi ro tiền cần nhớ

Nguồn: plan.md khối C §8.
- Lỗi tiền (Cao): đọc rồi ghi ngoài batch; `sum()` NULL; ví thiếu chạm CHECK; cron chết giữa chừng; phí/giá đổi giữa lúc phát và dùng; giữ suất quá lâu.
- Mất dữ liệu tiền do CASCADE khi dựng lại bảng cha (Cao): thử trên bản sao, đếm dòng con.
- Khách cày điểm (Cao); khớp nạp tiền theo số tự khai, khớp tay và webhook cùng lúc (Cao).
- DEMO chạy khác D1 (thứ tự, so chữ, bỏ dấu, boolean) (Trung bình): một bộ kịch bản cho cả hai bộ chạy.

## Phụ lục S‑C4: 4 lệnh cần đo gì

Nguồn: plan.md khối C §7 dòng S‑C4; mã giả §4.3 (a)–(d); test §4.5. Chạy trên D1 remote `frego-spike-*`, thư mục spike ngoài repo.
Đạt khi: 0 vi phạm bất biến; p95 ≤ 500 ms ở 50 rps; gửi lại `requestId` không ghi thêm. Tải: 200 yêu cầu đồng thời × 10 lượt; so với DO `transactionSync()`. Trượt mà DO đạt → kho DO; cả hai trượt → về A/D.

| Lệnh | Cần đo, cần kiểm |
|---|---|
| `mark_opened` | Guard `TRIP_NOT_OPENED`, `VOUCHER_ACTIVE` hỏng → cả batch quay lui; gọi 2 lần → 1 redemption (UNIQUE `trip_id`); `reserved` → `spent` tổng không đổi; nhánh quá hạn giữ: giữ lại suất trong cùng batch, hết suất → không kèm mã; p95 |
| `deduct_wallet` (`deduct_wallet_daily`) | Quán 0 dòng chờ trừ (`sum()` NULL); 2 lượt chạy cùng lúc → mỗi dòng trừ 1 lần; ví thiếu một nửa → `debt` đúng, chiến dịch dừng (P2); vế phải `debt` đọc giá trị cũ (chú thích mã giả §4.3 (a)); lượt chết giữa chừng → lần sau trừ nốt (lease và cron 3 đêm đo ở S‑C5) |
| `redeem_reward` | 20 lần song song đủ điểm cho 3 → đúng 3; lỗi CHECK `points >= 0` có định dạng đọc được để báo "Thiếu … điểm"; `cost` NULL → quay lui; cùng `requestId` 5 lần → 1 dòng `points_ledger` |
| `report_price` | Song song cùng chuyến → cộng 1 lần; nhiều chuyến → không vượt 300/ngày; UPSERT có WHERE trên `points_day`; vượt trần → đọc lại, chạy với phần còn lại; khách bị chặn |

Kiểm chung trong S‑C4: CHECK của `_guard` quay lui cả batch; định dạng lỗi; `changes()` trong batch; `RAISE(ABORT)` trong trigger; `RETURNING` trong batch; UPSERT có WHERE; REGEXP; tên migration timestamp; dựng lại `profiles` rồi đếm `trips`; hai đường khớp nạp tiền song song.
