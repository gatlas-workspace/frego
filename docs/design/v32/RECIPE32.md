# Công thức v3.2: chuyển một màn V31-X thành V32-X

Viết ngày 05/12/2026, rút từ 6 màn v3.2 đã dựng và đã soát: V32-TrangChu, V32-SoGia, V32-GanVoucher, V32-MoApp, V32-ViVoucher, V32-DiemThuong. Hai bảng mẫu là V32-ThanhPhan (thành phần) và V32-DeXuat (tổng hợp). Thư mục dự án canvas: xem PROJ trong đề bài.

Mục tiêu: v3.2 là bản **tinh chỉnh** v3.1. Giữ bố cục, luồng, nội dung và logic. Đổi kiểu chữ, nút, trạng thái chọn, chip, cuống vé, icon, nhấn, focus. Không vẽ lại màn.

## Quyết định chủ sản phẩm (phải theo)
- **Giữ thẻ tím (.hero)** ở mọi màn. Ngày 05/12/2026, góp ý trên canvas về màn Ví là "cái này bản cũ ok hơn", nên V32-ViVoucher đã đưa thẻ tím về lại. Không thay thẻ tím bằng dải trắng. Chỉ được đổi chữ bên trong thẻ sang class v3.2: t-label hoặc t-sub, màu #E3E2FF. Ngoại lệ duy nhất là V32-SoGia (bỏ thẻ tím, chờ duyệt); không lặp lại ngoại lệ này ở màn khác.
- 28 quyết định trong v31kit/DECISIONS.md vẫn giữ. Ví dụ:
  - khuyết vé hình bán nguyệt 18×9 nằm trong thẻ;
  - có logo thì không ghi tên hãng dưới số tiền;
  - ô xe không có chữ thừa;
  - cặp nút Chỉ đường / Đặt xe cao 56;
  - giá dạng "~7.000đ".
- Không làm mục nào trong spec.deferred của review.json: đổi động từ "Đổi", gộp Chép mã với Mở app, ngày HSD mẫu, icon quạt nhiều màu ở nút Khám phá, nút cao 52/56, +10/+50 điểm, đổi font.
- Không thêm nội dung hay tính năng mới. Ngoại lệ là các mẫu chung ở mục "Mẫu" bên dưới: nhãn nguồn dưới cuống vé, dòng "Dùng cho <hãng> <loại xe>", phần cho trình đọc màn hình.

## Không đụng (sẽ chuẩn hoá bằng script sau)
- Thanh điều hướng `<nav>…</nav>`: để nguyên như V31. Script sẽ đổi icon 20→24 và chữ tab đang chọn 700→600 cho mọi màn.
- Link sang màn khác (`V31-*.dc.html` trong href, trong chuỗi JS, trong dc-import): để nguyên. Script sẽ đổi sang V32-* sau khi đủ màn.

## Các bước
1. Chép nguyên file V31-X thành V32-X. Đặt `<title>Frego v3.2 đề xuất – <tên màn></title>`.
2. Dán NGUYÊN VĂN `uirev/v32.css` vào cuối phần CSS dùng chung trong helmet: sau dòng prefers-reduced-motion của CSS chung v3.1, trước CSS riêng của màn. Có thể mở V32-TrangChu để xem chỗ dán.
3. Áp các mẫu bên dưới cho markup riêng của màn.
4. Chạy `python -I v31kit/check31.py <file>`, phải in ra OK.
5. Chụp và so với bản V31 (lệnh ở đề bài). Sửa tới khi không còn chồng chữ, cắt chữ mới, thiếu hình hay xô lệch.

## Mẫu (áp khi màn có thành phần đó)
- **Chữ (GC-01).** Bỏ font-size/weight viết rời, thay bằng class:
  - t-display: tiêu đề lớn trên nền tím. t-tab: tiêu đề màn h1. t-screen: tiêu đề tấm trượt. t-sec: tiêu đề mục.
  - t-card: tên thẻ hoặc hàng. t-body: thân bài. t-sub: chữ phụ.
  - t-meta: link, chữ nút nhỏ, 14/20/600. t-label: nhãn 12/16/600.
  - Đậm 800 chỉ dùng cho tiêu đề lớn, giá, mã. Tiêu đề dùng 700, nhãn 600.
  - Chữ thân bài không nhỏ hơn 13px (chữ 12px viết rời đổi thành t-sub). Chỉ t-label và badge đếm được 12px.
- **Số và tiền (GC-02).**
  - Giá dùng p-hero, p-mid, p-card hoặc p-row; "đ" là `<span class="dd">đ</span>`, cỡ do v32.css lo.
  - Bỏ font-variant-numeric viết rời; các class p-* đã có số đều độ rộng.
  - Dấu ~ trước giá: `<span class="sr32">khoảng </span><span class="ap" aria-hidden="true">~</span>`, CSS của .ap chép từ V32-MoApp.
- **Mã voucher:** class t-code (hoặc t-code-sm khi chật), kèm `<span class="sr32">Mã M A Y …</span>` đánh vần. Xem V32-MoApp.
- **Nút (GC-04).**
  - Mỗi màn tối đa 1 nút tím đặc `.btn`: hành động chính, ở vùng ngón cái.
  - Nút trong thẻ hoặc phụ: `.btn.btn-2` (nền #ECEBFF, chữ #3D3BD4), cỡ nhỏ thì `.btn-sm`.
  - Nút bật/tắt đang ở trạng thái chưa chọn: `.btn-o`.
  - Nút trên nền tím (thẻ hero) giữ kiểu trắng như cũ.
- **Chọn (GC-05).** Ô hoặc hàng chọn được dùng `.sel-on` / `.sel-off`, đổi bằng class từ renderVals; ô xe bo 16. Xem ô xe ở V32-TrangChu, hàng hãng ở V32-SoGia.
- **Chip lọc, tab dạng viên (GC-05):** `.fchip`, trạng thái lấy từ aria-selected, aria-checked hoặc aria-pressed. Bỏ màu viết rời và bỏ bg/fg trong renderVals. Xem V32-ViVoucher, V32-GanVoucher.
- **Cuống vé.** Vé do Frego tặng (quà chào mừng, FREGO20, đổi điểm) dùng stub-brand, tông tím. Vé quán hoặc nhãn hàng tặng dùng stub-deal, tông cam.
  - Dưới số tiền là nhãn nguồn `<span class="t-label">Frego</span>`, "Quán tài trợ" hoặc "Đổi điểm".
  - Dòng đầu thân vé là t-sub "Dùng cho Grab ô tô" khi biết hãng và loại xe.
  - Xem V32-ViVoucher, V32-DiemThuong, V32-GanVoucher.
- **Icon (GC-08):** chỉ 16, 20 hoặc 24, nét 2, đầu và góc tròn.
  - 16: trong chip, trong dòng chữ.
  - 20: trong hàng và trong nút.
  - 24: nút tròn 44 (quay lại, đóng X).
  - Vật 3D (ảnh) giữ nguyên.
- **Nhấn (GC-06):** hàng bấm được rộng hết thẻ thêm class `row-press`. Nút tự có hiệu ứng .97 từ CSS chung.
- **Focus (GC-03):** v32.css lo sẵn, không viết thêm.
- **Trạng thái (GC-09).** Nếu màn đã có trạng thái chờ, trống hoặc lỗi thì đổi sang .st-skel, .st-empty, .st-err. Không thêm trạng thái mới, trừ khi màn mẫu cùng loại đã có.
- **Thẻ tím (.hero):** giữ nguyên hình. Chữ nhãn đổi sang t-label #E3E2FF, chữ phụ sang t-sub #E3E2FF. Xem V32-DiemThuong (DT-3) và V32-ViVoucher.
- **Tấm trượt (sheet):** tiêu đề t-screen, nút đóng X 24. Giữ cả tay nắm lẫn X như cũ (EM-05 đang chờ duyệt).
- **Form (nhóm 0, 4):** nhãn ô nhập t-label #62677E, chữ trong ô 16px (tránh iOS tự phóng to), lỗi dùng .st-err. Nút chính là `.btn` duy nhất.
- **Bản đồ (lớp SVG, lục giác Khám phá):** không đổi. Chỉ đổi phần thẻ, chip, nút nằm trên bản đồ.

## Màu, tiếp cận
- Chỉ dùng mã màu đã có trong v31kit/helmet.html hoặc v32.css.
- Chữ đạt tương phản 4.5:1, vùng chạm từ 44px. Không dùng emoji, không viết hoa toàn bộ nhãn.
