# Research landing page v3.2 (06/12/2026)

Kết quả: hai bảng trên canvas "Frego – app voucher đặt xe công nghệ", trang "Landing page": `V32-Landing.dc.html` (người đặt xe) và `V32-LandingDoanhNghiep.dc.html` (doanh nghiệp, mở từ nút "Doanh nghiệp"). Bảng cũ `LandingFrego.dc.html` giữ để so. Canvas bản `1796492303-24af`.

Cách làm: rà landing hiện tại (bảng canvas và `apps/web/src/components/landing/`), đọc landing thật của sản phẩm Việt Nam, quốc tế và trang cho doanh nghiệp, rồi tổng hợp bố cục. Mọi chữ và số trên bảng lấy từ `packages/core/src/brand.ts`, `docs/spec.md`, `docs/design/v32/FLOW_WEB.md`, `packages/core/src/catalog.ts` và seed; số mẫu gắn chip "Minh hoạ".

Khác với đề xuất bên dưới khi dựng: bỏ thẻ nổi cạnh điện thoại ở hero (đè lên hàng Green SM); trang doanh nghiệp chưa có khối banner quảng cáo (chờ xác nhận DN 8 chạy thật); nạp ví ghi "mã QR chuyển khoản" theo quyết định 06/12/2026 (thẻ qua VNPay làm sau).

## Trang tham khảo

### Việt Nam

- [Grab Việt Nam (trang chủ)](https://www.grab.com/vn/): Header Frego chỉ cần 2 lối: 'Người đặt xe' (mặc định) và 'Doanh nghiệp' (/doanh-nghiep). Khối ForBusiness giữ dạng thẻ ngắn có 1 nút. Không cần khối tin tức/cộng đồng ở bản đầu. Bài học ngược: trang ưu đãi của hãng xe không liệt kê mã công khai, đây là khoảng trống Frego lấp (gom mã ra một chỗ).
- [Be (be.com.vn)](https://be.com.vn/): Khối Download cuối trang: nút 'Sắp có' cho App Store/Google Play + ô để lại số/Zalo nhận báo khi ra mắt (thay QR vì chưa có store). Footer cần hotline từ brand.ts và thông tin pháp nhân. Không đặt số liệu người dùng khi chưa có số thật.
- [Xanh SM / Green SM (greensm.com)](https://www.greensm.com/): Hero Frego cũng cần một câu định vị khác biệt duy nhất: 'giá thấy là giá sau khi trừ mã'. Khối Sources hiển thị 3 hãng (Grab, Be, Xanh SM) như 3 thẻ ngang hàng, ghi rõ Frego không phải đối tác chính thức nếu chưa có hợp đồng. Dùng tên 'Xanh SM' nhất quán với nguồn greensm.com.
- [MoMo – Quà tặng bạn mới](https://www.momo.vn/qua-tang-ban-moi): Thẻ voucher mẫu trên landing (SponsoredVouchers, PublicCodes) theo cùng cấu trúc với thẻ V32-ViVoucher: logo nguồn, mức giảm dạng '−20.000đ' (U+2212), điều kiện 1 dòng, hạn dd/mm/yyyy. Hero 2 nút: 'Nhận báo khi ra mắt' + 'Xem cách dùng' (neo #h-cach-dung). Thêm thanh CTA dính đáy trên mobile. Điều kiện điểm thưởng đưa vào FAQ hoặc trang riêng, không chen vào luồng chính.
- [ZaloPay (trang chủ + Khuyến mãi)](https://zalopay.vn/khuyen-mai): HowItWorks dùng ảnh chụp màn V32 thật (V32-GanVoucher, V32-SoGia, V32-MoApp, V32-BaoGia) cạnh mỗi bước, mỗi bước 1 câu. Khối Promises nói cụ thể điều Frego làm/không làm (không lưu số thẻ, mật khẩu; quán không biết bạn là ai) thay vì lời hứa chung. Không gắn huy hiệu chứng nhận Frego chưa có.
- [TichLuy.vn (shopback.vn chuyển hướng 301 về đây)](https://www.tichluy.vn/gioi-thieu): Khối Rewards nói rõ vòng điểm: báo giá thật → được cộng điểm → đổi voucher, kèm ngưỡng đổi lấy từ cấu hình thật (không bịa). Khối Sources có thể kèm loại mã mỗi nguồn (mã hãng, mã quán tặng, mã theo thẻ/ví). Chỉ thêm khối báo chí/đánh giá khi có thật.
- [Got It (gotit.vn)](https://www.gotit.vn/): Khối ForBusiness trên landing: 3 lợi ích cho quán (khách đi xe tới quán, chỉ trả khi mã được dùng nếu đúng POLICY, xem số liệu tổng không thấy người nhận mã) + 2 nút 'Đăng ký quán' (DN 0) và 'Đăng nhập cổng' + hotline. Cam kết thời gian phản hồi chỉ ghi khi đội vận hành chốt.

### Quốc tế

- [Capital One Shopping (trang chủ)](https://capitaloneshopping.com/): Đây là mẫu sát nhất với lời hứa 'gắn mã rồi mới so giá'. Hero của Frego nên có một thẻ so giá dựng theo kiểu V32 GanVoucher/BaoGia: giá hãng, dòng trừ mã (dấu −, U+2212), giá sau giảm in đậm, ghi 'ví dụ minh họa' và lấy số từ seed demo chứ không bịa số thật. Thêm một khối ngắn 'Frego kiếm tiền từ đâu' (doanh nghiệp tài trợ mã, phí dịch vụ đọc từ brand.ts) gần FAQ để tăng tin cậy.
- [Rakuten (trang chủ)](https://www.rakuten.com/): Mượn khối 'cộng dồn': một chuyến có thể vừa có mã hãng, vừa có quà quán tặng, vừa có mã theo thẻ/ví. Diễn tả bằng các chip nguồn mã của V32. Mượn FAQ kiểu trả lời nỗi lo: Frego có thu tiền không, có cần đăng nhập Grab/Be không, dữ liệu vị trí dùng làm gì, 'báo giá thật' để làm gì. Chưa ra mắt nên chưa có số thành viên hay điểm đánh giá: để chỗ trống cho dải bằng chứng, không điền số giả.
- [Fetch (trang chủ)](https://fetch.com/): Trên máy tính: đặt QR nhỏ ở header và một QR lớn ở khối Download. Lúc chưa lên store, QR trỏ về trang /tai-app của Frego (trang này báo 'Sắp có' và nhận đăng ký báo tin), không trỏ thẳng vào store. Khối 'Báo giá, nhận điểm' dựng theo V32-BaoGia và V32-DiemThuong, ghi mức điểm lấy từ POLICY hoặc brand.ts. Dải số liệu để dành đến khi có số thật.
- [Honey (trang chủ)](https://www.joinhoney.com/): Câu hero chỉ nên có một lời hứa (ví dụ 'Gắn mã trước, so giá sau', khớp với OG hiện có). Ngay dưới nút 'Sắp có', ghi rõ phạm vi: TP.HCM, các hãng Grab, Be, Xanh SM, và Android/iOS khi nào có. Giống Honey, không nêu số tiết kiệm khi chưa có dữ liệu.
- [Obi (trước đây là Bellhop), qua trang App Store](https://apps.apple.com/us/app/obi-get-the-cheapest-ride/id1081008679): Khối Sources giữ logo Grab, Be, Xanh SM, thêm dòng 'Frego độc lập, không thuộc hãng nào' (chỉ ghi nếu đúng với hợp đồng). Nếu muốn nói về chênh lệch thì dùng ví dụ theo tình huống (chuyến đi Tân Sơn Nhất, giờ cao điểm), ghi rõ là ví dụ và ngày lấy giá. Vì người dùng hay chê giá lệch, nên ghi chú thật thà: 'giá là ước tính, giá cuối do hãng quyết', và đây cũng chính là lý do có tính năng báo giá thật đổi điểm.
- [Citymapper (trang chủ)](https://citymapper.com/): Khối ForBusiness nên tách hẳn thành thẻ 'Dành cho quán và doanh nghiệp' có nút sang /doanh-nghiep, đặt sau toàn bộ nội dung cho người đi xe. Một thẻ 'Tin mới' ngắn (ngày ra mắt, mở thêm quận) giúp trang 'Sắp có' trông vẫn đang hoạt động. Không nên học kiểu tối giản quá mức của họ, vì Frego chưa có thương hiệu.
- [TichLuy.vn (hoàn tiền mua sắm, Việt Nam; shopback.vn chuyển hướng 301 về trang này)](https://www.tichluy.vn/gioi-thieu): Cách viết số theo kiểu Việt Nam ('10k', '50.000đ') thì Frego dùng hàm trong format.ts. Mọi con số trên landing phải lấy từ một nguồn duy nhất (brand.ts hoặc seed) để không vênh nhau. Không dựng khối 'Khách hàng nói gì' khi chưa có nhận xét thật. Logo báo chí chỉ thêm khi đã được đưa tin.
- [Robinhood: waitlist trước ra mắt (2013–2015, tư liệu thứ cấp)](https://viral-loops.com/blog/how-robinhood-got-1-million-users/): Nút 'Sắp có' không nên là ngõ cụt. Bấm vào thì mở ô 'Báo tôi khi có app' (số điện thoại Zalo hoặc email), sau đó cho nút 'Chia sẻ qua Zalo' và 'Chép link'. Có nên làm hàng chờ và ưu tiên khi giới thiệu bạn hay không thì phải hỏi chủ sản phẩm: đây là thay đổi POLICY, và thu số điện thoại đụng tới dữ liệu cá nhân.

### Cho doanh nghiệp

- [Uber for Business – Vouchers (ride/meal vouchers do doanh nghiệp tài trợ)](https://www.uber.com/us/en/business/products/vouchers/): Lấy làm khung chính cho trang Doanh nghiệp. Hero một câu nói quyền lợi, ví dụ 'Đưa khách đặt xe tới quán bạn', kèm dòng nhỏ 'Chỉ trả khi mã được dùng'. Khối giá viết theo spec: nạp ví trước; mỗi mã được dùng trừ giá trị giảm cộng phí dịch vụ lấy từ brand.serviceFeePerCode (hiện 3.000đ, vẫn là số mẫu cần chốt); trừ lúc 00:05 cho mã hôm trước; mã tặng mà không dùng thì không mất tiền; ví hết thì chiến dịch tự dừng. Ba lợi ích sắp như Uber: Tùy biến (hãng xe, mức giảm, vùng quanh quán, khung giờ, loại xe) · Kiểm soát chi (ngân sách, tạm dừng, đổi ngân sách không cần duyệt lại) · Khách tự nhận (mã tự hiện khi khách đặt xe tới gần quán, quán không phải phát mã). Phần 'Bắt đầu' làm 4–5 bước giống DN 0–7: Đăng ký → Frego duyệt (mục tiêu 1 ngày làm việc) → Nạp ví → Tạo chiến dịch → Xem báo cáo. Use case viết theo loại quán ở TP.HCM (cà phê, quán ăn, spa/salon, cửa hàng), không gán tên thương hiệu thật.
- [Lyft Business – Concierge và Lyft Pass cho khách sạn](https://go.lyftbusiness.com/hospitality): Học cách đặt tên khối 'Theo nhu cầu và ngân sách của bạn' rồi liệt kê đúng các nút kiểm soát Frego có: vùng tặng mã quanh quán, khung giờ, hãng và loại xe, mức giảm, ngân sách, tạm dừng. Đặt dòng 'Không phí đăng ký, không chi tối thiểu' cạnh CTA, nhưng chỉ khi chủ sản phẩm xác nhận chính sách là vậy (spec chưa ghi mức nạp tối thiểu, cần hỏi). Không làm form dài như Lyft. Trang Doanh nghiệp chỉ nên dẫn sang /doanh-nghiep/dang-ky đã có sẵn.
- [GrabGifts – Grab for Business (quà tặng/voucher Grab cho doanh nghiệp)](https://www.grab.com/kh/en/business/gifts/): Đây là đối thủ người đọc sẽ nghĩ tới ngay ('sao không mua GrabGifts?'), nên cần một khối so sánh nhẹ, không nêu tên Grab theo kiểu chê. Điểm khác của Frego: mã chỉ hiện với người đang đặt xe tới gần quán, gom cả Grab, Be, Xanh SM, và quán trả theo mã đã dùng chứ không mua trước theo mệnh giá. Phải kiểm chứng: hiện Frego chỉ ghi nhận, chưa tích hợp API hãng, nên câu chữ phải đúng với cách phát mã thật hiện nay. Mượn ý 'Hướng dẫn khách dùng mã' thành 3 ảnh nhỏ lấy từ màn V32 (Gắn voucher → So giá → Mở app).
- [GrabMerchant / GrabFood – Đối tác thương nhân (VN)](https://www.grab.com/vn/merchant/): Mượn khối 'Cần chuẩn bị gì' theo đúng form WebDnDangKy: tên quán, địa chỉ và tọa độ, người đại diện, giấy tờ nếu có, ảnh/logo cho banner. Ghi kích thước ảnh banner nếu đã chốt. Ghi thời gian duyệt mục tiêu 1 ngày làm việc kèm chữ 'mục tiêu', và quy định đổi hãng/mức giảm/vùng/ảnh/địa chỉ thì duyệt lại. Giọng văn nói với chủ quán ('quán bạn'). Frego chưa có app cho doanh nghiệp, nên CTA là 'Đăng ký doanh nghiệp' trên web, không phải 'Tải app'.
- [Xanh SM Merchant (Green SM Food – đối tác nhà hàng)](https://www.greensm.com/vn-vi/xanhsm-merchant): Thêm sơ đồ 'Mã của quán đến tay khách thế nào' 4 bước: khách nhập điểm đến gần quán → mã quán tự gắn, giá thấy là giá sau giảm → khách mở app hãng kèm mã → quán thấy lượt dùng trong báo cáo ngày hôm sau. Ghi hotline và email doanh nghiệp lấy từ brand.company (hotline, businessEmail) cho chủ quán muốn được gọi lại. Bài học tránh: FAQ có câu 'phí bao nhiêu' thì phải có câu trả lời bằng số.
- [Google Trang doanh nghiệp (Business Profile, VN)](https://business.google.com/vn/business-profile/): Làm khối 'Bạn sẽ thấy gì trong báo cáo' bằng một thẻ báo cáo mẫu lấy từ WebDnBaoCao: mã đã tặng, mã đã dùng, đã chi, biểu đồ theo ngày/hãng/khung giờ, lượt xem quảng cáo. Gắn nhãn rõ 'Số liệu minh họa', giống thẻ 'Cà phê Mây' đang có trong ForBusiness.tsx. Ngay dưới thẻ ghi cam kết quyền riêng tư: 'Bạn thấy số liệu tổng, không thấy ai nhận mã' (đúng vai trò RLS doanh nghiệp). Chỉ dùng một nhãn CTA chính và lặp lại nhãn đó.
- [Uber Eats Merchant – Pricing](https://merchants.ubereats.com/us/en/pricing/): Frego chỉ có một cách tính nên không cần bảng gói. Thay vào đó làm 'Ví dụ tính tiền' dùng hàm format.ts: tặng mã giảm 20.000đ, 10 khách dùng → trừ 10 × (20.000đ + phí dịch vụ) = số tiền tính từ brand.serviceFeePerCode; 30 mã tặng mà không ai dùng → 0đ. Ghi chú nhỏ phía dưới: trừ lúc 00:05 hằng ngày, ví hết thì chiến dịch tự dừng, phí dịch vụ là số mẫu cho tới khi chủ sản phẩm chốt.
- [Fetch – Fetch for Brands (business.fetch.com)](https://business.fetch.com): Mượn ý 'chỉ tính khi có kết quả thật': mỗi đồng của quán gắn với một chuyến đã dùng mã tới gần quán. Không mượn dải logo hay khối chỉ số lớn khi chưa có khách thật và số thật. Bài học kỹ thuật: số liệu phải render sẵn từ server, không đếm bằng animation JS, vì trình duyệt trong Zalo/Facebook hoặc trình đọc trang có thể chỉ thấy '0'.

## Đề xuất bố cục (bản tổng hợp)


Phạm vi: hai bảng canvas mới, mỗi bảng có khung 1440 và khung 390. Gợi ý tên file: `docs/design/v32/canvas/V32-Landing.dc.html` và `V32-LandingDoanhNghiep.dc.html`. Mọi chữ dưới đây chỉ dùng sự thật trong `brand.ts`, `spec.md`, `FLOW_WEB.md`, `catalog.ts` và seed. Những chỗ còn thiếu số ghi là [CHỖ TRỐNG]. Mọi số lấy từ seed đều phải gắn nhãn chip "Minh hoạ".

### Quy tắc chung cho cả hai trang

- **Chữ.** Chỉ dùng lớp `t-*`:
  - `t-hero` cho H1, `t-display`/`t-tab` cho tiêu đề khối, `t-sec`/`t-card` cho tiêu đề thẻ, `t-sub`/`t-meta` cho chữ phụ, `t-code` cho mã.
  - Độ đậm 800 chỉ cho H1, giá và mã. Tiêu đề 700, nhãn 600.
  - Eyebrow viết thường có dấu, không viết hoa toàn bộ.
  - Font giữ Be Vietnam Pro theo app (xem quyết định mở số 1).
- **Tiền.** Dùng `p-hero`/`p-mid`/`p-card`/`p-row` kèm `<span class="dd">đ</span>`.
  - Giảm giá ghi "−20.000đ" với dấu U+2212.
  - Giá ước tính ghi "~", có nhãn đọc "khoảng". Ngày ghi dd/mm/yyyy. Tất cả qua `format.ts`.
- **Nút.**
  - Màn đầu chỉ có **một** `.btn` tím đặc (cao 48, bo 16, chữ 700).
  - Nút phụ dùng `.btn-2` hoặc `.btn-o`. Trên nền tím thì dùng nút trắng đảo màu.
  - Trong minh hoạ không có nút tím đặc nào, nút "Đổi" chuyển sang `.btn-2`.
- **Vé.** Khung `.tk` với khuyết `.tk-n` 18×9 nằm trong thẻ (DECISIONS 18).
  - `stub-deal` cho mã quán hoặc mã hãng, `stub-brand` tím cho quà Frego và quà đổi điểm.
  - Dưới số tiền là nhãn nguồn, không ghi tên hãng khi đã có logo (DECISIONS 19).
- **Chip.** `.fchip` cho tab và bộ chọn (cao 44, khi chọn thì nền #14152B). `.chip.c-deal`/`.c-good`/`.c-brand` cho nhãn trạng thái.
- **Ảnh 3D.**
  - Mỗi thẻ tối đa 1 vật Thiings, cỡ 40/56/112, đặt trong ô nền nhạt.
  - Xe 3D tô màu hãng dùng ô `vtile` 64×62 và luôn kèm logo.
  - Cần chép các vật còn thiếu (coin, ticket, pin, lock, check, purse, bell, shop, xe veh-*) từ `apps/mobile/assets/3d` sang `apps/web/public/3d`.
  - Kiểm các id lixi, chart-up, group, wave, vì `canvas/_blob` không có các file này.
- **Thẻ trắng.** Dùng `.e1`, bo 16/20/24/28.
  - Icon theo thang 16/20/24, nét 2.
  - Focus theo GC-03 (2px #2E2CB0 + 4px trắng, đảo màu trên nền tím).
  - Hàng bấm được có `.row-press`. Vùng chạm ≥ 44px.
- **Trình duyệt trong Zalo và Facebook.**
  - Toàn bộ chữ render sẵn từ server (SSG). Số không đếm bằng animation.
  - Không carousel, không video tự chạy, không dùng Popover API hay View Transitions.
  - FAQ dùng `<details>`. Chép mã có fallback `execCommand` và chữ "Nhấn giữ để chép".
  - Phát hiện WebView qua User-Agent để hiện dải gợi ý "Mở bằng trình duyệt: bấm ⋯ → Mở trong trình duyệt". Dải này không chặn trang.
- **Câu độc lập.** "Ứng dụng độc lập, không thuộc Grab, Be hay Green SM." (`brand.independenceNote`) xuất hiện ở hero của trang người dùng, ở khối cam kết và ở chân trang.

---

### Trang 1: Landing người đặt xe (`/`), khung 1440

### 0. Đầu trang (sticky, nền trắng, viền dưới #EEF0F5)
- **Mục đích:** điều hướng, có lối vào riêng cho doanh nghiệp.
- **Nội dung:**
  - Trái: logo (`/logos/frego.png`) và chữ Frego.
  - Giữa: menu Cách dùng · Quán tặng mã · Điểm thưởng · Câu hỏi.
  - Phải: link chữ **"Doanh nghiệp"** (→ trang 2, kiểu `.btn-o` nhỏ hoặc link 600 có gạch chân khi hover), và nút `.btn-2` "Dùng ngay".
- **Vì sao nút đầu trang là `.btn-2`:** nút tím đặc duy nhất để dành cho hero (GC-04).
- **Trên 390:** logo, link "Doanh nghiệp" (luôn hiện, sửa lỗi cũ bị ẩn dưới 640px), và nút icon menu 44×44 có `aria-label="Mở menu"`. Menu mở xuống bằng `<details>`, không cần JS.

### 1. Hero (2 cột, trái chữ, phải điện thoại)
- **Mục đích:** một lời hứa, một hành động thật, có bằng chứng −20.000đ ngay màn đầu.
- **Eyebrow** (chip `c-brand`): "Miễn phí · Ở TP.HCM"
- **H1** (`t-hero`): **"Gắn voucher trước, so giá sau."** (giữ từ landing cũ)
- **Đoạn dẫn** (`t-sub` lớn, một câu): "Mã của Grab, Be, Green SM và quà nhãn hàng tặng riêng. Gắn mã rồi mới so giá, nên giá bạn thấy là giá sau giảm." (`brand.shortPitch`)
- **CTA chính** `.btn`: **"Dùng ngay, miễn phí"** → https://frego.expo.app. Dưới nút có dòng `t-meta`: "Chạy trên trình duyệt, đăng nhập bằng số điện thoại."
- **CTA phụ** `.btn-o`: "Xem cách dùng" → #cach-dung
- **Trạng thái store:** một dòng chữ `t-meta`, không phải nút: "App iOS, Android: Sắp có".
- **Dải bằng chứng:**
  - Logo Grab, Be, Green SM cỡ 32 kèm câu "Dùng với app bạn đang có."
  - Ngay dưới là `independenceNote` (`t-meta`, màu đạt tương phản 4.5:1).
- **Cột phải:**
  - Điện thoại dựng lại theo **V32-SoGia**:
    - Tuyến Landmark 81 → Chợ Bến Thành.
    - `.fchip` loại xe có icon xe tím Frego (DECISIONS 4).
    - Các hàng hãng `.sel-on`/`.sel-off` có ô xe 3D tô màu hãng.
    - Chip `c-good` "Rẻ nhất". Dòng "Dùng 3 mã đã gắn: …".
    - Nút trong màn "Mở app Be ~…đ".
    - Dòng "Giá là ước tính sau voucher; giá cuối cùng do app hãng hiển thị."
    - Giá lấy từ seed DEMO, góc máy gắn chip "Minh hoạ".
  - Thẻ nổi **quà chào mừng** (vé `stub-brand`, vật 3D gift 56): "Quà chào mừng −20.000đ · FREGO20 · Be xe máy · 50 suất, nhận khi đăng nhập lần đầu".
- **Trên 390:**
  - Thứ tự: eyebrow, H1 (khoảng 36px), đoạn dẫn, CTA chính full width, CTA phụ, dòng "Sắp có", logo.
  - Thẻ quà chào mừng **chuyển thành thẻ thường** ngay dưới CTA, không ẩn như bản cũ.
  - Điện thoại thu nhỏ khoảng 300 rộng, đặt sau.
  - Khi cuộn qua hero, hiện **thanh CTA dính đáy** "Dùng ngay, miễn phí" (position: fixed, cao 64, có safe-area).

### 2. Cách dùng #cach-dung: 4 bước và bước sau chuyến
- **Mục đích:** giải thích luồng thật. Mỗi bước một câu và một ảnh màn v3.2 (theo mẫu ZaloPay, MoMo).
- **Eyebrow:** "Cách dùng". **Tiêu đề:** "Bốn bước trước mỗi chuyến".
- **Dẫn:** "Frego không đặt xe thay bạn. Frego tìm mã, trừ sẵn vào giá, rồi mở app hãng cho bạn." (giữ ý cũ, rút gọn)
- **Bốn thẻ `.e1`**, mỗi thẻ có số bước (`t-label` tím, đủ tương phản), vật 3D 56 và ảnh màn nhỏ:
  1. **Nhập điểm đến**, vật pin. "Gõ nơi bạn muốn tới."
  2. **Gắn voucher**, vật ticket, màn V32-GanVoucher. "Frego gắn mã giảm nhiều nhất cho mỗi hãng."
  3. **So giá sau voucher**, màn V32-SoGia. "Giá bạn thấy đã trừ mã."
  4. **Mở app hãng kèm mã**, màn V32-MoApp. "Grab mở sẵn điểm đến; Be, Green SM thì Frego chép sẵn địa chỉ để bạn dán."
- **Thẻ ngang "Sau chuyến"**, vật bell, màn V32-BaoGia: "Sau chuyến, Frego nhắc bạn báo giá thật để nhận điểm." Kèm thông báo mẫu +10 điểm.
- **Trên 390:** 4 thẻ xếp dọc, mỗi thẻ là một hàng (vật 3D 40 bên trái, chữ bên phải). Ảnh màn chỉ hiện ở bước 3, để trang nhẹ trong WebView.

### 3. Mỗi hãng một mã tốt nhất (gộp Sources và Mã công khai)
- **Mục đích:** cho thấy mã đến từ đâu và vì sao chỉ hiện mã dùng được.
- **Lý do gộp:** khối Sources cũ không bấm được và trùng ý với PublicCodes.
- **Tiêu đề:** "Chỉ hiện mã bạn dùng được". **Dẫn:** "Mỗi hãng dùng 1 mã mỗi chuyến. Frego chọn mã giảm nhiều nhất cho hãng và loại xe bạn chọn."
- **Ba cột thẻ**, mỗi thẻ một vật 3D:
  - **Mã của hãng** (logo 3 hãng): vé `stub-deal` "Green SM tự giảm 25%, không cần mã" kèm nguồn greensm.com và ngày kiểm. Chỉ đăng khi đã kiểm lại (quyết định mở số 6).
  - **Quà của quán gần điểm đến** (vật shop hoặc cafe): "Điểm đến gần quán tài trợ thì mã tự hiện."
  - **Mã theo thẻ, ví** (vật purse): "Chọn ngân hàng, ví bạn dùng để lọc mã. Frego chỉ lưu tên ngân hàng, loại thẻ, tên ví."
- **Hàng cam kết minh bạch** (3 chip `c-good`): "Ghi nguồn và giờ kiểm tra" · "10 lượt báo lỗi trong 24 giờ thì tự ẩn" · "Không lưu số thẻ, mật khẩu".
- **Bỏ:** chip Gmail (tính năng ĐỂ SAU). Bỏ VPBTRANSPORT nếu không gắn nhãn "Minh hoạ" (quyết định mở số 7).
- **Trên 390:** 3 thẻ xếp dọc, chip cam kết xuống dòng tự nhiên.

### 4. Quán gần điểm đến tặng mã #quan-tang-ma
- **Mục đích:** điểm khác biệt chính so với app hãng.
- **Eyebrow:** "Voucher tài trợ". **Tiêu đề:** "Đi tới gần quán nào, quán đó tặng mã".
- **Dẫn** (sửa theo spec): "Khi điểm đến nằm trong vùng quanh quán tài trợ và đúng khung giờ, mã của quán tự hiện ở bước gắn voucher."
- **Minh hoạ** theo ngôn ngữ thẻ V32-TrangChu "Đi tới quán này, được tặng mã":
  - Hai thẻ quán: Cà phê Mây (dải #FFE9D6, vật cafe 56) và Tiệm trà Sen (vật tea).
  - Mỗi thẻ có vé `.tk` + `stub-deal` "−20.000đ" / "−10.000đ", nhãn nguồn "Quán tặng", khoảng cách, chip `c-deal` "Còn N ngày".
  - Không dùng hạn tuyệt đối, vì HSD cũ đã qua.
  - Góc khối gắn chip "Minh hoạ".
- **Checklist** (icon check 20):
  - "Mã có hạn dùng và khung giờ."
  - "Quán chỉ thấy số liệu tổng, không biết bạn là ai."
  - "Quán hết ngân sách thì ngừng tặng; mã đã có trong Ví vẫn dùng tới hết hạn."
- **Trên 390:** hai thẻ quán cuộn ngang bằng CSS scroll-snap (không JS), checklist ở dưới.

### 5. Điểm thưởng #diem-thuong
- **Mục đích:** vòng "báo giá thật → nhận điểm → đổi voucher".
- **Tiêu đề:** "Báo giá thật, nhận điểm đổi voucher".
- **Trái, quy tắc lấy từ POINTS_RULES:**
  - Báo giá một chạm +10 điểm.
  - Nhập số tiền +50 điểm (lệch không quá 30%).
  - Nơi chưa có dữ liệu ×2.
  - Tối đa 300 điểm mỗi ngày.
  - Điểm không đổi ra tiền mặt.
- **Phải:**
  - Thẻ tím `.hero` "Điểm của bạn" với số 1.250 kèm chip "Minh hoạ", và thanh tiến độ.
  - Ba vé **`stub-brand` tím**, nhãn nguồn "Đổi điểm", vật coin 40:
    - −10.000đ (Be xe máy) · 500 điểm
    - −15.000đ (Green SM xe máy) · 1.000 điểm
    - −20.000đ (Grab ô tô) · 1.500 điểm
  - Nút trong vé là `.btn-2` "Đổi", vé thiếu điểm ghi chữ "Thiếu 250 điểm".
- **Bỏ:** "+50 điểm khi bật đọc biên nhận email" (ĐỂ SAU, DECISIONS 10) và thưởng giới thiệu bạn (M9 mới chạy DEMO).
- **Trên 390:** thẻ điểm lên trước, 3 vé xếp dọc, quy tắc ở dưới.

### 6. Cam kết #rieng-tu (nền tím, chữ trắng)
- **Tiêu đề:** "Frego làm việc cho người đặt xe".
- **Bốn ý**, mỗi ý một vật 3D 40 trong ô trắng 10%:
  - **Miễn phí cho người đặt xe** (vật purse): "Quán tài trợ trả tiền khi bạn mở app hãng kèm mã của quán." Mốc tính phí sửa theo FLOW_WEB, không còn ghi "khi mã được dùng".
  - **Không lưu số thẻ, mật khẩu** (vật lock).
  - **Quán không biết bạn là ai** (vật check): "Doanh nghiệp chỉ xem số liệu tổng."
  - **Ứng dụng độc lập** (vật compass): `independenceNote`.
- **Lý do:** đây là bằng chứng tin cậy thật duy nhất khi chưa ra mắt, đóng vai khối "Frego kiếm tiền từ đâu" như Capital One Shopping và FAQ của Rakuten.
- **Trên 390:** 4 hàng dọc.

### 7. Dải mời doanh nghiệp (ngắn)
- **Mục đích:** lối thứ hai sang trang 2. Không trộn lời chào quán vào hero (bài học từ Citymapper, Grab).
- **Nội dung:** thẻ `.e1` ngang nền #FFF4EB (token deal nhạt), vật shop 56.
  - Tiêu đề: "Bạn có quán ở TP.HCM?"
  - Câu: "Tặng mã giảm tiền xe cho khách đặt xe tới gần quán, chỉ trả khi khách mở app hãng kèm mã."
  - Nút `.btn-o` "Xem trang Doanh nghiệp".
- **Trên 390:** thẻ dọc, nút full width.

### 8. Câu hỏi thường gặp #cau-hoi (`<details>`, câu đầu mở sẵn)
- **Giữ 5 câu cũ:** có thu phí không; có đặt xe giúp không; giá có chính xác không; mã không dùng được thì sao; dùng dữ liệu nào.
- **Thêm:**
  - "Quà FREGO20 nhận thế nào?" Trả lời: 50 suất, phát khi đăng nhập lần đầu, hết suất thì dừng.
  - "Khi nào có app trên App Store, Google Play?" Trả lời: "Sắp có; hiện dùng được ngay trên trình duyệt tại frego.expo.app."
  - "Đang mở link trong Zalo hoặc Facebook?" Trả lời: hướng dẫn bấm ⋯ → Mở trong trình duyệt.
- **Bỏ:** câu "trả lời trong ngày" vì chưa có nguồn. Thay bằng hotline 0327 878 987 và hotro@frego.vn.
- **Chữ:** tiêu đề câu hỏi `t-card` 700.

### 9. CTA cuối #tai-app (khối tím)
- **Tiêu đề:** "Chuyến tới, gắn voucher trước khi đặt."
- **Dẫn:** "Đăng nhập lần đầu để nhận FREGO20 giảm 20.000đ cho chuyến Be xe máy, dành cho 50 người đầu tiên." Đã sửa theo `brand.ts`, bản cũ ghi "nhập điểm đến đầu tiên".
- **Nút:** trắng đảo màu, **cùng nhãn với hero**: "Dùng ngay, miễn phí".
- **Phụ:** dòng "App iOS, Android: Sắp có" và mẹo "Thêm vào màn hình chính".
- **QR:** bỏ QR mẫu. Nếu giữ thì trỏ tới trang `/tai-app` của Frego (quyết định mở số 4).
- **Trên 390:** ẩn QR. Hiện mẹo theo hệ điều hành và dải "Mở bằng trình duyệt" nếu đang ở WebView.

### 10. Chân trang
- **Giữ:** pháp nhân CÔNG TY TNHH GATLAS, hotline (tel:), ghi chú độc lập, các link pháp lý.
- **Thêm:** hotro@frego.vn và doanhnghiep@frego.vn.
- **Cột Doanh nghiệp:** "Trang doanh nghiệp", "Đăng ký", "Đăng nhập cổng", "Cách tính phí" (→ #chi-phi của trang 2).

---

### Trang 2: Doanh nghiệp (mở từ nút "Doanh nghiệp"), khung 1440

Đường dẫn: xem quyết định mở số 2, vì hiện `/doanh-nghiep` đang là cổng.

### 0. Đầu trang (biến thể)
- **Trái:** logo Frego và chip `c-deal` "Doanh nghiệp".
- **Menu:** Cách hoạt động · Chi phí · Báo cáo · Câu hỏi.
- **Phải:**
  - Link "Người đặt xe" quay về `/`.
  - Link chữ "Đăng nhập cổng" (nhãn rõ, thay cho "Xem cổng doanh nghiệp" dễ hiểu nhầm).
  - Nút `.btn-2` "Đăng ký".
- **Trên 390:** logo, "Đăng nhập", nút icon menu.

### 1. Hero
- **Eyebrow:** "Cho quán và cửa hàng ở TP.HCM".
- **H1:** **"Đưa khách đặt xe tới quán của bạn."** (giữ từ ForBusiness)
- **Dẫn:** "Tặng mã giảm tiền xe cho khách đặt xe tới gần quán. Chỉ trả khi khách mở app hãng kèm mã của quán: giá trị giảm + 3.000đ phí dịch vụ." Phí đọc từ `brand.serviceFeePerCode`.
- **CTA chính** `.btn`: **"Đăng ký doanh nghiệp"** → `/doanh-nghiep/dang-ky`.
- **CTA phụ** `.btn-o`: "Gọi 0327 878 987" (tel:).
- **Dòng `t-meta`:** "Frego duyệt trong 1 ngày làm việc (mục tiêu). Không cần cài app: quản lý trên web."
- **Cột phải:** điện thoại phía người dùng, thẻ V32-TrangChu "Đi tới quán này, được tặng mã" của Cà phê Mây (minh hoạ).
  - Bên dưới là bản đồ phẳng có vòng bán kính 500 m quanh vật pin 3D.
  - Chip "Minh hoạ".
- **Trên 390:** chữ, CTA full width, nút gọi, rồi tới hình. Thanh dính đáy "Đăng ký doanh nghiệp".

### 2. Mã của quán đến tay khách thế nào (4 bước, mẫu Xanh SM Merchant)
1. Khách nhập điểm đến gần quán (vật pin).
2. Mã của quán tự gắn, giá khách thấy là giá sau giảm (vật ticket).
3. Khách mở app hãng kèm mã. Đây là lúc tính phí (xe 3D tô màu hãng kèm logo).
4. Quán xem số lượt trong báo cáo (vật check).

- **Dòng chú:** "Quán không phải tự phát mã."
- **Trên 390:** 4 hàng dọc có đường nối.

### 3. Bạn kiểm soát được gì (mẫu Lyft "theo nhu cầu và ngân sách")
- **Tiêu đề:** "Theo vùng, giờ và ngân sách của bạn".
- **Các nhóm `.fchip`**, chỉ để hiển thị, có `aria-checked` cho mục mẫu:
  - **Vùng quanh quán:** 300 m · 500 m · 800 m · 1.000 m
  - **Mức giảm:** 10.000đ · 15.000đ · 20.000đ · 30.000đ
  - **Hãng xe:** logo Grab/Be/Green SM. **Loại xe:** Xe máy · Ô tô 4 chỗ · Ô tô 6–7 chỗ
  - **Khung giờ:** Giờ mở cửa · Giờ riêng
  - **Ngân sách tối đa, số mã tối đa mỗi ngày.** Tạm dừng bất cứ lúc nào.
- **Ghi chú:** "Đổi ngân sách không cần duyệt lại. Đổi hãng, mức giảm, vùng, ảnh hoặc địa chỉ thì Frego duyệt lại."
- **Trên 390:** mỗi nhóm chip là một hàng cuộn ngang.

### 4. Chi phí #chi-phi
- **Tiêu đề:** "Chỉ trả cho mã khách đã mở app hãng".
- **Thẻ công thức** (`p-mid`): "Giá trị giảm + 3.000đ phí dịch vụ, cho mỗi lần khách mở app hãng kèm mã".
- **Thẻ ví dụ** (chip "Ví dụ"):
  - "Mã giảm 20.000đ. 100 khách mở app hãng kèm mã: 100 × (20.000đ + 3.000đ) = 2.300.000đ."
  - "Mã đã tặng mà không ai dùng: 0đ."
- **Checklist tiền:**
  - Nạp ví trước bằng VietQR hoặc chuyển khoản.
  - Trừ lúc 00:05 hôm sau, một lần cho cả ngày.
  - Hãng báo không có chuyến thì hoàn tiền.
  - Ví hết thì chiến dịch tự dừng.
  - Mã đã tặng hết hạn cùng ngày kết thúc chiến dịch.
- **Ngân sách hoặc mức nạp tối thiểu:** [CHỖ TRỐNG].
- **Có thể thêm** máy tính nhỏ (chọn mức giảm × số khách). Phải render sẵn giá trị mặc định, JS chỉ để đổi số.
- **Trên 390:** thẻ công thức, rồi ví dụ, rồi checklist.

### 5. Báo cáo bạn sẽ thấy (mẫu Google Business Profile)
- **Hình:** thẻ dashboard dựng theo WebDnBaoCao, gắn chip "Số liệu minh hoạ" rõ ràng.
  - Mã đã tặng, mã đã dùng, đã chi, biểu đồ theo ngày.
  - Các bộ lọc: ngày, hãng xe, khung giờ. Khu vực khách gộp theo quận.
  - Không ghi "tháng 11". Số chỉ là mẫu.
- **Câu cam kết** (vật lock): "Bạn thấy số liệu tổng, không thấy ai nhận mã."
- **Trên 390:** dashboard rút còn 3 ô số và biểu đồ.

### 6. Banner quảng cáo (chỉ làm nếu chủ sản phẩm xác nhận DN 8 đã chạy, xem quyết định mở số 9)
- **Nội dung:** "Banner của quán hiện khi khách chọn hãng có mã của quán."
- **Quy định:** ảnh JPG/PNG/WebP ≤ 1 MB (nên 1200×675), tiêu đề ≤ 40 ký tự, nội dung ≤ 120 ký tự; không có SĐT, QR, logo hãng xe. Lượt xem đếm 1 lần mỗi chuyến.
- **Không quảng cáo "Ưu đãi tại quầy và mã quầy":** đang khoá, chờ backend M6/P10.

### 7. Đăng ký trong 4 bước
- **Bước:** Doanh nghiệp → Cửa hàng → Giấy tờ → Liên hệ (stepper `t-label`).
- **"Cần chuẩn bị":**
  - Tên trên giấy phép, tên hiển thị (≤ 60 ký tự), ngành.
  - Địa chỉ và ghim bản đồ; vùng tặng mã tính từ ghim.
  - Địa danh gần quán.
  - Giấy phép PDF hoặc ảnh ≤ 10 MB.
  - Ảnh mặt tiền thấy rõ biển hiệu.
- **"Sau khi gửi":** Frego duyệt trong 1 ngày làm việc và có thể gọi xác nhận, rồi nạp ví, rồi tạo chiến dịch đầu tiên.
- **CTA:** lặp lại `.btn` "Đăng ký doanh nghiệp". Đây là khối giữa trang, không thuộc màn đầu.

### 8. Câu hỏi cho doanh nghiệp (`<details>`)
- Phí bao nhiêu?
- Khi nào bị trừ tiền?
- Mã tặng mà không dùng thì sao?
- Hãng báo không có chuyến thì sao?
- Duyệt mất bao lâu?
- Đổi gì thì phải duyệt lại?
- Tôi có thấy thông tin khách không?
- Ví hết tiền thì sao?
- Có mức nạp tối thiểu không? [CHỖ TRỐNG]
- Frego có phải đối tác của Grab, Be, Green SM không? Trả lời bằng `independenceNote`.

### 9. CTA cuối (khối tím)
- **Tiêu đề:** "Sẵn sàng đưa khách tới quán?"
- **Nút:** trắng "Đăng ký doanh nghiệp".
- **Liên hệ:** doanhnghiep@frego.vn và hotline 0327 878 987.
- **Link:** "Đã có tài khoản? Đăng nhập cổng".

### 10. Chân trang: dùng chung với trang 1.

---

### Giữ, bỏ và lý do

| Giữ | Lý do |
|---|---|
| H1 "Gắn voucher trước, so giá sau.", tuyến Landmark 81 → Chợ Bến Thành, giá "~" có nhãn đọc | Định vị khác biệt duy nhất (Honey, Xanh SM). Khớp seed và DECISIONS 17 |
| Nút "Dùng ngay trên trình duyệt", nay đưa lên hero | Là CTA thật duy nhất khi app chưa lên store (Robinhood: "Sắp có" không được là ngõ cụt) |
| 4 bước, câu "Frego không đặt xe thay bạn", thẻ "Sau chuyến" | Đúng luồng spec, thật thà về giới hạn (bài học Obi về giá lệch) |
| Khối quán tặng mã, checklist riêng tư và ngân sách | Điểm khác biệt chính; GrabGifts không có cơ chế theo điểm đến |
| 3 cam kết minh bạch về mã công khai, cơ chế và bảng quà điểm | Khớp `brand.ts`, POINTS_RULES, seed |
| Khối cam kết nền tím, FAQ dùng `<details>`, chân trang pháp nhân và hotline | Tin cậy kiểu Việt Nam (Be, ZaloPay); chạy được không cần JS |
| Phí 3.000đ, nạp ví trước, báo cáo chỉ có số tổng | Công thức rõ như Uber Vouchers, Lyft |

| Bỏ hoặc sửa | Lý do |
|---|---|
| Nút store và QR mẫu dạng nút | Không bấm được, gây hiểu lầm (`global.avoid`) |
| Chip Gmail, "+50 điểm biên nhận email" | Tính năng ĐỂ SAU (DECISIONS 10) |
| Câu "trả tiền khi mã được dùng" | Mốc thật là khi mở app hãng kèm mã (FLOW_WEB 05/12/2026) |
| Câu "nhập điểm đến đầu tiên và nhận ngay FREGO20" | `brand.ts`: phát khi đăng nhập lần đầu |
| HSD 30/11/2026, 05/12/2026, "tháng 11", số 980/312/7.176.000đ không nhãn | Đã qua hoặc là số mẫu. Đổi sang "Còn N ngày" hoặc chip "Minh hoạ" (bài học TichLuy, Fetch) |
| Câu "tặng vì bạn hay đến khu này" | Lệch spec: cơ chế là điểm đến trong vùng 300 m–1 km và đúng giờ |
| Nút đen ink, nhiều nút tím "Đổi", bo 14/15, chữ 800 khắp nơi | Hệ nút và chữ v3.2 (GC-04) |
| Vé V3 khuyết tròn thò ra ngoài, vé đổi điểm tô cam | DECISIONS 18, quy tắc cuống vé RECIPE32 |
| Eyebrow viết hoa, icon nét 1.9/26px | v3.2 cấm viết hoa toàn bộ; thang icon 16/20/24 nét 2 |
| Link "Cho doanh nghiệp" bị ẩn trên điện thoại | Yêu cầu có lối vào doanh nghiệp ở đầu trang |
| Khối Sources đứng riêng | Gộp vào khối 3 vì trùng ý và không bấm được |
| Thẻ nổi bị ẩn trên điện thoại | Mất bằng chứng −20.000đ; chuyển thành thẻ thường |

Không thêm: số người dùng, đánh giá sao, logo báo chí, nhận xét khách hàng, logo quán thật, huy hiệu chứng nhận (`vn.avoid`, `global.avoid`, `b2b.avoid`). Không thêm form dài trên landing, vì đã có `/doanh-nghiep/dang-ky`.

### Quyết định mở cần chủ sản phẩm chốt

1. **Font landing:** giữ Be Vietnam Pro theo app (spec ghi "cùng màu, font với app") hay đổi sang Inter như CLAUDE.md. Cần chốt thành văn bản.
2. **Đường dẫn trang Doanh nghiệp:** `/doanh-nghiep` đang là cổng. Hai phương án:
   - (a) Trang giới thiệu đặt ở `/doanh-nghiep`, cổng chuyển sang `/doanh-nghiep/dang-nhap`. Đổi đường dẫn đang được trỏ tới nên cần duyệt.
   - (b) Trang giới thiệu đặt ở đường dẫn mới, ví dụ `/cho-doanh-nghiep`.
3. **CTA chính trang người dùng:** "Dùng ngay, miễn phí" (mở web app, đề xuất) hay "Nhận báo khi ra mắt". Phương án sau phải thu SĐT hoặc email, đụng quyền riêng tư và POLICY.
4. **QR:** bỏ hẳn, hay trỏ tới trang `/tai-app` của Frego (cần làm trang này) để đổi đích khi lên store.
5. **Phí dịch vụ 3.000đ:** `brand.ts` ghi "số mẫu cần chốt", spec ghi đã chốt 27/11/2026. Cần thống nhất trước khi in lên trang Doanh nghiệp.
6. **Ưu đãi Green SM tự giảm 25% đến 28/02/2027:** kiểm lại trên greensm.com hoặc xanhsm.com rồi mới đăng. Đồng thời chốt cách gọi trên landing: "Green SM" hay "Xanh SM".
7. **Mã công khai mẫu (VPBTRANSPORT, đối tác VPBank, MoMo…, chế độ record_only):** chỉ đăng kèm "Minh hoạ", hay bỏ cho tới khi có mã thật trong kho.
8. **Điểm báo giá:** DECISIONS vẫn mở câu +10 hay +50. Landing đang dùng đúng POINTS_RULES (một chạm +10, nhập số tiền +50).
9. **Banner quảng cáo (DN 8):** đã chạy thật để quảng cáo chưa. Ưu đãi tại quầy giữ ẩn cho tới khi M6/P10 xong.
10. **Ngân sách hoặc mức nạp tối thiểu, số mã tối đa mặc định:** cần số để điền [CHỖ TRỐNG] và câu FAQ.
11. **Câu "không phí đăng ký, không chi tối thiểu"** (kiểu Lyft, Uber): chỉ ghi nếu đúng chính sách.
12. **Thưởng giới thiệu bạn (+200/+100):** có đưa lên landing không (M9 mới chạy DEMO).
13. **JSON-LD:** bỏ `operatingSystem "iOS, Android"` cho tới khi lên store. Làm lại `og-frego.png` với logo mới.
14. **Ảnh 3D cho web:** chấp thuận chép bộ vật và xe từ `apps/mobile/assets/3d` sang `apps/web/public/3d`. Thay các id thiếu trong `canvas/_blob` (lixi, chart-up, group, wave).
15. **Dải "Mở bằng trình duyệt" khi phát hiện Zalo/FB:** chốt câu chữ và việc dò User-Agent.

Tệp liên quan: `G:/Dev/Frego/apps/web/src/app/page.tsx`, `G:/Dev/Frego/apps/web/src/components/landing/`, `G:/Dev/Frego/packages/core/src/brand.ts`, `G:/Dev/Frego/docs/design/v32/v32.css`, `G:/Dev/Frego/docs/design/v32/canvas/LandingFrego.dc.html`.