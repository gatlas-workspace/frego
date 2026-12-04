# 0002 – Web Next chạy trên Cloudflare Workers, tên miền frego.vn

Ngày: 05/12/2026 · Thay phần "Vercel" trong 0001 cho web Next.

## Bối cảnh
- Tên miền frego.vn đã trỏ nameserver về Cloudflare (everton/molly.ns.cloudflare.com), chưa có bản ghi nào.
- Web Next (landing `/`, `/doanh-nghiep`, `/quan-tri`, `/moi`) dùng server action, route API và `proxy.ts` nên không xuất trang tĩnh được.
- Người dùng chọn: đưa web lên Cloudflare (không cần Vercel), deploy qua GitHub, công khai toàn bộ bản DEMO.

## Quyết định
- Chạy web trên **Cloudflare Workers** bằng adapter **@opennextjs/cloudflare** (1.20.20, hỗ trợ Next ≥ 16.4.5) và **wrangler** 4 – cả hai là devDependencies của `apps/web`.
- Cấu hình: `apps/web/wrangler.jsonc` (Worker `frego-web`, `nodejs_compat`, tên miền riêng frego.vn và www.frego.vn – Cloudflare tự tạo DNS và SSL khi deploy), `apps/web/open-next.config.ts` (mặc định, chưa dùng bộ đệm ISR).
- Lệnh: `pnpm --filter web cf:build`, `cf:preview` (chạy Worker trên máy, cổng 8787), `cf:deploy`.
- Deploy: **Workers Builds** nối repo `gatlas-workspace/frego`; thư mục gốc `apps/web`; build `npx opennextjs-cloudflare build`; deploy `npx opennextjs-cloudflare deploy`.
- Biến bí mật (Supabase, payOS…) nhập ở dashboard Cloudflare → Worker → Settings → Variables and Secrets; biến `NEXT_PUBLIC_*` phải có lúc build (Build variables). Không có biến Supabase → chạy DEMO.

## Hệ quả, lưu ý
- `proxy.ts` chạy kiểu Node middleware: OpenNext ghi là "experimental" trên Cloudflare. Chạy thử trên máy (wrangler dev) ổn: trang chủ, đăng nhập thử, quản trị.
- DEMO dùng `createMemoryDb` trong bộ nhớ Worker: dữ liệu sửa trên web có thể mất hoặc khác nhau giữa các lần truy cập (mỗi isolate một bản). Chỉ để demo.
- OpenNext không hỗ trợ đầy đủ Windows; build thật chạy trên Linux của Workers Builds. Build trên Windows vẫn được nhưng có cảnh báo.
- App bản web vẫn ở Expo Hosting (frego.expo.app), không đổi.
