# Tài sản 3D và công cụ tô màu xe

Ngày 05/12/2026 chép từ thư mục tạm của phiên thiết kế vào đây, để không bị mất. Chưa có code nào dùng tới; registry và script xuất ảnh cho app làm ở giai đoạn M2 trong `docs/plan.md`.

## Thư mục
- `thiings/`: ảnh 3D tải từ Thiings, đều là bản free 320px.
  - `dl/`: 25 vật cho UI, ví dụ `t-cafe`, `t-gift`, `t-coin`.
  - `dl2/`: 33 loại địa điểm cho Khám phá, ví dụ `p-mall`, `p-park`. Loại địa điểm nào dùng ảnh nào thì xem `places.json` và `map.txt`.
  - `ids.json`, `veh_ids.json`, `places.json`: id ảnh trên canvas. `veh_ids.H.json` là id bản H cũ.
- `vehicles/`: 12 xe đã tô màu hãng, bản **K** là bản chốt (xem `docs/progress.md`, mục tô màu xe).
  - Có 3 loại xe: xe máy, ô tô 4 chỗ, 7 chỗ.
  - Có 4 màu: Grab, Be, Green SM, và `other` là tím Frego.
  - App dùng thẳng 12 PNG này, không tô màu lúc chạy.
- `tint/`: công cụ tô màu.
  - `_tint2.html`: bản K đang dùng. Ảnh gốc nằm ở `tint/_blob/`.
  - `_edge.js`: tách viền đèn.
  - `_export.js`: xuất tấm so sánh.
  - `recv.py`: máy nhận ảnh ở cổng 8767.
  - `judges.txt`: ghi chép các vòng chấm điểm.

## Chạy lại khi đổi màu hãng
1. Phục vụ thư mục `tint/` bằng một máy chủ tĩnh, ví dụ `python -m http.server`.
2. Mở `_tint2.html`. Ảnh gốc được đọc qua đường `/_blob/<id>`.
3. Màu hãng phải lấy từ `packages/core/src/brand.ts`.

## Giấy phép
Ảnh Thiings đang là bản free. **Phải mua gói Indie trước khi phát hành lên store hoặc gửi bản OTA tới người dùng thật.** Xem `LICENSES.md`.
