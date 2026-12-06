---
type: known-issue
status: hieu-luc
---

# Known Issues · Chung

Vùng: máy dev, git, tài liệu (`docs/plan.md`, `docs/progress.md`).
Mục lục sổ: [README](README.md). Khuôn ghi và cách promote: xem README.

### Máy dev không có pnpm trên PATH (2026-12-05)
- Triệu chứng: Gõ `pnpm test`, `pnpm typecheck`… báo không tìm thấy lệnh `pnpm`.
- Nguyên nhân: Máy dùng Node 25 (đo 2026-12-05: v25.9.0), bản này không kèm corepack. Repo khai `"packageManager": "pnpm@10.28.0"` trong `package.json` gốc.
- Fix: Gọi qua npx: `npx -y pnpm@10.28.0 <lệnh>`, ví dụ `npx -y pnpm@10.28.0 test`.
- Phòng ngừa:
  - Lệnh trong CLAUDE.md viết `pnpm …`; trên máy này đổi thành dạng npx ở trên.
  - Lần đầu, npx tải pnpm nếu cache trống (đề xuất skill-vault §6). Muốn cài pnpm hẳn vào máy thì phải hỏi.
- Nguồn: progress.md mục "Web lên Cloudflare, tên miền frego.vn (05/12/2026)" (dòng 175, đo 2026-12-05); plan.md khối "Kế hoạch code Frego v3.2 và hệ thống build" §2, hàng "Máy dev"; đã kiểm `command -v pnpm` không có kết quả (2026-12-05).

### Máy dev không có Postgres hay Docker: `db:test` chỉ chạy trên CI (2026-12-05)
- Triệu chứng: `pnpm db:test` (`bash supabase/tests/run-local.sh`) không chạy được trên máy. Nhiều mục progress.md ghi "chưa chạy `db:test` (máy không có Postgres 16)".
- Nguyên nhân: Máy không có Postgres 16, Docker, Supabase CLI. Đo 2026-12-05: `psql`, `docker` không có trên PATH.
- Fix: `db:test` chạy trên CI: `.github/workflows/ci.yml`, bước "Migration, seed, RLS trên Postgres 16". Đã chốt bỏ B9 (Postgres trên máy).
- Phòng ngừa:
  - Sửa SQL trong `supabase/migrations` (bắt buộc khi sửa lệnh tin cậy, xem CF39 ở [tien-quyen.md](tien-quyen.md)): phải đợi `db:test` xanh trên CI rồi mới coi là xong.
  - Lệnh cài Postgres trong `ci.yml` có `|| true`, nên lỗi cài có thể không lộ ngay. Kế hoạch là bỏ `|| true` (plan.md khối C §3, hàng CI).
  - CI chỉ chạy khi có git và push lên GitHub (phần git thuộc M0a). Lúc đo 2026-12-05, `G:/Dev/Frego` chưa phải git repo.
- Nguồn: plan.md khối C §3, hàng "Máy dev" (dòng 217) và §10 "Các câu cũ thay đổi" (bỏ B9); plan.md khối "Kế hoạch code Frego v3.2 và hệ thống build" §2, hàng "Máy dev" và §8 "B9"; progress.md các mục ghi "chưa chạy `pnpm db:test`"; `.github/workflows/ci.yml` (đã đọc 2026-12-05).

### Số dòng plan.md lệch khi chèn khối lên đầu; từ 2026-12-05 kế hoạch mới nối vào CUỐI (2026-12-05)
- Triệu chứng: Trích dẫn dạng `docs/plan.md:NNN` trỏ sai chỗ. Ví dụ plan.md khối C §6.3 trỏ `docs/plan.md:215` ("14–16 tuần công"), nhưng nội dung đó nay ở dòng 1422.
- Nguyên nhân:
  - Trước đây mỗi kế hoạch mới được chèn lên đầu plan.md, đẩy mọi dòng cũ xuống.
  - Chính khối C ghi: các số dòng `docs/plan.md:…` trong khối trỏ vào khối cũ, "tính trước khi chèn khối này" (khối C, phần mở đầu, dòng 8). Khối "Kế hoạch code Frego v3.2 và hệ thống build" cũng có ghi chú tương tự (đoạn mở đầu, dòng 1210).
  - Đề xuất skill-vault §4.2 ghi chỗ này là plan.md:9; đo lại 2026-12-05 là dòng 8.
  - progress.md cũng bị trỏ theo số dòng: ít nhất 18 trích dẫn dạng `progress.md:NNN` (7 ở plan.md, 9 ở `docs/ra-soat-v32-admin-dn.md`, còn lại ở chỗ khác), đếm 2026-12-05.
- Fix: **Quyết định chủ sản phẩm 2026-12-05:**
  - Kế hoạch mới **nối vào CUỐI** `docs/plan.md`.
  - **Không chèn** dòng nào lên đầu hay vào giữa `docs/plan.md` và `docs/progress.md`.
  - progress.md cũng chỉ nối vào cuối, mỗi phiên một mục có ngày và luồng.
- Phòng ngừa:
  - Ghi nguồn theo khối và mục (ví dụ "plan.md khối C §4.4"). Số dòng chỉ để tham khảo, kèm ngày đo.
  - Thứ tự trong plan.md giờ không đồng nhất: các khối cũ xếp mới ở trên, cũ ở dưới; khối viết từ 2026-12-05 trở đi nằm ở cuối. Tìm kế hoạch hiện hành thì xem mục lục khối, đừng mặc định khối đầu file là mới nhất.
  - Sửa tại chỗ một dòng (không thêm, không bớt dòng) thì không làm lệch số dòng.
- Nguồn: plan.md khối C phần mở đầu (dòng 8) và §6.3 (dòng 798), đo 2026-12-05; đề xuất skill-vault §4.6; quyết định chủ sản phẩm 2026-12-05 (giao trong phiên thiết lập vault).

### Mục "Bước tiếp theo" cuối progress.md đã cũ, còn trỏ Supabase (2026-12-05)
- Triệu chứng: progress.md có hai tiêu đề "## Bước tiếp theo" (dòng 93 và 333, đo 2026-12-05). Mục ở cuối file còn ghi "Tạo dự án Supabase, `supabase db push`…", trái với hướng đi hiện hành là chuyển sang Cloudflare (phương án C). Dòng 3 vẫn ghi "Cập nhật: 04/12/2026".
- Nguyên nhân: Mục cũ viết trước khi chốt B4 = C. Các phiên sau ghi bước mới vào giữa file, không sửa mục cuối.
- Fix: Chưa sửa (lúc đo 2026-12-05). Đề xuất skill-vault §4.6 "Bước A": sửa tại chỗ dòng 3 và tiêu đề dòng 333 thành "(CŨ…)", không thêm dòng.
- Phòng ngừa:
  - Bước hiện hành: progress.md mục "Skill thiết kế + đề xuất UI v3.2", ý "Bước tiếp theo: bắt đầu MC0…" (dòng 317), và plan.md khối C.
  - Từ 2026-12-05 progress.md chỉ nối vào cuối; mục mới nhất là mục có hiệu lực.
- Nguồn: progress.md tiêu đề "Bước tiếp theo" (dòng 93, 333), dòng 3, mục "Skill thiết kế + đề xuất UI v3.2" (đo 2026-12-05); progress.md cùng mục, ý "B4 = C, chuyển hẳn sang Cloudflare".

### DNS VNPT không phân giải `*.openstreetmap.org` (2026-12-05)
- Triệu chứng: Trên mạng VNPT, gọi `nominatim.openstreetmap.org` hoặc tile `*.openstreetmap.org` thất bại. Trông như dịch vụ hỏng.
- Nguyên nhân: DNS của VNPT trả "Non-existent domain". DNS 8.8.8.8 thì phân giải được (theo progress.md). Kiểm lại 2026-12-05: `nslookup nominatim.openstreetmap.org` qua `static.vnpt.vn` vẫn báo "Non-existent domain".
- Fix: Web của app dùng tile `tile.openstreetmap.de` và nền Positron của OpenFreeMap. Tìm đường dùng máy chủ FOSSGIS `*.openstreetmap.de` (vào được qua DNS VNPT).
- Phòng ngừa:
  - Lỗi mạng tới `*.openstreetmap.org` trên máy dev: nghĩ tới DNS trước, đừng kết luận dịch vụ hỏng.
  - Người dùng thật ở Việt Nam có thể gặp cùng lỗi: không phụ thuộc tên miền `*.openstreetmap.org` cho tính năng chạy thật.
  - Máy chủ tile công cộng chỉ hợp thử nghiệm; ra mắt cần máy chủ tile riêng hoặc nhà cung cấp trả phí.
- Nguồn: progress.md "Đã xong", mục "Bản đồ thật + quán tài trợ quanh điểm đến" (dòng 47, kiểm 2026-11-27); plan.md khối "gợi ý địa chỉ khi gõ + chọn điểm đến trên bản đồ", mục "Đã thử (27/11/2026, mạng VNPT)"; `docs/research/tim-duong.md`; `nslookup` 2026-12-05.
