# Hướng dẫn chuyển một màn V3 sang v3.1 (canvas Frego)

Mục tiêu: tạo `V31-<Tên>.dc.html` từ `V3-<Tên>.dc.html`, **giữ nguyên nội dung, luồng, trạng thái tương tác** của V3, chỉ đổi phong cách sang v3.1. Không xoá/sửa file V3.

## Đường dẫn
- Thư mục dự án (đọc V3, ghi V31 vào đây): `C:/Users/CHINHKTS/AppData/Local/Temp/claude/d45e282bb7d8989b/4e540680-191a-4e82-8ad9-bbd1eab68a34/scratchpad/v3/project`
- Bộ kit: `C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/`
  - `helmet.html` — khối `<helmet>` CSS chung v3.1, **chép nguyên văn** vào file mới (được thêm CSS riêng màn ở cuối `<style>`, đặt tên lớp có tiền tố riêng, ví dụ `.gv-…`).
  - `nav_vi_active.html` — thanh điều hướng 5 tab (tab Ví đang chọn). Màn nào V3 có thanh điều hướng thì dùng nav này, đổi tab đang chọn cho đúng màn (chuyển `aria-current="page"` + kiểu active sang tab đúng; tab Ví về kiểu thường). Link trong nav: Trang chủ `V31-TrangChu`, Ví `V31-ViVoucher`, Khám phá `V3-KhamPha` (giữ V3), Thông báo `V31-ThongBao`, Tài khoản `V31-TaiKhoan`.
  - `screens.json` — danh sách màn, gợi ý riêng từng màn, và `all_v31_files`.
  - `check31.py` — bộ kiểm tĩnh: `python -I <kit>/check31.py <file>`. Phải ra `OK`.
- Màn mẫu v3.1 đã duyệt (ĐỌC ít nhất 2 cái trước khi viết): `V31-ViVoucher.dc.html` (thẻ vé, hero, chip, tab), `V31-SoGia.dc.html` (tấm dưới bo 28, hàng giá, ô xe vtile, giá đổi), `V31-TrangChu.dc.html` (lời chào, thẻ tìm kiếm, DealCard), `V31-QuaChaoMung.dc.html` (OTP, khoảnh khắc thưởng, confetti), `V31-ThanhPhan.dc.html` (bảng thành phần).

## Định dạng .dc.html (bắt buộc)
- Giữ dòng `<script src="./support.js"></script>` trong `<head>`, `<html lang="vi">`, `<title>Frego v3.1 – <tên màn></title>`.
- `<x-dc><helmet>…</helmet> markup </x-dc>` rồi `<script type="text/x-dc" data-dc-script data-props='{"$preview": {"width": 390, "height": 844}}'>class Component extends DCLogic { renderVals(){…} }</script>`.
- Hole `{{ a.b }}` chỉ là tên có chấm tra trong `renderVals()`, KHÔNG biểu thức/toán tử/gọi hàm. `<sc-for list="{{ xs }}" as="x" hint-placeholder-count="3">`, `<sc-if value="{{ cond }}" hint-placeholder-val="{{ true }}">`. Sự kiện `onClick="{{ x.pick }}"` trả hàm từ renderVals; state qua `this.setState`.
- Đóng mọi thẻ không rỗng, mọi thuộc tính có ngoặc kép. `<img>` luôn có `alt` (vật 3D trang trí: `alt=""`, đặt trong phần tử `aria-hidden="true"` hoặc class `o3`).
- Giữ kích thước khung 390×844, gốc là `<div class="s">` (nền `#F4F5FA`, hoặc `style="background:#FFFFFF"` cho màn nền trắng như V3).
- Giữ logic JS của V3 (state, các bước, toggle…). Có thể giữ `<dc-import>` thành phần Ui* nếu V3 dùng, nhưng ưu tiên viết lại phần nhìn thấy bằng lớp v3.1.

## Phong cách v3.1 (tóm tắt kế hoạch docs/plan.md mục 1–5)
- **Chữ** (Be Vietnam Pro): dùng lớp `.t-hero 36/46`, `.t-display 30/38`, `.t-tab 26/33` (tiêu đề tab chính), `.t-screen 20/26` (tiêu đề màn con), `.t-sec 17/22` (mục), `.t-card 15/20`, `.t-body 15/22`, `.t-sub 13/19 #4A4E66`, `.t-label 12/16`. Giá: `.p-hero 32/40`, `.p-card 20/26`, `.p-row 17/22` + `<span class="dd">đ</span>`. Không chữ < 12px (trừ badge số đếm 10–11). Không VIẾT HOA toàn bộ tiêu đề. Giá cũ gạch ngang màu `#62677E`, KHÔNG giảm opacity.
- **Thẻ**: bớt viền, nổi bằng bóng. `.e1` (thẻ trắng bóng nhẹ) cho thẻ nội dung; `.e0` (viền 1px, không bóng) cho danh sách/hàng bấm được; bo: hàng/danh sách 16, thẻ 20, thẻ nổi bật 24, tấm trượt 28 (góc trên). Lề màn 16–20, khoảng cách thẻ 12, padding thẻ 16. Mỗi màn TỐI ĐA 1 thẻ nổi bật `.hero` (gradient tím một tông, chữ trắng) — dùng cho số chính (điểm, tiết kiệm, mã, giá tốt nhất).
- **Thẻ vé** (voucher/quà/điểm): cấu trúc `.tk.e1 > .tk-stub.stub-deal|stub-brand` + 2 khuyết `.tk-n` + `.tk-body` như V31-ViVoucher.
- **Chip**: `.chip` + `.c-deal | .c-good | .c-brand | .c-neu`, cao 28 (24 trong thẻ). Chip bấm được cần vùng chạm ≥ 44 bọc ngoài.
- **Nút**: `.btn` (cao 48, bo 16) cho nút chính; `.btn-sm` (44). Nút phụ: nền `#ECEBFF` chữ `#3D3BD4`, hoặc nền trắng `.e0`. Nút chỉ có icon: `aria-label`, vùng chạm 44×44 (nút quay lại tròn `.e1` 44×44 như V31-SoGia).
- **Vật 3D Thiings** (ảnh `/_blob/<id>`, class `o3`, `alt=""`): cỡ 40 (hàng), 56 (thẻ/cuống vé), 112 (hình chính màn, tối đa 1/màn); tối đa 1 vật mỗi thẻ. Không bấm được. Vật đặt trong **ô nền** màu nhạt (primarySoft `#ECEBFF`, deal `#FFF0E5`, good `#DCFCE7`, hoặc tông danh mục) khi ở hàng/thông báo. Mọi nút thao tác vẫn dùng icon nét SVG (quay lại, đóng, chép, mũi tên, nav).
  - id (ghép thành `/_blob/<id>`):
    cafe a4a9b117c8926086b61e219e7fddf6e2 · books acbe7bae422cd1db496865562bcfbc2f · cake 8316ff67c8ec7bc530966432689f23ec · pho 9e6541cd941c4193d80da09b92b7febd · tea b191b6f2d17c32beb4adcf83ccb30ce1 · shop 5c19c64414f01e1a7cc6c43f52e4dd24 ·
    gift 5b8d260343eba656d3c9c331db565eff · ticket 9ab4580c5da6979105201a8be1f981af · coin 097ce4bef9ffa595ff98553bdd92f666 · purse (ví) fe90d1189b21fc239b9e3d5909b43f57 · lixi ef42823b7a7ece5b87ecdaaddf19a816 ·
    check 979bfd0ac79a177cd4b199d12ac005f6 · hourglass af4446a2b3638b534e2e70438fc67cec · pin efed6dbfaa2be636045f9e1a2a3189fd · bell 597bc0dc2401ed8409582c10b2ed288f · lock a818a2b8a830b4fb14f942d7948bab6b · compass b22aa137399054e54f1fb224c2b05199 ·
    Loại địa điểm (41 loại, board V31-ThanhPhanDiaDiem): id ở scratchpad thiings/place_blobs.json (restaurant, beer, icecream, supermarket, market, mall, fashion, phone, pharmacy, hospital, spa, hair, gym, park, museum, cinema, karaoke, metro, bus, airport, fuel, parking, school, pagoda, church, pet, bubbletea, fastfood, atm, laundry, flower, dental, amusement).
    chart-down (rẻ hơn) 0da51f0edfa31cabb550a0c4e312f361 · scale (bằng) b7794ae4899aa7ec33a03c4001a4e42f · chart-up (đắt hơn) 914bb609f495bc43c1bc3503e71d9ce2
  - Danh mục quán → vật: cà phê=cafe, sách=books, bánh=cake, ăn uống/bún/phở=pho, trà/trà sữa=tea, cửa hàng/mua sắm=shop.
- **Xe tô màu hãng** (luôn kèm logo hãng; KHÔNG dùng xe chưa tô ids car/suv/bike gốc):
  - xe máy: grab b47ab929d5d6d9f6c13df39361aaf922 · be 6a4400acbb8229222a7ff9de755edcaf · gsm 4d8b010d85fecf7934f7f6d683e58c39 · frego e5c073976b9f6160fcc47d28b9246a0d
  - ô tô 4 chỗ: grab 505f0769abaa69cc7be713ec6f0c5cde · be b95f401f9495f39651d9147f2248e99c · gsm af4d04e34db456c69869e4d9de15a301 · frego da69342baf1e4559560d78a35a81ced9
  - 7 chỗ: grab 7eb828b556814877a91efaaa9b302782 · be 7eeac77c3f9767b9dd544e061a0f4e4a · gsm ea009cc5e12b4e08785aa71afcfc99e3 · frego f749e28b583e43765a0a802f7805bbec
  - logo hãng: grab ab80fec63726111eceb73d887e9d77d3 · be b90207cb2c67cd6f805f575a4eb5b032 · gsm a3e7501ff13d903a509fd9e9085ab27b
  - Bảng cân tỷ lệ (style transform trên img xe): xe máy `translateY(.4%) scale(.87)`, ô tô `translateY(4.9%) scale(1.12)`, 7 chỗ `translateY(1.6%) scale(1)`.
  - Ô xe "vtile" (nền trắng nổi, logo đè góc trên trái) — chép đúng mẫu này (xe 44px trong ô 64×62; to hơn thì nhân tỷ lệ):
    `<span aria-hidden="true" style="position:relative;flex:none;width:64px;height:62px"><span style="position:absolute;left:6px;top:6px;right:0;bottom:0;border-radius:16px;background:#FFFFFF;border:1px solid #E8EAF2;box-shadow:0 4px 12px -6px rgba(20,21,43,.28);display:flex;align-items:center;justify-content:center"><img class="o3" src="/_blob/<XE>" alt="" width="44" height="44" style="width:44px;height:44px;transform:<FIT>"></span><img src="/_blob/<LOGO>" alt="" width="24" height="24" style="position:absolute;left:0;top:0;width:24px;height:24px;border-radius:8px;border:2px solid #FFFFFF;background:#FFFFFF;box-shadow:0 2px 6px rgba(20,21,43,.2);object-fit:cover"></span>`
    Tên hãng + loại xe luôn có ở chữ bên cạnh (vì ô xe aria-hidden).
- **Màu**: chỉ dùng giá trị có sẵn trong helmet hoặc token: ink `#14152B`, ink2 `#4A4E66`, muted `#62677E`, line `#E8EAF2`, nền `#F4F5FA`, primary `#3D3BD4`, primaryDeep `#2E2CB0`, primarySoft `#ECEBFF`, deal `#FFF0E5`/dealInk `#9A3412`, good `#13884A`/goodInk `#166534` trên `#DCFCE7`, bad `#D63A3A`/badSoft `#FDECEC` (chữ đỏ trên nền nhạt dùng `#B42318`), badge `#C2410C`, handle `#C9CDD8`. Màu hãng: Grab `#02B150`, Be `#FFD21F`, Green SM `#00B8D9`. Không màu xanh điện, không gradient cầu vồng.
- **Chuyển động** (chỉ có mục đích): nhấn đã có sẵn trong helmet (scale .97). Dùng `.swap.k0/.k1` (đổi giá), `.draw`/`.drop` (bản đồ), có thể thêm keyframes riêng ở cuối style: toast hiện dần + dịch 8→0 240ms; lắc mã sai ±6px; khoảnh khắc thưởng (nảy 0.92→1.06→1, confetti) CHỈ ở khoảnh khắc hiếm. Cấm: ease-in, scale từ 0, vòng lặp vô hạn (bỏ hiệu ứng Float/pulse lặp của V3), stagger danh sách, đếm số lên, shimmer. Helmet đã có `prefers-reduced-motion`.
- **Bản đồ**: giữ SVG bản đồ của V3; ghim của quán = **ghim cuống vé** chứa vật 3D cỡ 40 (không thả vật rời trên bản đồ). Bỏ vòng lặp pulse vô hạn (cho phép 2 nhịp lan sóng rồi dừng ở ghim đang chọn).
- **Tấm trượt / popup**: bo 28 góc trên, nền trắng, bóng hướng lên `box-shadow:0 -10px 32px -12px rgba(20,21,43,.22)`, nền tối `rgba(20,21,43,.32)` phía sau nếu là modal, tay nắm 36×4 `#C9CDD8`, LUÔN có nút "Đóng" thật.
- **Tiếp cận**: nút thật (`<button type="button">` hoặc `<a href>`), nhãn cho nút chỉ có icon, vùng chạm ≥ 44px, tương phản chữ ≥ 4.5:1 (không chữ trắng trên vàng Be; chữ trên `#ECEBFF` dùng `#3D3BD4`). Không lồng nút trong nút/link.
- **Nội dung**: tiếng Việt có dấu, tiền "21.000đ", khoảng "21.000–26.000đ", giảm "−20.000đ" (dấu U+2212), ngày dd/mm/yyyy. Không emoji. Giữ nguyên chữ của V3 trừ khi kế hoạch yêu cầu đổi (ví dụ BaoGia bỏ ô nhập số tiền).

## Link giữa các màn
- Mọi `href="V3-X.dc.html"` mà `V31-X.dc.html` có trong `all_v31_files` → đổi sang `V31-X.dc.html`. Màn Khám phá (V3-KhamPha*) và các màn không có bản V31 giữ link V3.

## Kiểm tra trước khi xong
1. `python -I C:/Users/CHINHKTS/AppData/Local/Temp/claude/s/123736239925/scratchpad/v31kit/check31.py <file>` → `OK`.
2. Xem hình: trình xem trước cục bộ `http://127.0.0.1:8766/_render.html?f=V31-<Tên>` (không có đuôi .dc.html). Dùng công cụ trình duyệt (mcp__Claude_Browser__*): tạo tab RIÊNG bằng `tabs_create`, rồi `navigate` với `tabId` đó (luôn truyền tabId của mình, không dùng tab khác), `resize_window` {width:390,height:844,tabId}, `computer` screenshot. Tiêu đề tab "ok V31-…" nghĩa là dựng được; "ERR" là lỗi. So với `?f=V3-<Tên>` để chắc không mất nội dung. Kéo cuộn trong `main` nếu cần (javascript_tool: `document.querySelector('main').scrollTop=400`). Xong thì `tabs_close` tab của mình. Nếu trình duyệt không dùng được, ghi rõ trong kết quả và chỉ dựa vào bước 1 + đọc mã.
