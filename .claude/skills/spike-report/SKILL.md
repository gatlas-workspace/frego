---
name: spike-report
description: Dùng khi chạy hoặc viết báo cáo spike MC0 S‑C1…S‑C6 (spike, benchmark, đo độ trễ D1/Durable Object, Worker, R2, cron, wrangler, p50/p95, cổng G‑C). Không dùng cho code tính năng trong repo, deploy staging/production hay sửa lệnh tin cậy thật.
---

# Skill: spike-report

Chạy một spike của MC0 và ghi báo cáo cho cổng G‑C. Khối C trong `docs/plan.md` và CLAUDE.md thắng skill này.
Nguồn: `docs/plan.md` khối C §7 "Spike trước khi cam kết" và §10 "Đã chốt (05/12/2026)" (dòng 817–840 và 932–940, đo ngày 2026-12-05; số dòng chỉ để tham khảo).

## Đọc trước (bắt buộc)
1. `docs/plan.md` khối C §7: bảng 6 spike, điều kiện chung, cổng G‑C. Tìm bằng grep `## 7. Spike trước khi cam kết`.
2. `docs/journal/known-issues/cloudflare.md`: bẫy D1, Workers, R2, wrangler, deploy.
3. `docs/templates/spike.md`: khuôn báo cáo.
4. Riêng S‑C4: `docs/checklists/lenh-tin-cay.md` và `docs/journal/known-issues/tien-quyen.md`.
5. Phần cuối `docs/progress.md`: chủ sản phẩm đã làm việc chặn chưa (`wrangler login`, nâng Workers Paid).

Thiếu file nào ở trên thì báo cho chủ sản phẩm, không tự viết thay.
Viết mã Worker, binding, cấu hình wrangler: dùng kèm skill `wrangler` và `workers-best-practices`; khối C thắng nếu lệch (chỗ lệch ghi ở `.claude/skills/VENDOR-cloudflare-skills-NOTICE.md`).

## Luật cứng
- Tài nguyên Cloudflare (D1, Worker, R2, Durable Object…) chỉ đặt tên `frego-spike-*` (CF2). Không đụng tài nguyên khác. `frego-web` là Worker production của frego.vn.
- Thư mục spike đặt NGOÀI repo: `G:/Dev/frego-spikes/sc<n>-<chu-de>`, ví dụ `G:/Dev/frego-spikes/sc1-do-tre-d1`. Nếu nằm dưới `apps/` hay `packages/` thì lọt vào workspace pnpm (`pnpm-workspace.yaml` chỉ gồm `apps/*`, `packages/*`); ở đâu trong repo cũng có nguy cơ bị commit.
- Cài thư viện chỉ trong thư mục spike (CF2), ghim phiên bản, không dùng `@latest`. Không thêm gói vào `package.json` của repo.
- HỎI TRƯỚC, chờ chủ sản phẩm trả lời "có" rõ ràng, với mọi lệnh có `--remote`, `deploy`, `secret`, `d1 time-travel restore`, `r2 object delete`, `delete`, và `git push`. Áp dụng cả với tài nguyên `frego-spike-*`. Khi hỏi, nêu lệnh, tên tài nguyên, chi phí nếu biết.
- Muốn xóa tài nguyên sau spike thì phải hỏi (CF2). Liệt kê đúng tên sẽ xóa.
- Không chạy gì trên staging hay production. Staging chỉ có sau cổng G‑C.
- Việc của chủ sản phẩm, agent không làm thay: `wrangler login`, nâng gói Workers Paid, đo bằng điện thoại 4G/wifi thật. Agent không nhập mật khẩu hay token.
- Không ghi token, account id, URL có khóa vào báo cáo hay repo. `.dev.vars` chỉ nằm trong thư mục spike.
- Spike không sửa `packages/core`, `supabase/`, `apps/*`. Muốn đưa mã spike vào repo thì hỏi. CF39 vẫn hiệu lực: sửa lệnh tin cậy thì sửa cả `memory.ts` lẫn SQL.
- Nhận định về Cloudflare phải có URL tài liệu (ghi ngày truy cập) hoặc số đo của chính spike. Không có thì ghi "chưa kiểm".

## Ngưỡng đạt (tóm tắt khối C §7; chấm theo bản gốc nếu lệch)
| Spike | Đạt khi | Không đạt thì lùi |
|---|---|---|
| S‑C1 độ trễ D1/DO | Đọc p95 ≤ 250 ms, ghi p95 ≤ 400 ms, So giá (c) p95 ≤ 1 s trên cả 3 nhà mạng (CF5) | DO `apac-se` đạt → kho DO; cả hai trượt → về A hoặc D |
| S‑C2 vị trí primary D1 | RTT colo VN → primary p50 ≤ 50 ms | Primary xa → kho DO `apac-se` |
| S‑C3 đăng nhập tự viết | Đủ 5 luồng trên Expo Go và web; cookie sống qua lần mở lại trong Zalo/Facebook; CPU mỗi request trong giới hạn; kiểm ranh giới tin cậy đạt | Better Auth ≥ 1.7.16; DN không gửi được email → OTP SMS |
| S‑C4 tiền dưới tải | 0 vi phạm bất biến; p95 ≤ 500 ms ở 50 rps; gửi lại `requestId` không ghi thêm | D1 trượt mà DO đạt → kho DO; cả hai trượt → về A/D |
| S‑C5 cron, sao lưu | Cron 3/3 đêm, `job_runs` ghi đúng, chạy lại trừ nốt; export xong trong 15 phút, DB bị chặn dưới 1 phút | Giảm dữ liệu trong DB, dời giờ export |
| S‑C6 tải ảnh R2 | Ảnh 5 MB lên dưới 5 giây trên 4G (Android/iOS/web) | Chọn upload qua Worker |

Không tự nới ngưỡng. Mẫu ít hoặc số sát ngưỡng thì ghi "chưa đủ mẫu", không chấm Đạt.

## Các bước
1. Chọn spike, đặt chủ đề kebab-case không dấu, ví dụ `sc4-tien-duoi-tai`.
2. Viết kế hoạch ngắn trong chat: câu hỏi cần trả lời, tài nguyên sẽ tạo, lệnh cần hỏi, cách đo, số lượt. Chờ duyệt nếu có lệnh remote.
3. Tạo thư mục spike, cài gói đã ghim. Ghi phiên bản Node, wrangler, thư viện.
4. Chạy local trước (`wrangler dev` trong thư mục spike). Đúng rồi mới xin chạy remote.
5. Đo. Ghi số lượt, thời điểm (giờ Asia/Ho_Chi_Minh), mạng, colo, cấu hình. Tính p50/p95 từ số thô. Số thô (CSV) để trong thư mục spike; báo cáo chỉ ghi bảng tóm tắt.
6. Chấm Đạt / Không đạt theo bảng trên, nêu đường lùi.
7. Viết báo cáo `docs/research/spike-sc<n>-<chu-de>.md` theo `docs/templates/spike.md`.
8. Xin dọn tài nguyên. Chỉ xóa khi được "có".
9. Làm mục "Khi xong" bên dưới.

## Báo cáo phải có
- Frontmatter `type: spike`, `status: cho-duyet` khi nộp cho cổng G‑C (`nhap` khi chưa đo xong).
- Câu hỏi · Tài nguyên (tên `frego-spike-*`, vùng) · Thư mục spike và phiên bản · Cách đo.
- Bảng số đo: cấu hình, mạng, số mẫu, p50, p95.
- Đạt / Không đạt theo từng ngưỡng · Đường lùi nếu trượt.
- Nguồn: URL kèm ngày truy cập; trích kế hoạch theo khối và mục (ví dụ "plan.md khối C §7").
- Mục "Chưa kiểm": mọi điều chưa đo được, kèm lý do.
- Dọn dẹp: đã xóa gì, còn gì, đang chờ hỏi gì.

## Riêng S‑C4
- Đọc `docs/checklists/lenh-tin-cay.md` trước khi viết mã, nhất là "Phụ lục S‑C4" và mục 5 "Test và nguồn ca mẫu".
- Viết `mark_opened`, `deduct_wallet`, `redeem_reward`, `report_price` theo mẫu `_guard` (plan.md khối C §4.3), trong thư mục spike.
- Ca mẫu lấy từ checklist. Không tự bịa số, không sửa ca mẫu để test qua.
- Ghi từng mục ngữ nghĩa D1 ở khối C §7 (CHECK của `_guard` quay lui cả batch, `changes()`, `RETURNING`, UPSERT có WHERE, `sum()` NULL, dựng lại `profiles` rồi đếm `trips`…) thành bảng Đạt / Không / Chưa kiểm.
- Mỗi lần chạy trên D1 remote `frego-spike-*` vẫn phải hỏi trước.

## Khi xong
- Nối MỘT mục vào CUỐI `docs/progress.md`. Không chèn giữa, không sửa dòng cũ. Mục gồm: ngày ISO, luồng A, spike, kết quả Đạt / Không đạt, đường dẫn báo cáo, tài nguyên còn chờ xóa. Nếu là cuối phiên thì gộp vào mục của skill `session-handoff`.
- Báo chủ sản phẩm trong chat: kết quả trong 1 dòng; các spike đã có báo cáo cho cổng G‑C (cần đạt S‑C1, S‑C2, S‑C3, S‑C4); việc chủ sản phẩm cần làm.
- Gặp lỗi khó đoán thì thêm vào CUỐI `docs/journal/gotcha-log.md` theo khuôn ở đầu file.
