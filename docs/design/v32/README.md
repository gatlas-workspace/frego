# Tài liệu thiết kế v3.2

Ngày 05/12/2026 chép từ thư mục tạm của phiên thiết kế vào đây. Bản gốc của thiết kế là canvas "Frego – app voucher đặt xe công nghệ", trang "UI v3.2 · bản chốt để code".

## Các file
- `v32.css`: lớp CSS dùng chung của các bảng V32, gồm chữ, nút, thẻ, chip và vé. Khi code app thì đối chiếu với file này.
- `RECIPE32.md`: công thức dựng màn v3.2, gồm quy tắc cuống vé.
- `GUIDE.md`, `GUIDE5.md`: hướng dẫn chung khi vẽ màn.
- `DECISIONS.md`: các quyết định thiết kế đã chốt.
- `check31.py`: script kiểm tra một file `.dc.html`.
- Đặc tả các luồng:
  - `FLOW5J.md`: rủ bạn, 5j.
  - `FLOW5J_LICH.md`: lịch hẹn, 4j.
  - `FLOW_WEB.md`: nối app với cổng doanh nghiệp và quản trị.

## Bản chép canvas (`canvas/`)
- Ngày 06/12/2026 chép từ canvas bản `1796492303-24af` (cập nhật lần 2 cùng ngày) (artifact `cba6a887-3a11-4aa3-94fe-bee8b4119850`): 105 bảng của 3 trang "UI v3.2 · bản chốt để code", "Web quản lý", "Landing page"; ảnh mà bảng dùng nằm trong `canvas/_blob/` (41 file).
- `canvas/canvas.json`: vị trí, kích thước, tên từng bảng và trang chứa bảng (chỉ 3 trang trên).
- Bảng là mã nguồn `.dc.html`: tham chiếu `./support.js` của trình xem canvas nên mở file trực tiếp sẽ thiếu phần tương tác. Dùng để đọc chữ, số liệu, lớp CSS, cấu trúc; muốn xem hình thì mở canvas gốc.
- Canvas gốc đổi thì chép lại cả thư mục và ghi ngày, phiên bản ở đây.
