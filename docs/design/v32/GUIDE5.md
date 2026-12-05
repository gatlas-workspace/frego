# Bổ sung cho nhóm 5 · Khám phá (04/12/2026) — đọc SAU GUIDE.md; chỗ nào khác GUIDE.md thì theo file này

Chủ dự án yêu cầu chuyển cả nhóm 5 (Khám phá, 12 màn) và bảng Thanh điều hướng sang v3.1. Dòng "Ngoài phạm vi v3.1: thanh 5 tab và Khám phá" trong plan.md mục 7 KHÔNG còn áp dụng.

## Nguồn
- Màn V3: `V3-KhamPha*.dc.html`, `V3-ThanhDieuHuong.dc.html` trong thư mục dự án. Ghi chú thiết kế Khám phá bản 2 (đã duyệt, giữ cơ chế): nút tròn tím nổi giữa thanh điều hướng mang logo Frego, mở bản đồ; lớp ô lục giác ~150 m phủ tím mờ, ô đã đi thì trong, nút lục giác bật/tắt; vòng 1 km; bảng "Quanh đây" (Đề xuất/Gần đây/Hay đến); thả tim lưu địa điểm; "Đã đến N lần"; người thích (tên che); quán đang tặng mã là viên thuốc có số tiền; nút chính mọi nơi "Đặt xe tới đây"; không bảng xếp hạng.
- Phụ lục chuyển động Khám phá: G:/Dev/Frego/docs/plan.md dòng ~373–453 (mục "Khám phá").
- Màn v3.1 tham chiếu: `V31-BanDoChuyen.dc.html` (bản đồ + ghim quán v3.1), `V31-ChonTrenBanDo.dc.html` (ghim cuống vé `.bd-pin`, KHÔNG dùng CSS mask — mask từng làm mất ghim), `V31-GioiThieu.dc.html` (tấm trượt + nút Đóng), `V31-ViVoucher.dc.html`, `V31-ThanhPhan.dc.html`. Sau khi `V31-KhamPha.dc.html` xong, MỌI màn KhamPha* khác phải theo đúng nó (bản đồ, thanh trên, nav, tấm Quanh đây, ghim).

## Bản đồ SVG lớn — KHÔNG gõ lại
Các file KhamPha* ~100 KB vì khối SVG bản đồ (lưới lục giác ~350 polygon, tên đường). Giữ NGUYÊN khối bản đồ: viết một script Python nhỏ (chạy `python -I`) đọc V3, cắt khối `<svg>` bản đồ, rồi ghép vào markup v3.1 mới. Chỉ được đổi màu trong bản đồ sang token có sẵn nếu cần (nền bản đồ `#EEF1F4`, chữ tên đường `#62677E` cho đủ tương phản). Lưu script ở scratchpad `khampha/k5/` (tạo thư mục nếu chưa có), không để trong thư mục dự án.

## Ghim trên bản đồ Khám phá
- Quán đang tặng mã: viên thuốc trắng nổi có số tiền ("−20.000đ", chữ `#9A3412` trên `#FFF0E5` hoặc chữ tím trên trắng) + vật 3D danh mục cỡ 24–28 bên trái trong viên (được phép cỡ nhỏ này riêng cho viên thuốc trên bản đồ). Ghim ĐANG CHỌN = ghim cuống vé (`.bd-pin` như V31-ChonTrenBanDo, 64×60, vật 3D cỡ 40), không mask.
- Địa điểm thường (không tặng mã): chấm/ghim nét nhỏ như V3, đổi màu token.
- Vị trí của bạn: chấm tím `#3D3BD4` viền trắng, không nhấp nháy lặp.

## Thanh điều hướng 5 tab
- Dùng `nav_vi_active.html` (link Khám phá giờ là `V31-KhamPha.dc.html`). Ở màn Khám phá: nút tròn giữa là tab đang chọn (`aria-current="page"` trên link Khám phá), các tab khác kiểu thường. Icon nét giữ nguyên.
- `V31-ThanhDieuHuong.dc.html` giữ `$preview` 390×330 như V3 (bảng trạng thái thanh), restyle theo v3.1 nhưng giữ đủ các trạng thái V3 hiển thị.

## Link
- Mọi link V3-KhamPha* → V31-KhamPha* (đều có trong `screens.json` → `all_v31_files`). Link V3-X khác → V31-X nếu có (GUIDE.md).

## Giá
- Giá xe hiện số trung bình có dấu ~ ("~7.000đ"), không hiện khoảng (quyết định 17 trong DECISIONS.md). Mức giảm vẫn "−20.000đ".
