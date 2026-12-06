---
type: known-issue
status: hieu-luc
---

# Known Issues · Giao diện

Vùng: `apps/mobile`, `apps/web`, trình duyệt trong Zalo/Facebook, định dạng tiền và ngày, tiếp cận.
Mục lục sổ: [README](README.md). Khuôn ghi và cách promote: xem README.
Phần lớn mục ở đây là quy tắc bắt buộc của CLAUDE.md, ghi lại dạng bẫy để dễ tra khi sửa màn hình.

### Tiền, dấu trừ, ngày giờ phải qua `format.ts` (2026-12-05)
- Triệu chứng: Tự ghép chuỗi tiền hoặc ngày dễ ra sai kiểu: "21,000 VND", "-20.000đ" (gạch nối thay vì dấu trừ), "2026-12-05", giờ UTC thay vì giờ Việt Nam.
- Nguyên nhân: Chuẩn hiển thị của Frego khác mặc định của JS: tiền "21.000đ", khoảng "21.000–26.000đ" (gạch EN), giảm "−20.000đ" dùng dấu trừ U+2212, ngày dd/mm/yyyy, múi giờ Asia/Ho_Chi_Minh.
- Fix: Dùng hàm có sẵn trong `packages/core/src/format.ts`: `formatVnd`, `formatVndRange`, `formatDiscount`, `formatDiscountShort`, `formatDate`, `formatTime`, `formatDateTime`, `formatRelative`, hằng `MINUS` (U+2212), `EN_DASH`; đọc vào bằng `parseVnd`, `parseDateVn`.
- Phòng ngừa: Không gõ tay ký tự "-" hay "–" cho tiền. Ngày trong tài liệu `docs/` dùng ISO `yyyy-mm-dd`; ngày trên giao diện app và web vẫn dd/mm/yyyy.
- Nguồn: CLAUDE.md "Quy tắc bắt buộc"; `packages/core/src/format.ts` (danh sách hàm đã đọc 2026-12-05); đề xuất skill-vault §4.5 (ngày ISO trong tài liệu).

### Trang web mở trong trình duyệt của Zalo và Facebook (2026-12-05)
- Triệu chứng: API trình duyệt mới có thể không chạy trong webview của Zalo/Facebook. Ví dụ `navigator.clipboard` không có, hoặc trang không chạy https, nên nút "Chép" không chép được.
- Nguyên nhân: Webview trong ứng dụng thường cũ hơn trình duyệt chính. Mức hỗ trợ cụ thể của Zalo/Facebook: **chưa kiểm**.
- Fix: Mẫu chép 3 bậc đã có trong `apps/web/src/app/moi/[ma]/_components/InviteCode.tsx` và `apps/web/src/app/doanh-nghiep/(cong)/vi/_components/CopyField.tsx`:
  1. `navigator.clipboard` khi có và trang chạy https (`window.isSecureContext`);
  2. không được thì `document.execCommand('copy')` trên ô chữ ẩn;
  3. vẫn không được thì báo người dùng giữ ngón tay để chép, chữ đặt `user-select: all`.
- Phòng ngừa: Không dùng API trình duyệt mới chưa phổ biến. Chỗ nào chép vào clipboard thì dùng lại mẫu trên. Đã thử thật trong Zalo/Facebook hay chưa: **chưa kiểm** (mục "Bước tiếp theo" cuối progress.md vẫn ghi việc này).
- Nguồn: CLAUDE.md "Quy tắc bắt buộc"; hai file component trên (đã đọc 2026-12-05); progress.md mục "Bước tiếp theo" cuối file, ý 5.

### Tiếp cận: nút thật, nhãn, vùng chạm, tương phản (2026-12-05)
- Triệu chứng: Nút làm bằng `View`/`div` không đọc được bằng trình đọc màn hình. Nút chỉ có icon không có tên. Vùng chạm nhỏ. Chữ nhạt không đủ tương phản.
- Nguyên nhân: Quy tắc tiếp cận của Frego: `Pressable` có `accessibilityRole` (web dùng `<button>`), nhãn cho nút chỉ có icon, vùng chạm ≥ 44px, chữ đạt tương phản 4.5:1.
- Đã gặp trong repo:
  - Nút chính web đổi từ #2383E2 sang #1C78D2 để chữ trắng đạt 4,5:1 (progress.md "Lệch thiết kế có chủ ý").
  - `WebSegmented`: chữ chưa chọn đổi sang #5F5E5A, đạt 5,7:1 (progress.md mục "Skill thiết kế + đề xuất UI v3.2").
  - Nút ⓘ ghi nguồn bản đồ: hình 18 px nhưng đặt trong vùng chạm 44 px (progress.md "Đã xong", mục "Ghi nguồn bản đồ thu gọn").
  - Viền ô nhập #C9CDD8 (tương phản khoảng 1,6:1): còn trong danh sách lệch chờ chủ sản phẩm chốt (progress.md mục "Skill thiết kế + đề xuất UI v3.2").
- Fix: Sửa theo từng chỗ như trên. Màu lấy từ token (`apps/mobile/src/theme/tokens.ts`, `apps/web/src/app/globals.css`), không viết mã màu rời.
- Phòng ngừa:
  - `pnpm lint` của mobile chỉ là `tsc --noEmit` (`apps/mobile/package.json`, script `lint`), nên lint **không** bắt lỗi tiếp cận. Phải tự rà: grep `Pressable` thiếu `accessibilityRole`.
  - Bước grep này trong CI mới là đề xuất trong plan.md khối C §3 (job `check`), chưa có trong `ci.yml` lúc đo 2026-12-05.
- Nguồn: CLAUDE.md "Quy tắc bắt buộc" và "Cấu trúc"; progress.md các mục nêu trên; `apps/mobile/package.json` (đã đọc 2026-12-05); plan.md khối "Kế hoạch code Frego v3.2 và hệ thống build" §4 đoạn mở đầu; plan.md khối C §3 hàng CI (dòng 204, đo 2026-12-05). Đề xuất grep `accessibilityRole` trong CI cũng có ở khối v3.2 (dòng 1360 và 1602).

### Cài thư viện cho app: dùng `npx expo install` đúng SDK 58 (2026-12-05)
- Triệu chứng: Cài bằng `pnpm add`/`npm install` có thể kéo phiên bản không khớp Expo SDK của app.
- Nguyên nhân: App dùng Expo SDK 58 (`apps/mobile/package.json`: `"expo": "~58.1.0"`). `npx expo install` chọn phiên bản khớp SDK.
- Fix: `cd apps/mobile && EXPO_OFFLINE=1 npx expo install <gói>` (cú pháp bash).
- Phòng ngừa:
  - Thêm thư viện phải hỏi trước (CLAUDE.md "Cách làm việc" mục 2).
  - Trên PowerShell, cú pháp `EXPO_OFFLINE=1 lệnh` không chạy. Đề xuất skill-vault §6 ghi `$env:EXPO_OFFLINE=1; npx expo install <gói>`: **chưa chạy thử**.
  - Máy không có pnpm trên PATH (xem [chung.md](chung.md)). `expo install` có cần gọi pnpm hay không: **chưa kiểm**.
- Nguồn: CLAUDE.md "Lệnh"; `apps/mobile/package.json` (đã đọc 2026-12-05); đề xuất skill-vault §6 "Sửa tại chỗ".

### Tab phân đoạn bị cắt chữ ở màn hình 320 px (2026-12-05)
- Triệu chứng: Chữ trên tab phân đoạn bị cắt khi màn hình rộng 320 px.
- Nguyên nhân: **Chưa kiểm**.
- Fix: Chưa sửa (lúc đo 2026-12-05).
- Phòng ngừa: Khi sửa màn có tab phân đoạn, xem thêm ở bề rộng 320 px, ngoài 390×844.
- Nguồn: progress.md mục "Đang dở / để sau", ý "Tab phân đoạn bị cắt chữ ở màn hình 320 px".
