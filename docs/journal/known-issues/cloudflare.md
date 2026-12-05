---
type: known-issue
status: hieu-luc
---

# Known Issues · Cloudflare

Vùng: D1, Workers, R2, wrangler, deploy.
Mục lục sổ: [README](README.md). Khuôn ghi và cách promote: xem README.

### Push nhánh `web-cloudflare` là deploy production frego.vn (2026-12-05)
- Triệu chứng: Một lần `git push` lên nhánh `web-cloudflare` của `gatlas-workspace/frego` sẽ tự build và deploy Worker `frego-web` ra frego.vn, không có bước duyệt.
- Nguyên nhân: Workers Builds đã nối repo (05/12/2026): Worker `frego-web`, thư mục gốc `apps/web`, build `npx opennextjs-cloudflare build`, deploy `npx opennextjs-cloudflare deploy`, **nhánh production `web-cloudflare`**, tắt preview builds. Dự kiến đổi nhánh production về `main` sau khi gộp.
- Fix: Không phải lỗi, là cấu hình. Chưa đổi nhánh production về `main` (lúc đo 2026-12-05).
- Phòng ngừa:
  - Không `git push` lên `web-cloudflare` khi chưa hỏi chủ sản phẩm. Coi đó là deploy production.
  - Sau khi gộp vào `main`, kiểm lại nhánh production trong Workers Builds rồi cập nhật mục này.
  - Đổi nhánh production: **chưa kiểm** cách đổi và đã đổi hay chưa.
- Nguồn: progress.md mục "Web lên Cloudflare, tên miền frego.vn (05/12/2026)" (dòng 173–174, đo 2026-12-05); `docs/decisions/0002-web-cloudflare.md` mục "Quyết định" (dòng "Deploy: Workers Builds").
