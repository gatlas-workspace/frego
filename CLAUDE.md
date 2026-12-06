# Frego – hướng dẫn cho AI agent

## Sản phẩm
- Là gì: app voucher đặt xe công nghệ. Gom mã Grab, Be, Green SM và quà nhãn hàng tặng riêng; gắn mã rồi mới so giá (giá thấy là giá sau giảm); mở app hãng kèm mã; báo giá thật để nhận điểm đổi voucher. Cho ai: người đặt xe ở TP.HCM; doanh nghiệp tài trợ (quán gần điểm đến); đội vận hành Frego.
- Phiên bản này GỒM: app người dùng (24 màn bản "UI nâng cấp"), cổng doanh nghiệp (DN 0–7), quản trị (QT 1–12), landing page. ĐỂ SAU: tab Ăn uống, Lưu trú; tích hợp API đối tác (Grab/Be/Green SM, ngân hàng, ví) — hiện chỉ ghi nhận; đọc biên nhận Gmail; thanh toán thẻ tự nạp. Không tự làm phần "để sau".
- Thiết kế gốc: canvas "Frego – app voucher đặt xe công nghệ" (Claude Design). Spec: docs/spec.md. Quyết định kiến trúc: docs/decisions/.

## Cấu trúc
- apps/mobile: app người dùng (Expo SDK 58, Expo Router, `src/app`) · apps/web: Next.js 16 (landing `/`, cổng doanh nghiệp `/doanh-nghiep`, quản trị `/quan-tri`) · packages/core: nghiệp vụ dùng chung · supabase/: migration, RLS, seed
- Tên thương hiệu, màu, hotline, phí dịch vụ: CHỈ trong `packages/core/src/brand.ts`.
- Token giao diện: app `apps/mobile/src/theme/tokens.ts`; web `apps/web/src/app/globals.css` (@theme). Không viết mã màu rời.
- Dữ liệu: màn hình gọi services trong packages/core (`createUserService`, `createBusinessService`, `createAdminService`, `createAdminOpsService`) trên interface `Db`. Hai cài đặt: `createMemoryDb` (DEMO, dữ liệu mẫu `packages/core/src/seed`) và `createSupabaseDb`. Không có biến môi trường Supabase → tự chạy DEMO.
- Lệnh tin cậy (cộng điểm, phát mã, khớp tiền) là RPC: JS trong `packages/core/src/db/memory.ts` và SQL trong `supabase/migrations` — sửa một bên phải sửa bên kia.
- Tới khi ra mắt v3.2 giữ Supabase (phương án A, chủ sản phẩm chốt 2026-12-05; kế hoạch ở khối cuối `docs/plan.md`, chờ duyệt). Khối C (thuần Cloudflare, đầu plan.md) HOÃN: không làm `apps/api`, D1, spike MC0.

## Lệnh
- Cài: `pnpm install` · Chạy: `pnpm dev:web`, `pnpm dev:mobile` (web của app: `pnpm --filter mobile web`) · Test: `pnpm test` (vitest trong core), `pnpm db:test` (SQL trên Postgres local) · Lint/kiểu: `pnpm typecheck`, `pnpm lint`
- Máy dev không có pnpm trên PATH: dùng `npx -y pnpm@10.28.0 <lệnh>`. Không có Postgres/Docker: `db:test` chạy trên CI.
- Thêm thư viện cho app: `cd apps/mobile && EXPO_OFFLINE=1 npx expo install <gói>` (PowerShell: `$env:EXPO_OFFLINE=1; npx expo install <gói>`), đúng phiên bản SDK.

## Cách làm việc
1. Nghĩ trước khi code: nói rõ giả định; chưa chắc thì HỎI, không đoán. Có ≥ 2 cách hiểu → liệt kê và hỏi. Thấy cách đơn giản hơn → nói ra.
2. Đơn giản trước: giải pháp nhỏ nhất chạy được, không thêm thư viện khi chưa hỏi. Không trừu tượng hóa cho thứ dùng một lần — trừ kiểm quyền và tiền: luôn bắt buộc.
3. Sửa đúng chỗ: chỉ đụng code liên quan task, giữ style của file, không tự ý refactor. Code chết có sẵn thì báo, không xóa.
4. Có tiêu chí xong: mỗi task có test hoặc bước kiểm tra cụ thể. Sửa lỗi: viết test tái hiện trước. Không sửa expected/ca mẫu để test qua. 3 lần không tiến triển → dừng, hỏi.
5. Task lớn: viết kế hoạch nối vào CUỐI docs/plan.md (không chèn đầu hay giữa), chờ duyệt rồi mới code.

## Mức độ theo loại task
- Việc vặt: làm luôn, chạy typecheck.
- Sửa lỗi: tái hiện bằng test, đọc Known Issues của vùng, ghi gotcha nếu khó đoán.
- Màn hình: skill `v32-man-hinh`, kế hoạch ngắn.
- Lệnh tiền, quyền, migration: đọc checklist, kế hoạch phải được duyệt.
- Spike: skill `spike-report`.

## Dừng lại hỏi khi
1. Yêu cầu có từ 2 cách hiểu trở lên, hoặc làm lệch thiết kế V32 / spec.
2. Đụng lệnh tin cậy, POLICY, quyền hoặc phí.
3. Thêm thư viện hoặc dịch vụ ngoài (trong thư mục spike ngoài repo thì được, CF2).
4. Chạy `--remote`, `deploy`, `secret`, `d1 time-travel restore`, `git push`; xóa tài nguyên có tên không bắt đầu bằng `frego-spike-`.
5. Xóa file/dữ liệu; đổi tên file đang được trỏ tới; chèn dòng vào giữa plan.md hoặc progress.md.
6. Kế hoạch phải đổi quá 1 bước so với bản đã duyệt.

## Đụng vùng nào thì đọc gì (KI = `docs/journal/known-issues/`)
| Vùng | Đọc trước | Skill |
|---|---|---|
| Lệnh tin cậy (`memory.ts`, RPC SQL, sau này `commands`) | `docs/checklists/lenh-tin-cay.md`; KI `tien-quyen.md` | — |
| `apps/api`, D1, R2, wrangler, deploy | KI `cloudflare.md`; `docs/decisions/README.md` | `wrangler`, `workers-best-practices` |
| Spike MC0 | khối C §7 trong `docs/plan.md`; KI `cloudflare.md` | `spike-report` |
| `apps/mobile`, `apps/web` | `docs/design/v32/README.md`; KI `giao-dien.md` | `v32-man-hinh`, `animate-expo` |
| git, máy dev, tài liệu | KI `chung.md`; `docs/plans/README.md` | — |

## Quy tắc bắt buộc
- Giao diện tiếng Việt có dấu; font app Be Vietnam Pro, web Inter (hỗ trợ tiếng Việt).
- Tiền tệ VND ("21.000đ", khoảng "21.000–26.000đ", giảm "−20.000đ" dùng dấu U+2212), ngày dd/mm/yyyy, múi giờ Asia/Ho_Chi_Minh — dùng hàm trong `packages/core/src/format.ts`.
- Mọi bảng Supabase bật RLS; vai trò: người dùng (chỉ dữ liệu của mình), doanh nghiệp (owner/accountant của business_members, chỉ số liệu tổng, không thấy người nhận mã), quản trị (admin_role ops/accounting/support).
- Không commit .env, key, token. Không chạy migration trên production khi chưa hỏi.
- Không xóa file/dữ liệu khi chưa được yêu cầu.
- Trang web phải chạy tốt trong trình duyệt của Zalo và Facebook (không dùng API trình duyệt mới chưa phổ biến, có fallback khi không chép được vào clipboard).
- Tiếp cận: nút thật (`Pressable` có accessibilityRole/`<button>`), nhãn cho nút chỉ có icon, vùng chạm ≥ 44px, chữ đạt tương phản 4.5:1.

## Tài liệu (vault Obsidian = `docs/`, mở `docs/README.md`)
- Link Markdown tương đối, không wikilink. Trích nguồn bằng đường dẫn trong backtick, ghi theo khối và mục (số dòng chỉ để tham khảo).
- Gặp lỗi khó đoán → thêm vào CUỐI `docs/journal/gotcha-log.md` theo khuôn đầu file.

## Xong nghĩa là
- Chạy `test`, `typecheck`, `lint` và báo kết quả. Có đụng SQL: `db:test` phải xanh trên CI.
- Cuối phiên: skill `session-handoff` (nối bàn giao vào cuối docs/progress.md, dọn Gotcha Log, promote sang Known Issues).
