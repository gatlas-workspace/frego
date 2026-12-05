# Luồng 5j · Rủ bạn bè cùng đến một địa điểm (v3.2, màn mới)

Viết 05/12/2026. Chủ sản phẩm vừa thêm nút "Bạn bè" (vật 3D Thiings "Buddy") ở góc dưới trái bản đồ 5h (`V32-KhamPhaLuotDung.dc.html`) và yêu cầu: "vẽ luồng mời bạn bè đến cùng 1 địa điểm". Đây là tính năng MỚI, nên được thêm nội dung mới. Nhưng không bịa thêm cơ chế kinh doanh: không thưởng nhóm, không điểm thưởng khi rủ bạn, không mã giảm riêng cho nhóm.

## Đọc trước (bắt buộc)
- `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/GUIDE.md`: định dạng `.dc.html`, kit, id vật 3D, màu, tiếp cận, cách xem trước. Thay "V31" bằng "V32" khi đọc.
- `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/uirev/RECIPE32.md`: lớp chữ, nút, chọn, chip, thẻ vé của v3.2, và các quyết định chủ sản phẩm.
- `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/DECISIONS.md`: 28 quyết định đã chốt.
- Màn mẫu v3.2, ở thư mục dự án PROJ = `C:/Users/CHINHKTS/AppData/Local/Temp/claude/d45e282bb7d8989b/4e540680-191a-4e82-8ad9-bbd1eab68a34/scratchpad/v3/project`. Mở ra xem markup:
  - `V32-KhamPhaQuan.dc.html`: tấm trượt trên bản đồ, đầu tấm (vật 3D 56 + tên + địa chỉ), chip, thẻ vé "Đặt xe tới quán", cặp nút Chỉ đường / Đặt xe cao 56. Chép đúng href của 2 nút này.
  - `V32-KhamPhaNguoiThich.dc.html`: màn con có nút quay lại tròn, tiêu đề t-screen, danh sách người có avatar chữ cái đầu (nền #ECEBFF, chữ #3D3BD4), dòng riêng tư.
  - `V32-KhamPhaLuotDung.dc.html`: bản đồ 5h có nút Bạn bè (class `kp-friend`).
  - `V32-ViVoucher.dc.html`: thẻ vé `.tk`, chip lọc `.fchip`.
  - `V32-ThongBao.dc.html`: hàng thông báo.
- Chép NGUYÊN VĂN khối `<helmet>` (CSS chung v3.1 + v32.css) từ `V32-KhamPhaNguoiThich.dc.html`. CSS riêng màn đặt cuối `<style>`, class có tiền tố `rb-`.

## Ràng buộc chung
- Khung 390×844, `<html lang="vi">`, `<script src="./support.js"></script>`. Tiêu đề: `<title>Frego v3.2 đề xuất – 5jX · …</title>`.
- Theo RECIPE32: chữ t-*, giá p-* có `<span class="dd">đ</span>`, mỗi màn tối đa 1 nút tím đặc `.btn`, nút phụ `.btn.btn-2` hoặc `.btn-o`, chọn `.sel-on/.sel-off`, chip lọc hoặc viên `.fchip` có aria-pressed / aria-checked.
- Vật 3D (class `o3`, `alt=""`, không bấm được): cỡ 40 ở hàng, 56 ở thẻ, 112 cho hình chính (tối đa 1 hình chính mỗi màn). Vật 3D mới cho luồng này (đã tải lên canvas):
  - buddy (2 người đập tay): `/_blob/36b5cd8068a7f743422ff9c40d42b5d6`
  - invite (phong bì thư mời): `/_blob/3a27cd979e82f4604eea0a5614e947bd`
  - popper (pháo giấy): `/_blob/2499340bfb42e695e022f49cf4a3c271`
  - group (nhóm 3 người): `/_blob/f0fffc013259f6381e22f87af3419ab0`
  - wave (bàn tay vẫy): `/_blob/ced72f0d2549b882c0a55bb0b9cddd48`
  - Vật cũ: cafe `a4a9b117c8926086b61e219e7fddf6e2`, pho `9e6541cd941c4193d80da09b92b7febd`, tea `b191b6f2d17c32beb4adcf83ccb30ce1`, books `acbe7bae422cd1db496865562bcfbc2f`, công viên `d37977d9de03763729fe1293eaca312c`. Xe Grab ô tô `505f0769abaa69cc7be713ec6f0c5cde` (fit `translateY(4.9%) scale(1.12)`), logo Grab `ab80fec63726111eceb73d887e9d77d3`.
- Icon thao tác (quay lại, tìm, chép, chia sẻ, mũi tên) là icon nét SVG 16/20/24, nét 2, đầu tròn.
- Tấm trượt (chỉ ở 5j1): theo góp ý chủ sản phẩm ngày 04/12/2026, KHÔNG có nút X hay nút "Đóng". Đóng tấm bằng tay nắm 36×4 trên đầu (đặt trong `<button aria-label="Kéo xuống để đóng">` cao 44) hoặc bấm nền tối phía sau (nền tối là `<a href="V32-KhamPhaLuotDung.dc.html" aria-label="Đóng, về bản đồ">`).
- Riêng tư: chủ sản phẩm đã bỏ tính năng "Lượt dừng" vì gây cảm giác bị theo dõi. Luồng này KHÔNG chia sẻ vị trí trực tiếp, không "đang ở đâu", không "còn cách bao xa" của bạn bè. Bạn bè chỉ thấy câu trả lời Đi / Bận. Mỗi màn có một dòng t-sub nói rõ điều này (chữ ở mục từng màn).
- Tiền "−20.000đ" (U+2212), ngày "Thứ Bảy, 05/12/2026", giờ "15:00". Tiếng Việt có dấu, không emoji, không viết hoa toàn bộ.
- Tiếp cận: nút thật, vùng chạm ≥ 44, nhãn cho nút chỉ có icon, tương phản ≥ 4.5:1, không lồng nút trong link.
- Không có thanh điều hướng 5 tab ở các màn con 5j2–5j5 (giống 5i). Riêng 5j1 là tấm trên bản đồ: giữ nguyên thanh điều hướng của 5h phía sau nền tối.
- Link giữa các màn: dùng đúng tên file bên dưới. Mọi link phải trỏ tới file có thật (check31 kiểm). Link ra ngoài (Google Maps, Zalo, Messenger) dùng `https://…`, `target="_blank" rel="noopener"`.

## Dữ liệu mẫu dùng chung (giữ y hệt ở mọi màn)
- Người rủ: **Minh Anh** (người dùng hiện tại ở 5j1–5j3). Avatar chữ "M".
- Bạn trên Frego, lấy từ danh bạ: **Lan N.** (L), **Hà P.** (H), **Quốc V.** (Q), **Thảo D.** (T), **Tuấn K.** (T).
- Nơi được chọn: **Cà phê Mây**, Cà phê · 46 Lê Thánh Tôn, Bến Thành, Quận 1 · cách 350 m · Đang mở · đến 22:00 · vật 3D cafe.
- Quán đang tặng: thẻ vé "Đặt xe tới quán" **−20.000đ**, Grab ô tô, "Khi điểm đến trong 500 m quanh quán", "Đang tặng, đến 19:00", HSD 31/12/2026. Chép markup thẻ vé đầu tiên ở `V32-KhamPhaQuan.dc.html`, kể cả ô xe Grab ô tô có logo.
- Giờ hẹn: **Thứ Bảy, 05/12/2026 · 15:00**.
- Lời nhắn mẫu: "Cà phê chiều nay nhé? Mình đặt bàn tầng 2."
- Người được mời: Lan N. và Hà P. Ở 5j3: Lan N. "Sẽ đi" (chip c-good), Hà P. "Chưa trả lời" (chip c-neu).
- Người nhận ở 5j4–5j5 là **Lan N.** Minh Anh rủ Lan.
- Liên kết mời: `frego.vn/r/7KQ2M`.

## Các màn (6 file mới + 5h đã có nút)

### 5j1 · `V32-RuBanChonNoi.dc.html` · Rủ bạn: chọn nơi
- Nền là bản đồ 5h: chép nguyên `V32-KhamPhaLuotDung.dc.html`, giữ bản đồ và thanh điều hướng, bỏ lớp tương tác thừa (thẻ "Trong vòng 1 km", các nút trên bản đồ có thể giữ dưới nền tối). Phủ nền tối `rgba(20,21,43,.32)`, rồi tấm trượt trắng bo 28 cao khoảng 600px.
- Trong tấm:
  - tay nắm (button);
  - dòng đầu: vật 3D buddy 40 trong ô nền #ECEBFF bo 12; tiêu đề t-screen "Rủ bạn cùng đến"; t-sub "Bước 1/2 · Chọn nơi muốn đi";
  - ô tìm `<input type="search">` cao 48 bo 16, placeholder "Tìm quán, địa điểm", chữ 16px, có `<label>` ẩn cho trình đọc màn hình;
  - mục t-sec "Gần bạn · đang tặng mã": 3 hàng chọn được (radio, `role="radio"` + `aria-checked`, `.sel-on/.sel-off`, hàng cao ≥ 64, vật 3D 40, tên t-card, t-sub "Cà phê · 350 m", chip deal "Grab ô tô −20.000đ"). Ba nơi: Cà phê Mây (đã chọn sẵn), Quán bún Ngõ Nhỏ (Ăn uống · 600 m · Grab xe máy −10.000đ), Tiệm trà Sen (Trà · 450 m · Be xe máy −10.000đ);
  - mục t-sec "Nơi bạn thích": 1 hàng Công viên 23/9 (Công viên · 400 m, không chip);
  - nút chính `.btn` dính đáy tấm, phía trên thanh điều hướng: "Tiếp: chọn bạn". Href `V32-RuBanChonBan.dc.html`. Nhãn đổi theo nơi đang chọn qua renderVals, ví dụ aria-label "Tiếp: chọn bạn đi Cà phê Mây".
- State: `this.state.pick` (mặc định 'may'); bấm hàng thì setState.

### 5j2 · `V32-RuBanChonBan.dc.html` · Rủ bạn: chọn bạn và giờ
- Màn con nền #F4F5FA:
  - nút quay lại tròn 44 về `V32-RuBanChonNoi.dc.html`;
  - tiêu đề t-screen "Rủ bạn đến Cà phê Mây", t-sub "Bước 2/2 · Chọn giờ và bạn bè".
- Thẻ nơi `.e1` gọn: vật cafe 40 trong ô #FFF0E5; tên; t-sub "46 Lê Thánh Tôn, Bến Thành"; link nhỏ t-meta "Đổi nơi" về 5j1.
- Mục t-sec "Giờ hẹn · Thứ Bảy, 05/12/2026": hàng `.fchip` (aria-pressed): "Bây giờ", "15:00" (đang chọn), "17:00", "19:00", "Giờ khác". Mỗi chip có vùng chạm 44.
- Mục t-sec "Bạn trên Frego":
  - t-sub "Từ danh bạ của bạn";
  - ô tìm "Tìm bạn";
  - thẻ danh sách 5 hàng: avatar chữ cái 40, tên t-card, ô chọn bên phải (`role="checkbox"` + `aria-checked`, ô 24 bo 8, khi chọn nền #3D3BD4 có dấu tick trắng, vùng chạm cả hàng). Lan N. và Hà P. chọn sẵn.
- Mục t-sec "Mời người chưa dùng Frego": 3 nút `.btn.btn-2 .btn-sm` ngang hàng "Zalo", "Messenger", "Chép liên kết", mỗi nút có icon nét 20.
  - "Chép liên kết" dùng clipboard. Nếu không chép được (trình duyệt Zalo/Facebook) thì hiện hộp chữ chọn sẵn `frego.vn/r/7KQ2M`, kèm t-sub "Nhấn giữ để chép". Vẽ trạng thái này bằng state `copyFail`; có nút demo bật được, hoặc bấm "Chép liên kết" là hiện luôn.
  - Zalo và Messenger chỉ là chia sẻ link (deep link https), không cần API đối tác.
- Ô "Lời nhắn (không bắt buộc)": `<textarea>` 2 dòng, chữ 16px, nhãn t-label #62677E, placeholder là lời nhắn mẫu.
- Dòng riêng tư t-sub: "Bạn bè chỉ thấy nơi, giờ hẹn và lời nhắn. Frego không chia sẻ vị trí của bạn."
- Đáy màn: nút `.btn` dính đáy (nền trắng mờ phía sau), "Gửi lời mời cho 2 bạn". Số bạn tính từ state. 0 bạn thì nút disabled với aria-disabled và chữ "Chọn ít nhất 1 bạn". Href `V32-RuBanDaGui.dc.html`.
- Nội dung dài thì cuộn trong `main`; nút đáy luôn thấy.

### 5j3 · `V32-RuBanDaGui.dc.html` · Đã gửi: ai đi, ai chưa trả lời
- Màn con:
  - nút quay lại tròn về `V32-KhamPhaLuotDung.dc.html`, aria-label "Về bản đồ";
  - nút chia sẻ tròn bên phải, aria-label "Chia sẻ liên kết mời", để mời thêm.
- Phần đầu căn giữa:
  - vật invite 112;
  - t-display hoặc t-tab "Đã rủ 2 bạn";
  - t-body "Cà phê Mây · Thứ Bảy, 05/12/2026 · 15:00";
  - t-sub "46 Lê Thánh Tôn, Bến Thành, Quận 1".
- Thẻ "Lời nhắn của bạn": trích lời nhắn mẫu, nền #ECEBFF bo 16, chữ #14152B.
- Mục t-sec "Bạn bè": danh sách avatar.
  - Lan N.: chip c-good "Sẽ đi".
  - Hà P.: chip c-neu "Chưa trả lời", kèm nút nhỏ `.btn-o .btn-sm` "Nhắc lại", vùng chạm 44.
  - Hàng cuối "Mời thêm bạn" (icon nét +), link về `V32-RuBanChonBan.dc.html`.
- Mục t-sec "Quán đang tặng bạn": thẻ vé "Đặt xe tới quán −20.000đ" (chép từ 5b).
- Cặp nút Chỉ đường / Đặt xe cao 56, href y hệt 5b.
- Link chữ màu #B42318 "Hủy hẹn" (button, vùng chạm 44).
- Dòng t-sub: "Bạn bè chỉ thấy bạn trả lời Đi hay Bận. Không ai thấy vị trí của nhau."
- State: `toast` khi bấm "Nhắc lại" → toast "Đã nhắc Hà P." hiện 240ms, tự ẩn sau 2,4 giây. Không vòng lặp.

### 5j4 · `V32-RuBanNhan.dc.html` · Lan nhận lời mời (từ thông báo)
- Màn con:
  - nút quay lại tròn về `V32-ThongBao.dc.html`, aria-label "Về Thông báo";
  - t-label #62677E "Lời mời từ bạn bè".
- Thẻ chính `.e1` bo 24:
  - hàng đầu: avatar M 48 + t-card "Minh Anh rủ bạn đi cà phê" + t-sub "Gửi lúc 10:12";
  - bong bóng lời nhắn, nền #F4F5FA bo 16, kiểu tin nhắn;
  - khối nơi: vật cafe 56 trong ô #FFF0E5, tên t-sec "Cà phê Mây", t-sub "46 Lê Thánh Tôn, Bến Thành · cách bạn 1,2 km". "Cách bạn" là khoảng cách của chính Lan, chỉ máy Lan thấy;
  - dòng giờ: icon nét đồng hồ 20 + t-body đậm "Thứ Bảy, 05/12/2026 · 15:00".
- Mục t-sec "Ai sẽ đi": hàng avatar chồng nhau, mỗi avatar 36, viền trắng 2px: M (người rủ), H. Kèm t-sub "Minh Anh · Hà P. chưa trả lời".
- Thẻ vé "Quán đang tặng bạn −20.000đ" (chép từ 5b).
- Đáy màn: 2 nút ngang cao 56.
  - "Bận": `.btn.btn-2` hoặc `.btn-o`, bấm thì hiện state đã từ chối (t-sub "Đã báo bận cho Minh Anh" + link "Đổi ý").
  - "Mình đi": `.btn` chính, href `V32-RuBanDongY.dc.html`.
- Dòng t-sub riêng tư: "Minh Anh chỉ thấy bạn trả lời Đi hay Bận. Frego không chia sẻ vị trí của bạn."

### 5j5 · `V32-RuBanDongY.dc.html` · Lan đã nhận lời
- Màn con:
  - nút quay lại tròn về `V32-RuBanNhan.dc.html`;
  - phần đầu căn giữa: vật popper 112 với hiệu ứng nảy 1 lần khi mở (0.92→1.06→1, 320ms, ease-out; có prefers-reduced-motion), không confetti, không lặp;
  - t-tab "Bạn sẽ đi cùng Minh Anh";
  - t-body "Cà phê Mây · Thứ Bảy, 05/12/2026 · 15:00".
- Thẻ "Đi tới quán" `.e1`:
  - t-sub "46 Lê Thánh Tôn, Bến Thành, Quận 1";
  - thẻ vé "Đặt xe tới quán −20.000đ" (chép từ 5b), t-sub "Mã gắn sẵn khi bạn đặt xe tới quán".
- Cặp nút Chỉ đường / Đặt xe cao 56, href y hệt 5b.
- Mục nhỏ:
  - nút `.btn-o .btn-sm` "Thêm vào lịch" với icon nét lịch 20 (dùng file .ics, không cần API);
  - link chữ "Đổi ý: báo bận" (button, vùng chạm 44).
- Dòng t-sub: "Frego sẽ nhắc bạn lúc 14:30. Tắt nhắc ở Cài đặt thông báo." Link "Cài đặt thông báo" tới `V32-CaiDatThongBao.dc.html`.

### 5j6 · `V32-RuBanWeb.dc.html` · Người chưa có Frego mở liên kết trong Zalo
- Đây là TRANG WEB (`apps/web`, route `/r/[ma]`), mở trong trình duyệt của Zalo hoặc Facebook, nên dùng font **Inter**.
  - Đổi link font Google trong helmet sang Inter 400–800.
  - Thêm CSS riêng `.rbw *{font-family:Inter,system-ui,sans-serif}`, phủ lên Be Vietnam Pro.
- Khung 390×844 nền #F4F5FA:
  - giả lập thanh trình duyệt Zalo cao 44: nền trắng, t-label "frego.vn/r/7KQ2M", nút X trang trí `aria-hidden`. Đây chỉ là khung minh hoạ, đặt trong `aria-hidden="true"`.
  - logo chữ "Frego" (lấy tên thương hiệu từ helmet hoặc chữ tím #3D3BD4 đậm 800), không dùng ảnh logo.
- Thẻ lời mời `.e1` bo 24, nội dung giống 5j4: avatar M; "Minh Anh rủ bạn đi cà phê"; lời nhắn; Cà phê Mây; giờ.
- Nút chính `.btn` "Mở Frego để trả lời". Href `V32-RuBanNhan.dc.html`, giả lập mở app.
- Nút phụ `.btn.btn-2` "Chỉ đường bằng Google Maps" (href Google Maps như 5b).
- Hàng địa chỉ có nút "Chép địa chỉ". Fallback khi không chép được: hiện hộp chữ chọn sẵn địa chỉ + "Nhấn giữ để chép". Vẽ state `copyFail`; bấm là hiện luôn để minh hoạ.
- Thẻ nhỏ: vật gift 40 (`5b8d260343eba656d3c9c331db565eff`) + "Chưa có Frego? Tải app để nhận quà chào mừng" + link "Tải Frego" tới `V32-ChaoMung.dc.html`.
- Không dùng API trình duyệt mới. Clipboard theo kiểu `navigator.clipboard?.writeText` có try/catch, fallback `document.execCommand('copy')`, rồi mới tới hộp chữ. Chỉ cần viết đúng tinh thần, canvas không chạy thật.
- Dòng cuối t-sub: "Frego không chia sẻ vị trí của bạn với người rủ."

## Kiểm tra trước khi xong (mỗi màn)
1. `python -I C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/check31.py <PROJ>/<file>` phải ra `OK`. Lỗi "link tới file không tồn tại" cho file 5j khác đang được dựng song song thì bỏ qua; mọi lỗi khác phải sửa.
2. Chụp: chạy trong thư mục `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/uirev`:
   `node work/shot_wait.mjs fr5j 390 844 V32-RuBanXxx`. Ảnh ở `uirev/fr5j/V32-RuBanXxx.png`. Muốn chụp sau khi cuộn: `V32-RuBanXxx@400` (cuộn `main` 400px).
   Đọc ảnh (Read) và sửa tới khi không còn chồng chữ, cắt chữ, thiếu hình, nút che nội dung, vùng chạm nhỏ.
3. Không sửa file nào khác ngoài file của mình. Không đăng lên canvas.
