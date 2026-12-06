# Quyết định người dùng đã đưa ra (phải được giữ ở v3.1)

Từ comment trên canvas (bản V3 trước đó) — áp dụng cho màn V31 tương ứng và các màn tương tự:
1. Card xe: bỏ chữ "Xe máy"/"Ô tô" thừa khi đã có icon xe; áp cho mọi card tương tự.
2. BaoGia: bỏ khối "Muốn chính xác hơn…".
3. BaoGia: nút "Xem điểm và đổi voucher" đổi thành nút chuyển sang Khám phá (V3-KhamPha…, màn 5a).
4. SoGia: các tab loại xe dùng icon như phiên bản cũ (icon xe, không chỉ chữ).
5. TrangChu: hàng chọn loại xe đặt DƯỚI các nút "Lưu vị trí"; dùng icon giống trang So giá.
6. Luồng: người dùng chọn loại phương tiện trước → 2a Gắn voucher (BỎ bước 2b) → 2c.
7. ChiTietVoucher: chữ "−20.000đ" không được quá to chèn phần bên cạnh; tỷ lệ chữ cân đối.
8. Bố cục chuyên nghiệp, cân đối.
9. Luồng phải cho phép quay lại chọn địa điểm đi khác (không bị kẹt).
10. Bỏ phần đọc biên nhận Gmail (tính năng "để sau").
11. Nút "Chép mã" thừa ở nơi đã mở app kèm mã — không thêm lại.
12. ViVoucher: thẻ nhà tài trợ có địa chỉ ở dưới.
13. Nền khu xe màu trắng cho nổi bật; logo hãng ở góc trên trái ô xe; xe tô màu thương hiệu (Grab xanh, Be vàng, Green SM xanh ngọc).
14. BaoGia: ô chọn "Rẻ hơn / Đúng khoảng / Đắt hơn" dùng icon nét đơn giản (đã sửa, giữ nguyên).
15. Dùng ảnh 3D Thiings (bản free) cho minh hoạ; không emoji.
17. Giá xe hiện số trung bình có dấu ~ ("~7.000đ"), không hiện khoảng "5.000–9.000đ"; trung bình làm tròn tới nghìn (04/12/2026).
16. (Thay đổi 04/12/2026 theo yêu cầu "UI v3.1 thiếu các phần 5") Khám phá và thanh 5 tab ĐÃ chuyển sang v3.1 — mọi link trong V31 phải trỏ V31-KhamPha*.
18. Thẻ vé: khuyết là hình bán nguyệt 18×9 nằm trong thẻ, không có nửa thừa bên ngoài (04/12/2026).
19. Thẻ vé đã có logo hãng thì không ghi tên hãng dưới số tiền (giữ dạng ẩn cho trình đọc màn hình) (04/12/2026).
20. Tấm Quán/Địa điểm: 2 nút "Chỉ đường" (phụ, Google Maps) + "Đặt xe" (chính) thay cho "Đặt xe tới đây" (04/12/2026).
21. Tấm trượt trên bản đồ không có nút X: đóng bằng thanh ngang hoặc chạm bản đồ; chỉ hộp hỏi đồng ý mới giữ X (04/12/2026).
22. Tiêu đề tấm danh sách trên bản đồ là "Khám phá", không dùng "Quanh đây" (04/12/2026).
23. Thẻ trạng thái Khám phá dùng hộp quà 3D (gift), không dùng la bàn (04/12/2026).
24. BỎ 5h "Lượt dừng chờ xác nhận": không ghi nơi người dùng dừng; "Đã đến" chỉ tính từ chuyến đặt qua Frego (04/12/2026).
25. 0e Quyền dữ liệu gồm Vị trí, Ghi khám phá, Kết nối danh bạ, Góp dữ liệu, Voucher tặng riêng; 5f/5g chỉ hiện khi chưa bật ở 0e (04/12/2026).
26. Cặp nút Chỉ đường/Đặt xe: cao 56, chữ 16, không icon; Chỉ đường viền tím nền trắng, Đặt xe tím đặc (04/12/2026).
27. Vật 3D theo loại địa điểm: 41 loại ở board V31-ThanhPhanDiaDiem, id trong thiings/place_blobs.json; khách sạn để sau (tab Lưu trú) (05/12/2026).
28. Địa điểm thường (không tặng mã) cũng dùng vật 3D theo loại, không dùng icon nét trong ô xám (05/12/2026).
29. Nút trên vé ở bước gắn voucher (GanVoucher, GanVoucherXe) ghi "Chọn" cho cả hai trạng thái, thay "Gắn"/"Đã gắn". Phân biệt bằng kiểu nút như code: đã chọn nền tím nhạt có dấu tích, chưa chọn nút viền; trình đọc màn hình đọc trạng thái chọn. Không dùng tím đặc trên vé, giữ quy tắc một nút tím đặc mỗi màn (06/12/2026).
30. Landing page (LandingFrego) là thiết kế riêng, không theo quy tắc chữ của app: giữ nhãn mục viết hoa ("Cách dùng"...) như bảng. Quy tắc "không viết hoa toàn bộ nhãn" của RECIPE32 chỉ áp cho app (06/12/2026).
31. Khám phá: khối dưới bản đồ là ô "Tìm quán, địa điểm" (cùng kiểu ô tìm của Rủ bạn 5j1) thay thẻ "Trong vòng 1 km" của V32-KhamPha. Gõ tên hiện tối đa 4 kết quả ngay trên ô; chọn thì bản đồ bay tới và mở tấm chi tiết. Tấm "Khám phá" (Đề xuất/Gần đây/Hay đến) vẫn mở từ thẻ trạng thái ở đầu màn. Chủ sản phẩm yêu cầu (06/12/2026).
32. Khám phá: lớp ô lục giác ("Lớp khám phá") mặc định TẮT khi vào màn; chỉ bật khi người dùng bấm nút lục giác để xem những nơi mình đã đi qua. Thay cho bảng V32-KhamPha/V32-KhamPhaViTri vẽ lớp ô bật sẵn. Chủ sản phẩm yêu cầu (06/12/2026).
33. Rủ bạn 5j1 (V32-RuBanChonNoi): nút chính ghi "Mời bạn bè" thay "Tiếp: chọn bạn"; nhãn đọc "Mời bạn bè cùng đến <tên nơi>". Chủ sản phẩm yêu cầu (06/12/2026).
34. Khám phá, ghim bản đồ: vật 3D chỉ còn ở nơi đã thả tim (ô trắng có tim đỏ), quán đang tặng mã (viên thuốc cam) và ghim đang chọn. Địa điểm Frego chưa thả tim vẽ kiểu Google: chấm 22 màu theo loại có icon trắng, tên cùng màu (ăn uống cam, cà phê nâu, mua sắm xanh dương, công viên xanh lá, bảo tàng và tham quan xanh ngọc, nhà ga xanh đậm, còn lại xám; token `mapPoi*`). Cách vẽ địa điểm có sẵn của nền bản đồ (bản web): xem #35. Thay `.kp-poi` chấm trắng có vật 3D của V32-KhamPha và sửa phần ghim của #27, #28 (hàng danh sách vẫn dùng vật 3D). Chủ sản phẩm yêu cầu (06/12/2026).
35. Khám phá bản web: nền bản đồ tô lại kiểu Apple Maps (ảnh mẫu: app Bump trên iPhone), chỉ màn Khám phá; bản đồ chuyến và màn chọn điểm giữ Positron. Đất be ấm, nhà be viền mảnh, công viên và cỏ xanh lá, nước xanh dương nhạt, đường trắng viền be, tên đường viết hoa chữ thưa, ẩn tên khu phố/phường từ mức xem phố (token `mapExplore*`). Địa điểm có sẵn của nền: chấm 18 MỘT MÀU XÁM có icon loại trắng, tên 13 đậm màu xám (token `mapPoiBaseDot`, `mapPoiBaseText`), tự xuống dòng, đặt thưa và nhường chỗ cho tên đường. Chạm rồi thả tim thì nơi đó thành ghim dự án (ô trắng có vật 3D, tim đỏ); ghim Frego chưa thả tim giữ chấm 22 màu theo loại. Nguồn vẫn là OpenFreeMap (không key); bản app iOS dùng Apple Maps thật. Chủ sản phẩm chọn (06/12/2026).
36. Khám phá: nón chỉ hướng có cả ở bản web, lớp ô lục giác gộp theo mức phóng (chủ sản phẩm 06/12/2026). Nón (`.kp-me`, bảng V32-KhamPha) đọc la bàn của trình duyệt (`webCompass.ts`): Android có ngay khi đã cho vị trí; iPhone xin quyền "chuyển động và hướng" khi bấm nút "Về vị trí của tôi"; trình duyệt không có la bàn (máy tính, một số trình duyệt trong Zalo/Facebook) chỉ có chấm. Lớp ô: phóng xa không tắt nữa mà gộp thành ô lớn hơn (cạnh 150 → 300 → 600 m… tới 38,4 km, `hexGridFor` trong core), ô lớn tính là đã mở khi chứa tâm một ô 150 m đã mở; ô trên màn 390×844 bản web rộng khoảng 23–46 px (bảng ~31 px). Mã ô lưu trên máy vẫn là ô 150 m. Ghim và chip lọc vẫn ẩn khi phóng xa như cũ.
37. Khám phá: ô lục giác cạnh 10 m thay ~150 m (chủ sản phẩm 06/12/2026; lệch plan Khám phá mục 3 và GUIDE5 "~150 m"). Ghi và vẽ ô 10 m thật (`HEX_SIZE_M`); ghi vị trí chính xác cao mỗi ~15 m (bản web thêm `enableHighAccuracy`), bỏ lần định vị sai số > 30 m, đứng yên dao động không mở ô, mất tín hiệu quá 200 m thì không nối. Ô mới lưu ở khoá `frego.explore.cells.v2`; mã ô 150 m cũ (khoá `.v1`) giữ nguyên trên máy, mỗi lần nạp trải ra thành các ô 10 m nằm trong nó (chỉ trong bộ nhớ, không ghi bản trải ra), nên số "ô đã mở" tăng ~225 lần; "Xóa dữ liệu khám phá" xoá cả hai khoá. Lời cam kết riêng tư đổi thành "ô khoảng 10 m" (hộp đồng ý, Quyền dữ liệu, Cài đặt quyền, Bản đồ khám phá); câu "không lưu đường đi" và việc có hỏi lại người đã đồng ý hay không còn chờ chủ sản phẩm. Bản web có WebGL vẽ lớp ô trong MapLibre (`fogLayer.web.ts`), dưới chữ của nền: ô thu nhỏ theo bản đồ tới khi hẹp ~6 px mới gộp (20, 40, 80 m…, ô gộp rộng 6–12 px), viền mảnh và nhạt dần, thành lớp lưới mịn; trần 20.000 ô. Không có WebGL thì SVG Leaflet tối đa 900 ô; bản app native giữ trần 500 ô (ô gộp thô hơn, làm sau cùng bản native). Ngưỡng ẩn ghim khi phóng xa vẫn đo bằng ô 150 m. Thay phần "~23–46 px" và "mã ô lưu vẫn là ô 150 m" của #36.
38. Khám phá, tên địa điểm trên bản đồ: chữ 10 px nét thường (không đậm), một màu xám `mapPoiBaseText`, cho cả ghim Frego chưa thả tim (`PoiPin`, trước 12 đậm 700 cùng màu loại) và điểm có sẵn của nền bản web (trước 13 đậm). Chấm 22 vẫn màu theo loại; tên ghim nơi đã thích (tím, 12 đậm), viên tặng mã và tên đường giữ nguyên. Sửa phần "tên cùng màu" của #34 và "tên 13 đậm" của #35. Chủ sản phẩm yêu cầu (06/12/2026: chữ hơi lớn, nhiều tên có màu).
39. Khám phá: nơi đã lưu (thả tim) hiện ở mọi mức phóng, kể cả xem cả nước. Phóng xa quá ngưỡng (nhiều quận, `isZoomedOut`) thì không ẩn hết ghim như trước mà chỉ tải và vẽ nơi đã thích (`pins(bounds, "liked")`, dịch vụ bỏ bước tải địa điểm thường); quán đã thích còn tặng mã vẫn là viên số tiền. Chip lọc vẫn tắt, thẻ "Phóng gần hơn…" ghi "Đang phóng xa: chỉ hiện nơi bạn đã lưu". Chưa gộp ghim chồng nhau khi phóng xa (vd. nhiều nơi trong TP.HCM chồng thành một chỗ). Chủ sản phẩm yêu cầu (06/12/2026).
40. Bản đồ web (Khám phá, bản đồ chuyến, chọn trên bản đồ): mọi tên trên nền bản đồ dùng tiếng Việt `name:vi` của OSM ("Thái Lan", "Lào", "Campuchia", "Phnôm Pênh", "Băng Cốc", "Biển Đông"), không có thì tên chữ Latin (`name:latin`), cuối cùng tên địa phương (`VI_NAME` trong `BaseLayer.web.tsx`). Trước đó dùng tên địa phương nên nước khác hiện chữ Thái, Lào, Khmer, Hán. Tên trong nước không đổi. Dữ liệu `name:vi` của OSM có chỗ là tên cũ hoặc sai (vd. Singapore "Tân Gia Ba", Yangon "Ngưỡng Quang"), chấp nhận. Bản app native dùng bản đồ của hệ điều hành. Chủ sản phẩm yêu cầu (06/12/2026).
41. QT 14 · Địa điểm trên bản đồ (bảng WebQtDiaDiem, route `/quan-tri/dia-diem`, mục "Địa điểm trên bản đồ" trong nhóm Dữ liệu): bảng có tab Tất cả / Đang hiện / Đã ẩn, tìm không dấu, lọc Loại, Quận, Nguồn bằng nút có menu (`FilterMenu`, lọc nằm trên URL), 10 dòng một trang; khung sửa/thêm có ghim, cảnh báo dời ghim > 80 m và trùng chỗ < 100 m, lịch sử từ nhật ký. Canvas ghi theo khuyến nghị của kế hoạch QT 14 (chưa duyệt): ẩn chứ không xoá, người đã lưu vẫn giữ nơi bị ẩn, bản sửa tay không bị lần nhập OSM ghi đè. Mọi nút ghi (Lưu, Ẩn, Hiện lại) khoá "Chờ nối hệ thống" tới khi có RPC; bảng chưa có cột ẩn nên tab Đã ẩn luôn trống. Hỏi lại trước khi ẩn đặt ngay trong chân khung thay cho hộp thoại riêng của bảng, vì hộp thoại chồng lên khung trượt làm Esc đóng cả hai. Màu chấm loại dùng token web `--color-poi-*` (cùng màu app). 06/12/2026.

# Câu hỏi sản phẩm còn mở (KHÔNG tự sửa, chỉ ghi lại nếu gặp)
- Báo giá thật được +10 hay +50 điểm (các màn đang có thể lệch nhau — báo lệch nhưng không tự chọn).
- Viền ô nhập #C9CDD8 tương phản 1.6:1.
- QuyenRiengTu nút quay lại về đâu.
- ThemDiaDiem link "Chọn trên bản đồ".
- Icon "chuông" là chuông bàn.
- Một kiểu nút đóng sheet thống nhất.
- Chiều cao nút 52 hay 56.
