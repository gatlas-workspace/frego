# Tiến độ

Cập nhật: 05/12/2026 · Trạng thái mới nhất: mục cuối file. Mục "Bước tiếp theo" ở dòng 333 viết 04/12, trước khi đổi sang C rồi về A; bước hiện hành ở mục cuối file.

## Đã xong

- **Rà luồng canvas UI v3 (04/12/2026, bản 1796379174)**, chỉ thiết kế, chưa code:
  - Rà 6 nhóm luồng và các trạng thái chung.
  - **Thêm 14 màn**:
    - 1f Chọn điểm đón trên bản đồ; 1g Trang chủ của khách.
    - 2g Mở app Be kèm mã; 2h Mở app khi chuyến chưa có mã; 2i Quảng cáo dạng popup gọn; 2j Bản đồ chuyến có ghim quán.
    - 3h Ví của khách; 3i Mã đã dùng, hết hạn hoặc tạm ẩn.
    - 4g Sửa thông tin; 4h Quyền dữ liệu mở từ Tài khoản; 4i Thông báo của khách.
    - 5g Đồng ý ghi khám phá; 5h Xác nhận nơi vừa ghé; 5i Người thích địa điểm.
  - **Sửa liên kết ở 29 màn cũ**:
    - 2b So giá trước đó trỏ vào màn Mở app của bản v2.
    - Đường của khách trước đó rơi vào dữ liệu của người đã đăng nhập.
    - Tài khoản trước đó mở màn quyền dữ liệu của bước bắt đầu.
    - Thêm trạng thái vào các màn có sẵn, ví dụ: phóng xa, ngoài giờ, lỗi tải, không chép được mã.
  - **Nút Khám phá** đổi sang biểu tượng Frego ở mọi màn.
  - Đã bỏ 32 đề xuất, kèm lý do trong kết quả rà. Ví dụ:
    - Trợ giúp: thay bằng hàng hotline ở Tài khoản.
    - Điều khoản: dùng trang web.
    - Tìm trong Khám phá: cần chốt thêm.
    - Sửa, xóa địa điểm đã lưu: cần chốt thêm.
- **Logo mới (04/12/2026)**: chốt bản `docs/logo-de-xuat/vong-5` — vé trắng chữ FREGO chuyển màu, quạt 5 vé màu hãng phía sau (Grab, Green SM, ZaloPay, cam ShopeeFood/Lalamove/Ahamove, Be — màu gần đúng, chưa đối chiếu bộ nhận diện chính thức), răng cưa 5 nét cùng thứ tự màu. Đã thay: icon app, icon Android (tiền cảnh thu vào vùng an toàn, nền tím, đơn sắc chỉ vé trước), màn chờ, favicon, icon PWA (192/512/maskable/apple-touch), favicon + apple-icon web; ô chữ "F" thành ảnh logo ở `BrandLogo kind="frego"`, `Wordmark` (thêm biểu tượng cạnh chữ), web `FregoMark`, `LogoMark` landing, `PushNotif` web. Cách sinh lại: `docs/logo-de-xuat/vong-5/tao-logo.py`. Chưa đổi: ảnh `og-frego.png` (còn chữ F trong thông báo mẫu), canvas UI v3. Icon app trên máy chỉ đổi khi build lại bản cài (EAS update không đổi được icon).
- **Bản 3.0.6 – cải thiện sau QA + đổi nốt sang v3 (27/11/2026)**:
  - Luồng: OTP tự gửi khi đủ số; DEMO số mới tạo tài khoản mới (`demoSignUp`), người cũ đăng nhập lại thấy "Chào mừng bạn trở lại!" và về Trang chủ; mở thẳng đường dẫn sâu chờ dữ liệu tải xong (`WhenApiReady`); tấm `ModalSheet` phủ toàn màn.
  - Lời văn đúng sự thật: Frego chỉ biết bạn đã *mở app hãng kèm mã*, không biết hãng đã ghi nhận mã — đổi thông báo ("Chuyến Be với mã FREGO20 thế nào?"), chip ở Báo giá, mô tả Cài đặt thông báo, landing; migration `20261127001300_honest_code_used.sql`.
  - Đổi sang v3: vé quà tặng riêng ở Ví (`GiftTicket`), vé chi tiết voucher 3 tầng có nút Chép (`VoucherHero`), Lịch sử gom thẻ theo ngày, đầu trang Thông báo (nút cài đặt), `ScreenHeader`, `ListRow`, `MonoLogo`, `RewardTicket`.
  - Kiểm lại toàn bộ bằng vai người dùng mới (đăng ký → nhập mã giới thiệu → chuyến → thông báo → báo giá → thưởng giới thiệu 200/100) và chế độ khách. Test 114/114, typecheck, lint sạch.
- **Sửa tìm đường (27/11/2026)**: bản đồ hiện đường thẳng vì máy chủ Valhalla báo lỗi 442 "không có đường" — chi phí `motorcycle` (thử nghiệm) hay hỏng ở TP.HCM, và điểm trong khu hạn chế (sân bay) không có đường. Đổi xe máy sang `motor_scooter`; gặp lỗi 442 thì hỏi lại một lần với `ignore_access` (cùng hạn chờ 5 giây). Thêm 2 test (108/108).
- **Bản 3.0 – UI v3 vào code (27/11/2026, phần app)**: token v3 (bo thẻ 16, viền 1px, nền `#F5F6FA`); bộ hiệu ứng `components/motion` (Rise, SlideUp, Pop, Fill, Float, Blink, Shimmer dùng chung một vòng lặp, `pressScale`; tắt khi bật Giảm chuyển động; chỉ `Animated`, không thêm thư viện). Màn đã đổi: Trang chủ (ảnh bìa "Sài Gòn tím" vẽ bằng SVG có xe chạy, hoặc ảnh do quản trị đặt + lớp phủ; thẻ quán cuộn ngang dừng đúng thẻ), Gắn voucher (gom theo hãng), So giá (ô loại xe có hình, chọn hãng rồi bấm nút, chip số tiền giảm, giờ tới nơi, khung xương khi đổi loại xe, hộp khách đăng nhập), Mở app (thẻ xe hai tầng, khối mã mới), Báo giá (khối chụp ảnh tại quán +50), Ví (tab gạch chân có huy hiệu, Ví lần đầu), Điểm thưởng (thanh điểm chạy, dòng giới thiệu), Tài khoản (thẻ giới thiệu, thẻ khách), Giới thiệu bạn bè (màn mới `gioi-thieu`), Thông tin (ô mã giới thiệu cuối form khi tạo tài khoản), Chào mừng (vé trôi), OTP (con trỏ nhấp nháy), Lịch sử, Thông báo (hiện dần). Thành phần v2 không còn màn nào dùng (chỉ còn ở trang `/dev/thanh-phan`): `Banner`, `DealRow`, `Shortcut`, `PriceRowCard` — chờ duyệt xóa.
- **Bản 3.0 – phần máy chủ và web**: giới thiệu bạn bè (thưởng 200/100 khi người mới báo giá thật chuyến đầu, nhập mã trong 7 ngày, trần 10 lượt/tháng, khóa tài khoản → giữ lại kiểm tra; RPC `check_referral_code`, `apply_referral_code`, `my_referrals`, `referral_owner_name`, `admin_set_referral_status`; tab "Giới thiệu" ở QT 8; trang mời `/moi/[ma]`), ảnh bìa Trang chủ (bảng `app_banners`, kho `app-banners`, RPC `active_home_cover`, trang QT 13 `/quan-tri/anh-bia` kiểm 1170×630 ≤ 500 KB và tương phản chữ trắng ≥ 4,5:1), ảnh tại quán (+50 điểm, bảng `shop_photos`, kho riêng `checkin-photos`, kiểm ≤ 150 m, trong 24 giờ, ảnh không trùng; hàng chờ duyệt `/quan-tri/anh-tai-quan`). Migration `20261127001200_v3_referral_cover_photo.sql`. Test 106/106, typecheck và lint sạch (27/11/2026).

- **App người dùng (Expo)**: đủ 24 màn bản "UI nâng cấp" + 21 thành phần UI. Luồng chính chạy thật trên dữ liệu: tìm điểm đến → tự gắn voucher → so giá sau voucher → mở app hãng kèm mã (chép mã, deep link Grab mở sẵn điểm đến) → thông báo mã đã dùng → báo giá thật → cộng điểm. Ví voucher (3 tab, lọc "Hợp thẻ, ví của tôi"), chi tiết voucher/mã, điểm thưởng (đổi quà), lịch sử, tài khoản, liên kết, thông báo, cài đặt, đăng nhập OTP, chế độ khách.
- **Web**: landing page + chính sách dữ liệu + điều khoản (bản nháp); cổng doanh nghiệp DN 0–7; quản trị QT 1–12; đăng nhập (DEMO: chọn vai trò; Supabase: email + mật khẩu).
- **packages/core**: brand, định dạng VND/ngày, icon, ước tính giá, bộ máy gắn voucher, 4 services (người dùng, doanh nghiệp, quản trị, vận hành tiền-điểm-dữ liệu), dữ liệu mẫu khớp thiết kế.
- **Supabase**: 28 bảng + 2 view công khai, RLS mọi bảng, quyền cột, 17 RPC, trigger (tạo hồ sơ, chặn chủ quán tự duyệt/tự chạy lại chiến dịch Frego đã dừng, đổi địa chỉ thì duyệt lại), seed sinh từ TypeScript.
- **Quà chào mừng FREGO20**: 20.000đ chuyến Be xe máy, 50 suất (đã chốt 27/11/2026), hết suất thì dừng phát (JS + SQL, có test).
- **Quy tắc điểm** theo thiết kế: +10 một chạm, +50 nhập số tiền (chỉ khi lệch ≤ 30% ước tính), ×2 nơi chưa có dữ liệu, tối đa 300 điểm/ngày.
- **Kiểm tra**: `pnpm test` (7 test nghiệp vụ, khớp số liệu thiết kế), `pnpm db:test` (migration + seed + RLS theo 4 vai trò + RPC), `pnpm typecheck`, eslint web, `next build`, `expo export`; chụp màn hình mọi trang web ở 1440 và 390 px, mọi màn app ở 390 × 844 (và 320 × 568) — không lỗi console, không tràn ngang.
- Tài liệu: `docs/spec.md`, `docs/decisions/0001`, `0002`, README, CLAUDE.md, CI (gitleaks, typecheck, test, test SQL, build).

- **Tấm trượt màn 2 Gắn voucher và 2b So giá** (27/11/2026): chạm hoặc kéo thanh kéo xuống để thu gọn (còn tiêu đề + nút), bản đồ giãn hết màn; kéo lên/chạm để mở lại. `Sheet` có `collapsed`/`onCollapsedChange`, `MapHeader` có `expanded`.
- **Bản đồ thật + quán tài trợ quanh điểm đến** (27/11/2026, kế hoạch `docs/plan.md`): `components/map/MapSurface.tsx` (react-native-maps: Apple Maps iOS, Google Maps Android) và `MapSurface.web.tsx` (Leaflet + tile OpenStreetMap). Điểm đi, điểm đến, đường nối thẳng (chưa theo đường phố), ghim quán có chiến dịch đang tặng mã trong 1 km quanh điểm đến (`svc.nearbySponsors`, `SPONSOR_NEARBY_M`), chạm ghim → thẻ quán + vùng tặng mã + "Đi tới quán này" (`planTrip('biz:…')`, ưu tiên mã của quán). 3 test mới. Đã thử trên web 375×812.
  - Tile web dùng `tile.openstreetmap.de`: **DNS VNPT không phân giải `*.openstreetmap.org`** (kiểm 27/11/2026; DNS 8.8.8.8 thì được). Máy chủ tile công cộng chỉ hợp thử nghiệm; ra mắt thật cần máy chủ tile riêng hoặc nhà cung cấp trả phí.
  - Google Maps key Android: biến `GOOGLE_MAPS_ANDROID_KEY` (đọc ở `apps/mobile/app.config.js`), chưa có key.
  - Chưa thử trên máy iOS/Android thật.
  - Giao diện theo bản đồ thongtincty (27/11/2026, nền sáng): ghim tròn 44px (logo quán, chưa có thì icon ngành), gom cụm bong bóng xanh lá khi ghim gần nhau (`clusterPins` trong `core/geo.ts`, tự viết, không thêm thư viện; chạm cụm → phóng to), chấm xanh "Vị trí của bạn" ở điểm đi, vòng 1 km quanh điểm đến, nút +/− và ô "Quán tài trợ N trong 1 km" + nút canh lại (`components/map/MapControls.tsx`). Nền web: tile OSM làm nhạt bằng CSS (`map.css`) cho gần CARTO Positron — CARTO bắt buộc key (không key: ảnh "API KEY REQUIRED"). Thêm icon `minus`, `locate`. 2 test mới (13/13).

- **Nền Positron + đường đi thật** (27/11/2026, kế hoạch `docs/plan.md`, nghiên cứu `docs/research/tim-duong.md`):
  - Nền web: kiểu Positron của OpenFreeMap (giống CARTO Positron của thongtincty, không cần key) qua `maplibre-gl` + `@maplibre/maplibre-gl-leaflet`, nhãn tiếng Việt; không có WebGL thì quay về tile raster OSM. Worker MapLibre chép vào `apps/mobile/public/vendor` bằng `scripts/copy-map-worker.mjs` (chạy trước `web`/`start`/`export:web`; thư mục bị gitignore). App iOS/Android giữ bản đồ mặc định như thongtincty.
  - Tìm đường: `packages/core/src/routing.ts` (Valhalla; xe máy = `motorcycle`, ô tô = `auto`; quá 5 giây/lỗi → ước tính cũ). `createUserService(db, { router })`; `planTrip` dùng **đường xe máy thật cho km, phút, giá** (đã chốt); `routeLine(plan, loại xe)` cho tab ô tô ở So giá. Nhớ kết quả, mỗi chuyến + loại xe hỏi một lần.
  - Máy chủ: `EXPO_PUBLIC_ROUTING_URL` (trống = FOSSGIS Valhalla công cộng, chỉ để thử, tối đa 1 lượt/giây; "off" = tắt). **Trước khi ra mắt: tự chạy Valhalla** với dữ liệu OSM Việt Nam.
  - Chính sách dữ liệu (web, bản nháp): thêm câu về gửi tọa độ điểm đón/đến tới máy chủ tìm đường.
  - Lưu ý: test vẫn dùng ước tính (không truyền router) nên số liệu khớp thiết kế giữ nguyên; app thật hiện "5,9 km · khoảng 17 phút" cho Landmark 81 → Chợ Bến Thành. Giá mọi loại xe tính theo km/phút của đường xe máy.
  - 4 test mới (17/17). Đã thử trên web 375×812.

- **Gợi ý địa chỉ khi gõ + Chọn trên bản đồ** (27/11/2026, kế hoạch `docs/plan.md`; chốt **Goong**):
  - `packages/core/src/geocoding.ts`: `createGoongGeocoder` (AutoComplete → Place/Detail → tọa độ; Geocode đổi tọa độ thành địa chỉ) và `createPhotonGeocoder` (OSM, khung TP.HCM). App chọn Goong khi có `EXPO_PUBLIC_GOONG_API_KEY`, chưa có thì **tạm Photon công cộng**. **Goong chưa thử với key thật**: tài liệu docs.goong.io lỗi chứng chỉ, nên viết theo khuôn Google Places cũ (xác nhận qua thư viện cộng đồng go-goong); cần chạy thử khi có key.
  - `searchPlaces`: địa điểm có sẵn trước, rồi gợi ý từ dịch vụ (từ 2 ký tự, chờ 300 ms sau khi ngừng gõ). Kết quả chỉ là tên đường (OSM ở VN thiếu số nhà) → mở bản đồ tại đường đó để ghim đúng nhà.
  - Màn `/chon-tren-ban-do`: ghim giữa màn, kéo bản đồ, đổi tọa độ thành địa chỉ (`describePoint`), nút +/−, nút về vị trí, "Đến đây". Web: Leaflet + Positron (`BaseLayer.web.tsx` dùng chung); app: react-native-maps.
  - Điểm đến tự do: id `geo:lat,lng|tên|địa chỉ` (`geoPlaceId`), `goong:<place_id>|…`; `planTrip` nhận cả hai, không cần migration. Không lưu vào "Tìm gần đây" (bảng cần `places`); bản DEMO sửa cho giống SQL.
  - Chính sách dữ liệu (nháp): thêm câu về gửi chữ tìm kiếm và điểm ghim cho dịch vụ tìm địa chỉ.
  - 6 test mới (23/23). Đã thử trên web 375×812: gõ "571 hoàng sa" → đường Hoàng Sa → ghim → "Landmark 81 → Tôn Đức Thắng" 3,9 km.

- **Sửa lỗi console web** (27/11/2026): `<Svg>` (Icon, VehicleArt, PointsHero) truyền `accessibilityElementsHidden`/`importantForAccessibility` xuống DOM → dùng `svgHidden` (`components/ui/a11y.ts`: web `aria-hidden`, điện thoại giữ props RN). Leaflet "_leaflet_pos" khi gỡ bản đồ ngay sau lăn chuột → `MapCleanup` hủy hẹn giờ phóng.

- **Ghim quán = voucher dùng được** (27/11/2026, chốt với chủ dự án): `usableSponsors(plan)` (thay `nearbySponsors`) lấy quán từ `plan.evaluation.eligible` — điểm đến trong vùng tặng mã riêng của quán, đúng khung giờ, đúng loại xe, gồm voucher tặng riêng trong ví. Không lọc theo 1 km nữa; vòng 1 km (`DEST_RING_M`) giữ lại chỉ để người dùng ước lượng khoảng cách. Ô đếm: "Quán tài trợ N dùng được". VD Phố đi bộ Nguyễn Huệ: chỉ Quán bún (Cà phê Mây, Tiệm trà Sen ở gần nhưng ngoài vùng tặng mã).

- **Popup quảng cáo nhà tài trợ + banner + lượt xem + quy tắc giá** (27/11/2026, kế hoạch `docs/plan.md`):
  - Quy tắc: mức giảm phải **nhỏ hơn đầu thấp** giá dự kiến (`ineligibleReason` trong `vouchers.ts`); chưa có bảng giá thì không chặn. Số liệu khớp thiết kế giữ nguyên.
  - Dữ liệu: bảng `ad_banners` (chờ / đã duyệt / bị từ chối / đã thay), view `ad_banners_public`, `campaigns.ad_view_count`, `trips.ad_viewed_at`, RPC `record_ad_view` (JS `memory.ts` + SQL migration `20261127000800_ad_banners.sql`), Storage `ad-uploads` (riêng) → `ad-banners` (công khai) khi duyệt (`db.files`). Seed: banner đã duyệt của Cà phê Mây, banner chờ duyệt của Tiệm trà Sen.
  - App: màn `/chuyen/quang-cao` (2c) sau So giá khi hãng có mã của quán tài trợ; popup gọn khi quán chưa có banner; nút Tiếp tục bấm được ngay; ghi 1 lượt xem mỗi chuyến. Màn 2c và 3 Mở app dùng nền bản đồ thật (`TripMapBackdrop`) thay bản đồ vẽ tay.
  - Cổng DN: trang **Quảng cáo** (`/doanh-nghiep/quang-cao`: tải ảnh, tiêu đề, nội dung, xem trước, trạng thái), ô Lượt xem quảng cáo ở Báo cáo và Chi tiết chiến dịch. Quản trị: tab **Banner quảng cáo** ở Duyệt. `next.config.ts`: `experimental.serverActions.bodySizeLimit: "2mb"`.
  - Kiểm tra: 34/34 test (10 mới), typecheck, lint web, đóng gói Android; đã thử trên web (app 375×812, cổng DN, quản trị). **Chưa chạy** `pnpm db:test` (máy không có Postgres 16) và chưa thử Storage trên Supabase thật.

- **Đổi logo ở Hồ sơ cửa hàng** (27/11/2026): trước chỉ ghi tên tệp. Giờ hiện ngay ảnh vừa chọn (createObjectURL → FileReader dự phòng), "Lưu thay đổi" tải ảnh lên (`svc.updateLogo`, JPG/PNG/WebP ≤ 1 MB, chỉ chủ quán) và lưu `businesses.logo_url`; Storage bucket công khai `business-logos` (trong migration 0800). App hiện logo ở ghim/popup (`safeImageUrl`: http(s) hoặc ảnh nhúng). Còn chỉ ghi tên tệp: ảnh chiến dịch (Tạo chiến dịch), giấy phép và ảnh mặt tiền (Đăng ký); thanh bên/các ô logo khác của web vẫn dùng biểu tượng ngành.

- **Tinh chỉnh bản đồ và icon xe** (27/11/2026): ẩn lớp ranh giới hành chính (`boundary_3`, phường/quận, nét đứt) và ranh giới tranh chấp của kiểu Positron (`BaseLayer.web.tsx`); giữ đường ray Metro và viền đường hầm. Icon xe: 6–7 chỗ vẽ lại dáng SUV/MPV (giá nóc, 3 ô cửa sổ), 4 chỗ lật ngang để mọi xe cùng hướng trái → phải (app `VehicleTile.tsx` + web `VehicleArt.tsx`). Nút popup quảng cáo: "Nhận mã giảm giá".

- **Cách ưu tiên mã** (27/11/2026): thanh "Giảm nhiều · Quán gần · Sắp hết hạn" ở màn Gắn voucher quyết định mã tự gắn và thứ tự danh sách (`autoSelect`, `sortEligible`, `OFFER_PRIORITIES` trong `vouchers.ts`; `EligibleOffer.distanceM`); nhớ lựa chọn bằng AsyncStorage (`trip-flow.tsx`). Mặc định giữ nguyên số liệu thiết kế; bằng nhau thì quán gần hơn. Dòng mã tặng riêng nay ghi khoảng cách ("Điểm đến cách quán 150 m, trong vùng 500 m"). 3 test mới (38/38).

- **Ghi nguồn bản đồ thu gọn** (27/11/2026): bỏ thanh ghi nguồn mặc định của Leaflet ở bản đồ web (`attributionControl={false}`), thay bằng nút ⓘ nhỏ ở góc dưới phải (`BaseLayer.web.tsx`, hình tròn 18 px trong vùng chạm 44 px), đặt ngay trên phần đáy bị che: tấm trượt / ô đếm quán / thẻ quán (`MapHeader` đo chiều cao), thẻ điểm đến (`chon-tren-ban-do`), tấm nền màn 2c/3 (`TripMapBackdrop`) — prop `attributionBottom`; bấm mới hiện dòng nguồn bên trái nút: "OpenFreeMap © OpenMapTiles © OpenStreetMap". Không xóa hẳn vì giấy phép OSM/OpenFreeMap bắt buộc ghi nguồn.

- **Sửa lỗi ưu tiên sau đợt thử vai trò** (27/11/2026, kế hoạch `docs/plan.md`, chủ dự án duyệt "làm hết"):
  - App: **điểm đón sửa được** (`/diem-don`: vị trí thật qua `expo-location` — web dùng định vị trình duyệt —, tìm địa chỉ, địa điểm đã lưu, ghim bản đồ; `lib/pickup.tsx`, `svc.setPickup`; mặc định ghi rõ "Landmark 81 · điểm mặc định"). **Khách không nhận mã quán tài trợ** (So giá mời đăng nhập; RPC `record_trip` chặn tài khoản ẩn danh — migration `20261127000900_user_fixes.sql` + JS). **Ví › Tại quán** (ưu đãi trên banner đã xem trong ngày, `svc.shopOffers`). Mã tự nhập chưa biết: báo thật, giữ danh sách, ô nhập không mất. Hỏi lại khi đổi điểm, đăng xuất. Sửa hồ sơ từ Tài khoản; **Xóa tài khoản** (RPC `delete_my_account`, chặn chủ quán/quản trị) và **Tải dữ liệu của tôi**. Tìm kiếm khớp nguyên từ (trừ từ cuối), bỏ trùng gợi ý. Web trên điện thoại: "Mở app" thử deep link trước. 10 test mới (`test/user-fixes.test.ts`).
  - Gmail (đọc biên nhận để tự báo giá): route `apps/web/src/app/api/gmail/*` (OAuth + PKCE, refresh token mã hóa AES-GCM), bộ bóc `packages/core/src/receipts.ts`, RPC `record_receipt`, migration `20261127001100_gmail_receipts.sql`. Chỉ bật khi có `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GMAIL_TOKEN_KEY` (+ `GMAIL_APP_ORIGINS`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`; app `EXPO_PUBLIC_WEB_URL`); chưa có → "Sắp có". Liên kết Grab/Be/Green SM đổi thành "Đã cài app". 18 test mới. **Chưa thử với Google thật; mẫu thư của hãng chưa xác nhận** (cần 1 biên nhận thật mỗi hãng). Scope `gmail.readonly` cần Google thẩm định + CASA trước khi mở cho mọi người.
  - Web doanh nghiệp + quản trị: chiến dịch chưa tới ngày → "Đã duyệt · chạy từ dd/mm" (tab Sắp chạy); nội dung chuyển khoản riêng mỗi lần nạp, khớp từng dòng có hỏi lại; **PayOS** (link VietQR + webhook kiểm chữ ký, RPC `payos_credit_topup` cộng một lần; `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`), bỏ "tự nạp từ thẻ"; kiểm tra tự động khi duyệt đúng sau đổi địa chỉ; duyệt doanh nghiệp thiếu giấy tờ phải xác nhận, hiện email/SĐT; sửa số liệu lệch (điểm tháng 86.200, hóa đơn = đã chi, lượt xem quảng cáo ghi rõ khoảng thời gian…); bỏ nút chết, trang hóa đơn in được; nạp ví trên điện thoại có số tài khoản + nút Chép (dự phòng khi không chép được; **`brand.bank` còn chỗ trống [ĐIỀN SỐ TÀI KHOẢN]**); trả lời hỗ trợ (bảng `ticket_messages`); bước ghim bản đồ sau khi đăng ký doanh nghiệp; xóa thành viên, hủy tin hẹn gửi. Migration `20261127001000_web_fixes.sql`. 16 test mới.
  - Kiểm tra: `pnpm test` 82/82, `pnpm typecheck`, `pnpm lint` sạch, `expo export --platform android` đạt; đã thử trên trình duyệt: đổi điểm đón, tiêu đề chuyến theo điểm đón, hộp xóa tài khoản, Ví › Tại quán, trả lời hỗ trợ, khớp nạp từng dòng. **Chưa chạy `pnpm db:test`** (thiếu Postgres 16) cho 3 migration mới; PayOS chưa thử với khóa thật (cách ký khi `data` có mảng chưa rõ); trang ghim bản đồ khi đăng ký chưa xem trên trình duyệt.

## Bước tiếp theo

- **Khám phá (04/12/2026, chờ duyệt, chưa code)**: canvas UI v3 bản 1796373331, hàng "5 · Khám phá" bản 2 theo cơ chế app Bump: 5a bản đồ + lớp ô lục giác mở dần + nơi yêu thích, 5b quán tặng mã, 5c địa điểm bất kỳ (thả tim, đặt xe tới), 5d địa điểm của bạn, 5e bản đồ khám phá + cài đặt ghi, 5f lần đầu bật vị trí, thanh điều hướng 5 ô (các màn tab trên canvas đã đổi). Kế hoạch 2 giai đoạn + 4 câu cần chốt (nguồn địa điểm, ghi chạy nền, lưu nơi yêu thích) ở cuối docs/plan.md. Logo mới (04/12) vẫn chưa commit/đẩy.
- Chọn cách sửa dữ liệu mẫu FREGO20 vừa "đã dùng" (chuyến 17:40) vừa còn trong Ví — do chính thiết kế, test khớp thiết kế khóa cả hai.
- Gmail: quyết có đánh dấu mã đã dùng từ biên nhận (trừ ngân sách quán) và tự đồng bộ định kỳ không. Tạo OAuth client ở Google Cloud (Testing + test users), điền biến môi trường.
- Bản APK preview cũ chưa có mô-đun `expo-location`: build lại (`eas build --platform android --profile preview`); Expo Go dùng được ngay.
- Điền tài khoản nhận tiền thật ở `brand.bank`; có khóa PayOS thì thử link + webhook.
- **UI v3** (canvas thiết kế, trang "UI v3 · gọn, chuyên nghiệp"): đủ 24 màn app người dùng, nối liên kết bấm thử được (Trang chủ, Tìm kiếm, Điểm đón, Chọn trên bản đồ, Thêm địa điểm, Gắn voucher theo hãng, So giá, Quảng cáo, Mở app, Báo giá, Ví + Tại quán, Chi tiết voucher/mã, Điểm thưởng, Lịch sử, Tài khoản, Liên kết, Thông báo, Cài đặt thông báo, Chào mừng, Đăng nhập, Xác nhận, Thông tin, Quyền dữ liệu). Chưa đưa vào code app. Còn lệch chữ cần chốt: thông báo "Mã … đã được dùng" và mô tả "Nhắc báo giá" vẫn ngụ ý Frego biết khi mã được dùng (thực tế chỉ biết qua biên nhận Gmail hoặc người dùng báo).
- **UI v3 – rà soát 27/11/2026** (bản canvas 96): So giá tách mã (biểu tượng vé + tên mã) và số tiền giảm (chip cam cạnh giá), thêm giờ tới nơi, khung xương khi đổi loại xe; Trang chủ không còn ngắt dòng tiêu đề; Ví voucher tab vừa khung (số đếm thành huy hiệu); Gắn voucher đầu nhóm gọn hơn. Hiệu ứng chung trong mỗi màn (khối CSS `/* v3-motion */`): nhấn thu nhỏ, sheet trượt lên, vẽ tuyến đường, chấm vị trí tỏa sóng, danh sách hiện dần, khung xương lấp lánh, thanh điểm chạy, thẻ chào mừng trôi nhẹ, con trỏ OTP nhấp nháy; tắt hết khi máy bật "giảm chuyển động". Khi đưa vào app: dùng Reanimated/`Animated` tương đương, giữ thời lượng 180–550 ms. Gợi ý chưa làm: logo hãng trong Lịch sử, đếm số điểm tăng dần, phản hồi rung khi chép mã.
- **Giới thiệu bạn bè – canvas** (bản 97, chưa code): màn "12 · Giới thiệu bạn bè" (mã riêng + chép, chia sẻ tin nhắn, cách nhận thưởng, danh sách bạn và trạng thái, lượt tháng 2/10, ô nhập mã của bạn bè, thể lệ); ô "Mã giới thiệu · nếu có" ở màn Thông tin; lối vào ở Tài khoản và "Cách kiếm điểm". Kế hoạch code trong docs/plan.md, mức 200/100 điểm chưa chốt.
- **UI v3 xếp theo luồng** (bản 98): 29 bảng, 5 hàng — 0 Bắt đầu (0a–0e), 1 Chọn chuyến (1a–1e), 2 So giá và đặt xe (2a–2f), 3 Ví và điểm (3a–3g), 4 Tài khoản và thông báo (4a–4f). Mọi route trong `apps/mobile/src/app` đã có bảng. Thêm 4 màn còn thiếu: 2c khách bấm hãng có mã quán → yêu cầu đăng nhập; 3b Ví lần đầu (trống); 4b Tài khoản khi chưa đăng nhập; 3g trang mời `/moi/[ma]` trên web (Inter, chép mã có dự phòng cho trình duyệt Zalo). App chưa có màn 4b dạng riêng và trang web 3g.
- Chạy `pnpm db:test` (CI hoặc máy có Postgres 16) cho migration banner; áp migration lên Supabase thật khi được duyệt; thử tải ảnh qua Storage.
- Có key Goong: đặt `EXPO_PUBLIC_GOONG_API_KEY`, thử gõ địa chỉ có số nhà và chọn trên bản đồ; chỉnh `createGoongGeocoder` nếu phản hồi khác khuôn. Key nằm trong app nên giới hạn key/hạn mức ở trang Goong (hoặc sau này gọi qua máy chủ Frego).
- "Chọn trên bản đồ" ở màn Thêm địa điểm (Nhà, Công ty) và lưu địa chỉ tự do vào "Tìm gần đây": cần migration.
- Dựng máy chủ Valhalla riêng (VPS nhỏ, dữ liệu Geofabrik Việt Nam, cập nhật định kỳ) rồi đặt `EXPO_PUBLIC_ROUTING_URL`.
- Thử bản đồ trên máy thật (Expo Go hoặc dev build), lấy Google Maps key cho Android.
- Đường đi theo đường phố (dịch vụ chỉ đường) và tìm địa chỉ thật khi gõ điểm đến: để đợt sau.

## Lệch thiết kế có chủ ý (đã ghi trong báo cáo)

- Số trên web quản trị tính từ dữ liệu nên vài con số khác ảnh thiết kế (VD tổng ví doanh nghiệp, điểm đã đổi) để nhất quán giữa các trang.
- Màu nút chính web #1C78D2 (thay #2383E2) để chữ trắng đạt tương phản 4,5:1.
- Logo Grab/Be/Green SM: dùng logo thật (theo quyết định 27/11/2026) ở cả app và web (`apps/web/public/logos`).
- Thêm vài thao tác thiết kế chưa vẽ nhưng cần để dùng thật: tên chiến dịch, lưu nháp, gỡ liên kết, chi tiết chiến dịch ở quản trị, chạy/tạm dừng mã Frego.

## Đang dở / để sau
- Chuyển động bản 3.1 (04/12/2026): đã viết kế hoạch vào `docs/plan.md` (mục "nâng cấp UI + chuyển động có mục đích, bản 3.1"); trang canvas thử "Motion v3.1" đã gỡ theo yêu cầu (canvas về lại nội dung cũ, bản 1796385940). **Chờ duyệt kế hoạch, chưa sửa code app.** Sau đó (04/12/2026) mở rộng thành **Kế hoạch UI v3.1 lấy cảm hứng Bump** cuối `docs/plan.md`: đã chốt Fluent Emoji 3D (MIT, tạm), giữ Be Vietnam Pro, thêm `expo-haptics`, vẽ 4 màn mẫu canvas trước khi code. Nghiên cứu gốc ở scratchpad phiên (không lưu trong repo). Phát hiện: Báo giá và Điểm thưởng trong app vẫn còn ô / dòng "nhập số tiền đã trả" trong khi canvas đã bỏ — sẽ sửa cùng đợt này.
- Icon 3D (04/12/2026): người dùng thấy Fluent xấu, chỉ dùng nguồn free; Thiings được phép dùng lúc thiết kế, bản quyền (Indie 49$) người dùng tự mua khi ra mắt. Rà soát + kiểm giấy phép: **Google Noto 3D Emoji** (github googlefonts/noto-emoji, 3D/png/512, OFL-1.1/Apache-2.0, dùng thương mại, ghi giấy phép ở màn Giấy phép) phủ gần đủ: xe máy, ô tô, SUV, taxi, vé, phở/mì, trà sữa, bánh, cà phê, quà, lì xì, ví, xu, ghim, chuông, khóa, cửa hàng, sách, đồng hồ cát, la bàn, biểu đồ; thiếu "%". 3dicons.co (CC0) không có xe/đồ ăn/vé; editor free xuất 800px. Loại: IconScout, Icons8, Freepik (cần ghi nguồn/link hoặc trả phí). Người dùng **chốt Thiings** (mua gói Indie 49$ trước khi phát hành); plan mục 2 đã viết lại.
- Canvas (04/12/2026, bản 1796391359): đã đăng trang **"UI v3.1 · icon 3D, thẻ nổi, chuyển động"**.
  - Bảng thành phần: 23 vật Thiings, 3 cỡ, độ nổi, chip, chữ, thẻ vé, hàng giá.
  - 4 màn mẫu: Trang chủ, So giá sau voucher, Ví voucher, Quà chào mừng.
  - Đã sửa: thanh cuộn, cuống vé 108px, giá hero không xuống dòng, tab Ví bị ẩn.
  - Nguồn: scratchpad `khampha/v31_build.py`, id asset `thiings/ids.json`.
  - Bản 1796391528: đổi ô tô 4 chỗ sang xe trắng thường (mẫu cũ là xe điện đang sạc).
  - Bản 1796391647: cân tỷ lệ 3 loại xe (bảng FIT trong v31_build.py, ghi trong plan mục 2).
  - Tô màu hãng lên xe (theo yêu cầu người dùng + 2 bình luận trên canvas, đã trả lời trong luồng). Cách "nhân màu" đầu tiên bị chê; bản cuối là **H**: chỉ tô thân xe (mặt nạ theo độ sáng/độ bão hòa), ánh xạ độ sáng giữa thân xe đúng mã màu hãng, giữ kính/đèn/lốp/LED bằng mặt nạ bảo vệ vẽ tay. 3 vòng chấm điểm độc lập (F tốt nhất vòng 1, G bị loại, H 2/3 duyệt rồi sửa các lỗi vừa). Sai màu ΔE76: GSM 1,3; Grab ~3,5; Be ~3,6; Frego ~5. Còn nhỏ: ống phuộc phải hơi ám màu, vài điểm viền khi phóng to.
  - Đổi xe máy sang "Electric Moped" trắng. 12 ảnh (3 xe × Grab/Be/GSM/Frego tím #5B59E6) đã upload; id ở scratchpad `thiings/veh_ids.json`, ảnh ở `tint_out/veh-*.png`. Công cụ: `_tint2.html` + `_export.js` (bản sao project canvas trong scratchpad), `tools/recv.py`.
  - Bản 1796393155: Trang chủ + tab loại xe ở So giá dùng màu tím Frego; hàng giá So giá đổi xe theo hãng và loại xe đang chọn; bảng thành phần thêm mục "Xe theo màu hãng" (cao 1300). Bản 1796393316: cân lại tỷ lệ xe máy trắng (scale .87, dịch 0,4%).
  - Bản 1796393425 (theo bình luận): ô xe ở hàng giá So giá, thẻ giá tốt nhất và mục "Hàng giá" dùng nền trắng có viền + bóng; logo hãng 24px đè góc trên trái như v3 (hàm `vtile` trong v31_build.py).
  - Bản 1796394501: người dùng báo đèn mọi xe "bị vỡ và lem" ở bản H (vòng trắng quanh đèn, chấm sáng lẻ). Sửa thành bản **K**: tách viền đèn theo độ màu so với lõi đèn, làm mịn mặt nạ để lấp chấm, bảo vệ thêm đèn phía xa của 7 chỗ. Chấm độc lập 2 vòng (4 góc nhìn): vòng 1 chọn bản sửa đầu và chỉ ra 5 lỗi vừa, vòng 2 cả 4 chọn K (điểm đèn 8–9 so với 4–5 của H), 5 lỗi đã hết, không có lỗi mới. ΔE giữ nguyên. 12 ảnh mới đã upload, id trong `thiings/veh_ids.json` (id bản H lưu ở `veh_ids.H.json`); công cụ thêm `_edge.js`, ảnh ở `tint_out/K_final/`.
  - Cho app: dùng 12 PNG xuất sẵn, không tô màu lúc chạy; đổi màu hãng thì chạy lại script (ghi trong plan mục 2).
  - Bản 1796397091 (04/12/2026, theo yêu cầu "triển khai hết v3.1 ở canva"): thêm 38 màn `V31-*` cho nhóm 0–4 trên trang ui-v31, xếp giống trang ui-v3 (dịch xuống 1760, kèm 5 tiêu đề nhóm). Màn V3 giữ nguyên. Thanh 5 tab và nhóm Khám phá ngoài phạm vi v3.1 (plan mục 7) nên vẫn trỏ về V3. Cách làm: bộ kit ở scratchpad `v31kit/` (GUIDE.md, helmet chung, `check31.py` kiểm tĩnh, `screens.json`, `layout.py`). Workflow 18 nhóm dựng → 18 lượt chấm độc lập và sửa; sau đó 5 lượt chấm nhất quán theo nhóm và 1 lượt rà chéo. 43/43 file qua `check31.py`.
    - Link V3→V31 tự đổi trong `v31_build.py` (hàm `write`). Nút "Tiếp tục" ở Quà chào mừng giờ sang V31-ThongTin như luồng V3. Ngày "HSD 30/11" ở mẫu có thêm năm; nhãn cuống vé 11px nâng lên 12px.
    - Canvas trên web đã bỏ trang "Bản hiện tại" và "UI nâng cấp"; bản đăng này lấy canvas.json mới nhất trên web làm nền.
    - Câu hỏi còn mở do người chấm nêu, cần chủ sản phẩm chốt: báo giá được +10 hay +50 điểm (lệch từ V3); viền ô nhập #C9CDD8 chỉ đạt 1,6:1 (có đậm lên #8E92A6 không); nút quay lại ở Quyền riêng tư về Chào mừng hay Thông tin; nối nút "Chọn trên bản đồ" ở Thêm địa điểm; vật "bell" là chuông quầy, chưa phải chuông thông báo; chốt một kiểu nút đóng tấm trượt (X tròn hay chữ "Đóng"); thống nhất cao nút 52/56.
  - Bản 1796400182 (04/12/2026, theo yêu cầu "kiểm tra lại toàn bộ phiên bản 3.1"): rà 43 màn bằng 15 lượt rà theo 6 góc (mã và quy tắc v3.1, hình dựng 390×844, luồng/link, số liệu, quyết định cũ trong `v31kit/DECISIONS.md`, nhất quán thành phần). Mỗi lỗi được một lượt phản biện kiểm lại, rồi sửa theo từng file và kiểm lại lần nữa. Kết quả: 134 báo cáo, 104 lỗi thật đã sửa (41 nặng) trên 37 màn, 14 báo cáo bị loại, 16 câu hỏi để chủ sản phẩm chốt.
    - Lỗi nặng chủ yếu ở 3 màn mẫu (sửa trong `v31_build.py`). Trang chủ: trả lại nút "+" thêm địa điểm và mục "Đi lại"; lối tắt địa điểm đã lưu dẫn sang Gắn voucher theo xe (QĐ6); dải quán tài trợ dùng lại 5 quán như V3. So giá: giá đổi theo loại xe; Green SM về trạng thái "chưa có giá"; nút mở app đi theo hãng; trả lại trạng thái đang tải/lỗi và nút quay lại Gắn voucher. Ví voucher: 4 tab có nội dung riêng; "Xem mã" Cà phê Mây mở Chi tiết voucher; thẻ nhà tài trợ có địa chỉ (QĐ12).
    - Các lỗi nặng khác: Liên kết còn khối đọc biên nhận Gmail (QĐ10, đã bỏ); Chi tiết mã thêm lại nút "Chép mã" (QĐ11, đã bỏ); ghim bản đồ mất hẳn do mask CSS (đã bỏ mask). Ngoài ra: số "−20.000đ" ở Chi tiết voucher giảm còn 26px (QĐ7); "Thể lệ" ở Trang mời thành nút thật mở tấm thể lệ; Nhà sách Gió đổi sang "Gần Chợ Bến Thành" cho khớp chuyến mẫu.
    - Trong lúc rà, trang xem trước cục bộ `_render.html` bị xoá; đã khôi phục từ bản sao trong `khampha/render/`. 43/43 màn qua `check31.py`, dựng được, không ảnh vỡ, không chữ tràn. Bản lưu trước khi sửa ở `khampha/bak/*.pre-audit.bak` và `v31_build.pre-audit.bak`; kết quả đầy đủ ở scratchpad `audit_result.json`.
    - Câu hỏi mới cần chốt: (1) chuỗi màn đặt xe chưa cùng một chuyến (Gắn voucher theo xe → Quảng cáo gọn → Mở app → Báo giá đổi hãng, mã, giá giữa chừng; có từ V3), có tách Mở app/Báo giá theo hãng không; (2) luồng khách: Tìm kiếm, Chi tiết mã, Quyền dữ liệu quay về bản đã đăng nhập, và không màn nào mở Yêu cầu đăng nhập; (3) quà chào mừng có ở cả Xác nhận (trạng thái "Thành công") lẫn Quà chào mừng: giữ một nơi hay cả hai, có giữ dòng số điện thoại; (4) ghim điểm đón giống ghim điểm đến (V3 dùng chấm xanh); (5) vật 3D 96px trong thẻ hero ở Ví/Điểm thưởng/Tài khoản khách (quy ước 40/56/112); (6) Cài đặt thông báo mở từ chuông ở Thông báo nhưng quay về Tài khoản. Câu hỏi +10/+50 điểm vẫn mở (Lịch sử lệch ngay trong một màn).
  - Bản 1796400530 (04/12/2026, chủ dự án chốt): giá xe hiện số trung bình có dấu ~ thay cho khoảng, ví dụ "5.000–9.000đ" → "~7.000đ". Trung bình làm tròn tới nghìn, nên giá sau giảm vẫn bằng giá cũ trừ mức giảm (~27.000đ − 20.000đ = ~7.000đ). Đổi 32 chỗ trên 9 màn: So giá, Gắn voucher, Gắn voucher theo xe, Mở app (Grab/Be/không mã), Báo giá, Lịch sử, Bảng thành phần. Trình đọc màn hình đọc "khoảng …". 43/43 qua `check31.py`, 9 màn dựng được, không còn khoảng giá. Ghi vào plan mục 8 bước 0. Code app (`format.ts`, spec, quy tắc tiền trong CLAUDE.md) chưa đổi; làm khi code v3.1.
  - Bản 1796401109 (góp ý canvas): khuyết thẻ vé thành hình bán nguyệt 18×9 nằm trong thẻ (bỏ nửa hình tròn thừa bên ngoài), áp cho mọi thẻ vé v3.1 (43 màn, qua `helmet.html` và `v31_build.py`).
  - Bản 1796401950 (góp ý canvas): thẻ "giá tốt nhất" ở So giá v3.1 xếp lại 2 hàng cân đối (ảnh xe + tên hãng + "Rẻ nhất" | giá sau mã + giá gốc gạch và chip mã căn phải); chiều cao cố định 156px khi bật/tắt mã; đã thử 3 loại xe, không tràn chữ.
  - Bản 1796403700 (04/12/2026, theo yêu cầu "UI v3.1 thiếu các phần 5"): chuyển nhóm 5 Khám phá (12 màn) và bảng thanh 5 tab sang v3.1, thêm vào trang UI v3.1 (hàng cuối, cùng bố cục trang UI v3), kèm tiêu đề và ghi chú. Dựng bằng workflow 40 lượt (dựng → chấm độc lập → sửa → rà nhất quán chéo), điểm chấm 8–9/10. Bản đồ, lớp lục giác (349 ô) chép nguyên từ V3, chỉ đổi màu tên đường cho đủ tương phản.
    - Kèm theo: 11 link V3-KhamPha* còn sót trong 10 màn nhóm 0–4 đã trỏ sang V31; nhãn "Khám phá" trên thanh điều hướng lệch xuống 3px so với 4 tab kia, đã căn lại ở 21 màn + kit + `v31_build.py`; thống nhất một kiểu icon X đóng tấm trong v3.1; "150 m" không bị ngắt dòng ở Đồng ý ghi. `v31kit/DECISIONS.md` mục 16 sửa thành "Khám phá đã sang v3.1".
    - Kiểm tra: 56/56 màn qua `check31.py`, 56/56 dựng được, không ảnh vỡ, không chữ tràn khung 390, nhãn 5 tab cùng một hàng. Bản live khớp sha bản gửi.
    - Câu hỏi mới cần chủ sản phẩm chốt (nhóm 5): (1) tim dùng đỏ #D63A3A của bộ màu hay có token riêng; (2) thanh điều hướng nổi trên tấm (z-index 6) cho mọi màn; (3) ô giữa thanh khi đang ở Khám phá khó nhận ra (vòng #ECEBFF quá nhạt); (4) bảng thanh 5 tab trạng thái 1 dẫn tới "Lần đầu bật vị trí" còn thanh thật dẫn tới Khám phá; (5) tấm Quán và tấm Địa điểm đang khác bố cục (vị trí nút tim/chia sẻ, cao nút 56 vs 48); (6) màn Người thích cố định cho Cà phê Mây (127 người) nhưng được mở cả từ Bảo tàng (42 người); (7) Nơi vừa ghé chọn sẵn Công viên 23/9 nhưng Gần đây lại ghi "Mới" cho Ga metro; (8) khi bảng Quanh đây mở, bản đồ dịch lên 240px nên thẻ trạng thái che ghim Cà phê Mây (có từ V3). Kết quả đầy đủ ở output workflow `wbcoszl1r`.
  - Bản `1796404027-eee1` (comment "không cần để tên hãng xe ở dưới vì ở trên đã để icon logo"): thẻ vé nào đã có logo hãng thì bỏ chữ tên hãng dưới số tiền (giữ dạng ẩn cho trình đọc màn hình) — KhamPhaQuan (2), KhamPhaDiaDiem, DiemThuong, ViVoucher (1/3), QuaChaoMung, QuangCao, QuangCaoGon, XacNhan. Thẻ không logo (mã quán…) vẫn hiện tên. Bộ dựng mẫu `v31_build.py` đã có `stub_logo_fix`; 8 màn qua `check31.py`.
  - Bản `1796404421-1fcf` (2 comment trên tấm Quán):
    - "Chỉ đường và Đặt xe": nút "Đặt xe tới đây" ở tấm Quán và tấm Địa điểm thành 2 nút bằng nhau.
      - Trái: Chỉ đường (nền #ECEBFF, mở Google Maps tới địa chỉ đầy đủ).
      - Phải: Đặt xe (→ GanVoucher).
    - Sửa kèm theo review: link chỉ đường ở ViVoucher dùng cùng địa chỉ. BanDoChuyen "Đi tới quán này" → "Đặt xe tới quán".
    - "bỏ nút X": bỏ X ở tấm Quán, Địa điểm, Quanh đây (KhamPha, DeXuat, GanDay, HayDen) và Lượt dừng. Đóng bằng thanh ngang (nút 64×44 "Đóng, quay lại bản đồ") hoặc chạm bản đồ ngoài tấm. Ghim trên bản đồ vẫn bấm được.
    - Giữ X ở DongY và hộp "Xóa dữ liệu khám phá?" vì là câu hỏi đồng ý.
    - 9 màn qua `check31.py`, đã kiểm tra chạm bằng elementFromPoint.
    - Khi code app: nút Chỉ đường mở app bản đồ của máy (Google/Apple Maps), không dùng link web.
  - Bản `1796404500-243a`: tiêu đề tấm "Quanh đây" → "Khám phá" (KhamPha, DeXuat, GanDay, HayDen, kèm aria-label).
  - Bản `1796404883-144c` (3 comment):
    - Thẻ trạng thái Khám phá: la bàn → hộp quà 3D (gift `5b8d…`) ở KhamPha, DeXuat, GanDay, HayDen, LuotDung.
    - BỎ tính năng 5h "Lượt dừng chờ xác nhận" (gây cảm giác bị theo dõi): "Đã đến" chỉ tính từ chuyến đặt qua Frego. Bỏ dòng lượt dừng ở HanhTrinh, sửa chữ ở DongY, Quan, DanhSach, chú thích "Hay đến". Board 5h giữ trên canvas, tên "ĐÃ BỎ"; file không xóa.
    - 0e QuyenRiengTu: 5 công tắc (Vị trí, Ghi khám phá, Kết nối danh bạ, Góp dữ liệu, Voucher tặng riêng); bật ghi khám phá tự bật vị trí, tắt vị trí tự tắt ghi. QuyenDuLieu (Tài khoản) cũng 5 mục. 5f/5g chỉ hiện khi chưa bật ở 0e (đổi tên board + ghi chú canvas).
  - Bản `1796405020-7079`: 2 nút Chỉ đường/Đặt xe đồng nhất với nút chính (56, chữ 16, không icon); Chỉ đường viền tím nền trắng.
  - Bản `1796405687-dac4`: board mới `V31-ThanhPhanDiaDiem` (trang UI v3.1, dưới nhóm Khám phá): 41 vật 3D theo loại địa điểm, chia 6 nhóm như Google Maps (Ăn uống, Mua sắm, Sức khỏe làm đẹp, Vui chơi, Đi lại, Dịch vụ); 33 loại mới tải từ Thiings bản free (cùng nguồn). Id asset ở scratchpad `thiings/place_blobs.json`, id Thiings ở `thiings/places.json`. Chưa thay icon nét của địa điểm thường trong các màn 5.
  - Bản `1796407677-ba7d`: theo yêu cầu "Đổi hết", địa điểm thường ở 8 màn Khám phá (5, danh sách, đề xuất, địa điểm, gần đây, hay đến, quán, vị trí) đổi từ icon nét sang vật 3D: Công viên 23/9 → công viên, Bảo tàng Mỹ thuật → bảo tàng, Ga Bến Thành → ga metro; ghim trên bản đồ, ô nơi yêu thích, hàng danh sách và tấm Địa điểm (chấm chọn nền trắng viền tím) đều dùng vật 3D. Script: scratchpad `khampha/place3d.py`.
  - Đang chờ người dùng: mục đích "Kết nối danh bạ" (đang tạm ghi: tìm bạn bè dùng Frego để mời nhận quà); duyệt plan mục 9 (bản đồ nhóm 1–2 theo concept 5); gộp nhánh `web-cloudflare` vào main (xem mục Web lên Cloudflare).
  - Khi code app: `CategoryKey` cần mở rộng theo 41 loại trên (thay cho "tea" tạm của tiệm nail → "Cắt tóc, salon"/"Spa").
  - Bước tiếp: người dùng duyệt canvas rồi mới code theo plan mục 8.
- **Web lên Cloudflare, tên miền frego.vn (05/12/2026)** – quyết định ở docs/decisions/0002-web-cloudflare.md.
  - Đã xong: thêm @opennextjs/cloudflare + wrangler cho apps/web, `wrangler.jsonc` (Worker `frego-web`, frego.vn + www), `open-next.config.ts`, lệnh `cf:build`/`cf:preview`/`cf:deploy`. Build OpenNext trên máy chạy được; `wrangler dev` (cổng 8787, mục `web-cloudflare` trong .claude/launch.json) mở được trang chủ, đăng nhập thử, quản trị. Test 131/131, typecheck, lint web đều qua.
  - Đã đẩy nhánh `web-cloudflare` (commit 94634e0, nền `ban-3-ui-v3`, kèm toàn bộ thay đổi trên máy từ 27/11) lên github.com/gatlas-workspace/frego. Chưa gộp vào main.
  - Đã nối Workers Builds (05/12, tài khoản Cloudflare Gatlas.ecosystem – nơi có zone frego.vn): app GitHub "Cloudflare Workers and Pages" cài trên gatlas-workspace, chỉ repo frego; Worker `frego-web`, thư mục gốc `apps/web`, build `npx opennextjs-cloudflare build`, deploy `npx opennextjs-cloudflare deploy`, nhánh production `web-cloudflare` (đổi về main sau khi gộp), tắt preview builds, dùng build token có sẵn "thongtincty build token".
  - Máy này không có `pnpm` trên PATH (Node 25 không kèm corepack): dùng `npx -y pnpm@10.28.0 …`.
- **Skill thiết kế + đề xuất UI v3.2 (05/12/2026)**
  - Đã thêm 6 skill vào `.claude/skills/` (ui-ux-pro-max, frontend-design, emil-design-eng, animate-expo, animate, app-store-screenshots), lấy từ bài TikTok "5 Skills giúp Claude thiết kế đẹp như designer". Nguồn, commit, giấy phép ghi ở `.claude/skills/README.md`. gstack chưa cài vì setup tự cài bun và có telemetry; chỉ dùng thang chấm 0–10 của nó.
  - Rà v3.1 bằng các skill: điểm trung bình 6,3/10, thấp nhất ở trạng thái tải/trống/lỗi (4) và dồn điểm nhấn. Đề xuất 10 thay đổi chung GC-01..10: thang chữ, chữ số đều độ rộng, focus 2 lớp, 1 nút tím đặc mỗi màn, chip lọc, nhấn, cuống vé theo nguồn, icon 16/20/24, mẫu trạng thái, giá đổi có chiều. Giữ Be Vietnam Pro; Plus Jakarta Sans, Bricolage Grotesque chỉ là mẫu.
  - Canvas bản `1796455524-caba`, trang UI v3.1, nhóm "6 · v3.2 đề xuất": bảng Tổng hợp `V32-DeXuat`, bảng Thành phần `V32-ThanhPhan`, 6 cặp trước/sau (Trang chủ, So giá, Gắn voucher, Mở app, Ví voucher, Điểm thưởng). Bản "trước" `V31Truoc-*` là bản sao y nguyên V31. Không đổi màn V31 nào, chưa sửa code app.
  - Bản `1796455994-b78b` (góp ý canvas "bản cũ ok hơn"): Ví voucher v3.2 giữ lại thẻ tím "Bạn đã tiết kiệm" của v3.1 (đã chốt).
  - Bản `1796458929-da62` (theo yêu cầu "làm hết v3.2 bên cạnh v3.1"): đã có v3.2 cho cả 54 màn app của trang UI v3.1. Mỗi màn V32-X nằm ngay bên phải V31-X, tiêu đề có "· v3.2"; cột trang v3.1 dãn từ 470 lên 920. Các màn V32 bấm qua lại với nhau, không còn link sang V31. Đã bỏ 6 bản sao `V31Truoc-*` và chú thích cặp cũ khỏi canvas; các file vẫn còn trong dự án canvas. Nhóm 6 chỉ còn hai bảng Tổng hợp và Thành phần.
    - Không làm v3.2 cho: KhamPhaLuotDung (tính năng đã bỏ), ThanhPhanDiaDiem (danh mục icon 3D), ThanhPhan (đã có V32-ThanhPhan).
    - Công thức chuyển V31→V32 cùng script chuẩn hoá và xếp cặp nằm trong thư mục tạm của phiên, chưa lưu vào repo. Mẫu chung: lớp chữ t-*, giá p-*, một nút tím đặc mỗi màn, btn-2/btn-o, sel-on/off, fchip, cuống vé stub-brand/stub-deal kèm nhãn nguồn, icon 16/20/24, row-press.
    - Còn lệch cần chủ sản phẩm chốt (thừa hưởng từ v3.1):
      - nút cao 52 hay 56;
      - kiểu nút đóng ở tấm trượt;
      - hình cuống vé của cùng một voucher;
      - độ đậm t-meta;
      - màu nút xoá;
      - viền ô nhập #C9CDD8 (tương phản khoảng 1,6:1) và kiểu focus ô nhập;
      - màu cuống Green SM ở Chào mừng.
    - Bản `1796460338-c9f7`, theo góp ý canvas "card ver 3.1 ok hơn và gọn hơn": thẻ vé (.tk) ở 12 màn v3.2 đã quay về markup và cỡ chữ của v3.1. Bỏ dòng "Dùng cho …" và nhãn nguồn; hãng và loại xe lại nằm dưới số tiền. Chỉ giữ nút nền tím nhạt (btn-2) và link sang V32. Đây là quyết định đã chốt: mẫu "cuống vé theo nguồn" (GC-07) không dùng nữa.
    - Bản `1796460542-b9b0`, theo góp ý canvas "để icon quán ăn bên trái dễ nhầm là giảm giá ở quán": mã quán tặng dùng để đi xe nên cuống vé dùng hình xe kèm logo hãng; tên quán nằm ở thân vé. Đã đổi ở 5 màn v3.2: YeuCauDangNhap, ViVoucher, MaKhongConDung (2 thẻ), GanVoucher (template: thẻ stub-deal lấy hình xe và logo của nhóm hãng), ThanhPhan. Hình quán giữ ở ghim bản đồ, thẻ địa điểm, dải "Đi tới quán này", thông báo, ưu đãi tại quán. Chi tiết voucher chưa đổi (hình quán ở đầu thẻ tím), chờ chủ sản phẩm.
    - Bản `1796461062-82c2`, theo góp ý "logo quán nên để cạnh tên quán": icon quán 20px đặt trước tên quán ở thân vé (ViVoucher, YeuCauDangNhap, MaKhongConDung, GanVoucher, KhamPhaDiaDiem, ThanhPhan). Riêng MaKhongConDung, chip trạng thái chuyển xuống dòng "Quán tài trợ" và dòng này bỏ số tiền. Bản v3.1 giữ nguyên để đối chiếu.
    - Bản `1796461190-eb10`, theo góp ý "chỉ bỏ card chứ không bỏ trang": đã thêm `V32-KhamPhaLuotDung` (5h) cạnh v3.1. Màn này là bản đồ Khám phá v3.2, đã bỏ thẻ "Bạn đã ở quanh … Xác nhận", báo hoàn tác và tấm chọn nơi; giống 5a. Lần lưu từ trang canvas (bản 1796461064-980f) đã gỡ 6 file `V31Truoc-*` khỏi artifact. Các file này là bản sao y nguyên V31, vẫn còn ở thư mục tạm của phiên.
    - Bản `1796461386-fafc`, theo góp ý "thêm icon Bạn bè bên trái" (mời bạn bè cùng đến một địa điểm): 5h v3.2 có nút tròn 44px, icon hai người, ở góc dưới bên trái bản đồ, đối xứng với nút "Về vị trí". Nút chưa có hành động. Luồng mời (chọn bạn, chọn nơi, gửi lời mời) chưa vẽ; chưa thêm vào 5a và các màn bản đồ khác, chờ chủ sản phẩm chọn.
    - Bản `1796462818-1463`, theo yêu cầu "tìm icon 3D rồi vẽ luồng mời bạn bè":
      - Nút Bạn bè ở 5h dùng vật 3D Thiings "Buddy" (tròn 52px); bấm mở luồng 5j.
      - Thêm 4 vật 3D Thiings cho luồng: phong bì thư mời, pháo giấy, nhóm người, bàn tay vẫy.
      - 6 màn mới, đặt một hàng dưới 5a1–5g, có tiêu đề và ghi chú giả định:
        - 5j1 `V32-RuBanChonNoi`: tấm chọn nơi trên bản đồ, không có nút X;
        - 5j2 `V32-RuBanChonBan`: chọn giờ, chọn bạn từ danh bạ, mời qua Zalo, Messenger hoặc chép link (có cách chép tay);
        - 5j3 `V32-RuBanDaGui`: ai đi, ai chưa trả lời, nhắc lại, hủy hẹn;
        - 5j4 `V32-RuBanNhan`: bạn bè nhận lời mời, chọn Bận hoặc Mình đi;
        - 5j5 `V32-RuBanDongY`: đã nhận lời, Chỉ đường hoặc Đặt xe, thêm vào lịch;
        - 5j6 `V32-RuBanWeb`: trang web `/r/[mã]` mở trong Zalo, font Inter.
      - Màn Thông báo v3.2 thêm tin "Lan N. sẽ đi Cà phê Mây cùng bạn" dẫn về 5j3. Tin VPBank chuyển sang đã đọc để tổng chưa đọc vẫn là 3.
      - Giả định chờ duyệt: không chia sẻ vị trí, chỉ có câu trả lời Đi/Bận; không có thưởng hay mã riêng cho nhóm.
      - Link chia sẻ Messenger cần app_id thật khi code.
      - Ảnh tổng: `docs/design/luong-5j-ru-ban.png`.
    - Bản `1796463418-6bd1`, theo góp ý "tự động thêm vào lịch nếu đồng ý; đưa vào Tài khoản; setup lịch để thông báo":
      - 5j5 bỏ nút "Thêm vào lịch", thay bằng dòng "Đã tự thêm vào lịch · Nhắc bạn lúc 14:30" kèm link Đổi; báo bận thì "Đã xóa khỏi lịch".
      - 5j3 có dòng "Đã thêm vào lịch · nhắc lúc 14:30".
      - Tài khoản (4a) thêm hàng "Lịch hẹn và nhắc".
      - Màn mới 4j `V32-LichHen`: tự thêm vào lịch, chọn lịch, quyền Lịch; mốc nhắc chọn nhiều (mặc định 30 phút và 1 ngày; câu ví dụ tự tính giờ, bỏ mốc đã qua); thông báo về hẹn; giờ yên lặng 22:00–07:00; dòng riêng tư "không đọc sự kiện khác trong lịch".
      - Khi code: thêm quyền Lịch (expo-calendar, cần hỏi trước khi thêm thư viện) và mục Lịch ở 0e Quyền dữ liệu.
    - Bản `1796463630-770f` (05/12/2026), theo yêu cầu "copy các ver 3.2 sang một page mới":
      - Người dùng chọn cách "chuyển sang, để lại ghi chú". Canvas chỉ cho mỗi file hiện ở 1 trang, nên không nhân bản file.
      - Trang mới **"UI v3.2 · bản chốt để code"** (id `ui-v32`, ngay sau trang v3.1) có 64 bảng V32:
        - 55 màn cũ, 6 màn 5j, màn 4j;
        - 2 bảng tổng hợp và thành phần.
      - Bố cục trang mới:
        - giữ 6 nhóm (0–5) theo hàng như trang v3.1, mỗi hàng xếp sát từ trái, bước 430;
        - có tiêu đề nhóm và ghi chú xanh (đã chốt / còn chờ duyệt);
        - tiêu đề bảng bỏ đuôi "· v3.2"; màn mới ghi "· mới".
      - Trang v3.1 còn 57 màn v3.1, kèm ghi chú trỏ sang trang mới.
      - Không đổi file màn nào, chỉ đổi `canvas.json`. Bản trước khi chuyển ở scratchpad `uirev/canvas_before_v32page.json`.
      - Bước tiếp: chủ sản phẩm góp ý trên trang v3.2, rồi viết kế hoạch code vào `docs/plan.md` để duyệt.
      - Cách làm: workflow 11 agent, gồm 6 dựng, 1 soát chéo và 4 sửa; 12 lỗi được báo, đã sửa mọi lỗi mức vừa.
    - Bước tiếp: chủ sản phẩm góp ý thẳng trên các màn v3.2. Chốt xong thì chuyển v3.2 sang trang riêng "UI v3.2" rồi mới code app.
  - 05/12/2026 · Rà soát liên kết v3.2 với quản trị và cổng DN, chỉ đọc, chưa sửa code:
    - Báo cáo `docs/ra-soat-v32-admin-dn.md`:
      - 25 tính năng: 3 đồng bộ, 10 lệch, 12 thiếu;
      - 24 lỗ hổng đã qua vòng phản biện.
    - 5 lỗ hổng mức cao:
      - ví DN chưa bao giờ bị trừ;
      - `record_trip` không kiểm vùng, giờ, giới hạn mỗi ngày;
      - mã công khai mới không bao giờ chuyển sang `live`;
      - `stats` chỉ có dữ liệu mẫu;
      - tin hẹn gửi không tới app.
    - Kế hoạch 3 đợt và 9 câu cần chốt ở đầu `docs/plan.md`. Trạng thái: CHỜ DUYỆT.
    - Chủ sản phẩm chọn **làm canvas trước** và chốt 3 điểm:
      - tính phí khi người dùng mở app kèm mã;
      - mã hết hạn cùng chiến dịch;
      - có mã quầy thật.
    - Canvas bản `1796467011-69a1` (05/12/2026). Cách làm: workflow 16 agent, gồm 9 dựng, 1 soát chéo (13 lỗi) và 6 sửa.
      - Web DN:
        - DN 3: chọn giờ mở cửa hoặc khung giờ riêng, chọn ngày trong tuần; câu về hạn mã và mốc tính phí.
        - DN 1, DN 4: thêm check-in có ảnh 46, người thích quán 128, lượt xem banner, mã quầy 58/96; cảnh báo ví.
        - DN 6: khung giờ, ngày; sự kiện "Frego nhắc nạp ví".
        - DN 7: sửa ghim, địa danh, giờ mở cửa theo ngày, ngành → loại địa điểm.
        - DN 0: thêm ô địa danh.
        - **DN 8 mới `WebDnQuangCao`**: banner, ưu đãi tại quầy, ô "Xác nhận mã tại quầy". Sidebar thêm mục "Quảng cáo, ưu đãi".
      - Web QT:
        - QT 3: kiểm tra và "Cho hiện" mã công khai, "Mở lại" mã tự ẩn.
        - QT 7: chạy trừ ví, chạy lại dòng lỗi.
        - QT 8: suất quà chào mừng 42/50, thêm suất; luật biên nhận email "Chưa bật"; bật/tắt quà.
        - QT 9: tin đã soạn, nút "Gửi tin đến hạn".
        - QT 11: ưu đãi chung của hãng.
        - QT 2: duyệt ưu đãi quầy cùng banner, duyệt địa chỉ mới.
        - QT 5: sửa loại địa điểm.
        - QT 1: Cần xử lý 6 việc.
        - `WebSegmented`: chữ chưa chọn đổi #5F5E5A để đạt tương phản 5,7:1.
      - App v3.2:
        - HSD Cà phê Mây thống nhất 31/12/2026 trên 9 màn.
        - 4h dùng khóa `personalized`; với Minh Anh đang bật, mặc định cho người mới vẫn tắt ở 0e.
        - Báo giá có lại ô "Nhập số tiền bạn đã trả · +50".
        - Lịch sử có dòng +10.
        - Ví có câu về mã quầy.
      - Theo góp ý trên canvas:
        - 5j4 nút "Từ chối / Đồng ý";
        - 5j3 nhãn "Đồng ý";
        - 5j5 và 4j đổi chữ "báo bận" thành "từ chối".
    - Còn để ngỏ:
      - QT 1 chưa đưa vào Cần xử lý: ảnh tại quán, giới thiệu bị giữ, phiếu hỗ trợ. Lý do: canvas QT chưa có màn đích có nội dung đó.
      - DN 1 có 2 nút "Nạp tiền".
      - Hỏi chủ sản phẩm: có đổi cuống vé cam (quán tặng) và tím (Frego tặng) về một màu không.
      - Code các đợt 1–2 trong `docs/plan.md` vẫn chờ duyệt.
  - 05/12/2026 · Lập kế hoạch code v3.2 và hệ thống build. Chỉ đọc code, chưa sửa code, chưa cài gói.
    - Khối mới ở đầu `docs/plan.md`, đang CHỜ DUYỆT. Gồm:
      - hệ thống build: git, CI, staging, EAS, deploy web, migration;
      - kiến trúc: 6 migration, RPC, service, thành phần UI;
      - các giai đoạn M0a–M10 kèm test;
      - chia việc song song, 11 spike, rủi ro;
      - 45 câu cần chốt, mã B/L/P/T.
    - Cách làm: workflow 9 agent, gồm 5 khảo sát, 1 tổng hợp, 2 phản biện, 1 sửa.
    - Lỗi tiền mới tìm thấy, chưa sửa:
      - app tự tính phí sau khoảng 4 giây (`scheduleCodeUsed`);
      - `amount` lấy từ máy khách;
      - không giới hạn mã theo người;
      - `actor()` gán vai `ops` khi vai rỗng;
      - chiến dịch dừng vì ví có thể chạy lại khi chưa nạp.
    - Việc gấp: ảnh 3D, script tô xe và `v32.css` vẫn chỉ nằm trong thư mục tạm của phiên. Cần chép vào repo (câu B11).
    - Đã chốt cùng ngày:
      - B11: đã chép xong vào `tools/3d/`, `docs/design/v32/` và `LICENSES.md`.
      - B1: lấy `main` làm nền.
      - B3: GitHub Free.
      - B4 = **C, chuyển hẳn sang Cloudflare.** Lý do: chi phí, gom một nhà cung cấp, tốc độ tại VN.
    - Bản so sánh A/B/C/D lưu ở `docs/research/so-sanh-db-cloudflare-supabase.md`. Bản này khuyên A.
    - Kế hoạch cho C ở đầu `docs/plan.md`, đang CHỜ DUYỆT. Cách làm: workflow 8 agent.
      - Kiến trúc:
        - Worker `frego-api` cộng với `frego-web`;
        - một D1, Durable Object chỉ dùng để chặn OTP;
        - logic tiền viết một lần trong `packages/core/src/commands`, chạy được cả trên DEMO lẫn D1;
        - lớp quyền `POLICY` lọc cả dòng lẫn cột;
        - tự làm đăng nhập: OTP SMS, khách, mã email cho DN, Cloudflare Access cho QT.
      - Ước lượng mới: 31–42 tuần công, tức 2 người mất 23–31 tuần lịch. v3.2 dời 3–5 tháng, nhiều hơn con số 2–3 tháng đã báo lúc chọn C.
      - Có 6 spike (MC0) và cổng G‑C ở cuối tuần 3. Spike trượt, hoặc pháp chế buộc lưu dữ liệu trong nước, thì chọn lại A hoặc D.
      - Tìm thêm: `memory.ts` và SQL đang lệch nhau ở 6 điểm. Có 2 lỗi chung của cả hai bản:
        - khách vẫn cộng điểm và đổi quà được;
        - nạp ví cộng theo số tiền DN tự khai.
    - Chốt tiếp:
      - giữ C, chạy spike trước;
      - cho tạo tài nguyên `frego-spike-*`, dùng Workers Paid;
      - thêm `expo-secure-store`;
      - không miễn trừ quy tắc sửa cả JS lẫn SQL.
    - Bước tiếp theo: bắt đầu MC0, gồm 6 spike, và M0a, tức git nền main cùng CI. Cần chủ sản phẩm:
      - đăng nhập Cloudflare cho `wrangler`;
      - nâng gói Workers Paid;
      - nộp brandname SMS (CF4);
      - hỏi pháp chế về nơi lưu dữ liệu (CF1).
  - Chờ chủ sản phẩm: duyệt các mục v3.2 và 12 việc ở mục 7 bảng Tổng hợp, gồm bỏ thẻ tím ở So giá, tách nút "Đổi", gộp "Chép mã" với "Mở app", nút cao 52 hay 56, font cho số và tiêu đề. Sau khi duyệt mới áp vào V31 và code.
- Sau bản 3.0.6 (27/11/2026) còn để ngỏ: thông báo thành công ở Báo giá chỉ ghi "+10", chưa nhắc +100 điểm giới thiệu vừa được cộng; `mark_code_used` vẫn tính phí doanh nghiệp khi người dùng *mở app hãng kèm mã* (chưa biết chắc đã dùng) — cần chốt quyết định sản phẩm; trang doanh nghiệp/quản trị vẫn ghi "mã được dùng"; DEMO của app và web quản trị là hai kho dữ liệu riêng; web Next (landing, cổng DN, quản trị, /moi) chưa có chỗ host (05/12/2026: đang đưa lên Cloudflare Workers, xem mục trên).
- Bản 3.0: chưa chạy `db:test` cho migration 20261127001200 (máy chưa có Postgres 16); link tải app trên trang `/moi/[ma]` đang trỏ về `/#tai-app` vì `brand.web` chưa có link cửa hàng thật; số lượt check-in có ảnh chưa đưa lên báo cáo doanh nghiệp (RPC `business_checkin_count` đã có); chưa thử trên máy thật phần máy ảnh + vị trí của ảnh tại quán (mới thử bản web).

- Chưa chạy trên dự án Supabase thật (chưa có project, nhà cung cấp SMS); adapter Supabase mới kiểm tra qua seed + test SQL, chưa qua PostgREST thật.
- Tải ảnh (logo, ảnh mặt tiền, giấy phép) chưa có kho file — mới ghi nhận tên file.
- QR nạp tiền là hình minh họa; chưa có VietQR / e-invoice / PDF.
- Email (nhắc nạp ví, báo duyệt), tin đẩy hệ thống (expo-notifications), webhook "mã đã dùng" từ hãng, đọc biên nhận Gmail: chưa tích hợp.
- `CategoryKey` chưa có ngành làm đẹp (tiệm nail đang dùng tạm "tea").
- Tab phân đoạn bị cắt chữ ở màn hình 320 px; nhãn "Đã đổi" ở Điểm thưởng chỉ nhớ trong phiên.

## Bước tiếp theo (CŨ, 04/12; xem mục cuối file)

1. Tạo dự án Supabase, `supabase db push`, bật Phone OTP (eSMS/Twilio), Email, Anonymous; tạo tài khoản quản trị; điền `.env`.
2. Chạy thử luồng app trên Supabase thật (OTP, gắn mã, báo giá) và cổng web (đăng ký doanh nghiệp → duyệt → nạp ví).
3. Analytics + UTM + sự kiện chuyển đổi (so giá → mở app hãng → báo giá), Sentry.
4. Pháp chế duyệt chính sách dữ liệu, điều khoản; chốt link App Store / Google Play.
5. Thử trong trình duyệt Zalo, Facebook, Safari iOS, Chrome Android; build EAS preview.

## 2026-12-05 · Thiết lập skill và vault Obsidian

Luồng: tài liệu và công cụ. Chưa sửa code.

| Lớp | Trạng thái | Bằng chứng |
|---|---|---|
| Vault Obsidian | Xong | `docs/README.md` (mục lục), `docs/.obsidian/` (app.json, core-plugins.json, templates.json), `.gitignore` thêm phần Obsidian |
| Sổ bẫy | Xong, 8 mục ban đầu | `docs/journal/gotcha-log.md`, `docs/journal/known-issues/` (tien-quyen, cloudflare, giao-dien, chung) |
| Mục lục | Xong | `docs/plans/README.md` (13 khối của plan.md), `docs/decisions/README.md` |
| Checklist, mẫu | Xong | `docs/checklists/lenh-tin-cay.md`, `docs/templates/` (plan, decision, spike) |
| Skill | Xong, 11 skill dự án | Mới: `spike-report`, `session-handoff`, `v32-man-hinh`; vendor `wrangler`, `workers-best-practices` (cloudflare/skills 47dfc2c, Apache-2.0, có NOTICE + LICENSE) |
| CLAUDE.md | Sửa, 67 dòng | Thêm: CF39, pnpm qua npx, quy tắc nhỏ khi làm, mức độ theo loại task, "Dừng lại hỏi khi", bảng đụng vùng → tài liệu/skill, vault, "Xong nghĩa là" |

- Đề xuất đầy đủ: `docs/research/de-xuat-skill-vault.md`. Sao lưu trước khi sửa: `G:/Dev/_backup/frego-2026-12-05`.
- Đã chốt, không làm lại: vault = `docs/`, link Markdown tương đối; kế hoạch mới nối vào CUỐI plan.md; không thêm quy tắc quyền trong `.claude/settings.json`; vendor 2 skill Cloudflare; Gotcha Log quá 30 mục thì dời nguyên văn sang `journal/gotcha-luu-tru/`.
- Không dùng: Graphify, rust-anything, plugin Karpathy, CLI `npx skills`, MCP Cloudflare (lý do ở đề xuất §3, §7).
- Nợ: plan.md khối C còn vài chỗ viết như thể CF39 được miễn trừ (danh sách ở `docs/journal/known-issues/tien-quyen.md`); chưa sửa vì không chèn/sửa giữa plan.md khi chưa hỏi.
- Bước tiếp theo:
  - Chủ sản phẩm: `wrangler login`, nâng Workers Paid, nộp brandname SMS (CF4), hỏi pháp chế nơi lưu dữ liệu (CF1).
  - Luồng A: MC0 (6 spike, skill `spike-report`), M0a (git nền main, CI).
  - Luồng B: M2, M4 đợt 1–2 trên DEMO.

## 2026-12-05 · Đổi B4 về Supabase (phương án A) tới ra mắt v3.2

Luồng: kế hoạch. Chưa sửa code.

- Chủ sản phẩm chốt: "Theo tôi chúng ta nên làm ở supabase trong giai đoạn này cho nhanh". B4 = A (Supabase Singapore; Cloudflare Workers giữ web `frego-web` và webhook payOS) tới ra mắt v3.2. Khối C HOÃN, không hủy.
- Kế hoạch chi tiết: khối "v3.2 trên Supabase (phương án A), hoãn khối C" ở cuối `docs/plan.md`, **CHỜ DUYỆT**. Lập bằng 4 nhánh rà, 1 bản nháp, 3 góc phản biện (tiền/quyền, nhất quán, tiến độ).
- Điểm chính của khối mới:
  - dùng lại khối "Kế hoạch code Frego v3.2 và hệ thống build" (M0a–M10), chỉ ghi chỗ thêm/sửa;
  - mang sang các lỗi tiền/quyền khối C tìm ra (khách đổi quà, tài khoản khóa vẫn dùng lệnh tiền, policy admin `for all` và DELETE, voucher `uv:` tính tiền 2 lần, ví và điểm có thể âm, webhook payOS tin trường không ký, CASCADE trên bảng tiền...), mỗi lỗi có test hai bên `memory.ts` + SQL;
  - ước lượng M0a–M7 khoảng 17–20,5 tuần công (khối Supabase cũ 14–16), hai người khoảng 12–15,5 tuần lịch; vẫn sớm hơn C khoảng 2–3 tháng;
  - 31 câu cần chốt, câu 1–10 cần ngay.
- Đã sửa tại chỗ theo quyết định (không thêm dòng): dòng 1 `docs/plan.md`, `CLAUDE.md` dòng 14, `docs/README.md`, `docs/plans/README.md`, dòng 3 và tiêu đề dòng 333 của file này.
- Chưa làm, chờ duyệt (khối mới mục 7): checklist lệnh tin cậy, Known Issues, decisions README, skill `spike-report`, các hàng khác của CLAUDE.md và 3 quy tắc mới.
- Bước tiếp theo:
  - Chủ sản phẩm: duyệt khối mới, trả lời câu 1–10; nộp brandname SMS; hỏi pháp chế nơi lưu dữ liệu; tạo tài khoản Apple/Google Play, Expo, organization Supabase.
  - Luồng A sau khi duyệt: M0a (git nền main, CI, S1 xanh), đồng bộ tài liệu, rồi M1.
  - Luồng B: M2, rồi M0b phần B, rồi M4 đợt 1–2 trên DEMO.

## 2026-12-06 · Dựng toàn bộ front-end v3.2 trên DEMO

Luồng: B (front-end). Nhánh cục bộ `dong-bo-may` (nền `origin/web-cloudflare` ec21477), 3 commit 11e9b0b, ec6aa03, 427eaf7. Chưa push.

- Chủ sản phẩm chốt: làm "App + web, gồm cả M9"; "Giữ nguyên canvas" (bảng V32 thắng code); "UI xong, nối service sẵn có"; dựng theo thành phần tái sử dụng. Kế hoạch: khối "dựng toàn bộ front-end v3.2 trước" ở cuối `docs/plan.md`. Rà code cũ: `docs/research/ra-soat-frontend-v32.md`.
- Đã làm:
  - Đợt 0: token v3.2 (`apps/mobile/src/theme/tokens.ts`, `apps/web/src/app/globals.css`), bộ `components/ui` app (Price, Code, FilterChip, Selectable, Ticket, StateView, Toast, Hero...), bộ `components/web` (CopyText có fallback, Sheet, Dialog, RoleGate fail-closed, PendingAction...), 65 ảnh 3D, hàm giá "~7.000đ" trong `format.ts`.
  - Đợt 1–8: tài khoản, trang chủ/bản đồ, chuyến và báo giá, ví/mã/điểm, Khám phá, DN 0–8, QT 1–13, landing, `/moi`, điều khoản; M9 Rủ bạn/Lịch hẹn và `/r` chỉ chạy DEMO (`services/meetup.ts`).
- Tiền và quyền: không đổi `memory.ts`, `supabase/`, test cũ. Thao tác cần lệnh tin cậy chưa có: app ẩn nút, web khoá bằng `PendingAction` ("Chưa bật: chờ nối hệ thống").
- Kiểm tra: `pnpm test` 16 file, 220 test xanh (5 file test mới đọc dữ liệu); `typecheck`, `lint` xanh. Chụp app 390×844 (trang chủ, ví, khám phá) và web (DN tổng quan, QT tổng quan, landing): hiện đủ dữ liệu.
- Còn lệch so với bảng: WelcomeArt tự vẽ; MapSurface còn ghim cũ; Selectable thiếu chấm radio; hero ví "6 mã đã dùng" lệch seed; nút tim Khám phá tự dựng; DN1 thiếu "Frego đã nhắc nạp", DN2/3/6 thiếu ngày trong tuần, DN5 dùng khối chuyển khoản thay QR; seed FREGO20 4/50 (bảng 8/50); web thiếu token app-err, on-hero, xanh "đã chép"; 5j1 nền còn MapRoute; vài thành phần trùng cần gộp (ObjectNote ×2, GoodNote/InfoNote, TextLink, MapCard, SquareButton, ZoomButtons).
- Cần chủ sản phẩm chốt: gộp `category` vào ShopPhotoStateView; nút "Đã gắn" tím đặc; DN3 giữ ô "Tên chiến dịch"; DN5 QR hay chuyển khoản; P11 ghép 6 ngành vào loại bản đồ; nhãn "Cách dùng" viết hoa; tông chip mã công khai; nguồn Green SM; thư viện expo-calendar, contacts, notifications, haptics (chưa cài); chép bảng canvas vào repo.
- Bước tiếp theo: chủ sản phẩm trả lời các câu trên và duyệt khối Supabase; sau đó sửa phần lệch, rồi nối lệnh tin cậy theo khối Supabase (M1, M3).

## 2026-12-06 · Front-end v3.2 đợt 2: thư viện máy, gộp thành phần, web theo bảng mới

Luồng: B (front-end). Nhánh cục bộ `dong-bo-may`, commit 1da0eeb (canvas) và 01237ea (code). Chưa push.

- Chủ sản phẩm chốt (06/12):
  - DN5 giữ như hiện tại (PayOS VietQR hoặc chuyển khoản); thẻ qua VNPay làm sau.
  - DN3 giữ ô "Tên chiến dịch".
  - Nguồn Green SM: greensm.com.
  - Cài expo-calendar, expo-contacts, expo-notifications, expo-haptics.
  - Chép canvas vào repo.
  - Duyệt khối Supabase khi làm backend.
  - Quyết định 29: nút trên vé ghi "Chọn".
  - Quyết định 30: landing giữ nhãn viết hoa.
  - Cả hai quyết định ghi trong `docs/design/v32/DECISIONS.md`.
- Canvas: `docs/design/v32/canvas/` gồm 105 bảng, bản `1796492303-24af`. Trong lúc làm, chủ sản phẩm sửa 18 bảng (chủ yếu web QT/DN) và thêm 2 bảng landing v3.2. Code đã theo 18 bảng sửa; 2 landing mới CHƯA dựng.
- Đã làm:
  - **Thư viện trên máy:**
    - `apps/mobile/src/lib/device/`: lịch, nhắc cục bộ có giờ yên lặng, danh bạ chỉ đọc trên máy, trạng thái thông báo.
    - Áp ở 4j, 5j1/5j2/5j3/5j5, L6.
    - Rung qua `lib/haptics.ts`.
  - **Thành phần:** Selectable `radio`, IconButton thích, TextLink, ObjectNote chung, InfoNote `sm`, MapCard, MapSquareButton, ZoomButtons, Button `deal`/`textNeutral`, ListRow `dimmed`/`titleSuffix`, 5 token bóng.
  - **Bản đồ:** ghim theo bảng, bỏ gom cụm.
  - **Tài khoản:** WelcomeArt theo bảng; người mới có `returnTo` vẫn qua ThongTin.
  - **Web:**
    - QT: tổng quan "Cần xử lý" đếm theo dữ liệu, số chờ duyệt dùng chung với thanh bên, kho mã, ưu đãi chung của hãng, quà đổi điểm, thanh toán, thông báo.
    - DN: tổng quan có "đã nhắc nạp", báo cáo tương tác, chi tiết/tạo chiến dịch, hồ sơ.
    - Lệnh ghi chưa có thì khoá bằng PendingAction.
- Kiểm tra:
  - `test` 20 file, 236 xanh; `typecheck`, `lint` xanh; đã chạy `db:seed:gen` (`supabase/seed.sql` khớp seed).
  - Đã chụp: app (ví, lịch hẹn, cài đặt thông báo) và web 1440 (DN tạo chiến dịch, QT tổng quan, kho mã); console sạch.
  - Chưa chạy trên máy thật: thư viện native mới cần build lại dev build.
- Còn mở:
  - **2 landing mới (V32-Landing, V32-LandingDoanhNghiep):** chờ chốt có thay `/` không và đường dẫn trang doanh nghiệp.
  - **Rủ bạn:** chưa có lối vào `/ru-ban` (nút "Bạn bè" ẩn chờ M9).
  - **G06 (ngày trong tuần):** chip ngày DN3 khoá, DN2 không ghi ngày.
  - **G19:** nhắc nạp từ QT chưa ghi vào `campaign_events`.
  - **Duyệt/Từ chối:** server chưa kiểm vai Vận hành (P15/G18).
  - **Dữ liệu mẫu lệch bảng:**
    - QT tổng quan ra 5 việc, bảng ghi 6: thiếu GRABXMAS, muốn thêm thì phải đổi test `admin-dot6`.
    - Số chờ duyệt ra 7 vì có tính ảnh tại quán; bảng ghi 6.
- Câu cho chủ sản phẩm (gom từ báo cáo rà):
  - **Lịch:** xin quyền Lịch đầy đủ (P7); tắt "Tự thêm vào lịch" thì giữ hay xoá sự kiện đã ghi; DEMO có ghi hẹn mẫu vào lịch thật.
  - **Bản đồ:** 6 loại trên bản đồ (P11); ghim dùng logo quán hay vật 3D; có bỏ hẳn gom cụm không; ô SponsorCounter.
  - **QT:** số chờ duyệt có tính ảnh tại quán; "Hẹn gửi"/"Lưu nháp" tin ưu đãi đang chạy thật; có thêm GRABXMAS vào DEMO không.
  - **Seed:** al-qt-3 có đổi giờ và bỏ chữ "email" không.
- Code chết (báo, không xoá):
  - app: `screens/flow/CodeGroup.tsx`, `screens/wallet/TextLink.tsx`, `screens/account/ObjectNote.tsx`, `screens/account/WelcomeIllustration.tsx`, `MapButtons.MapCardButton`, re-export `ZoomButtons` ở `map/MapControls.tsx`;
  - web: `doanh-nghiep/(cong)/vi/_components/TransferQr.tsx`, `CopyField.tsx`, `moi/[ma]/_components/InviteCode.tsx`;
  - token: `mapCluster*`.
- Gotcha mới: `expo install` lỗi ENOENT khi dev server đang chạy (`docs/journal/gotcha-log.md`).
- Bước tiếp theo:
  1. Chủ sản phẩm chốt 2 landing và các câu trên.
  2. Dựng landing mới.
  3. Build dev client để thử lịch, thông báo, danh bạ trên máy.

## 2026-12-06 · Triển khai landing v3.2 và app web

- Đã làm:
  - **Landing:** `/` theo V32-Landing (thay trang chủ cũ, chủ sản phẩm đồng ý 06/12/2026); trang doanh nghiệp theo V32-LandingDoanhNghiep ở `/cho-doanh-nghiep` (đường dẫn này do agent chọn, chủ sản phẩm chưa chốt).
  - **Web:** đẩy commit 2818503 lên nhánh `web-cloudflare`; Workers Builds đã đăng lên frego.vn. Đã mở `/` và `/cho-doanh-nghiep` trên frego.vn: đúng bản mới, console sạch.
  - **App:** `expo export --platform web` rồi `eas deploy --prod`; frego.expo.app chạy bản mới (mở vào `/chao-mung`), console sạch.
  - Cả hai chạy DEMO (không có biến môi trường Supabase).
- Kiểm tra: `test` 236 ca xanh; `typecheck`, `lint` sạch; `cf:build` chạy được.
- Chưa làm:
  - Bản iOS/Android: chưa `eas build`. Bản native cũ không có expo-calendar, expo-contacts, expo-notifications, expo-haptics.
  - Không chạy `eas update`: `runtimeVersion` đang theo `sdkVersion`, cập nhật OTA sẽ làm bản native cũ lỗi vì thiếu module mới. Nên đổi sang chính sách `fingerprint` trước khi dùng OTA.
- Còn mở:
  - Chốt đường dẫn trang doanh nghiệp `/cho-doanh-nghiep`.
  - Các câu cho chủ sản phẩm ở mục 2026-12-05/06 phía trên vẫn còn nguyên.
- Bổ sung cùng ngày: chủ sản phẩm chốt đường dẫn landing doanh nghiệp là `/doanhnghiep`. Đã đổi thư mục route và thêm chuyển hướng 308 từ `/cho-doanh-nghiep` (đường dẫn này đã chạy trên frego.vn) trong `apps/web/next.config.ts`. Cổng doanh nghiệp vẫn ở `/doanh-nghiep`.

## 2026-12-06 · Khám phá: nút Bạn bè, chạm địa điểm có sẵn trên bản đồ (web)

- Yêu cầu chủ sản phẩm (ảnh chụp frego.expo.app trên iPhone): nút Bạn bè bên trái, định vị bên phải như thiết kế; chạm được địa điểm có sẵn trên bản đồ (vd. Phố đi bộ Bùi Viện) để lưu vào Yêu thích.
- Đã làm:
  - **Nút:** hàng dưới bản đồ theo bảng 5h (V32-KhamPhaLuotDung): `MapFriendButton` (vật 3D buddy, tròn 52, mở `/ru-ban`) bên trái, "Về vị trí của tôi" bên phải (chỉ hiện khi có vị trí).
  - **Địa điểm nền (chỉ web):** lớp `poi` của OpenStreetMap có sẵn trong tile OpenFreeMap, vẽ thành chữ xám có chấm (`components/explore/mapPois.web.ts`). Chạm → tấm chi tiết (mã `geo:lat,lng|tên|địa chỉ|loại`) → thả tim lưu bằng mã ngắn `geo:lat,lng` như cột `favorite_places.place_ref`. Không thêm dịch vụ ngoài, không đổi SQL. Lớp chắn vô hình giữ chữ của nền khỏi đè ghim Frego; chạm tên trùng ghim Frego gần đó thì mở ghim Frego. Bỏ trạm xe buýt, ATM, lối vào.
  - **Core:** `poiKindOfOsm`, `mapPoiRef`; `resolve/place/unlike/likers` hiểu cả mã dài và mã ngắn của nơi lưu bằng toạ độ (test `explore-map-poi.test.ts`, 5 ca).
  - **Sửa lỗi có từ trước:** `BaseLayer.web.tsx` chờ sự kiện `load` không bao giờ phát, nên nhãn tiếng Việt và ẩn ranh giới hành chính chưa từng chạy; đổi sang `style.load` (gotcha mới). Mọi bản đồ web giờ ghi tên đường tiếng Việt.
- Kiểm tra: `test` 241 ca xanh; `typecheck`, `lint` sạch. Thử trên bản web ở máy: chạm Circle K → tấm "Circle K · Mua sắm" → thả tim → thành ghim yêu thích (còn sau khi tải lại) → bỏ thích vẫn giữ tên; nút Bạn bè mở tấm Rủ bạn. Rà soát độc lập 3 hướng, 4 lỗi đã xác nhận và đã sửa.
- Chưa làm / giới hạn:
  - Bản app native (Apple Maps) chưa chạm được địa điểm nền: react-native-maps chỉ có `onPoiClick` với Google Maps. Làm cùng đợt build native.
  - Tên địa điểm nền vẽ trên canvas: bàn phím và trình đọc màn hình không tới được (đường thay thế: tìm kiếm, danh sách Địa điểm của bạn).
  - Nút định vị bên phải chưa thử được trên máy có quyền vị trí (trình duyệt xem thử không cấp vị trí).
  - Chưa đăng lên frego.expo.app.

## 2026-12-06 · Đợt 9: sửa lệch giao diện theo báo cáo so sánh v3.2 (17b2948 + vòng 2)

- Báo cáo `docs/research/so-sanh-giao-dien-v32-2026-12-06.md`: 109 dòng bảng ↔ màn, không thiếu màn, không lệch lớn; 36 lệch vừa và 121 lệch nhỏ đã qua phản biện (thêm SS-01 thấy qua ảnh chụp).
- Đã sửa 133 lệch trong hai vòng: mỗi nhóm có agent rà lại so với bảng rồi sửa tiếp.
  - Thành phần chung, chỉ thêm prop/biến thể mới (chỗ gọi cũ không đổi):
    - icon `navHome/navTicket/navBell/navUser`, `pinOff`, `zoomIn`, `refresh`, `store`, `calendarCheck`, `calendarX`, `trashBin`, `bike`;
    - `Halo` có `tone`, mỗi quầng một id gradient riêng (trước đây các quầng trên web dùng chung id nên lấy màu của quầng đầu);
    - `Button` `surfaceDanger`; `Ticket` `punched/titleAside/titleBelow/note`; `Hero` `compactText`; `ListRow` `doneChev`;
    - token `shadow.hole`, `st.empty.gapCard`;
    - `autoPromoChip/autoPromoLabel` trong catalog;
    - web: `PinMap` `hideActions`, `HomeCoverDefault` (banner mặc định "Sài Gòn tím" tĩnh, token `app-cover-*`).
  - Màn: chữ Green SM không còn lặp tên hãng; Khám phá: tên ghim Frego không chồng nhau, thẻ trạng thái là hộp quà, thẻ quyền vị trí theo bảng, nút xoá màu đỏ; khối trống và khối cho khách có quầng; Trang chủ có trạng thái "Chưa lấy được vị trí"; web DN xem trước ưu đãi, QT duyệt/kho mã/điểm/ảnh bìa.
- Kiểm tra: `test` 256 ca xanh (thêm 3 file test core), `typecheck`, `lint` sạch.
  - Ảnh: Khám phá và Thông báo khách trên `localhost:8081` khớp hơn bảng.
  - Chưa chụp so phần vòng 2: vé quà chào mừng, Ví, Lịch hẹn, Hồ sơ DN, Ảnh bìa QT. Trình duyệt trong app từ chối mở lại localhost.
- Chưa làm:
  - Chờ chủ sản phẩm chốt: G-MK-02 (Green SM nhận điểm đến), QT8-01/02 (đếm quà chào mừng), QT7-01, QT8-07, QT10-01, QT6-01, DN-DK-02, RB-13, nút 52/56, kiểu nút đóng tấm.
  - Cần ghi thành quyết định: WP-01/02, LD-01..03.
  - Cần lệnh ghi hoặc dữ liệu mới:
    - QT2-02, QT5-01;
    - G-TK-01 (khách không đọc được dịch vụ của mã chào mừng);
    - G-BG-01, VI-08, QT2-03, QT9-03, DN-DK-01.
  - Chờ chọn hoặc chưa an toàn:
    - KP-04 (nón hướng cần đọc la bàn);
    - RB-05 (bảng không vẽ trạng thái trống khi chưa gõ);
    - RB-03 (tấm Rủ bạn che thanh tab);
    - icon nét ô tô (không bảng nào vẽ);
    - KP-05 (tên dưới chấm, có ghi lý do trong code).
- Chưa push, chưa deploy (frego.vn và frego.expo.app vẫn bản cũ; 739e5d6 cũng chưa lên frego.expo.app).

## 2026-12-06 · Khám phá: ô "Tìm quán, địa điểm" thay thẻ "Trong vòng 1 km"

- Chủ sản phẩm yêu cầu, ghi `DECISIONS.md` #31.
- Ô tìm cùng kiểu ô tìm của Rủ bạn. Gõ tên thì hiện tối đa 4 kết quả ngay trên ô (`svc.searchPlaces`, đợi 300 ms); chọn một kết quả thì bản đồ bay tới và mở tấm chi tiết. Nếu kết quả trùng ghim Frego đang vẽ thì mở ghim đó.
- Tấm "Khám phá" vẫn mở từ thẻ trạng thái ở đầu màn.
- Core: `PlaceView.at` (tọa độ, tùy chọn), có test.
- Đã thử trên `localhost:8081`: gõ "cho ben" ra 4 kết quả, chọn Chợ Bến Thành mở đúng tấm; console không lỗi.
- Chưa thử trên máy thật: bàn phím che ô tìm ở iOS/Android.

## 2026-12-06 · Khám phá: lớp ô khám phá mặc định tắt

- Chủ sản phẩm yêu cầu, ghi `DECISIONS.md` #32. Vào màn Khám phá thì lớp ô lục giác tắt; người dùng bấm nút lục giác mới hiện lưới những nơi mình đã đi qua.
- Không nhớ lựa chọn giữa các lần vào màn.
- Đã thử trên `localhost:8081`: vào màn thì nút nền trắng, không có lưới; bấm thì nút chuyển tím và lưới hiện.

## 2026-12-06 · Rủ bạn 5j1: nút "Mời bạn bè"

- Nút chính ở bước chọn nơi đổi từ "Tiếp: chọn bạn" thành "Mời bạn bè". Nhãn đọc là "Mời bạn bè cùng đến <tên nơi>".
- Chủ sản phẩm yêu cầu, ghi `DECISIONS.md` #33.
- Đã thấy nút mới trên `localhost:8081/ru-ban`.

## 2026-12-06 · Khám phá: ghim kiểu Google, vật 3D chỉ cho nơi đã thả tim

- Chủ sản phẩm yêu cầu, ghi `DECISIONS.md` #34.
- Địa điểm Frego chưa thả tim: chấm màu theo loại có icon trắng, tên cùng màu (`PoiPin` trong `pins.tsx`). Nơi đã thả tim giữ ô trắng có vật 3D và tim đỏ; quán tặng mã giữ viên thuốc.
- Lớp tên nền bản đồ (bản web, `mapPois.web.ts`): chấm xám đổi thành icon loại vẽ bằng canvas, cùng màu và cỡ với `PoiPin`; tên đặt bên phải chấm như Google, chật thì đổi phía.
- Thêm 7 token `mapPoi*` và bảng `mapPoiColor` trong `tokens.ts`. Core: `explorePoiKind`, xuất `POI_OSM_CLASS_KIND`; có test.
- Đã thử trên `localhost:8081/kham-pha` (390×844): icon màu hiện đúng loại, thả tim Dinh Độc Lập thì ghim đổi sang ô có tim; console không lỗi.
- Chưa thử: bản app thật (Apple Maps tự vẽ điểm nền, chỉ ghim Frego đổi kiểu); trình duyệt Zalo/Facebook (vẽ icon dùng Path2D, thiếu thì chỉ còn chấm màu).

## 2026-12-06 · Khám phá: điểm nền bản đồ nhỏ hơn, một màu xám

- Chủ sản phẩm yêu cầu, sửa `DECISIONS.md` #34. Lớp tên nền (bản web, `mapPois.web.ts`): chấm 16 xám có icon loại trắng 10, tên xám 11 chữ thường. Ghim Frego chưa thả tim giữ chấm 22 màu theo loại.
- Thêm token `mapPoiBaseDot` (chấm, 3:1) và `mapPoiBaseText` (chữ, 4.5:1).
- Đã thử trên `localhost:8081/kham-pha` (390×844): điểm nền nhỏ và xám, ghim Frego màu nổi hơn; console không lỗi.

## 2026-12-06 · Khám phá bản web: nền bản đồ kiểu Apple Maps

- Chủ sản phẩm chọn (so với app Bump), ghi `DECISIONS.md` #35; sửa #34 cho khớp. Chỉ màn Khám phá; bản đồ chuyến và màn chọn điểm giữ Positron.
- `exploreBase.web.ts` (mới): tô lại các lớp Positron (đất, nhà, công viên, nước, đường, tên đường viết hoa), thêm lớp cỏ/công viên trong phố (`landcover` lớp `grass`), ẩn tên khu phố/phường từ mức MapLibre 14 bằng `setLayerZoomRange`.
- `mapPois.web.ts`: điểm nền chấm 18 màu theo loại, tên 13 đậm cùng màu, xuống dòng, `text-padding` 10; lớp điểm nằm dưới tên đường nên tên đường luôn có chỗ. Bỏ token `mapPoiBaseDot`, `mapPoiBaseText` (kiểu xám thử trong ngày); thêm 11 token `mapExplore*`.
- `PoiPin` cao đủ 44 (đệm trên 4): vùng chạm 44 ở bản app, ghim web không lệch 3 px.
- Rà bằng workflow 3 góc nhìn + kiểm chứng: sửa lỗi tên phường ẩn bằng độ mờ 0 vẫn chiếm chỗ (làm mất tên đường quanh nó), thứ tự hai lớp điểm, test bảng class → loại.
- Đã thử trên `localhost:8081/kham-pha` (390×844, mức mở và gần thêm 2 mức); console không lỗi. Test, typecheck, lint xanh.
- Chưa thử: trình duyệt Zalo/Facebook; máy không có WebGL vẫn dùng nền raster OSM nhạt như cũ.

## 2026-12-06 · Khám phá bản web: điểm nền một màu xám

- Chủ sản phẩm yêu cầu, sửa `DECISIONS.md` #35. Icon và tên các địa điểm có sẵn của nền bản đồ (`mapPois.web.ts`) đổi sang một màu xám (token `mapPoiBaseDot`, `mapPoiBaseText`); cỡ, xuống dòng, độ thưa giữ như bản kiểu Apple.
- Ghim Frego chưa thả tim giữ chấm màu theo loại; nơi đã thả tim là ô có vật 3D.
- Đã thử trên `localhost:8081/kham-pha` (390×844): điểm nền xám; chạm "Cây đàn Việt Nam" rồi thả tim thì thành ghim dự án; console không lỗi.
- Gặp khi thử, chưa sửa: một nơi vừa là ghim Frego vừa có trong nền bản đồ nhưng toạ độ lệch xa (vd. Chung cư 42 Nguyễn Huệ) thì hiện hai lần; lớp chắn chỉ che đúng chỗ ghim Frego.

## 2026-12-06 · Khám phá bản web: một nơi không còn hiện hai lần

- Lỗi: một nơi vừa là ghim Frego vừa có trong nền bản đồ nhưng toạ độ lệch (vd. Chung cư 42 Nguyễn Huệ) hiện hai lần.
- Core: `basePoiDuplicates` + `BASE_POI_DUP_MAX_M` (250 m), so tên không phân biệt hoa thường, dạng Unicode, dấu cách; test tái hiện viết trước.
- `mapPois.web.ts`: khi tile nền tải xong (gộp 200 ms) hoặc ghim đổi, dò điểm nền trùng bằng `querySourceFeatures` và thêm ô chắn vô hình `dup` đúng chỗ chấm nền; dữ liệu lớp chắn không đổi thì không nạp lại.
- Đã thử trên `localhost:8081/kham-pha` (390×844), cùng khung nhìn với lần thấy lỗi: chỉ còn ghim Frego; console không lỗi.
- Đánh đổi: hai chi nhánh cùng tên cách nhau dưới 250 m (vd. hai Circle K) thì chấm nền của chi nhánh không phải ghim Frego cũng bị ẩn.
- Ghi 2 mục vào Gotcha Log (nhãn mờ 0 vẫn chiếm chỗ; ghim và điểm nền lệch toạ độ).

## 2026-12-06 · Khám phá: nón hướng bản web, lớp ô gộp theo mức phóng

- Chủ sản phẩm yêu cầu (ảnh iPhone: không có nón hướng; bật lớp ô mà phóng xa thì mất ô), ghi `DECISIONS.md` #36.
- Core: `hexGridFor`, `openedAtSize`, `hexLevelSize`, `HEX_MAX_LEVEL` trong `hexgrid.ts`; 4 test mới (266 test).
- App: `fogCells` dùng lưới gộp nên bản web và app đều không tắt lớp ô khi phóng xa; `kham-pha.tsx` bỏ điều kiện `!zoomedOut` của lớp ô.
- Nón hướng bản web: `webCompass.ts` (`deviceorientationabsolute` cho Android, `webkitCompassHeading` cho iPhone, sai số > 50° thì ẩn nón); `useExploreLocation` trả thêm `enableCompass`, nút "Về vị trí của tôi" gọi để iPhone xin quyền.
- Đã thử trên `localhost:8081/kham-pha` (390×844): phóng 15 → 13 → 10,5 vẫn thấy ô, cỡ ô trên màn gần nhau, ô đã mở hiện sáng; vị trí và la bàn giả lập: nón xoay đúng hướng (Android 40°, iPhone 90°/200°), sai số lớn thì ẩn; console không lỗi. Dữ liệu thử trong localStorage đã xoá.
- Chưa kiểm: iPhone/Android thật (hộp xin quyền la bàn), trình duyệt trong Zalo/Facebook, bản app native.

## 2026-12-06 · Khám phá: ô lục giác 10 m, lớp ô MapLibre

- Chủ sản phẩm yêu cầu ô nhỏ, mịn như lớp phủ và tính theo 10 m; chọn "Ô 10 m thật" và "chuyển ô cũ sang ô mới". Ghi `DECISIONS.md` #37.
- Core (`hexgrid.ts`): `HEX_SIZE_M` 10, `LEGACY_HEX_SIZE_M` 150, gộp tới bậc 12; `hexGridFor` nhận ngưỡng px; `hexCellPx`, `splitCell`, `migrateLegacyCells`, bộ nhớ đệm bậc gộp và `carryOpenedCache`. `isZoomedOut` vẫn đo bằng ô 150 m. 271 test.
- App: `cellStore.ts` khoá `.v2`, đọc `.v1` trải ra trong bộ nhớ, làm mới tối đa 2 giây, ghi ngay khi vào nền/`pagehide`, không ghi đè khi đọc hỏng. `useExploreLocation` chính xác cao, bỏ sai số > 30 m, chặn dao động khi đứng yên. Bản web vẽ lớp ô bằng MapLibre (`fogLayer.web.ts`).
- Lời cam kết "ô khoảng 150 m" đổi thành "ô khoảng 10 m" ở 5 chỗ.
- Rà soát bằng workflow, đã sửa: quét lại cả tập ô mỗi lần định vị, phình dữ liệu khi ghi ô cũ đã trải, bản web bỏ qua độ chính xác, ô ảo khi đứng yên, mất ô chưa ghi khi đóng trang, viền trong vẽ hai lần.
- Đã thử trên `localhost:8081/kham-pha` (390×844): 8 ô 150 m → 1.799 ô 10 m, khoá `.v2` chỉ có ô mới, dao động 5 m không mở ô, đi 110 m mở 8 ô; lớp ô nằm dưới chữ nền; console không lỗi. Dữ liệu thử đã xoá.
- Còn treo cho chủ sản phẩm: câu "không lưu đường đi" với ô 10 m và có hỏi đồng ý lại không; GPS chính xác cao khi app mở (pin); máy chỉ cho vị trí gần đúng thì không ghi ô (chưa có lời nhắc); giới hạn ~2 MB một dòng AsyncStorage trên Android (~140 nghìn ô).
- Chưa kiểm: iPhone/Android thật, trình duyệt trong Zalo/Facebook, bản app native.

## 2026-12-06 · Khám phá: tên địa điểm nhỏ, xám, nét thường

- Chủ sản phẩm thấy tên địa điểm hơi lớn và nhiều tên có màu; chọn chữ xám, không đậm, 10 px. Ghi `DECISIONS.md` #38.
- `pins.tsx` (`POI_NAME`), `mapPois.web.ts` (lớp tên nền `Noto Sans Regular` 10, lớp chắn cùng cỡ), `mapTypes.ts` (ước lượng bề rộng tên 5,5 px một ký tự).
- Đã thử trên `localhost:8081/kham-pha` (375×812): tên ghim Frego 10 px nét 400 màu `#5F6368`, tên nền cùng kiểu, tự xuống dòng; console không lỗi. typecheck, lint đạt.
- Chưa kiểm: bản app native (dùng chung `PoiPin`), máy thật.

## 2026-12-06 · Khám phá: nơi đã lưu hiện cả khi phóng xa

- Chủ sản phẩm yêu cầu nơi đã lưu vẫn hiện khi thu nhỏ tới cả nước. Ghi `DECISIONS.md` #39.
- `kham-pha.tsx`: phóng xa thì tải `pins(bounds, 'liked')` thay vì ẩn ghim; `explore.ts`: lọc "liked" ở khung nhìn rộng không tải bảng `pois`. Test mới "phóng xa cả nước" (272 test).
- Đã thử trên `localhost:8081/kham-pha` (390×844, tài khoản DEMO Minh Anh đặt tạm rồi trả lại phiên khách): mức 6 và 9 còn 3 nơi đã lưu (Bảo tàng Mỹ thuật, Công viên 23/9, Cà phê Mây); console không lỗi.
- Còn: ghim chồng nhau khi phóng xa chưa gộp; bản app native chưa thử.

## 2026-12-06 · Bản đồ web: tên địa danh tiếng Việt

- Chủ sản phẩm thấy tên nước khác không cùng ngôn ngữ (chữ Thái, Lào, Khmer). Ghi `DECISIONS.md` #40.
- `BaseLayer.web.tsx`: `VI_NAME` = `name:vi` → `name:latin` → `name` cho mọi lớp chữ của nền; `mapPois.web.ts` dùng cùng thứ tự cho tên điểm nền, tên trong tấm chi tiết và dò điểm trùng ghim Frego.
- Đã thử trên `localhost:8081/kham-pha`: mức 6 hiện "Thái Lan", "Lào", "Campuchia", "Viêng Chăn", "Phnôm Pênh", "Băng Cốc"; mức 16 tên đường Quận 1 vẫn tiếng Việt, không còn chữ ngoài Latin. typecheck, lint đạt.
- Còn: vài tên `name:vi` của OSM là tên cũ ("Tân Gia Ba", "Ngưỡng Quang").


## 2026-12-06 · QT 14 · Địa điểm trên bản đồ: canvas và giao diện chỉ đọc

- Chủ sản phẩm yêu cầu vẽ canvas rồi làm frontend phần còn thiếu. Bảng `WebQtDiaDiem` (canvas bản 1796531761-65de) và mục "Địa điểm trên bản đồ" trong thanh bên canvas. Ghi `DECISIONS.md` #41.
- Core (`admin-ops.ts`): `getPoisAdmin` (tab, tìm không dấu, lọc loại/quận/nguồn, 10 dòng một trang, số người lưu qua `place_like_counts`, chi tiết nơi đang chọn kể cả ngoài trang), `getPoiPoints`, `getPoiHistory` (nhật ký tiền tố "Địa điểm <id>: "). Test mới `admin-poi-qt14.test.ts` (11 ca, tổng 283).
- Web: trang `/quan-tri/dia-diem` (bảng, phân trang, 3 ô giải thích, dòng ghi công OSM), `PoiDrawer` (sửa/thêm, ghim, cảnh báo dời ghim và trùng chỗ, lịch sử, hỏi lại trước khi ẩn ngay trong chân khung), thành phần chung `FilterMenu` (có trong `/dev/thanh-phan`), token `--color-poi-*`, icon `pencil`.
- Mọi nút ghi khoá "Chờ nối hệ thống"; tab Đã ẩn luôn trống (chưa có cột ẩn). Đọc tối đa 1.000 dòng trên Supabase (báo bằng thẻ vàng khi chạm trần).
- Đã thử trên `localhost:3000/quan-tri/dia-diem` (1440 và 390): lọc Loại đổi URL `?loai=park`, 6 kết quả; khung Công viên 23/9 có 5 người đã lưu; khối hỏi ẩn nhận focus; khung thêm; 390 không tràn ngang; console không lỗi. test, typecheck, lint đạt.
- Còn: 10 câu hỏi của kế hoạch QT 14 (`docs/plan.md`) chưa duyệt; ô tìm (`SearchField` dùng chung) vẫn cao 32 px như các trang quản trị khác; chưa thử trình duyệt Zalo/Facebook.
- Rà soát bằng workflow (14 agent), đã sửa: ghim lệch tâm khi bấm "Sửa ghim" (thiếu `key`), mất focus khi chọn lọc hoặc huỷ hỏi ẩn, hai menu lọc mở chồng khi dùng bàn phím, vùng chạm 44 px trên máy cảm ứng (nút lọc, mục menu, phân trang, "Bỏ lọc"), số kết quả qua `formatNumber`, nhãn bản đồ khi sửa ghim, nút khoá vai lệch trái. Thử lại: dời ghim 6 phím → cảnh báo 422 m; chọn lọc bằng phím trả focus về nút lọc.

## 2026-12-06 · Khám phá: tấm chi tiết hai nấc

- Chủ sản phẩm thấy tấm của quán đang tặng mã quá to, che bản đồ; muốn mặc định gọn như tấm địa điểm, vuốt lên xem thêm, vuốt xuống ẩn. Ghi `DECISIONS.md` #42.
- `ExploreSheet.tsx`: tách `PlainSheet` (tấm "Khám phá", như cũ) và `SnapSheet` (`scrollable`, `peekAt`, `maxHeight`, `footer`, `resetKey`): cử chỉ dọc trên cả tấm, chiều cao chạy JS trên View con, trượt chạy native. `PlaceDetail.tsx`: báo `onPeekAt` (hết hàng chip), cặp nút tách thành `PlaceDetailActions` ghim đáy.
- Đã thử trên `localhost:8081/kham-pha` (390×844, vuốt bằng sự kiện chạm giả lập): Tiệm trà Sen gọn 248 px → vuốt lên 464 px (thấy "Quán đang tặng") → vuốt xuống 248 → vuốt xuống đóng; Sculpture Garden không chia nấc, 290 px như cũ. typecheck, lint, test (283) đạt.
- Rà soát bằng workflow (11 agent), đã sửa: tấm còn tính chiều cao hàng nút đã gỡ (dải trắng khi đang tải/lỗi lúc đổi nơi), bắt lại tấm giữa lúc đang chạy thì giật, `aria-expanded` của tay nắm không ra trên web.
- Chưa kiểm: iPhone/Android thật, trình duyệt Zalo/Facebook. Rủi ro Android (rà soát nêu, chưa thử máy): khi mở to mà nội dung dài hơn 78% màn hình, ScrollView gốc có thể giành cử chỉ vuốt xuống trên phần nội dung; vuốt ở tay nắm hoặc hàng nút vẫn thu gọn được. Công cụ kéo chuột của preview không kéo được tấm (chỉ bôi chữ); vuốt chạm thì được.
