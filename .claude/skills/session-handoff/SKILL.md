---
name: session-handoff
description: Dùng khi kết thúc phiên hoặc giai đoạn: ghi bàn giao (session handoff, wrap up, end of session) vào cuối docs/progress.md, dọn Gotcha Log, promote sang Known Issues. Không dùng cho báo cáo spike (dùng spike-report) hay viết kế hoạch mới.
---

# Skill: session-handoff

Mục đích: phiên sau chỉ cần đọc mục cuối `docs/progress.md` là biết trạng thái thật, không phải đoán.
Học khuôn từ handoff 2026-09-19 của thongtincty, viết lại cho Frego.

## Luật cứng
- Chỉ NỐI vào CUỐI `docs/progress.md`. Không chèn giữa, không sửa, không xóa dòng cũ. Lý do: `docs/plan.md` và `docs/ra-soat-v32-admin-dn.md` trích số dòng của progress.md. Mục mới nhất là mục có hiệu lực.
- Mỗi phiên một mục. Nếu trong phiên đã nối mục (ví dụ từ skill `spike-report`) thì bổ sung vào chính mục đó, không thêm mục thứ hai.
- Chỉ ghi điều đã kiểm: lệnh đã chạy kèm kết quả, file đã đọc. Không kiểm được thì ghi "chưa kiểm".
- Không chép token, khóa, mật khẩu, số điện thoại thật.
- Kế hoạch mới thì nối vào CUỐI `docs/plan.md` (quyết định 05/12/2026), không viết vào progress.md. Skill này không sửa CLAUDE.md hay plan.md.

## Bước 1: Gom bằng chứng
- Chạy test, typecheck, lint. Máy không có pnpm trên PATH (progress.md, mục "Web lên Cloudflare"), nên dùng:
  `npx -y pnpm@10.28.0 test` · `npx -y pnpm@10.28.0 typecheck` · `npx -y pnpm@10.28.0 lint`.
  Ghi số qua/tổng, ví dụ "test 131/131".
- Có đụng SQL: `db:test` cần Postgres, máy chưa có (progress.md, mục bản 3.0). Ghi "chưa kiểm trên máy" nếu chưa chạy được trên CI.
- Liệt kê file đã tạo hoặc sửa trong phiên. Ngày 2026-12-05, `G:/Dev/Frego` chưa phải git repo; sau M0a thì lấy từ `git status` và `git log`.

## Bước 2: Nối mục vào cuối progress.md
Trước khi sửa, chép `docs/progress.md` ra thư mục tạm của phiên để so ở bước 5. Khuôn mục:

~~~markdown
## Phiên yyyy-mm-dd · <chủ đề ngắn>

> Phiên sau đọc mục này trước. Kế hoạch hiệu lực: `docs/plan.md` khối <X> §<n>. Bẫy: `docs/journal/known-issues/README.md`.

### Luồng A (backend)
| Lớp | Trạng thái | Bằng chứng |
|---|---|---|
| <ví dụ: S‑C1 độ trễ D1> | Xong / Đang dở / Chặn / Chưa bắt đầu | <lệnh + kết quả, file, số đo> |

### Luồng B (mobile, web UI)
| Lớp | Trạng thái | Bằng chứng |
|---|---|---|

### Đã chốt, không làm lại
- <quyết định> (ai chốt, ngày, nguồn theo khối và mục)

### Chờ chủ sản phẩm
1. <việc> · lệnh sẵn: `<lệnh>` · kiểm sau khi làm: <cách kiểm>

### Nợ kỹ thuật
- <nợ> · vì sao chưa làm · rủi ro

### Gotcha
- Sổ còn N mục; promote X; dời Y sang `journal/gotcha-luu-tru/<yyyy-mm>.md`

### Bước tiếp theo
- Luồng A: <bước đầu tiên, file hoặc khối liên quan>
- Luồng B: <bước đầu tiên>
~~~

- Luồng không làm gì trong phiên: ghi một dòng "Không đổi trong phiên".
- Trạng thái chỉ dùng 4 từ: Xong · Đang dở · Chặn · Chưa bắt đầu. Không dùng emoji.
- Bằng chứng là lệnh kèm số, đường dẫn file hoặc số đo. Không ghi "chắc đã chạy".
- Ngày trong tài liệu dạng ISO `yyyy-mm-dd`, giờ theo Asia/Ho_Chi_Minh.
- Trích nguồn theo khối và mục, ví dụ "plan.md khối C §4.4". Số dòng chỉ để tham khảo, kèm ngày đo.

## Bước 3: Dọn Gotcha Log
Sổ: `docs/journal/gotcha-log.md`. Quy tắc và khuôn mục ở đầu file sổ; đầu sổ thắng skill này nếu lệch.
Khuôn mục: `### Tiêu đề · yyyy-mm-dd hh:mm · luồng A/B`, Triệu chứng, Nguyên nhân, Fix/bài học, `promoted: chưa`.
1. Đếm mục trong phần "Các mục": `grep -c '^### ' docs/journal/gotcha-log.md` (trừ các dòng `###` nằm trong khối khuôn mẫu, nếu có).
2. Promote mục đáng giữ (đã rõ nguyên nhân và có cách phòng ngừa, hoặc gặp lại lần thứ hai), theo `docs/journal/known-issues/README.md` mục "Cách promote":
   - Chọn file vùng trong `docs/journal/known-issues/`:
     `tien-quyen.md` (lệnh tin cậy, POLICY, phí) · `cloudflare.md` (D1, Workers, R2, wrangler, deploy) ·
     `giao-dien.md` (mobile, web Zalo/Facebook, định dạng, tiếp cận) · `chung.md` (máy dev, git, tài liệu).
   - Kiểm lại trong repo, rồi nối vào CUỐI file vùng theo khuôn: `### Tiêu đề (yyyy-mm-dd)` · Triệu chứng · Nguyên nhân · Fix · Phòng ngừa · Nguồn.
   - Mỗi file vùng tối đa 200 dòng. Vượt thì tách thêm file vùng và thêm dòng vào bảng trong `known-issues/README.md`. Không xóa mục.
   - Trong gotcha-log, đổi `promoted: chưa` thành `promoted: <file vùng>.md, yyyy-mm-dd`.
3. Dời sang lưu trữ (chủ sản phẩm đã duyệt một lần ngày 2026-12-05, không phải hỏi lại). Dời các mục đã promote. Nếu sổ vẫn quá 30 mục thì dời thêm các mục cũ nhất tới khi còn tối đa 30.
   - Nối NGUYÊN VĂN vào cuối `docs/journal/gotcha-luu-tru/<yyyy-mm>.md`, tháng là tháng của mục (theo thời điểm trong tiêu đề). Chưa có file thì tạo, frontmatter `type: note`, `status: hieu-luc`.
   - Kiểm bằng grep rằng tiêu đề từng mục đã có trong file lưu trữ. Chỉ sau đó mới bỏ mục khỏi gotcha-log.
   - Không bỏ mục nào chưa có bản trong lưu trữ. Không sửa chữ khi dời.

## Bước 4: Kết thúc giai đoạn (chỉ khi xong MC0, M0a, MC1a, M2…)
- Tạo `docs/journal/handoff/<giai-doan>-<luong>.md`, ví dụ `mc0-luong-a.md`, `m2-luong-b.md`. Tên kebab-case không dấu.
- Frontmatter `type: note`, `status: hieu-luc`.
- Nội dung theo khuôn ở bước 2 nhưng cho cả giai đoạn. Thêm bảng "Tiêu chí xong" lấy từ plan.md (ghi khối và mục), mỗi tiêu chí có Trạng thái và Bằng chứng.
- Trong mục progress của phiên, thêm link Markdown tương đối, ví dụ `[Bàn giao MC0 luồng A](journal/handoff/mc0-luong-a.md)`.

## Bước 5: Kiểm trước khi báo xong
- So bản chép ở bước 2 với `docs/progress.md` (ví dụ `diff`): chỉ được có dòng thêm ở cuối, không dòng cũ nào đổi.
- Mọi link Markdown tương đối mới viết phải trỏ tới file có thật (kiểm bằng `ls`).
- Báo chủ sản phẩm trong chat: tóm tắt 3–5 dòng và nhắc lại mục "Chờ chủ sản phẩm".
