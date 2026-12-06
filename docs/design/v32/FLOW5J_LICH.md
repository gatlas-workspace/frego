# Bổ sung luồng 5j: tự thêm vào lịch + màn "Lịch hẹn và nhắc" trong Tài khoản

Viết 05/12/2026. Chủ sản phẩm góp ý trên nút "Thêm vào lịch" ở 5j5:

> "tự động thêm vào lịch nếu đồng ý. và phần này nên thêm vào Tài khoản, ngoài ra ở đây nên setup thêm lịch để Thông báo cho user"

Hiểu thành 3 việc:
1. Khi nhận lời (5j5) hoặc khi tạo hẹn (5j3), hẹn TỰ vào lịch điện thoại. Bỏ nút "Thêm vào lịch", thay bằng dòng trạng thái "Đã tự thêm vào lịch".
2. Phần cài đặt lịch nằm trong Tài khoản: thêm 1 hàng ở `V32-TaiKhoan` dẫn tới màn mới `V32-LichHen` (4j).
3. Màn 4j cho người dùng đặt lịch nhắc, tức các mốc thông báo trước giờ hẹn.

Đọc trước:
- `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/uirev/FLOW5J.md`: ràng buộc chung, dữ liệu mẫu, đường dẫn PROJ, cách kiểm tra.
- GUIDE.md, RECIPE32.md.
- Màn mẫu `V32-CaiDatThongBao.dc.html`: dùng cho công tắc, nhóm cài đặt, thẻ đầu có vật 3D, link xanh dưới nhóm. Chép kiểu công tắc y hệt (role="switch" + aria-checked).

Dữ liệu: người dùng là **Minh Anh**. Hẹn sắp tới: **Cà phê Mây · Thứ Bảy, 05/12/2026 · 15:00**, đi cùng Lan N. (sẽ đi) và Hà P. (chưa trả lời). Mặc định nhắc trước 30 phút, tức lúc **14:30**, và trước 1 ngày. Lịch mặc định là "Lịch trên điện thoại".

## A. Màn mới `V32-LichHen.dc.html` · 4j · Lịch hẹn và nhắc (mở từ Tài khoản)
Màn con nền #F4F5FA, cùng khung với `V32-CaiDatThongBao`: nút quay lại tròn về `V32-TaiKhoan.dc.html`, tiêu đề t-screen "Lịch hẹn và nhắc". Có thể cuộn trong `main`. Không có thanh điều hướng, giống 4f.
1. Đoạn dẫn t-sub: "Hẹn rủ bạn bè tự vào lịch của bạn. Frego nhắc theo các mốc bạn chọn."
2. Mục t-sec "Hẹn sắp tới": thẻ `.e1`, cả thẻ là link tới `V32-RuBanDaGui.dc.html`, có class `row-press`.
   - Vật cafe 40 trong ô #FFF0E5.
   - t-card "Cà phê Mây · 15:00".
   - t-sub "Thứ Bảy, 05/12/2026 · với Lan N., Hà P.".
   - chip c-good "Đã thêm vào lịch" có icon nét lịch 16, và chevron.
3. Mục t-sec "Lịch": thẻ nhóm.
   - Công tắc "Tự thêm vào lịch" (bật). t-sub: "Khi bạn tạo hẹn hoặc nhận lời. Hủy hẹn hay báo bận thì tự xóa khỏi lịch."
   - Hàng "Lưu vào": bên phải là t-meta "Lịch trên điện thoại" và chevron. Đây là button; tấm chọn lịch chưa vẽ, nên chỉ đổi state xoay vòng giữa "Lịch trên điện thoại" và "Lịch Google" để minh hoạ.
   - Hàng "Quyền truy cập Lịch": chip c-good "Đã cho phép". Link tới `V32-QuyenDuLieu.dc.html`.
   - Khi công tắc tắt, 2 hàng dưới mờ đi bằng màu chữ #62677E (không dùng opacity cho chữ) và có aria-disabled.
4. Mục t-sec "Nhắc tôi trước giờ hẹn": đây là lịch thông báo.
   - Hàng `.fchip` chọn nhiều (aria-pressed): "15 phút", "30 phút" (bật), "1 giờ", "2 giờ", "1 ngày" (bật). Hàng chip được phép xuống dòng (flex-wrap), mỗi chip có vùng chạm 44.
   - t-sub động theo lựa chọn: "Với hẹn 15:00 Thứ Bảy: nhắc lúc 15:00 Thứ Sáu và 14:30." Câu này viết đúng theo các mốc đang chọn; nếu không chọn mốc nào thì ghi "Bạn sẽ không được nhắc trước giờ hẹn."
5. Mục t-sec "Thông báo về hẹn": thẻ nhóm 3 công tắc, đều bật.
   - "Khi bạn bè trả lời" · t-sub "Ai nhận lời, ai báo bận."
   - "Khi hẹn đổi giờ hoặc bị hủy".
   - "Nhắc đặt xe trước giờ đi" · t-sub "Trước giờ hẹn 30 phút, kèm mã quán đang tặng nếu có."
6. Mục t-sec "Giờ yên lặng": thẻ 1 công tắc "Không nhắc từ 22:00 đến 07:00" (bật). t-sub "Tin nhắc trong giờ này sẽ gửi lúc 07:00."
7. Dòng riêng tư t-sub có icon khóa 16: "Frego chỉ ghi vào lịch nơi, giờ và người đi cùng. Frego không đọc các sự kiện khác trong lịch của bạn."
8. Link xanh cuối: "Các loại thông báo khác ở Cài đặt thông báo ›", tới `V32-CaiDatThongBao.dc.html`.

Tối đa 1 `.btn` tím đặc; màn này không cần nút chính nào. Vật 3D duy nhất là cafe 40 trong thẻ hẹn. Không thêm thẻ đầu có vật 3D lớn.

## B. Sửa `V32-RuBanDongY.dc.html` (5j5)
- Bỏ nút "Thêm vào lịch".
- Hàng chứa nút đó giữ lại link "Đổi ý: báo bận", nhưng đặt trong một hàng trạng thái mới, đặt ngay dưới cặp nút Chỉ đường / Đặt xe:
  - thẻ `.e0` bo 16, padding 12–16;
  - trái: icon nét lịch 20 trong ô tròn 36 nền #DCFCE7, nét #166534;
  - giữa: t-card "Đã tự thêm vào lịch" và t-sub "Nhắc bạn lúc 14:30 và 15:00 Thứ Sáu";
  - phải: link t-meta "Đổi" (vùng chạm 44) tới `V32-LichHen.dc.html`, aria-label "Đổi lịch nhắc".
- "Đổi ý: báo bận" giữ nguyên chức năng, đặt dưới hàng trạng thái.
- Bỏ dòng "Frego sẽ nhắc bạn lúc 14:30. Tắt nhắc ở Cài đặt thông báo." vì hàng trạng thái đã nói. Giữ dòng riêng tư.
- State báo bận (baoBan): hàng trạng thái thành "Đã xóa khỏi lịch", icon nền #F1F2F8, không có link Đổi.
- Không được để nội dung tràn khỏi 844 khi chưa cuộn. Nếu chật thì giảm khoảng cách, không bỏ nội dung.

## C. Sửa `V32-RuBanDaGui.dc.html` (5j3)
Dưới dòng địa chỉ ở phần đầu, thêm 1 dòng t-sub màu #166534 có icon nét lịch 16: "Đã thêm vào lịch · nhắc lúc 14:30". Cả dòng là link tới `V32-LichHen.dc.html`, vùng chạm 44 nhưng nhìn gọn. Ngoài ra không đổi gì.

## D. Sửa `V32-TaiKhoan.dc.html` (4a)
- Trong thẻ danh sách cài đặt, thêm hàng mới NGAY SAU "Cài đặt thông báo", cùng kiểu các hàng khác:
  - icon nét lịch 20 trong ô như các hàng khác;
  - t-card "Lịch hẹn và nhắc";
  - t-sub "Tự thêm vào lịch · nhắc trước 30 phút";
  - chevron; href `V32-LichHen.dc.html`.
- Nếu các hàng sinh từ mảng trong renderVals thì thêm phần tử vào mảng.
- Không đổi gì khác.

## Kiểm tra
Mỗi file phải qua check31 OK. Chụp bằng `node work/shot_wait.mjs <dir> 390 844 <Tên>[@cuộn]` (chạy trong thư mục uirev). Đọc ảnh, sửa tới khi sạch. Chỉ sửa đúng các file được giao. Không đăng lên canvas.
