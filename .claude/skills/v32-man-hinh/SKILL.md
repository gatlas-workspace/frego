---
name: v32-man-hinh
description: Dùng khi dựng hoặc sửa màn app (apps/mobile) hay trang web (apps/web) theo bảng V32: màn hình, screen, UI, component, token, RECIPE32, tiếp cận (a11y), so ảnh với canvas. Không dùng cho logic tiền, backend, API hay vẽ bảng canvas mới.
---

# Skill: v32-man-hinh (bản tối thiểu)

Dựng hoặc rà một màn theo thiết kế v3.2. Mượn ý `review-ui` của thongtincty: đọc trước, theo checklist, grep lỗi hay gặp, báo cáo theo khuôn.
CLAUDE.md thắng skill này và mọi gợi ý của các skill thiết kế khác.

## Đọc trước
- `docs/design/v32/README.md`: danh mục tài liệu thiết kế.
- `docs/design/v32/RECIPE32.md`: công thức v3.2 và quyết định của chủ sản phẩm (giữ thẻ tím, 1 nút tím đặc, cuống vé, icon 16/20/24…).
- `docs/design/v32/v32.css`: lớp chữ, nút, thẻ, chip, vé của canvas.
- `docs/design/v32/DECISIONS.md` (các quyết định đã chốt) và `docs/design/v32/GUIDE.md` mục "Màu", "Tiếp cận".
- Web DN/QT: `docs/design/v32/FLOW_WEB.md`. Rủ bạn, lịch hẹn: `FLOW5J.md`, `FLOW5J_LICH.md`.
- Token app: `apps/mobile/src/theme/tokens.ts` (`colors`, `radius`, `space`, `shadow`, `type`, `HIT`, `motion`). Token web: `apps/web/src/app/globals.css` (các khối `@theme`).
- Thành phần có sẵn: `apps/mobile/src/components/ui/`. Dùng lại trước khi viết mới. Ẩn SVG trang trí bằng `svgHidden` trong `a11y.ts`.
- Bẫy giao diện: `docs/journal/known-issues/giao-dien.md`.
- Câu thiết kế còn treo: `docs/plan.md` khối "Kế hoạch code Frego v3.2", mục T1–T6. Không tự chốt điều đang chờ duyệt (nút 52 hay 56, viền ô nhập, So giá bỏ thẻ tím…).

## Luật cứng
1. Màu chỉ lấy từ token. Không viết mã màu rời (`#xxxxxx`, `rgb(`) trong màn. Bảng V32 có màu chưa có token thì đề xuất thêm token và hỏi trước.
2. `v32.css` là CSS của canvas. Dùng để đối chiếu cỡ chữ, bo góc, màu. Không import vào app hay web.
3. Tiền, ngày, giờ đi qua `packages/core/src/format.ts` (`formatVnd`, `formatVndRange`, `formatDiscount`, `formatDate`, `formatTime`…). Không tự ghép "đ", không `toLocaleString`. Dấu giảm là U+2212 (`MINUS`).
4. Tên thương hiệu, màu hãng, hotline, phí chỉ lấy từ `packages/core/src/brand.ts`.
5. Tiếp cận:
   - `Pressable` phải có `accessibilityRole`; web dùng `<button>` hoặc `<a href>` thật.
   - Nút chỉ có icon phải có `accessibilityLabel` (web: `aria-label`).
   - Vùng chạm ≥ 44 (`HIT` trong tokens, hoặc `hitSlop`).
   - Chữ tương phản ≥ 4.5:1. Không đặt chữ trắng trên vàng Be. Không lồng nút trong nút.
6. Mỗi màn tối đa 1 nút tím đặc: hành động chính, đặt ở vùng ngón cái. Nút khác dùng kiểu phụ (RECIPE32, mục "Nút").
7. Giữ các quyết định trong RECIPE32 và DECISIONS.md. Không làm các mục RECIPE32 ghi là hoãn. Không thêm nội dung hay tính năng mới.
8. Giao diện tiếng Việt có dấu. Font app Be Vietnam Pro, web Inter. Không emoji, không viết hoa toàn bộ nhãn.
9. Web phải chạy trong trình duyệt của Zalo và Facebook. Không dùng API trình duyệt mới chưa phổ biến. Chép vào clipboard phải có dự phòng, xem mẫu `apps/web/src/app/moi/[ma]/_components/InviteCode.tsx`.
10. Lệch bảng V32 hoặc lệch spec thì dừng lại hỏi. Thêm thư viện cũng phải hỏi; khi được duyệt thì cài bằng `cd apps/mobile && EXPO_OFFLINE=1 npx expo install <gói>`.

## Các bước
1. Xác định bảng V32 trên canvas "Frego – app voucher đặt xe công nghệ", trang "UI v3.2 · bản chốt để code", và route tương ứng trong `apps/mobile/src/app/` hoặc `apps/web/src/app/`.
2. Đọc màn hiện có và thành phần dùng chung. Liệt kê chỗ cần đổi: chữ, nút, trạng thái chọn, chip, cuống vé, icon, trạng thái tải, trống, lỗi.
3. Sửa đúng chỗ đó, không refactor chỗ khác.
4. Grep trong file đã sửa:
   - `rg -n "#[0-9A-Fa-f]{3,8}\b|rgba?\(" <file>`: phải rỗng.
   - `rg -n "toLocaleString|'đ'|\"đ\"" <file>`: phải rỗng (tiền phải đi qua format.ts).
   - `rg -n "<Pressable" -A4 <file>`: mỗi chỗ phải có `accessibilityRole`.
   - `rg -n "navigator\.clipboard" apps/web/src`: mỗi chỗ phải có nhánh dự phòng.
5. Chạy `npx -y pnpm@10.28.0 test`, `npx -y pnpm@10.28.0 typecheck`, `npx -y pnpm@10.28.0 lint`. Ghi kết quả.
6. So ảnh với bảng V32 trên canvas:
   - App: 390×844, thêm 320×568 để xem tràn. Chạy bằng cấu hình `mobile-web` (cổng 8081) trong `.claude/launch.json`.
   - Web: 1440 và 390. Chạy bằng cấu hình `web` (cổng 3000).
   - Sửa tới khi không còn chồng chữ, cắt chữ, tràn ngang hay lỗi console.
   - Cách xuất ảnh bảng từ canvas: chưa kiểm. Không xuất được thì so bằng mắt trên canvas và ghi rõ trong báo cáo.
   - Bản web của app không thay được máy thật. Phần native (bàn phím, vùng an toàn, cử chỉ) ghi "chưa kiểm" nếu chưa thử trên máy.
7. Báo cáo theo khuôn bên dưới.

## check31.py (chỉ cho canvas)
- Chỉ dùng cho file canvas `.dc.html`, không dùng cho code app hay web.
- Chạy bằng `python -I docs/design/v32/check31.py <file.dc.html>`. Máy có `python` 3.9.0; `python3` chỉ là stub của Microsoft Store.
- Đọc mã ngày 2026-12-05: script cần file `screens.json` nằm cạnh nó, nhưng `docs/design/v32/` chưa có file này. Chạy tại chỗ có thể lỗi. Chưa chạy thử.

## Khuôn báo cáo
~~~
## Rà V32: <tên màn> (<route>)
### Lỗi phải sửa
1. [dòng 12] mã màu rời `#3D3BD4` → `colors.primary`
2. [dòng 40] nút icon thiếu `accessibilityLabel`
### Cảnh báo
- Có 2 nút tím đặc; RECIPE32 chỉ cho 1
### Đạt
- Token, format.ts, vùng chạm 44, ảnh 390×844 khớp bảng V32
### Chưa kiểm
- Máy iOS thật; trình duyệt Zalo thật
~~~
