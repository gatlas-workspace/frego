---
type: known-issue
status: hieu-luc
---

# Known Issues · Tiền và quyền

Vùng: lệnh tin cậy (cộng điểm, phát mã, khớp tiền), POLICY, vai trò, phí.
Mục lục sổ: [README](README.md). Khuôn ghi và cách promote: xem README.

### CF39 không miễn trừ, nhưng plan.md còn chỗ viết như thể có miễn trừ (2026-12-05)
- Triệu chứng: Đọc khối C của `docs/plan.md` dễ tưởng được sửa lệnh tin cậy chỉ trong `packages/core/src/commands`/`memory.ts`, bỏ SQL, và M1' chạy ngay trong 3 tuần spike.
- Nguyên nhân: Bản nháp khối C viết khi CF39 còn là đề xuất "miễn trừ tạm". Sau đó chủ sản phẩm chốt **"CF39: KHÔNG miễn trừ"** (plan.md khối C §10 "Đã chốt (05/12/2026)"). Các chỗ cũ chưa được sửa theo.
- Các chỗ còn viết theo bản cũ (số dòng đo 2026-12-05, chỉ tham khảo):
  - §3 bảng "Hệ thống build", hàng Git, cột "Cần hỏi": "CF39 (miễn trừ tạm)" (dòng 202).
  - §6.2 "Thứ tự cho 2 người", tuần 1–3 luồng A: "MC0 + M1'" (dòng 774).
  - §7, đoạn "Cổng G‑C": "M2, M4 đợt 1–2 và M1' vẫn chạy trong thời gian này… (CF6, CF39)" (dòng 840).
  - §9, đoạn "Miễn trừ tạm thời, cần duyệt ngay tuần này (CF39)" và câu trích đề xuất bỏ SQL (dòng 874–877).
  - §10 Nhóm 1, Ưu tiên 1: CF6 khuyên "Làm song song" cho cả M1' (dòng 964); CF39 khuyên "Cho" (dòng 966).
  - §10 Nhóm 1, Ưu tiên 2: CF38 "trong lúc chờ dùng CF39" (dòng 995).
  - Ghi chú phản biện, "Đã bỏ hoặc điều chỉnh": "CF39 (miễn trừ) chặn việc ngay" (dòng 1192). Đây là ghi chép lịch sử vòng phản biện, chỉ cần biết, không cần sửa.
  - Đề xuất skill-vault §4.2 chỉ nêu 774/840/875/966. Kiểm lại 2026-12-05 thấy thêm 202, 964, 995.
- Fix: Chưa sửa plan.md (sửa plan.md phải hỏi). Quyết định có hiệu lực là §10 "Đã chốt".
- Phòng ngừa:
  - Tới cổng G‑C: sửa lệnh tin cậy thì sửa **cả** `packages/core/src/db/memory.ts` **lẫn** SQL trong `supabase/migrations` (CLAUDE.md "Cấu trúc").
  - M1' và bản memory của M3 chờ G‑C. Làm trước G‑C thì phải sửa cả SQL Supabase; `db:test` chạy trên CI (xem [chung.md](chung.md)).
  - Trong 3 tuần spike, luồng UI chỉ làm M0a, M2, M4 đợt 1–2.
  - Gặp mâu thuẫn trong plan.md: theo mục "Đã chốt" mới nhất, rồi hỏi.
- Nguồn: plan.md khối C §10 "Đã chốt (05/12/2026)" (dòng 937–940, đo 2026-12-05); progress.md mục "Skill thiết kế + đề xuất UI v3.2", phần "Chốt tiếp" ("không miễn trừ quy tắc sửa cả JS lẫn SQL"); CLAUDE.md "Cấu trúc".

### `actor()` gán vai `ops` khi vai quản trị rỗng (2026-12-05)
- Triệu chứng: Hồ sơ không có `adminRole` (null) vẫn được ghi nhật ký quản trị với vai `ops` và tên của vai `ops`.
- Nguyên nhân: `packages/core/src/services/admin-ops.ts`, hàm `actor()`: `const role: AdminRole = p?.adminRole ?? 'ops';` (dòng 734, đo 2026-12-05). Mặc định "mở" (fail-open) thay vì "chặn" (fail-closed).
- Fix: Chưa sửa. Kế hoạch: M1' (`ADMIN_PERMISSIONS` + `canAdmin` fail-closed, sửa `admin-ops.ts:734`, `WebSession.adminRole`). M1' đang chờ G‑C theo CF39 (mục trên).
- Phòng ngừa:
  - Không dựa vào `actor()` để quyết quyền. Code mới về quyền phải fail-closed: thiếu vai thì từ chối.
  - Khi làm M1': test "vai null không thấy nút ghi", "kế toán gọi `set_user_status` bị từ chối" (plan.md khối C §6.1, hàng M1').
- Nguồn: `packages/core/src/services/admin-ops.ts` hàm `actor()` (đã đọc 2026-12-05); plan.md khối C §5.4 "Phân quyền thay RLS" (dòng 670) và §6.1 hàng M1' (dòng 735); plan.md khối "Kế hoạch code Frego v3.2 và hệ thống build" §3 và §7 (dòng 1294, 1477); progress.md mục "Skill thiết kế + đề xuất UI v3.2", phần "Lỗi tiền mới tìm thấy, chưa sửa".
