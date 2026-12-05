# Bổ sung canvas: nối app v3.2 với cổng doanh nghiệp (DN) và quản trị (QT)

Viết 05/12/2026. Chủ sản phẩm đã chọn "Chỉ canvas trước": vẽ bổ sung các màn DN, QT và sửa canvas app cho khớp. KHÔNG sửa code trong `G:/Dev/Frego`.

Mã lỗ hổng G01–G24 lấy từ báo cáo `G:/Dev/Frego/docs/ra-soat-v32-admin-dn.md`. Mỗi việc dưới đây đều ghi mã G tương ứng; đọc mục đó trong báo cáo để biết dẫn chứng.

## Quyết định đã chốt (05/12/2026)
- **Mốc tính phí**: tính khi người dùng mở app hãng kèm mã. Trên web, "mã được dùng" nghĩa là "người dùng đã mở app hãng kèm mã". Ví bị trừ lúc 00:05 hôm sau, một lần cho cả ngày. Hãng báo không có chuyến thì hoàn tiền.
- **Hạn mã**: mã quán đã tặng hết hạn cùng ngày kết thúc chiến dịch. Không có ô hạn riêng.
- **Ưu đãi tại quầy: có mã quầy thật.**
  - Quán tạo ưu đãi kèm banner quảng cáo, gồm tiêu đề ưu đãi, giờ áp dụng và điều kiện ("đi xe tới quán với mã của quán").
  - Mỗi khách nhận một mã quầy riêng, dạng tiền tố quán + 3 ký tự, ví dụ `MAY-2T1`. Mã dùng một lần và hết hạn cuối ngày.
  - Nhân viên quầy nhập mã khách đưa vào ô "Xác nhận mã tại quầy" trên cổng DN, thấy "Hợp lệ" kèm tên ưu đãi rồi bấm "Đã dùng".
  - DN chỉ thấy mã và ưu đãi, KHÔNG thấy tên hay số điện thoại khách.
  - Quản trị duyệt ưu đãi cùng banner.
- Câu nào đang chờ chủ sản phẩm (G04 stats, G08 khách quen, G23 xóa dữ liệu, G24 rủ bạn, G19 email thật, trang địa điểm QT) thì KHÔNG vẽ.

## Dữ liệu mẫu chung (giữ khớp giữa mọi màn)
- Mốc thời gian:
  - Web giữ đúng mốc đang có: "Tháng 11/2026, tính đến hết 22/11". Không đổi số liệu cũ đã có trên màn.
  - App v3.2 lấy mốc 05/12/2026.
- Quán: **Cà phê Mây**, 46 Lê Thánh Tôn, Bến Thành, Quận 1, gần Chợ Bến Thành. Mã nạp ví `CPM1024`. Ngành Cà phê, nên loại địa điểm trên bản đồ là "Cà phê".
  - Chủ: `chu@caphemay.vn`. Kế toán: `ketoan@caphemay.vn`.
  - Số dư ví 1.180.000đ, đủ khoảng 3 ngày.
- Chiến dịch tháng 12 đang tạo ở DN 3:
  - Grab ô tô 4 chỗ, −20.000đ, vùng 500 m;
  - 01/12–31/12/2026, ngân sách 5.000.000đ, tối đa 30 mã mỗi ngày;
  - **khung giờ riêng 13:00–19:00, mọi ngày trong tuần**, khớp với app "Tặng 13:00–19:00".
  - Mã tặng có HSD **31/12/2026**.
- Số liệu mới tháng 11, tính đến 22/11, chỉ là số tổng:
  - check-in có ảnh: **46**;
  - người thích quán: **128** (app ghi "Bạn và 127 người khác thích");
  - lượt xem banner: **2.140**;
  - mã quầy đã phát: **96**; mã quầy đã dùng tại quầy: **58**.
- Ưu đãi tại quầy: **"Cà phê sữa đá mua 2 tặng 1"**, áp dụng 13:00–19:00 hằng ngày, chỉ khi đi xe tới quán với mã của quán. Mã mẫu `MAY-2T1`.
- Quà chào mừng FREGO20: đã phát **42 / 50 suất**, còn 8.
- Mã công khai đang chờ kiểm tra: `GRABXMAS`, Giảm 25.000đ GrabCar từ 120.000đ, nguồn grab.com. Mẫu này đã có trong QT 3.
- Ưu đãi chung của hãng: Green SM giảm 25% đến 28/02/2027. Cái này đang ghi cứng trong `catalog.ts`; vẽ để QT quản lý được.

## Quy ước vẽ web (đọc `WebNenTang.dc.html`, chép kiểu từ màn cùng nhóm)
- Phong cách Notion.
  - Chữ Inter, chữ chính #37352F, chữ phụ #73726E, link #0B6BCB.
  - Khung 1440×900: `WebSidebar` rộng 240, `WebTopbar`, `main` cuộn được.
  - Màu tím Frego chỉ dùng ở logo.
- Dùng thành phần có sẵn qua `<dc-import name="…">`: WebButton, WebInput, WebStatus, WebCallout, WebTable, WebTabs, WebSegmented, WebToggle, WebStatCard, WebBarChart, WebCheck. Mở file thành phần để xem prop. Không viết thành phần mới.
- Định dạng `.dc.html` giống các file hiện có:
  - `<x-dc><helmet>…</helmet>markup</x-dc>`;
  - holes `{{ a.b }}`, `<sc-if value=…>`, `<sc-for list=… as=…>`;
  - `class Component extends DCLogic { renderVals(){…} }`, đổi state bằng `this.setState`.
- Phần mới quan trọng phải nằm trong 900 px đầu, tức nhìn thấy trên canvas khi chưa cuộn. Nếu chật thì gọn lại phần cũ, không bỏ nội dung. Phần phụ có thể ở dưới, cuộn tới được.
- Thao tác mới phải bấm được trên canvas, đổi state cho thấy kết quả (ví dụ "Cho hiện" thì dòng chuyển sang "Đang hiện").
- Viết tiếng Việt có dấu, câu ngắn, đúng như người dùng nói.
  - Tiền: "21.000đ", giảm "−20.000đ" (dấu U+2212). Ngày: dd/mm/yyyy.
  - Không dùng chữ "AI", "thông minh", "tối ưu".
- Tiếp cận:
  - nút thật (`<button>`), nút chỉ có icon phải có `aria-label`;
  - vùng chạm ≥ 44 px với nút chính trong bảng;
  - tương phản chữ 4.5:1.
- Riêng tư: DN chỉ thấy số tổng, không thấy người nhận mã. Khu vực khách gộp theo quận.

## Quy ước app v3.2
Đọc `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/GUIDE.md` và `.../uirev/RECIPE32.md`. Mỗi file app sửa xong phải qua `python -I C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/check31.py <file>` với kết quả OK.

## Đường dẫn và cách kiểm tra
- PROJ = `C:/Users/CHINHKTS/AppData/Local/Temp/claude/d45e282bb7d8989b/4e540680-191a-4e82-8ad9-bbd1eab68a34/scratchpad/v3/project`. Mọi file `.dc.html` nằm ở đây. Chỉ sửa file trong PROJ được giao.
- Chụp web: trong thư mục `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/uirev` chạy `node work/shot_web.mjs <thư mục ảnh> 1440 900 <TênFile không đuôi>`. Ảnh ra là `<TênFile>.png`.
- Chụp app: `node work/shot_wait.mjs <thư mục ảnh> 390 844 <TênFile>[@cuộn px]`.
- Máy chậm, mỗi lần chụp mất 20–60 giây. Chụp nhiều màn trong một lệnh. Đặt timeout ≥ 240 giây.
- Thư mục ảnh: `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/audit/shots/<tên agent>`.
- Đọc ảnh chụp và sửa tới khi sạch: không chữ tràn, không đè, không chữ cắt cụt vô nghĩa.
- Muốn xem state khác: tạm đổi giá trị mặc định của state, chụp, rồi trả lại như cũ.
- Không đăng lên canvas. Không sửa file ngoài phần được giao.
