---
type: note
status: hieu-luc
---

# Mục lục quyết định

- Quyết định có file riêng nằm ở thư mục này. Quyết định mới viết theo [mẫu quyết định](../templates/decision.md).
- Quyết định chỉ ghi trong plan.md nằm ở bảng thứ hai, có trỏ nguồn.
- Trích nguồn theo khối và mục. Số dòng chỉ để tham khảo, đo ngày 2026-12-05. Cách quy đổi số dòng cũ: [mục lục kế hoạch](../plans/README.md).

## Quyết định có file

| Mã | Quyết định | Trạng thái | File |
|---|---|---|---|
| 0001 | Kiến trúc: monorepo Expo + Next.js + Supabase, lõi nghiệp vụ dùng chung (27/11/2026) | Hiệu lực một phần. Phần "Vercel" cho web đã bị 0002-web-cloudflare thay. Phần "Phân quyền ở Postgres và Supabase" sẽ bị 0005 thay (dự kiến, sau cổng G‑C). Sửa đầu file cần duyệt (plan.md khối C §9) | [0001-kien-truc.md](0001-kien-truc.md) |
| 0002 | Chế độ DEMO khi chưa cấu hình Supabase (27/11/2026) | Hiệu lực. Khối C §9 đề xuất đổi điều kiện DEMO thành `FREGO_MODE`, chờ duyệt (B5 giữ ý, plan.md khối C §10 "Các câu cũ thay đổi") | [0002-che-do-demo.md](0002-che-do-demo.md) |
| 0002 (trùng số) | Web Next chạy trên Cloudflare Workers, tên miền frego.vn (05/12/2026) | Hiệu lực. **Trùng số** với 0002-che-do-demo. Sẽ đổi thành 0003 trong M0a (plan.md khối C §6.1 hàng M0a và §9 "docs/decisions") | [0002-web-cloudflare.md](0002-web-cloudflare.md) |
| 0003 | Tên mới của 0002-web-cloudflare.md | Dự kiến, chưa có file. Đổi tên cần duyệt | — |
| 0004 | Môi trường build: DEMO, local workerd, staging D1 + R2, production; danh sách secret; Access trước `staging.frego.vn` và `/quan-tri`; quy tắc token CI | Dự kiến, chưa có file (tên dự kiến `0004-moi-truong-build.md`) | — |
| 0005 | Thuần Cloudflare (B4 = C): lý do, hệ quả dời 3–5 tháng, đường lùi A/D theo cổng G‑C; thay phần "Phân quyền ở Postgres và Supabase" của 0001 | Dự kiến, chưa có file (tên dự kiến `0005-thuan-cloudflare.md`) | — |
| 0006 | Đăng nhập tự viết: OTP, khách, mã email cho DN, ranh giới tin cậy QT (JWT kiểm tại `frego-api`), IP có HMAC, chặn pumping | Dự kiến, chưa có file (tên dự kiến `0006-dang-nhap.md`) | — |
| 0007 | Lớp quyền và lệnh tin cậy: `POLICY`, `ScopedDb`, `SystemDb`; `commands` và hai bộ chạy; `_guard`; `config_version`; `requestId`; không CASCADE trên bảng tiền; test đồng thời | Dự kiến, chưa có file (tên dự kiến `0007-lop-quyen-va-lenh-tin-cay.md`) | — |

Nguồn các số 0003–0007: plan.md khối C §9, phần "docs/decisions".

## Quyết định đã chốt trong plan.md

| Mã | Quyết định | Ngày | Nguồn |
|---|---|---|---|
| B1 | Git lấy nhánh `main` làm nền. Gộp lần lượt `web-cloudflare`, `ban-3-ui-v3`, `sua-loi-uu-tien`, mỗi nhánh một PR | 2026-12-05 | plan.md khối v3.2 §8 "Đã chốt" (dòng 1502) |
| B3 | GitHub Free, chạy gitleaks bằng CLI. Không có branch protection, nên migration production luôn hỏi trước rồi bấm tay. Khối C bỏ thêm GitHub Environments (CF16) | 2026-12-05 | plan.md khối v3.2 §8 "Đã chốt" (dòng 1503); khối C §10 "Các câu cũ thay đổi" (dòng 945) |
| B4 = C | Chuyển hẳn sang Cloudflare: D1 và/hoặc Durable Objects, Workers API, R2, tự làm đăng nhập; bỏ Supabase. Lý do: chi phí, gom một nhà cung cấp, tốc độ tại VN | 2026-12-05 | plan.md khối v3.2 §8 "Đã chốt" (dòng 1504); progress.md mục 05/12 (dòng 298); so sánh ở [so-sanh-db-cloudflare-supabase.md](../research/so-sanh-db-cloudflare-supabase.md). Sẽ ghi thành 0005 |
| B11 | Chép ngay tài sản thiết kế vào `tools/3d/`, `docs/design/v32/`, `LICENSES.md`. Đã làm | 2026-12-05 | plan.md khối v3.2 §8 "Đã chốt" (dòng 1498) |
| Hướng đi C | Giữ C nhưng chạy spike trước. Chỉ cam kết khi qua cổng G‑C | 2026-12-05 | plan.md khối C §10 "Đã chốt" (dòng 933) |
| CF2 | Cho tạo tài nguyên `frego-spike-*` (D1, Worker, R2) và cài thư viện trong thư mục spike riêng. Xóa tài nguyên sau spike vẫn phải hỏi | 2026-12-05 | plan.md khối C §10 "Đã chốt" (dòng 934) |
| CF3 | Dùng Workers Paid. Chủ sản phẩm tự nâng gói | 2026-12-05 | plan.md khối C §10 "Đã chốt" (dòng 935) |
| CF19 | Thêm `expo-secure-store`, cài bằng `npx expo install` khi bắt đầu S‑C3 | 2026-12-05 | plan.md khối C §10 "Đã chốt" (dòng 936) |
| CF39 | **Không miễn trừ.** Sửa lệnh tin cậy thì sửa cả `memory.ts` lẫn SQL, tới khi duyệt bản sửa CLAUDE.md (sau cổng G‑C). M1' và bản memory của M3 phải chờ G‑C | 2026-12-05 | plan.md khối C §10 "Đã chốt" (dòng 937–940). Lưu ý: khối C còn chỗ viết theo bản cũ, trái quyết định này: §3 hàng Git (dòng 202), §6.2 (dòng 774), §7 (dòng 840), §9 (dòng 874–877), §10 bảng Nhóm 1: CF6 (dòng 964), CF39 (dòng 966), CF38 (dòng 995). Danh sách đầy đủ: [tien-quyen.md](../journal/known-issues/tien-quyen.md) |

### Quyết định về vault và skill (2026-12-05)

Chủ sản phẩm trả lời 5 câu ở [đề xuất skill và vault](../research/de-xuat-skill-vault.md) §9. Chỗ nào khác đề xuất thì theo bảng này.

| Câu | Quyết định | Nguồn |
|---|---|---|
| 1 | Vault Obsidian là `docs/`. Link dùng Markdown đường dẫn tương đối `[tên](duong/dan.md)`, không dùng wikilink | Đề xuất §9 câu 1, chọn (a) |
| 2 | Kế hoạch mới nối vào **cuối** plan.md. Không tạo `docs/plans/<tên>.md`; `docs/plans/README.md` chỉ là mục lục | Đề xuất §9 câu 2, chọn (b) |
| 3 | Không thêm quy tắc quyền trong `.claude/settings.json` | Đề xuất §9 câu 3, chọn (b) |
| 4 | Chép 2 skill Cloudflare `wrangler`, `workers-best-practices`, kèm NOTICE | Đề xuất §9 câu 4, chọn (a) |
| 5 | Gotcha Log quá 30 mục, hoặc mục đã promote, thì dời nguyên văn sang `docs/journal/gotcha-luu-tru/`. Đã duyệt một lần, không hỏi lại | Đề xuất §9 câu 5, chọn (a) (mặc định đã duyệt) |

Chưa kiểm: lúc lập bảng (2026-12-05), plan.md, progress.md và CLAUDE.md chưa có dòng nào ghi 5 quyết định này (grep "vault", "obsidian").
