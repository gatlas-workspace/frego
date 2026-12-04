# Kế hoạch: sửa lỗi ưu tiên sau đợt thử vai trò (27/11/2026)

Trạng thái: **đã làm xong 27/11/2026** (chưa chạy test SQL local, chưa thử Google/PayOS thật — xem docs/progress.md). Nguồn: đợt thử người dùng / doanh nghiệp / quản trị ngày 27/11/2026 (tóm tắt ở docs/progress.md).

## Nhóm A · Người dùng (app)

1. **Điểm đón sửa được** — ô Điểm đón ở Trang chủ và Chọn điểm đến bấm được: tìm địa chỉ (dùng lại `searchPlaces`), "Chọn trên bản đồ", "Vị trí hiện tại". `planTrip` nhận điểm đón tự do (`geo:`), không cần migration. Vị trí thật: xem câu hỏi 1.
2. **Ưu đãi tại quán không mất** — Ví có tab "Tại quán": các chuyến đã xem popup quảng cáo có banner đã duyệt, còn trong ngày → mở lại được để đưa nhân viên. Lấy từ `trips.ad_viewed_at` + `ad_banners_public` (không cần bảng mới).
3. **Tính năng chưa làm không được giả vờ chạy** — Gmail, liên kết Grab/Be/Green SM (app), tự nạp từ thẻ (cổng DN), "+50 điểm khi đọc biên nhận email" (landing): xem câu hỏi 2.
4. **Khách chưa đăng nhập không lấy được mã tài trợ** — xem câu hỏi 3.
5. **Mã tự nhập** — mã chưa biết: hiện trong danh sách "Mã bạn nhập" (chưa xác minh) và vẫn còn ô nhập để thử mã khác.
6. **Đổi điểm hỏi lại** trước khi trừ điểm; **Đăng xuất** hỏi lại.
7. **Sửa hồ sơ** từ Tài khoản (mở lại màn Thông tin); "Ngày sinh không tồn tại" báo đúng lỗi.
8. **Tìm kiếm**: từ đã gõ xong phải khớp nguyên từ, chỉ từ cuối khớp đầu từ ("nha tho duc ba" không ra Sân bay); bỏ trùng giữa địa điểm có sẵn và gợi ý bản đồ.
9. **Dữ liệu mẫu**: FREGO20 không vừa "đã dùng" vừa còn trong Ví; "Mở app" trên web thử deep link trước rồi mới tới trang tải app.

## Nhóm B · Cổng doanh nghiệp + quản trị (web)

10. **Trạng thái chiến dịch**: đã duyệt nhưng chưa tới ngày bắt đầu → "Đã duyệt · chạy từ dd/mm" (không phải "Đang chạy"), không được chọn làm chiến dịch chính.
11. **Khớp nạp tiền**: mỗi lần "Tôi đã chuyển khoản" tạo nội dung chuyển khoản riêng (VD FREGO CPM1024-2); ở quản trị mỗi dòng chờ có nút "Khớp 5.000.000đ" riêng, hỏi lại trước khi cộng, không tự nhảy sang dòng kế.
12. **Kiểm tra tự động khi duyệt**: đổi địa chỉ → không báo "Đạt: địa chỉ khớp"; ghi rõ "quay lại chờ duyệt vì đổi địa chỉ"; bỏ mâu thuẫn ảnh chiến dịch.
13. **Duyệt doanh nghiệp**: thiếu giấy phép/ảnh mặt tiền → cảnh báo + hỏi lại; hiện email, số điện thoại.
14. **Số liệu lệch**: điểm cộng tháng (186.400 vs 86.200), hóa đơn vs "Đã chi", lượt xem quảng cáo vs mã đã dùng (ghi rõ khoảng thời gian), badge Duyệt tính cả banner, Nhà sách Gió chờ duyệt mà có chiến dịch chạy, địa chỉ quản trị cập nhật theo hồ sơ.
15. **Nút chết**: Lọc/Sắp xếp, Chia sẻ/ngôi sao/… ở thanh trên, Tải PDF → ẩn hoặc làm chạy; bỏ "Z" ở tên ảnh, lỗi "Chọn ảnh banner." còn sau khi đã chọn.
16. **Nạp ví trên điện thoại**: hiện số tài khoản, tên ngân hàng, nút Chép nội dung (có dự phòng khi không chép được, cho trình duyệt Zalo/Facebook).

## Để đợt sau (đề xuất)

- Xóa tài khoản + tải dữ liệu của tôi (cần RPC + migration SQL).
- Trả lời yêu cầu hỗ trợ ở quản trị (cần bảng tin nhắn).
- Đăng ký doanh nghiệp: bước ghim bản đồ sau khi gửi.

## Kiểm tra

- Test mới trong `packages/core` cho: tìm kiếm, trạng thái chiến dịch chưa tới ngày, khớp nạp tiền theo từng dòng, điểm cộng tháng, mã tự nhập, ưu đãi tại quán, khách không lấy được mã tài trợ.
- SQL tương ứng trong `supabase/migrations` nếu đổi RPC (sửa một bên phải sửa bên kia); `pnpm db:test` chưa chạy được trên máy này (thiếu Postgres 16).
- `pnpm test`, `pnpm typecheck`, `pnpm lint`, thử lại các luồng trên trình duyệt (app 375×812, web 1440 + 390).

## Đẩy code và bản Expo

- Thư mục này chưa phải git repo. Cách làm: clone `github.com/gatlas-workspace/frego` vào thư mục tạm, chép code hiện tại sang (theo .gitignore, không .env), commit lên **nhánh mới** `sua-loi-uu-tien`, push. Không đẩy thẳng `main`.
- Expo: máy chưa đăng nhập EAS. Bạn tự chạy `npx eas-cli login` (tài khoản gatlas.workspace) hoặc đặt biến `EXPO_TOKEN`; sau đó tôi chạy `eas update --branch preview` (Expo Go) và `eas deploy` (bản web).

## Đã chốt (27/11/2026)

- Điểm đón: **thêm `expo-location`** (web: định vị trình duyệt), vẫn sửa tay được.
- Tính năng "để sau" được **chủ dự án yêu cầu làm luôn** (thay quy định "Không tự làm phần để sau" trong CLAUDE.md cho các mục dưới):
  - **Gmail**: dựng đủ (đăng nhập Google, đọc và bóc biên nhận Grab/Be/Green SM ở máy chủ), chỉ bật khi có `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`; chưa có key → "Sắp có". Scope `gmail.readonly` cần Google thẩm định trước khi mở cho mọi người.
  - **PayOS** cho nạp ví doanh nghiệp: tạo link VietQR, webhook tự khớp tiền (kiểm chữ ký), chỉ bật khi có `PAYOS_CLIENT_ID`/`PAYOS_API_KEY`/`PAYOS_CHECKSUM_KEY`; chưa có → luồng chuyển khoản + khớp tay như cũ (đã sửa lỗi). Bỏ "tự nạp từ thẻ đã lưu" (PayOS không trừ thẻ định kỳ).
  - **Liên kết Grab/Be/Green SM** → đổi thành "Đã cài app" (chỉ ghi nhận để ưu tiên mã); biết mã đã dùng qua biên nhận Gmail hoặc người dùng báo.
- Khách chưa đăng nhập: **bắt đăng nhập** khi bấm "Nhận mã giảm giá" (vẫn so giá được). Chặn cả ở RPC SQL (tài khoản ẩn danh không phát mã).
- Phạm vi: **làm hết**, gồm xóa tài khoản + tải dữ liệu, trả lời hỗ trợ ở quản trị, bước ghim bản đồ khi đăng ký doanh nghiệp.

## Chia việc (cùng một thư mục, mỗi bên giữ file riêng)

- **App người dùng + core user** (phiên chính): mục 1, 2, 4–9, xóa tài khoản, sửa hồ sơ. Migration `20261127000900_*`.
- **Web doanh nghiệp + quản trị + PayOS** (agent): mục 10–16, trả lời hỗ trợ, ghim bản đồ khi đăng ký. Migration `20261127001000_*`.
- **Gmail + màn Liên kết** (agent): mục 3 phần Gmail và "Đã cài app". Migration `20261127001100_*`.

## Câu hỏi đã hỏi

1. Vị trí thật cho điểm đón: thêm thư viện `expo-location` hay chỉ cho sửa tay?
2. Tính năng chưa làm (Gmail, liên kết hãng, tự nạp thẻ): ẩn hẳn hay hiện "Sắp có"?
3. Khách chưa đăng nhập bấm "Nhận mã giảm giá": bắt đăng nhập hay giới hạn số mã?
4. Phạm vi đợt này: nhóm A + B như trên, hay thêm cả phần "để đợt sau"?

---

# Kế hoạch: popup quảng cáo nhà tài trợ sau khi chọn hãng ở So giá

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (chưa chạy test SQL local, chưa thử Storage thật — xem docs/progress.md) — quy tắc giá so với **đầu thấp**; quán chưa có banner duyệt → **popup gọn**.

## Ý tưởng (chủ dự án, 27/11/2026)

Ở màn 2b So giá, bấm một hãng có gắn **voucher của quán tài trợ** → hiện popup quảng cáo của đúng quán đó → bấm tiếp mới sang màn Mở app hãng. Hãng không gắn voucher tài trợ (mã Frego như FREGO20, mã công khai, không mã) thì đi thẳng như hiện nay.

## Dữ liệu đang có

- Chiến dịch: `name` (tên nội bộ, VD "Xe máy cuối tuần", không phải lời quảng cáo), `image_url` (ảnh chiến dịch; phần tải ảnh lên chưa làm, mọi chiến dịch mẫu đều chưa có ảnh).
- Quán: tên, ngành, địa chỉ, giờ mở cửa, logo (chưa có), tọa độ → khoảng cách tới điểm đến.

## Đã chốt (27/11/2026)

- **Banner quảng cáo riêng**: doanh nghiệp đăng ở cổng DN, **Frego duyệt** ở quản trị (cần migration, form cổng DN, bước duyệt).
- Nút "Tiếp tục" trên popup **bấm được ngay**.
- **Đếm lượt xem quảng cáo** làm luôn (chỉ số liệu tổng cho doanh nghiệp).
- **Quy tắc mới**: mã giảm giá chỉ dùng được khi số tiền giảm **nhỏ hơn giá dự kiến** của chuyến.

## Việc cần làm

### 1. Quy tắc "mã nhỏ hơn giá dự kiến" (core)
- `ineligibleReason` (`vouchers.ts`): mã giảm số tiền cố định (và mã % có mức trần) bị loại nếu mức giảm ≥ **đầu thấp** khoảng giá dự kiến của hãng + loại xe đó. Lý do hiện ở "Không hợp chuyến này": "Grab · mã giảm 20.000đ, không nhỏ hơn giá dự kiến 12.000–14.000đ". Chưa có bảng giá (VD Green SM ở khu vực này) → không chặn, như hiện nay.
- Áp dụng cho mọi loại mã (Frego, tài trợ, công khai). Bộ tự gắn sẽ chọn mã khác hợp hơn nếu có.
- Hiện chỉ đánh giá mã trong core (SQL không kiểm tra lại) → chỉ sửa JS. Cập nhật spec "Quy tắc nghiệp vụ" + test.

### 2. Cơ sở dữ liệu (migration mới, JS `memory.ts` + SQL, có test SQL)
- Bảng `ad_banners`: `business_id`, `image_url`, `title` (≤ 40 ký tự), `body` (≤ 120 ký tự), `status` (`pending` / `approved` / `rejected` / `replaced`), `reject_reason`, `submitted_at`, `reviewed_at`, `reviewed_by`. Mỗi quán hiện **1 banner đã duyệt mới nhất**; gửi banner mới thì banner cũ vẫn chạy tới khi bản mới được duyệt.
- RLS: chủ quán / kế toán (business_members) xem & gửi banner của quán mình (chỉ được tạo `pending`, không tự duyệt); quản trị `ops` duyệt; người dùng app chỉ đọc qua view công khai `ad_banners_public` (chỉ `approved`).
- Ảnh: Supabase Storage — bucket riêng tư `ad-uploads/<business_id>/…` (chủ quán tải lên, quản trị xem), khi duyệt thì chép sang bucket công khai `ad-banners` (server action quản trị). JPG/PNG/WebP, ≤ 1 MB, gợi ý 1200×675 (16:9). DEMO: lưu ảnh dạng data URL trong bộ nhớ.
- Lượt xem: cột `trips.ad_viewed_at`, `campaigns.ad_view_count`; RPC `record_ad_view(trip_id)` (security definer): chỉ chủ chuyến, chuyến có mã của quán tài trợ, mỗi chuyến tính 1 lần. Không lưu ai xem.

### 3. Cổng doanh nghiệp
- Trang mới **Quảng cáo** (`/doanh-nghiep/quang-cao`): tải ảnh, tiêu đề, nội dung; xem trước đúng như popup trong app; gửi duyệt; thấy trạng thái (Chờ duyệt / Đang chạy / Bị từ chối + lý do).
- Báo cáo + Chi tiết chiến dịch: thêm số **Lượt xem quảng cáo**.

### 4. Quản trị
- Trang Duyệt: thêm mục **Banner quảng cáo** (xem ảnh + chữ, Duyệt / Từ chối kèm lý do), ghi nhật ký như các bước duyệt khác.

### 5. App (màn 2c, mới)
- So giá → bấm hãng → ghi chuyến, phát mã (như cũ) → nếu mã gắn ở hãng đó là **của quán tài trợ** (kể cả tặng riêng trong ví) thì hiện popup quảng cáo, ghi 1 lượt xem → "Nhận mã giảm giá" (bấm được ngay; trước đây là "Tiếp tục mở app Grab") → màn Mở app. Có nút đóng (cũng sang Mở app, không mất mã). Nhãn "Tài trợ" rõ ràng.
- Nội dung: banner đã duyệt (ảnh + tiêu đề + nội dung) + tên quán, địa chỉ, khoảng cách tới điểm đến, "Voucher −10.000đ chuyến này là quà của …".
- Hãng không gắn mã tài trợ → đi thẳng như hiện nay.

### 6. Kiểm tra
- `pnpm test`, `pnpm db:test` (cần Postgres local), `pnpm typecheck`, lint web; xem web 375×812 (app) và 1440 (cổng DN, quản trị); đóng gói Android. Cập nhật spec, progress.

## Còn cần chốt

- Quán có voucher tài trợ nhưng **chưa có banner được duyệt**: hiện popup gọn (tên quán, địa chỉ, "voucher là quà của …") hay **không hiện popup**?
- Quy tắc mới so với **đầu thấp** khoảng giá (an toàn: giá sau giảm luôn > 0) — đúng ý bạn?
- Migration chạy trên Supabase **local** và test SQL; **không** chạy lên production khi chưa hỏi.

---

# Kế hoạch: gợi ý địa chỉ khi gõ + chọn điểm đến trên bản đồ

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (Goong chưa thử với key thật; xem docs/progress.md) — chọn **Goong** (bạn tạo key). Bộ tìm địa chỉ đổi được nhà cung cấp: có `EXPO_PUBLIC_GOONG_API_KEY` thì dùng Goong, chưa có thì tạm dùng Photon.

## Hiện trạng

- Ô "Bạn muốn đi đâu?" chỉ tìm trong ~11 địa điểm mẫu (`searchPlaces`), nên gõ "571 hoàng sa" thì báo không thấy.
- Nút "Chọn trên bản đồ" ở màn Tìm kiếm chỉ hiện dòng "chưa có trong bản này".

## Đã thử (27/11/2026, mạng VNPT)

| Dịch vụ | Kết quả |
| --- | --- |
| **Photon** `photon.komoot.io` (OSM, thongtincty đang dùng: Photon → Nominatim) | Vào được. Có giới hạn TP.HCM thì tìm tốt địa danh và tên đường ("Landmark 81", "Chợ Tân Định", "Bitexco", "Hoàng Sa"). **Thiếu số nhà**: "571 hoàng sa" chỉ ra đường Hoàng Sa. Đổi tọa độ thành địa chỉ (reverse) chạy tốt, VD "Hẻm 82 Lý Chính Thắng, Xuân Hòa" |
| Nominatim `nominatim.openstreetmap.org` | Không vào được (DNS VNPT chặn `*.openstreetmap.org`) |
| Goong (Việt Nam) | Chưa thử (cần key). Thường có số nhà tốt hơn OSM; tính phí theo lượt |

## Việc cần làm

1. **core `geocoding.ts`**: `createPhotonGeocoder({ baseUrl })` với `search(q, gần điểm)` (giới hạn khung TP.HCM, ưu tiên gần vị trí) và `reverse(lat, lng)`. Kết quả thành `Place` có `id = "geo:<lat>,<lng>"`, tên + địa chỉ tiếng Việt ("Hẻm 82 Lý Chính Thắng, Xuân Hòa"). Có test (fetch giả). Địa chỉ máy chủ: `EXPO_PUBLIC_GEOCODING_URL` (mặc định Photon công cộng khi thử; ra mắt: tự chạy Photon hoặc dùng Goong).
2. **Gợi ý khi gõ**: `searchPlaces` = địa điểm mẫu trước, rồi kết quả Photon (bỏ trùng), chờ người dùng ngừng gõ 300 ms và gõ từ 2 ký tự mới hỏi. Kết quả là **con đường** (không có số nhà) → mở màn chọn trên bản đồ tại đường đó để ghim đúng nhà.
3. **Màn "Chọn trên bản đồ"** (`/chon-tren-ban-do`): bản đồ toàn màn (web: Leaflet + Positron; app: react-native-maps), ghim cố định giữa màn, kéo bản đồ để đặt ghim. Dừng kéo → đổi tọa độ thành địa chỉ, hiện ở thẻ dưới đáy kèm nút "Đến đây", cùng nút về vị trí và nút +/−. Bấm "Đến đây" → lập chuyến → màn Gắn voucher.
4. **Lập chuyến tới địa chỉ tự do**: `planTrip` nhận thêm một `Place` (không chỉ id). Chuyến lưu `destPlaceId = "geo:…"` và `destLabel`, không cần migration.
5. **Tìm gần đây**: địa chỉ tự do chưa lưu vào "Tìm gần đây", vì bảng này cần địa điểm có trong `places`. Bản DEMO (JS) sửa cho giống SQL: chỉ lưu khi địa điểm có thật (quy tắc sửa một bên phải sửa bên kia).
6. **Quyền riêng tư**: thêm vào Chính sách dữ liệu một câu: chữ bạn gõ khi tìm điểm đến và điểm chọn trên bản đồ được gửi tới máy chủ tìm địa chỉ.
7. Kiểm tra: test, typecheck, web 375×812, đóng gói Android.

## Chưa làm

- "Chọn trên bản đồ" ở màn Thêm địa điểm (Nhà, Công ty): lưu địa điểm riêng cần thêm bảng hoặc migration.
- Lưu địa chỉ tự do vào "Tìm gần đây" (cần migration).

---

# Kế hoạch: nền bản đồ như thongtincty + đường đi thật

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (cả A và B; **dùng số đường thật** cho km, phút và giá — xem mục cuối; chi tiết ở docs/progress.md) · Nghiên cứu: `docs/research/tim-duong.md`

## A. Màu nền bản đồ giống thongtincty

- thongtincty web dùng nền **CARTO Positron** (cần key CARTO; không có key thì ô bản đồ chỉ hiện chữ "API KEY REQUIRED"). App thongtincty dùng bản đồ mặc định của Apple/Google.
- **Web của app Frego**: dùng kiểu **Positron** của **OpenFreeMap** (cùng thiết kế Positron, dữ liệu OSM, miễn phí, không key; đã thử vào được từ mạng VNPT: style, tile vector, font, sprite). Đổi nhãn sang tên tiếng Việt (`name`), vì mặc định kiểu này ưu tiên `name_en`. Bỏ lớp lọc màu CSS hiện tại.
  - Cần 2 thư viện: `maplibre-gl` (vẽ bản đồ vector bằng WebGL) + `@maplibre/maplibre-gl-leaflet` (gắn vào Leaflet, giữ nguyên ghim, cụm, vòng tròn đã làm).
  - Máy không có WebGL → tự quay về nền OSM raster như hiện tại.
- **App iOS/Android**: giữ bản đồ mặc định Apple/Google như app thongtincty.

## B. Đường đi thật thay đường thẳng

1. `packages/core/src/routing.ts`: `createValhallaRouter({ baseUrl })` → `{ coords, km, minutes, source }`; giải mã polyline6; xe máy → chi phí `motorcycle`, ô tô 4 / 6–7 chỗ → `auto`; hết 6 giây hoặc lỗi → trả đường thẳng, `source: 'estimate'`. Có test (fetch giả).
2. Địa chỉ máy chủ trong biến môi trường `EXPO_PUBLIC_ROUTING_URL` (mặc định khi phát triển: FOSSGIS Valhalla `https://valhalla1.openstreetmap.de`). Trước khi ra mắt đổi sang Valhalla tự chạy, không sửa code.
3. App: hỏi đường một lần cho mỗi chuyến + loại xe, nhớ kết quả (react-query), không gọi lặp → đúng giới hạn 1 lượt/giây của FOSSGIS. Màn Gắn voucher: đường xe máy. Màn So giá: theo tab loại xe đang chọn.
4. Bản đồ (web + app): vẽ đường theo phố, nét liền màu chính có viền trắng (kiểu Grab). Khung nhìn ôm cả đường. Khi đang dùng đường thẳng thì vẽ nét đứt như bây giờ.
5. Quyền riêng tư: thêm vào bản nháp Chính sách dữ liệu (web) một câu: tọa độ điểm đi/đến được gửi tới máy chủ tìm đường để vẽ đường đi.
6. Kiểm tra: `pnpm test`, `pnpm typecheck`, xem trên web 375×812, đóng gói Android.

## Đã chốt thêm khi duyệt

- **Dùng số đường thật** cho dòng "x km · khoảng y phút" và giá ước tính (đường xe máy); lỗi mạng thì quay về cách cũ (đường chim bay × 1,6).

## Chưa làm

- Hướng dẫn rẽ từng bước, thời gian theo kẹt xe.

---

# Kế hoạch: bản đồ thật + quán tài trợ quanh điểm đến

Ngày: 27/11/2026 · Trạng thái: **đã làm xong 27/11/2026** (trừ thử trên máy thật; xem docs/progress.md)

Đã chốt: thêm `react-native-maps`; bản web của app dùng **Leaflet + nền OpenStreetMap**; bán kính tìm quán quanh điểm đến **1 km**. Google Maps API key cho Android: chưa có — cấu hình đọc từ biến môi trường, tạm kiểm tra trên web/iOS.

## Bối cảnh

- Màn 2 Gắn voucher và 2b So giá đang dùng `MapRoute`: hình SVG vẽ tay, không theo tọa độ thật.
- Dữ liệu đã đủ: `TripPlan.origin`, `TripPlan.dest` có lat/lng; quán (`businesses_public`) có lat/lng, địa chỉ; chiến dịch (`campaigns_public`) có `radius_m`, giờ, mức giảm, `offering`. Không cần migration.
- Đã xong (27/11): kéo/chạm thanh kéo để thu gọn tấm trượt, bản đồ giãn ra hết màn.

## Cách làm theo dự án thongtincty (đã tham khảo)

| Phần | thongtincty | Frego làm theo |
| --- | --- | --- |
| Bản đồ trong app (iOS/Android) | `react-native-maps`: Apple Maps trên iOS (không cần key), Google Maps trên Android | Giống vậy |
| Cách tách nền tảng | `MapSurface.tsx` (file duy nhất import `react-native-maps`) + `MapSurface.web.tsx` | Giống vậy |
| Bản web của app | Nền phẳng, tự chiếu tọa độ, vẽ marker lên trên (không kéo, không chụm) | Giống vậy (không thêm thư viện). Tùy chọn: Leaflet + nền OSM như web thongtincty |
| Nền bản đồ web | Leaflet + CARTO Positron (từ 23/09/2026 cần key) / OSM | Chỉ dùng nếu chọn tùy chọn Leaflet ở trên |

## Việc cần làm

1. **Thư viện** (cần bạn đồng ý): `react-native-maps` qua `EXPO_OFFLINE=1 npx expo install react-native-maps`.
   - Android cần Google Maps API key (`android.config.googleMaps.apiKey` trong app.json, đọc từ biến môi trường, không commit key). iOS dùng Apple Maps, không cần key.
2. **packages/core** — `geo.ts`: `regionFor(points, padding)` (khung nhìn ôm điểm đi, điểm đến và các quán), `projectToView` cho bản web. Có test.
3. **packages/core** — `createUserService().nearbySponsors(plan)`: quán có chiến dịch đang `offering` trong bán kính 1 km quanh điểm đến (đã chốt). Trả view model: tên, ngành (icon), địa chỉ, khoảng cách tới điểm đến ("cách điểm đến 350 m"), mức giảm ("−20.000đ Grab ô tô"), giờ tặng, vùng tặng mã (tâm + bán kính), `destInside` (điểm đến đã nằm trong vùng → mã đã được gắn). Không trả gì về người nhận mã (đúng phân quyền doanh nghiệp). Chạy trên cả `createMemoryDb` và `createSupabaseDb` (chỉ đọc view công khai, không RPC mới). Có test.
4. **apps/mobile** — `components/map/`: `MapSurface.tsx` (react-native-maps: điểm đi, điểm đến, đường nối, ghim quán, vòng tròn vùng tặng mã) + `MapSurface.web.tsx` (nền phẳng như thongtincty). `MapHeader` dùng `MapSurface` thay `MapRoute`; giữ `MapRoute` cho các màn khác đang dùng làm nền trang trí.
5. **Ghim quán**: chạm ghim → thẻ nhỏ trên bản đồ: tên, địa chỉ, mức giảm, giờ, "Điểm đến nằm trong vùng tặng mã" hoặc "Đi tới quán này". Bấm "Đi tới quán này" → lập lại chuyến với điểm đến là quán (dùng luồng chọn điểm đến hiện có). Ghim là nút thật, có nhãn đọc màn hình, vùng chạm ≥ 44px.
6. **Kiểm tra**: `pnpm test`, `pnpm typecheck`, mở bản web ở 375×812 và 320×568, thử kéo tấm trượt, chạm ghim. Trên máy thật cần dev build (EAS) hoặc Expo Go.
7. Cập nhật `docs/spec.md` (thêm tính năng vào bảng), `docs/progress.md`.

## Chưa làm trong đợt này

- **Đường đi thật theo đường phố**: cần dịch vụ chỉ đường (Goong / Google Directions / OSRM tự dựng), tốn phí hoặc phải dựng máy chủ. Đợt này vẽ đường nối thẳng giữa điểm đi và điểm đến, ghi rõ "Quãng đường ước tính".
- Tìm địa chỉ thật (geocoding) khi gõ điểm đến: thongtincty dùng Photon → Nominatim; để đợt sau.
- Bản đồ quán tài trợ toàn màn ở Trang chủ.

## Cần bạn chốt

- Đồng ý thêm `react-native-maps`? Bản web của app: nền phẳng (không thêm gì) hay Leaflet + OSM (thêm `leaflet`, `react-leaflet`)?
- Bán kính tìm quán quanh điểm đến: 1,5 km?
- Có Google Maps API key cho Android chưa (hoặc tạm chỉ kiểm tra trên iOS và web)?

# Kế hoạch: giới thiệu bạn bè (referral) — CHỜ DUYỆT

## Mục tiêu
Người dùng có mã giới thiệu riêng, chia sẻ cho bạn. Bạn tải app, đăng nhập bằng số điện thoại, nhập mã. Khi bạn mới **báo giá thật chuyến đầu tiên**, cả hai được cộng điểm; điểm dùng để đổi voucher ở màn Điểm thưởng như hiện nay (500 điểm → Be xe máy −10.000đ…).

## Tham khảo
- Xanh SM: người được giới thiệu điền mã khi đăng ký, hai bên cùng nhận quà; cấm tạo nhiều tài khoản, mua bán mã, dùng bot; hãng có quyền dừng chương trình.
- Thực hành chống gian lận: chỉ thưởng khi có hành động thật (không thưởng lúc đăng ký), có trần số lượt, giữ để kiểm tra khi bất thường.
- Pháp lý VN: chỉ **một tầng** (không thưởng cho người giới thiệu của người giới thiệu) và thưởng gắn với việc người mới thật sự dùng dịch vụ, tránh dáng dấp đa cấp (NĐ 40/2018). Thể lệ hiển thị trong app. Việc có cần thông báo khuyến mại với Sở Công Thương (NĐ 81/2018, sửa bởi NĐ 128/2024 và NĐ 239/2026) cần người phụ trách pháp lý xác nhận trước khi chạy thật.

## Quy tắc đề xuất (số nằm trong `POINTS_RULES.referral`, đổi được)
| Mục | Đề xuất |
|---|---|
| Người giới thiệu nhận | 200 điểm / bạn đạt điều kiện |
| Người mới nhận | 100 điểm khi đạt điều kiện |
| Điều kiện đạt | Lần báo giá đầu tiên được cộng điểm (một chạm, nhập số tiền hợp lệ hoặc biên nhận) trong 30 ngày kể từ khi nhập mã |
| Nhập mã khi nào | Trong 7 ngày đầu sau khi tạo tài khoản; mỗi tài khoản 1 lần, không đổi được |
| Ai được nhập | Tài khoản đăng nhập số điện thoại (khách ẩn danh không được); không tự giới thiệu; không nhập mã của người đăng ký sau mình |
| Trần | Người giới thiệu tối đa 10 lượt được thưởng mỗi tháng (giờ VN); vượt thì lượt đó "giữ lại để kiểm tra" |
| Tài khoản khóa | Không cộng; lượt chuyển "giữ lại để kiểm tra" (held) để quản trị xem ở QT 8 |
| Điểm giới thiệu | Không tính vào trần 300 điểm báo giá/ngày |

## Việc cần làm
1. **Dữ liệu** (`packages/core` + migration mới `supabase/migrations/2026112700xx_referrals.sql`)
   - `profiles.referral_code` (6–7 ký tự, bỏ ký tự dễ nhầm 0/O/1/I, duy nhất), sinh khi tạo hồ sơ; điền cho tài khoản cũ.
   - Bảng `referrals(id, referrer_id, referee_id unique, status pending|rewarded|held|expired|rejected, created_at, qualified_at, rewarded_at, note)`, bật RLS: người dùng chỉ đọc dòng mình là người giới thiệu hoặc người được giới thiệu; doanh nghiệp không thấy; quản trị ops/support đọc, ops sửa trạng thái.
   - RPC (viết cả JS trong `memory.ts` lẫn SQL): `apply_referral_code({code})`, `my_referrals()` (tên bạn che bớt: "Lan N.", trạng thái, điểm), cộng thưởng ngay trong `report_price` và nhánh biên nhận Gmail khi đây là lần báo giá được cộng điểm đầu tiên; `admin_set_referral_status` cho QT.
   - Thông báo `points` cho người giới thiệu: "Lan N. vừa hoàn tất chuyến đầu, bạn được +200 điểm".
2. **Dịch vụ** `createUserService`: `myReferral()` (mã, link, số bạn, điểm đã nhận, danh sách), `applyReferralCode(code)`; `createAdminService`: thống kê + danh sách cần kiểm tra.
3. **App** (`apps/mobile`)
   - Màn mới `gioi-thieu.tsx`: mã lớn + "Chép mã" (có phương án dự phòng khi không chép được), "Chia sẻ" bằng `Share` có sẵn của React Native (không thêm thư viện), 3 bước cách nhận thưởng, danh sách bạn với trạng thái, thể lệ ngắn.
   - Ô "Mã giới thiệu · nếu có" (ô thường, không làm nổi) ở cuối màn Thông tin (`thong-tin.tsx`) khi tạo tài khoản mới — chỉ tài khoản mới thấy, đã xác thực OTP; không hiện ở chế độ sửa từ Tài khoản (`?tu=tai-khoan`). Mở từ link `/moi/<mã>` thì điền sẵn. Mã hợp lệ vẫn được ghi nhận khi bấm "Bỏ qua, điền sau". Ai bỏ qua vẫn nhập được ở màn Giới thiệu trong 7 ngày đầu.
   - Lối vào: hàng "Giới thiệu bạn bè · +200 điểm" ở Tài khoản và mục "Cách kiếm điểm" trong Điểm thưởng.
4. **Web** (`apps/web`): trang `/moi/[ma]` hiện mã, nút chép (có dự phòng cho trình duyệt Zalo/Facebook), nút tải app; chưa làm tự điền mã sau khi cài (deferred deep link — để sau).
5. **Quản trị**: trên trang Điểm và mã (QT 8) thêm khối "Giới thiệu": số lượt tháng này, điểm đã phát, danh sách "giữ lại để kiểm tra" với nút Duyệt/Từ chối.
6. **Canvas UI v3** (tùy chọn): thêm 1 bảng "Giới thiệu bạn bè" cùng phong cách.
7. **Kiểm tra**: vitest cho apply (mã sai, tự giới thiệu, quá 7 ngày, nhập lần 2, khách ẩn danh), thưởng khi báo giá đầu (đúng một lần, cả hai bên), trần 10/tháng, tài khoản khóa, hết hạn 30 ngày, RLS; chạy `pnpm test`, `pnpm typecheck`, `pnpm lint`; thử trên web của app.

## Chưa làm trong đợt này
Tự điền mã sau khi cài từ link (cần Play Install Referrer/deep link), nhận diện thiết bị trùng, thưởng bằng tiền mặt.

## Cần bạn chốt
- Mức thưởng 200/100 điểm và điều kiện "báo giá chuyến đầu" có ổn không?
- Có vẽ thêm màn Giới thiệu trên canvas UI v3 không?

# Kế hoạch: đưa UI v3 vào code (bản 3.0) — ĐÃ DUYỆT 27/11/2026 (làm hết 6 GĐ, thưởng giới thiệu 200/100, làm luôn ảnh tại quán)

## Mục tiêu
App người dùng (`apps/mobile`) đổi sang giao diện UI v3 trên canvas (29 màn, trang "UI v3 · gọn, chuyên nghiệp"), kèm các tính năng mới đã vẽ: giới thiệu bạn bè, ảnh bìa Trang chủ đổi được ở quản trị (QT 13), Ví lần đầu, Tài khoản khách, trang mời `/moi/[ma]`. Không thêm thư viện: hiệu ứng dùng `Animated` có sẵn của React Native.

## Nguyên tắc tối ưu code
- **Token trước, màn sau:** sửa `theme/tokens.ts` theo v3 (bo góc thẻ 16, viền 1px `#E8EAF2` thay bóng đổ đậm, nền `#F5F6FA`), để phần lớn màn đổi theo mà không sửa từng chỗ.
- **Thành phần dùng chung thay vì style rời:** thêm `HeroHeader` (dải màu + ảnh bìa), `SegmentTabs` (tab có huy hiệu số), `PriceOption` (hàng giá kiểu So giá v3), `EmptyState`, `ReferralCodeField`; màn chỉ ghép thành phần.
- **Một bộ hiệu ứng nhỏ** trong `components/motion/`: `Rise` (hiện dần, có thứ tự), `SlideUp` (tấm trượt), `Pop`, `Shimmer` (một vòng lặp dùng chung cho mọi khung xương), `Fill` (thanh tiến độ), `pressScale` cho `Button`/`ListRow`. Tất cả `useNativeDriver: true`, tắt khi máy bật "giảm chuyển động" (`AccessibilityInfo`).
- **Danh sách dài dùng `FlatList`** (Thông báo, Lịch sử, Ví công khai); danh sách ngắn giữ `map`. Hàng danh sách bọc `memo`, hàm xử lý ổn định để không vẽ lại cả danh sách khi bấm.
- **Truy vấn:** giữ React Query, dùng `select` để màn chỉ nhận phần cần; ảnh bìa và mã giới thiệu cache dài (`staleTime`).
- **Tách màn quá dài** (`lien-ket.tsx` 417 dòng, `ma/[id].tsx`, `tim-kiem.tsx`) thành phần con khi đụng tới.
- Thành phần v2 không còn dùng sau khi chuyển (`Banner`, `DealRow`, `Shortcut`…) sẽ liệt kê để bạn duyệt xóa, không tự xóa.

## Giai đoạn
**GĐ 1 · Nền tảng** — token v3, bộ hiệu ứng, `HeroHeader` + `UiBannerTrangChu` (SVG Sài Gòn tím, cảnh dự phòng khi không có ảnh), `SegmentTabs`, `EmptyState`, sửa `Button`/`ListRow`/`Sheet` cho nhấn thu nhỏ và trượt lên.

**GĐ 2 · Luồng đặt xe (hàng 1–2 canvas)** — Trang chủ (ảnh bìa, lời chào + nút điểm một hàng, ưu đãi cuộn ngang có dừng đúng thẻ), Tìm kiếm, Điểm đón, Chọn trên bản đồ, Thêm địa điểm (chỉnh nhẹ), Gắn voucher (đầu nhóm gọn), So giá (mã + chip số tiền giảm cạnh giá, "tới nơi ~giờ", khung xương khi đổi loại xe, tuyến đường vẽ dần), Khách: đăng nhập để nhận mã quán, Quảng cáo, Mở app, Báo giá.

**GĐ 3 · Ví, điểm, tài khoản (hàng 3–4)** — Ví (tab + huy hiệu, Ví lần đầu trống), Chi tiết voucher/mã, Điểm thưởng (thanh điểm chạy, dòng Giới thiệu), Tài khoản (thẻ Giới thiệu), Tài khoản khách, Lịch sử, Liên kết, Thông báo, Cài đặt thông báo; onboarding (Chào mừng có thẻ trôi nhẹ, ô OTP nhấp nháy, ô mã giới thiệu cuối màn Thông tin).

**GĐ 4 · Giới thiệu bạn bè (theo mục kế hoạch referral ở trên)** — core + `memory.ts` + migration SQL (`referrals`, `profiles.referral_code`, RPC `apply_referral_code`, `my_referrals`, cộng thưởng trong `report_price`), màn `gioi-thieu.tsx`, trang web `/moi/[ma]`, test vitest.

**GĐ 5 · Ảnh bìa đổi được** — bảng `app_banners` (ảnh, thời gian hiện, lớp phủ, trạng thái) + kho ảnh Supabase Storage (đọc công khai, chỉ quản trị ops ghi), RPC `active_banner`, `createAdminOpsService` thêm CRUD; web quản trị trang `/quan-tri/anh-bia` (QT 13) có tải ảnh, kiểm 1170×630 ≤ 500 KB, lớp phủ, tương phản; app đọc ảnh đang hiện, lỗi thì dùng SVG mặc định.

**GĐ 6 · Kiểm tra** — `pnpm test`, `pnpm typecheck`, `pnpm lint`; chạy bản web của app và web quản trị, so từng màn với canvas; cập nhật `docs/progress.md`.

**GĐ 5b · Ảnh tại quán +50 điểm** — người dùng có chuyến dùng mã của quán chụp ảnh tại quán (máy ảnh + vị trí), ảnh vào kho riêng tư `checkin-photos`; máy chủ kiểm: chuyến của chính người đó, trong 24 giờ sau chuyến, vị trí lúc chụp cách quán ≤ 150 m, mỗi chuyến một ảnh, mã băm ảnh không trùng ảnh cũ; ảnh vào hàng chờ duyệt ở web quản trị, duyệt thì cộng 50 điểm (ghi sổ điểm), từ chối có lý do. Quán tài trợ chỉ thấy số lượt check-in, không thấy ảnh hay người chụp.

## Chưa làm trong đợt này
- Tự điền mã sau khi cài app từ link (deferred deep link).

# Kế hoạch: Khám phá — bản đồ, nơi yêu thích và bản đồ khám phá (04/12/2026, bản 2) — ĐÃ DUYỆT 04/12/2026

Tham khảo cơ chế của app Bump (thả tim địa điểm, lượt đã đến, lớp mờ mở dần khi đi qua), **giữ giao diện Frego, không chép hình của Bump**.
Thiết kế: canvas UI v3, hàng **5 · Khám phá** (bản 1796373331): 5a bản đồ + lớp ô khám phá + nơi yêu thích, 5b quán đang tặng mã, 5c địa điểm bất kỳ, 5d địa điểm của bạn (quanh đây / yêu thích / đã đến), 5e bản đồ khám phá của tôi + cài đặt ghi, 5f lần đầu chưa bật vị trí, bảng thanh điều hướng 5 ô.

## Đã chốt
- Nhãn "Khám phá", nút tròn tím 56 px nổi giữa thanh điều hướng (5 ô).
- Quán tặng mã hiện theo khung nhìn, kéo/phóng tự tải lại.
- Bản 2 (yêu cầu 04/12/2026): người dùng **thả tim** địa điểm để lưu, nơi đã thích **nổi bật riêng** trên bản đồ; **lớp lục giác mờ** phủ chỗ chưa đi qua, **mở dần** khi người dùng đi qua (vị trí ghi liên tục).

## Ba lớp trên bản đồ
1. **Quán đang tặng mã** — như bản 1 (viên thuốc có số tiền). Dữ liệu: `activeCampaigns()`.
2. **Địa điểm** — mọi nơi (quán, công viên, bảo tàng, ga…). Bấm vào → tấm thông tin: thích / bỏ thích, "Bạn đã đến N lần", tổng số người thích, giờ mở cửa, và nếu nơi đó nằm trong vùng tặng của quán gần thì báo mã nhận được. Nút chính luôn là **"Đặt xe tới đây"** (luồng Gắn voucher có sẵn) — đây là chỗ Khám phá dẫn về việc chính của Frego.
3. **Lớp ô khám phá** — lưới lục giác cạnh ~150 m; ô đã đi qua thì trong, ô sát rìa mờ nhẹ, còn lại phủ tím mờ; nút bật/tắt lớp ở đầu màn.

## Dữ liệu và quyền riêng tư
- **Nguồn địa điểm** (cần bạn chọn, câu 1): đề xuất nhập điểm quan tâm OpenStreetMap khu TP.HCM vào bảng `pois` của Frego (miễn phí, được lưu, ghi nguồn OSM), cộng Goong để tìm địa chỉ bất kỳ rồi thả tim. **Không đề xuất Google Places**: điều khoản Google không cho hiển thị dữ liệu Places trên bản đồ không phải Google (Frego đang dùng nền OSM/Positron), hạn chế lưu lại dữ liệu và tính tiền mỗi lần gọi.
- **Nơi yêu thích**: bảng mới `favorite_places` (user_id, place_ref `poi:`/`biz:`/`geo:`, tên, toạ độ, ngành, created_at), bật RLS chỉ chủ tài khoản; view/RPC `place_like_counts` chỉ trả **tổng số** người thích (không lộ ai thích). Viết cả `memory.ts` lẫn migration SQL + test SQL.
- **Lượt đã đến**: (a) từ chuyến đặt qua Frego có điểm đến cách nơi đó ≤ 80 m (dữ liệu `trips` đã có); (b) khi bật ghi khám phá: dừng ≥ 5 phút trong 60 m — **chỉ lưu trên máy**.
- **Ô khám phá**: chỉ lưu **mã ô** (không lưu toạ độ, đường đi, giờ) trong AsyncStorage trên máy; nút "Xóa dữ liệu khám phá". Lưới lục giác tự viết trong `packages/core/src/hexgrid.ts` (không thêm thư viện H3).
- **Pháp lý**: vị trí qua dịch vụ định vị là **dữ liệu cá nhân nhạy cảm** theo Nghị định 13/2023 → đồng ý riêng `consents.exploreTracking` (tách khỏi quyền vị trí để chọn điểm đón), thông báo rõ mục đích, tắt và xóa được bất cứ lúc nào; cập nhật chính sách dữ liệu (cần pháp chế duyệt).

## Giai đoạn
**GĐ 1 · phát hành qua EAS update (không thêm mô-đun gốc)**
1. Core: `exploreShops({bounds, near, filter})` (bản 1), `explorePlaces({bounds})` (pois + nơi yêu thích + quán), `placeDetail(ref)`, `likePlace/unlikePlace`, `myPlaces({tab})`, `visitCounts()` từ chuyến; `hexgrid.ts` (toạ độ ↔ mã ô, đỉnh lục giác, ô lân cận); icon `compass`, `hexagon`, `heart`.
2. Dữ liệu: migration `favorite_places`, `pois` + view `place_like_counts`; script nhập OSM (Overpass/Geofabrik → SQL seed) chạy tay; dữ liệu mẫu DEMO vài chục điểm quanh Quận 1.
3. App: `NavBar` 5 ô + route `(tabs)/kham-pha`; `ExploreMap(.web)` vẽ 3 lớp (ô khám phá vẽ bằng polygon trong khung nhìn, chỉ các ô đang thấy); chip lọc; tấm thông tin dùng `Sheet`; màn `dia-diem-cua-ban` (5d), `ban-do-kham-pha` (5e) chỉ có "Tắt / Khi mở app"; xin quyền theo 5f.
4. Ghi ô khi mở app: `watchPositionAsync` (đã có expo-location), lấy mẫu mỗi ~50 m, chỉ khi người dùng đã đồng ý.
5. Kiểm tra: vitest (hexgrid, lọc khung nhìn, thích/bỏ thích, đếm lượt đến từ chuyến, quyền riêng tư của tổng lượt thích), `pnpm db:test` cho migration, typecheck, lint; chạy bản web: 6 màn so với canvas.

**GĐ 2 · cần build native mới (sau khi GĐ 1 chạy ổn)**
6. Ghi **cả khi chạy nền**: thêm `expo-task-manager` (thư viện mới, cần bạn đồng ý) + `startLocationUpdatesAsync`; iOS xin "Luôn cho phép", Android dịch vụ nền có thông báo cố định; khai báo quyền vị trí nền trên Google Play và giải trình App Store. Thêm lựa chọn "Cả khi chạy nền" ở 5e.
7. Lượt đến do dừng ≥ 5 phút; tỉ lệ khám phá theo quận (cần ranh giới quận OSM rút gọn đóng gói trong app).

## Trả lời 4 câu (04/12/2026) — đang làm
1. **Nguồn địa điểm**: chọn **OSM nhập vào Frego (bảng `pois`) + Goong để tìm địa chỉ**. Không thay hẳn Goong bằng OSM vì: dữ liệu OSM ở VN thiếu số nhà, số hẻm (gõ "28/9 Lương Văn Can" ít khi ra đúng); máy chủ OSM công cộng có hạn mức (Nominatim cấm gợi ý khi gõ, Photon công cộng chỉ để thử). Chưa có key Goong thì app vẫn tạm dùng Photon như hiện nay. Nếu sau này muốn bỏ Goong: tự chạy máy chủ Photon với dữ liệu OSM VN, chấp nhận địa chỉ kém hơn. Nền bản đồ web đã là OSM (OpenFreeMap).
2. **Ghi chạy nền**: đồng ý → làm luôn cùng GĐ 1: `expo-task-manager`, `startLocationUpdatesAsync`, khai báo quyền nền iOS/Android trong app.json. Phần chạy nền chỉ có hiệu lực ở **bản build native mới**; bản EAS update vẫn chạy ghi "Khi mở app".
3. **Nơi yêu thích trên máy chủ** + **bấm số lượt thích để xem danh sách người thích**. Quyền riêng tư: danh sách chỉ hiện **tên đã che** ("Lan N.") của người **tự bật** "Hiện tên tôi khi thích địa điểm" (mặc định tắt, ở màn Bản đồ khám phá); người còn lại gộp thành "và N người khác". RPC `place_likers` trả dữ liệu này, không lộ user id.
4. Giữ đề xuất bản 1.

Bổ sung (góp ý canvas 5a): bản đồ Khám phá vẽ **vòng bán kính 1 km** quanh vị trí của bạn (viền nét đứt màu thương hiệu, nhãn "1 km"); thẻ dưới bản đồ đổi thành "Trong vòng 1 km" và chỉ đếm nơi trong vòng. Tab "Quanh đây" dùng cùng bán kính `NEARBY_RADIUS_M = 1000`.
Bấm nút "Khám phá" ở trên hoặc thẻ "Trong vòng 1 km" (giống Bump): bảng "Quanh đây" trượt lên trên bản đồ (bản đồ dịch lên để vẫn thấy chấm vị trí), 3 tab: **Đề xuất** (nơi trong 1 km chưa thích, gần nhất trước, thẻ viền nét đứt, khoảng cách dưới icon, nút tim "Thêm vào bản đồ của bạn"), **Gần đây** (nơi đã thích, mới nhất trước, nhãn "Mới" cho nơi vừa thêm, tim đặc để bỏ), **Hay đến** (nơi đến nhiều nhất, "5 lần"). Mỗi thẻ: icon loại (huy hiệu tim nếu đã thích), tên, địa chỉ, nhãn mã đang tặng. Bấm thẻ mở chi tiết; thu gọn bằng cách chạm vào bản đồ phía trên hoặc thanh ngang trên đầu bảng (không có nút X); nút danh sách cạnh các tab mở "Địa điểm của bạn" (5d: quanh đây, yêu thích, đã đến); nút bản đồ gấp ở góc phải trên đầu màn mở "Bản đồ khám phá của bạn" (5e: ô đã mở, cài đặt ghi). Khi bảng mở, **ẩn lớp ô lục giác** để bản đồ rõ (vẫn giữ vòng 1 km và các ghim).

Bổ sung theo ảnh Bump gửi kèm: **xác nhận nơi vừa ghé** — khi ghi khám phá phát hiện dừng ≥ 5 phút trong 60 m, màn Khám phá hiện thẻ "Bạn đã ở quanh … trong 3 giờ 40 phút"; bấm → tấm danh sách địa điểm gần đó (có ô tìm) → chọn → **"Thêm vào bản đồ của tôi"** (thả tim + tính 1 lượt đến), nút thùng rác bỏ lượt dừng. Lượt dừng chỉ lưu trên máy.

Bổ sung sau khi rà luồng canvas (04/12/2026, bản 1796379174):
- **Nút Khám phá** giữa thanh điều hướng dùng **biểu tượng Frego** (quạt vé màu + vé trắng có chốt, không chữ) thay icon la bàn. Khi code `NavBar`: vẽ lại bằng SVG như canvas, hoặc dùng ảnh `BrandLogo kind="frego"` cắt bỏ nền.
- Thêm 3 màn Khám phá theo kế hoạch đã duyệt:
  - **5g** đồng ý ghi khám phá: là một bước riêng, tách khỏi quyền vị trí (`consents.exploreTracking`).
  - **5h** lượt dừng chờ xác nhận ("Bạn đã ở đâu?").
  - **5i** danh sách người thích: tên đã che, chỉ hiện người tự bật hiện tên.
- **5b, 5c**: nút tim chỉ có icon (không chữ "Đã thích"), cạnh đó là nút chia sẻ địa điểm (dùng `Share` có sẵn của React Native).

## Không làm đợt này
Bảng xếp hạng "khách ghé thăm hàng đầu" và bạn bè (Frego chưa có danh sách bạn bè), chia sẻ bản đồ khám phá, đồng bộ ô khám phá lên máy chủ.

## Cần bạn chốt
1. **Nguồn địa điểm**: OSM nhập vào Frego + Goong để tìm (đề xuất) / Google Places / chỉ quán tài trợ + địa chỉ người dùng tự thả tim?
2. **Ghi chạy nền** (GĐ 2): đồng ý thêm `expo-task-manager`, build native mới và khai báo với Google Play / App Store?
3. **Nơi yêu thích lưu trên máy chủ** (đồng bộ nhiều máy, có tổng lượt thích công khai) — đề xuất có; ô khám phá và lượt đến do dừng thì chỉ trên máy.
4. Giữ các đề xuất bản 1: quán ngoài giờ tặng mã hiện mờ + "Tặng từ 13:00"; mở Khám phá không đổi điểm đón; khách chưa đăng nhập xem được (thả tim cần đăng nhập); phóng quá xa thì nhắc phóng gần.

# Phụ lục chuyển động chi tiết cho v3.1 (04/12/2026) — gộp vào "Kế hoạch: UI v3.1" ở cuối file; chỗ nào khác nhau thì theo kế hoạch UI v3.1

Nguồn: 4 video TikTok bạn gửi (nguyên tắc chuyển động của Emil Kowalski: animate, animate-expo, tìm chỗ nên có hiệu ứng) + rà toàn bộ hiệu ứng đang có trong `apps/mobile`. Không vẽ trang minh hoạ riêng trên canvas (đã gỡ trang thử ngày 04/12/2026 theo yêu cầu); kiểm tra trực tiếp trên bản web của app khi code.

## Nguyên tắc (mỗi hiệu ứng phải qua 4 câu)
1. **Tần suất**: thao tác lặp nhiều lần mỗi ngày (bấm tab, cuộn danh sách, chọn giá) thì không có hiệu ứng hoặc rất ngắn.
2. **Mục đích**: phản hồi thao tác, giữ hướng không gian (tấm trượt ra từ đâu thì về đó), báo trạng thái đổi, tránh đổi cảnh giật, giải thích. "Cho đẹp" chỉ dùng ở khoảnh khắc hiếm (đăng nhập xong, đổi điểm thành công).
3. **Tốc độ**: dưới 300 ms (riêng tấm trượt 300 ms); vào dùng ease-out, không bao giờ ease-in.
4. **Chức năng**: số liệu (giá, điểm, số lượt) không nhảy, không đếm chạy; chỉ animate `transform` và `opacity`; không scale từ 0 (bắt đầu 0.95–0.97).
- Giảm chuyển động: giữ đổi độ mờ và màu, bỏ dịch chuyển. Rung (haptic): tối đa một lần mỗi sự kiện, không bao giờ là phản hồi duy nhất.

## Token (`theme/tokens.ts`)
- `motion = { press: 120, fast: 180, base: 240, sheet: 300, exit: 220, stagger: 40 }` (thay 180/420/550/70 hiện tại).
- Đường cong: `out` = bezier(0.23, 1, 0.32, 1); `inOut` = bezier(0.77, 0, 0.175, 1); `sheet` = bezier(0.32, 0.72, 0, 1). Bỏ đường cong rời bezier(0.2, 0.8, 0.2, 1).

## Bỏ hoặc giảm (đang làm sai nguyên tắc)
- Thẻ trôi lơ lửng (`Float`) ở `HomeHero`, `EmptyState`, `WelcomeIllustration`, `gioi-thieu`: bỏ (ở `HomeHero` còn sửa lỗi ghi đè `rotate`).
- Xe chạy lặp ở `HomeHero`: thành hình tĩnh.
- Danh sách hiện lần lượt (`Rise` stagger) ở So giá, Gắn voucher, Ví, Thông báo, Lịch sử, Giới thiệu, thẻ tìm kiếm Trang chủ: bỏ, danh sách hiện ngay. Chỉ giữ cho ảnh tại quán vừa gửi.
- `Pop` quanh nhãn "Rẻ nhất": bỏ.
- Thanh tiến độ chạy khi mở màn: mặc định không chạy; chỉ chạy 300 ms khi giá trị thật sự đổi (vừa đổi điểm).
- Camera bản đồ: lần khớp khung đầu không animate; tôn trọng giảm chuyển động.

## Viết lại thành phần chuyển động (`components/motion/`)
- `Pop`: mờ 0→1 + scale 0.96→1, 160 ms ease-out, không lò xo, bỏ prop `delay`.
- `pressScale`: 0.97 khi nhấn (vào 110 ms, ra 150 ms); trên web dùng CSS transition `transform 120ms`.
- `Toggle`: 160 ms ease-out, lớp tím có độ mờ theo vị trí núm; giảm chuyển động thì đổi ngay.
- `PushHost` (banner thông báo trong app): vào 300 ms `sheet` + mờ 150 ms; ra 200 ms ease-out.
- Mới `FadeIn`: 150 ms độ mờ, dùng khi nội dung thay khung xương.
- Sửa lỗi đọc "giảm chuyển động" muộn: đọc trước khi cây màn hình vẽ (trong `WhenApiReady`).
- Mới `useSheetMotion` dùng chung cho `ModalSheet` và `SheetModal`: vào trượt từ chiều cao đo được về 0 trong 300 ms `sheet`, nền tối 0→0.32 trong 200 ms; ra 220 ms rồi mới gọi `onExited`; đổi hướng giữa chừng được. Màn `quang-cao`, `mo-app`, `bao-gia` dùng `animation: 'fade'`. Nút Back Android và vuốt iOS đi qua cùng đường đóng. Bỏ các `setTimeout 80ms`.

## Khoảnh khắc được thêm
| Chỗ | Hiệu ứng | Rung |
|---|---|---|
| OTP sai mã (không phải lỗi mạng) | lắc ngang ~280 ms | Error |
| OTP đúng | dấu tích 240 ms, nội dung 240 ms trễ 60 ms | Success |
| Kéo bản đồ chọn điểm | ghim nhấc lên 150 ms (−12 px, bóng dưới đất), hạ 200 ms; dòng "Thả tay…" hiện khi đang kéo | — |
| Thẻ quán tài trợ trên bản đồ | vào mờ + trượt 8→0, 220 ms; ra 180 ms; đổi ghim thì thay nội dung, không chạy lại | — |
| Chép mã | `Pop` "Đã chép" | Success / Error khi lỗi |
| Báo giá xong | dòng trạng thái 240 ms | Success |
| Gắn voucher: ghi chú | 200 ms | — |
| Đổi điểm thành công | dòng trạng thái 200 ms + chip + thanh điểm chạy 300 ms | Success |
| Tab loại xe | không hiệu ứng | Selection |

## Khám phá (khi code màn 5a–5i)
- `ExploreSheet` (bảng Quanh đây): mở bằng lò xo (stiffness 400, damping 32, mass 1); kéo bằng `PanResponder`, kéo quá thì chống dần; thả nhanh (vy > 0.5) hoặc kéo quá 30% thì đóng, đóng 220 ms `sheet`. Bản đồ dịch lên theo bảng (0 → −240 px).
- Lớp ô lục giác: web mờ dần 200 ms khi bảng mở; native đổi ngay.
- Bấm ghim khác: thay nội dung ngay, không mờ chéo.
- Nút tim: thích → màu đổi ngay, icon 0.85→1 trong 160 ms; bỏ thích chỉ đổi màu.
- Thẻ "vừa ghé": vào 220 ms; thông báo "Hoàn tác" ở lại ít nhất 6 giây, dừng đếm khi đang focus.
- Hộp xin quyền: vào 260 ms, ra 180 ms.
- Không chấm vị trí nhấp nháy; ghim, giá, số lượt đứng yên.

## Bỏ khỏi danh sách (đã cân nhắc, không làm)
Minh hoạ chào mừng chạy một lần, thu gọn bằng `LayoutAnimation` ở So giá, rung ở hàng giá và nút Gắn, hiệu ứng "Đã liên kết", kéo tấm So giá (làm `ExploreSheet` trước), xe chạy 900 ms.

## Chỉnh UI cho khớp canvas v3
- Thanh điều hướng: phẳng, 5 ô, nút Frego nổi giữa (hiện 4 ô, bo tròn, có bóng).
- Trang chủ: thẻ tìm kiếm bo 20, thêm nhóm chọn Loại xe; Trang chủ khách theo canvas.
- Chọn trên bản đồ: chế độ điểm đón dùng vòng xanh dương; chấm vị trí người dùng `#2563EB` (hiện `#10B981`).
- So giá: trạng thái lỗi có icon 56 px; hộp đăng nhập ghi số tiền; "Mở app" đã lưu là link; bộ đếm quán tài trợ hiện cả khi thu gọn.
- Ghim quán tài trợ là viên thuốc có số tiền.
- **Báo giá**: bỏ ô nhập số tiền đã trả; nút dưới mở Khám phá. **Điểm thưởng**: dòng "Nhập số tiền đã trả +50" đổi thành "Chụp ảnh khi ghé quán tài trợ +50"; hộp xác nhận ghi "Sau khi đổi còn X điểm".
- Ví: thêm trạng thái mã không còn dùng được; thẻ "Tại quán" đủ chi tiết.
- Tài khoản: khối điều khoản và liên hệ. Onboarding: thanh nút cố định dưới đáy.
- Web của app: vòng focus-visible 3 px `#8B8AF0`.
- Web `apps/web`: giữ nguyên (đã tôn trọng prefers-reduced-motion).

## Thư viện
- Không thêm `react-native-reanimated` / `gesture-handler`: `Animated` + `PanResponder` đủ cho mọi thứ trên. Chỉ xem lại nếu `ExploreSheet` giật khi chuyển giữa cuộn và kéo.
- **`expo-haptics`** (cần bạn đồng ý): rung nhẹ khi thành công/lỗi như bảng trên. Cần build native mới; bọc trong `lib/haptics.ts` (bỏ qua trên web, try/catch) nên bản EAS update chạy trên bản build cũ vẫn an toàn, chỉ không rung.

## Thứ tự làm
1. Token + đường cong. 2. Bỏ Rise/Float/Pop sai chỗ. 3. `useSheetMotion`. 4. `pressScale`, `Toggle`, `PushHost`, `FadeIn`. 5. Khoảnh khắc được thêm (rung sau khi bạn đồng ý `expo-haptics`). 6. Chỉnh UI khớp canvas. 7. Khám phá theo kế hoạch đã duyệt.
Kiểm tra: `pnpm test`, `pnpm typecheck`, `pnpm lint`; chạy bản web của app với và không "giảm chuyển động", so từng màn với canvas.

## Cần bạn chốt
1. Duyệt các hiệu ứng và danh sách bỏ/giữ ở trên.
2. Thêm `expo-haptics` (cần build native mới) — có / để sau?

# Kế hoạch: UI v3.1 — lấy cảm hứng từ Bump, giữ chất Frego (04/12/2026) — CHỜ DUYỆT

Đã chốt với bạn (04/12/2026):
- Icon 3D: ~~tạm dùng Microsoft Fluent Emoji 3D~~ → **đổi sang Thiings (thiings.co)** (04/12/2026, bạn chốt sau khi thấy Fluent xấu và xem bảng so sánh Noto 3D / 3dicons / Thiings). Lúc thiết kế cứ dùng; **trước khi phát hành bạn mua gói Indie 49$ trọn đời** (doanh nghiệp doanh thu < 200.000$/năm, dùng thương mại, không cần ghi nguồn). Chi tiết ở mục 2.
- Font: **giữ Be Vietnam Pro**, dùng thang chữ mới.
- **Thêm `expo-haptics`.**
- **Vẽ 4 màn mẫu v3.1 trên canvas trước, duyệt rồi mới code.**

Phần chuyển động chi tiết (tấm trượt, công tắc, OTP, ghim, Khám phá) nằm ở phụ lục phía trên. Chỗ nào phụ lục khác kế hoạch này thì theo kế hoạch này.

## 1. Mục tiêu
- App có chiều sâu và vui hơn mà vẫn nhanh:
  - vật thể 3D ở danh mục, xe, trạng thái trống và khoảnh khắc thưởng;
  - thẻ bớt viền, nổi lên bằng bóng;
  - chữ phân cấp rõ, số tiền to và đậm;
  - chuyển động có mục đích.
- Màn dùng nhiều lần mỗi ngày (so giá, gắn mã, mở app) phải nhanh bằng hoặc hơn v3. Chỉ khoảnh khắc hiếm mới được "vui".

**Lấy cảm hứng, không chép Bump**
- Học các cách sau:
  - vật 3D thay icon nét ở chỗ trang trí;
  - chiều sâu bằng bóng thay viền;
  - mỗi màn có một thẻ nổi bật;
  - số to, đậm.
- Không lấy những thứ sau:
  - bàn tay 3D, sticker hay ảnh người cắt rời;
  - viền sticker trắng quanh vật;
  - chữ tiêu đề nghiêng, đậm, nổi khối;
  - màu xanh điện, gradient cầu vồng hay óng ánh;
  - bố cục màn của Bump.
- Vật 3D không thả rời trên bản đồ như Bump: trên bản đồ, vật nằm trong **ghim hình cuống vé** của Frego.
- Người dựng hình, nếu sau này đặt làm, không được lấy ảnh Bump làm mẫu.
- Dấu ấn riêng của Frego:
  - màu tím `primary`;
  - hình **cuống vé răng cưa** lặp ở voucher, quà, điểm;
  - **"bấm lỗ vé"** là chuyển động riêng của khoảnh khắc thưởng (mục 5B).

## 2. Icon 3D (Thiings — chốt 04/12/2026)
- **Nguồn:** thiings.co (hơn 13.000 vật 3D cùng một phong cách bóng mềm, có cả món Việt: phở, bánh mì, gỏi cuốn, lì xì).
  - Canvas dùng ảnh 320px (`thiings-assets.com/i/<id>/320.webp`); app dùng bản gốc `original.png` rồi xuất đúng cỡ.
  - Danh sách id đã chọn: lưu cùng asset trong `apps/mobile/assets/3d/LICENSES.md` khi code.
- **Giấy phép:**
  - bản miễn phí chỉ cho dùng **cá nhân, phi thương mại, phải ghi nguồn** → đủ cho thiết kế, **không đủ để phát hành**;
  - **trước khi đưa app lên store, bạn mua gói Indie 49$ trọn đời** (doanh nghiệp doanh thu < 200.000$/năm; > 200.000$ là gói Business 199$). Gói này cho dùng thương mại, không cần ghi nguồn; cấm bán lại icon rời;
  - lưu hóa đơn/giấy phép vào hồ sơ dự án; `LICENSES.md` ghi nguồn, ngày tải, id từng file.
- **Lưu ý đã biết:**
  - icon do AI tạo → quyền tác giả của chính icon yếu, người khác cũng dùng được cùng icon; không dùng làm logo hay nhận diện thương hiệu;
  - không đổi được màu (trừ xe, xem dưới) → màu thương hiệu nằm ở **ô nền** chứa vật (primarySoft, deal, good), không nằm ở vật;
  - **xe tô màu hãng (chốt 04/12/2026, giống v3):**
    - chỉ thân xe mang màu hãng (Grab `providerGrab`, Be `providerBe`, Green SM `providerGsm`); kính, đèn, lốp, yên, dải LED giữ màu gốc;
    - tab loại xe (Trang chủ, So giá) dùng tím Frego `providerOther`; hàng giá và thẻ giá tốt nhất dùng màu hãng của hàng đó;
    - luôn kèm logo hãng (người mù màu đỏ–lục khó tách Grab với Be nếu chỉ nhìn màu);
    - xe gốc phải là xe trắng (xe máy đổi sang Thiings "Electric Moped" trắng, id kaBSEJzbjHojCOCrUzgUsaN1itpk2d);
    - **cách tô** (bản K = H + sửa viền đèn; H qua 3 vòng chấm, K qua 2 vòng):
      - mặt nạ thân xe = điểm ảnh sáng và gần như không màu (độ sáng 0,40→0,56, độ màu < 0,07→0,17);
      - đổi màu theo dải: độ sáng giữa của thân xe = đúng mã màu hãng, chỗ sáng pha trắng 35% (Be 28%, Frego 26%), chỗ tối = màu hãng tối, lệch sắc nhẹ (Be −8°, Grab −6°, Green SM +10°), độ tương phản 0,65;
      - thêm mặt nạ bảo vệ vẽ tay theo toạ độ ảnh 320px (kính lái, cụm đèn 7 chỗ, cụm LED và phuộc xe máy);
      - vùng "chỉ giữ mảng tách rời" cho phản chiếu kính và đĩa phanh;
      - viền đèn (sửa lỗi đèn bị vỡ/lem ở bản H): chỉ trong 1–2 điểm ảnh giáp thân xe, tỷ lệ "là thân xe" = 1 − (độ màu − 0,05) / (độ màu lớn nhất của lõi đèn trong bán kính 2 − 0,05), làm gắt bằng smoothstep 0,2→0,7; nhờ vậy vòng trắng quanh đèn biến mất mà vành đèn vẫn giữ màu;
      - làm mịn mặt nạ 2 lượt (trung bình 3×3) ở điểm ảnh sáng (> 0,5), ít màu (< 0,22), ngoài vùng bảo vệ, để lấp chấm lẻ do phản chiếu đèn mà không tạo lốm đốm;
      - thêm vùng bảo vệ cho đèn pha phía xa của 7 chỗ (mép trái);
    - **cho app: xuất sẵn 12 ảnh PNG** (3 xe × Grab/Be/Green SM/Frego) bằng script, đọc màu từ `brand.ts`/tokens; không tô lúc chạy (RN không có mask + blend ổn định);
    - đổi màu hãng thì chạy lại script;
    - độ lệch màu thân xe so với mã hãng (ΔE): Green SM 1,3; Grab, Be 3,2–3,9; Frego 4,9–5,8;
  - **cân tỷ lệ 3 loại xe** (đo phần có hình trên ảnh 320px: xe máy trắng 233×281, ô tô 4 chỗ 259×184, 7 chỗ 305×242): trong `Object3D` có bảng chỉnh riêng từng vật — xe máy `scale .87` + dịch xuống 0,4%, ô tô 4 chỗ `scale 1.12` + dịch xuống 4,9%, 7 chỗ `scale 1` + dịch xuống 1,6% — để thứ bậc xe máy < 4 chỗ < 7 chỗ và đáy bánh xe nằm cùng một đường. Khi xuất asset cho app có thể cắt lại khung ảnh thay cho bảng chỉnh này;
  - đổi bộ khác sau này không phải sửa code: chỉ đổi file, giữ tên.
- **Phương án dự phòng miễn phí (đã kiểm giấy phép):** Google Noto 3D Emoji (github googlefonts/noto-emoji, `3D/png/512`, OFL-1.1/Apache-2.0) phủ gần đủ danh sách dưới; 3dicons.co (CC0) cho quà, ví, xu, ghim, chuông, khóa.
- **Danh sách vật (tên Thiings):**

| Nhóm | Vật Thiings | Dùng ở |
|---|---|---|
| Danh mục quán (6) | Reusable Coffee Cup, Closed Book, Matcha Cake, Pho, trà sữa (đang chọn), Convenience Store | DealCard, SponsorCard, QuangCaoGon, NotifItem, ghim quán (trong ghim cuống vé) |
| Xe (3) | Electric Moped (trắng; thay Motor Scooter đỏ để tô màu hãng), Car (trắng, id BUdFzT6W46HCgNoa5ncDJwdfqXzfqq — không dùng "Electric Car" vì có trụ sạc), SUV (trắng) | PriceOption, VehicleTabs, GiftTicket, mo-app. Luôn kèm **huy hiệu logo hãng chính thức** |
| Thưởng (5) | Wrapped Gift, Coupon, Coins, Wallet, Red Envelope (lì xì) | banner quà ở Trang chủ, Ví, Điểm thưởng, Giới thiệu, quà chào mừng |
| Trạng thái (6) | dấu tích (đang chọn), Hourglass, Map Pin, chuông (đang chọn), Closed Padlock, Compass | Ví trống/khách, MaKhongConDung, Thông báo trống, xin quyền vị trí |
| Báo giá (3) | Chart Decreasing (rẻ hơn), Balance Scale (bằng), Chart Increasing (đắt hơn) | VerdictTiles |

- **Kích thước:**
  - ba cỡ hiển thị: 40 (hàng), 56 (thẻ, cuống vé), 112 (hình chính màn);
  - mỗi vật chỉ xuất đúng cỡ đang dùng, ở @2x/@3x;
  - tổng dung lượng dưới 1,5 MB;
  - web (`/moi`, landing) dùng bản sao trong `apps/web/public/3d`.
- **Component `Object3D`:**
  - dùng `Image` có sẵn với `require` tĩnh;
  - đặt `aria-hidden` và `importantForAccessibility="no-hide-descendants"` để trình đọc màn hình bỏ qua;
  - tên vật luôn có ở chữ bên cạnh;
  - **không bấm được**, kể cả không có "chạm để lắc".
- **Quy tắc dùng:**
  - tối đa 1 vật cỡ 112 mỗi màn, 1 vật mỗi thẻ;
  - mọi nút thao tác vẫn dùng icon nét (`Icon.tsx`): thanh điều hướng, quay lại, đóng, chép, mũi tên.

## 3. Thẻ (card)
**Token mới**
- Màu và bóng suy ra từ `brand.ts` và `tokens.ts`, không viết mã màu rời.
- Bo góc: sm 12 · md 16 · lg 20 · xl 24 · sheet 28 · full.
- Độ nổi (sẽ chỉnh trên canvas):
  - **e0:** viền 1px `line`, không bóng. Dùng cho danh sách và mọi thẻ bấm được nằm trên nền xám, để mép thẻ vẫn thấy rõ.
  - **e1:** bóng xám nhẹ 2 lớp kèm viền 1px `lineSoft`.
  - **e2:** bóng trung tính đậm hơn, chỉ dùng cho thẻ nổi bật.
  - **e3:** bóng hướng lên, dùng cho tấm trượt.
  - e2 và e3 tối đa 1 phần tử mỗi màn.
  - Android máy yếu dùng `elevation` dự phòng; đo bằng Perf Monitor.
- Lưới 4/8. Lề màn 20, khoảng cách giữa thẻ 12, padding thẻ 16.

**Các biến thể**

| Biến thể | Thành phần | Bo góc | Nền, bóng | Kích thước |
|---|---|---|---|---|
| Thẻ vé | GiftTicket, RewardTicket, VoucherTicket, CodeCard | 20 | Trắng, e1. Cuống vé nền deal, gradient nhẹ một tông. Khuyết răng cưa Ø16 kèm đường đứt | Cao ≥ 104. Cuống rộng 96, vật 56. Số tiền 20/26 đậm 800 |
| Thẻ địa điểm, ưu đãi | DealCard, SponsorCard | 20 | Trắng, e1. Dải màu danh mục cao 64; vật 56 tràn qua mép dải | Thẻ không bọc nút: thân thẻ mở chi tiết, nút "Đặt xe" (≥ 44) là nút riêng, không lồng trong thẻ bấm được |
| Thẻ nổi bật (1 mỗi màn) | PointsHero, "Giá tốt nhất sau voucher", VoucherHero | 24 | Gradient **một tông** từ primary sang primaryDeep, không ánh xanh, không viền phát sáng. Chữ trắng; điểm sáng nhất ≥ 4.5:1 | Padding 20. Số chính 36/46 đậm 800 |
| Hàng giá | PriceOption | 16 | e0, viền 1.5. Khi chọn: viền primary và nền primarySoft (độ dày viền giữ nguyên) | Cao ≥ 72. Xe 56. Giá 17/22 đậm 800, căn phải |
| Tấm trượt | Sheet, ModalSheet | 28 (góc trên) | Trắng, e3, nền tối 0.32 | Tay nắm 36×4 trong vùng chạm 44. **Luôn có nút "Đóng"** và `onAccessibilityEscape` |
| Chip | "Rẻ nhất", "−20.000đ", lọc | full | 4 tông. Chữ trên primarySoft dùng `primary`, không dùng `onPrimarySoft` (chỉ 1.16:1) | Hình viên cao 28. Nếu bấm được thì vùng chạm thật là `minHeight: 44` bọc ngoài (hitSlop không chạy trên web) |
| Danh sách | ListCard, ListRow | 16 | e0 | Mỗi hàng cao ≥ 64 |

- Sửa tương phản đang không đạt:
  - good trên goodSoft 3.98:1, bad trên badSoft 4.06:1;
  - thêm token `goodInk` và `badInk` đạt ≥ 4.5:1.
- Nhấn: thẻ scale 0.98, nút 0.97.

## 4. Chữ: giữ Be Vietnam Pro, thang chữ mới
Bump không công bố font; mình chỉ học cách phân cấp: số to và đậm, tiêu đề giãn chữ âm, chữ phụ nhạt màu.

| Vai trò | Cỡ / dòng | Đậm | Giãn chữ |
|---|---|---|---|
| Hero (điểm, quà) | 36/46 | 800 | −0.8 |
| Display | 30/38 | 800 | −0.6 |
| Tiêu đề tab | 26/33 | 800 | −0.5 |
| Tiêu đề màn | 20/26 | 700 | −0.3 |
| Mục | 17/22 | 700 | −0.2 |
| Tiêu đề thẻ | 15/20 | 600 | −0.1 |
| Thân | 15/22 | 400 | 0 |
| Phụ | 13/19 | 400–500 | 0 |
| Nhãn, chip | 12/16 | 600–700 | +0.1 |
| Badge | 11/14 | 700 | +0.2 |
| Giá hero | 32/40 | 800 | −0.8. Chữ "đ" 0.6×, đậm 700 |
| Giá trên thẻ | 20/26 | 800 | −0.4 |
| Giá cũ (gạch ngang) | 13/18 | 500 | `muted` **đậm đủ, không giảm opacity** (giảm còn 2.4:1) |

Quy tắc:
- Dòng ≥ 1.25 × cỡ chữ.
- Tiêu đề lớn có `paddingTop` cho dấu chồng trên chữ hoa.
- Không VIẾT HOA TOÀN BỘ tiêu đề.
- Số lớn đặt `maxFontSizeMultiplier` 1.3 và thử ở cỡ chữ hệ thống lớn nhất.
- Bỏ chữ 10–11px, trừ badge.
- Màn được sửa thì dùng `<T variant>` thay cho `size={n}`.
- Be Vietnam Pro không có chữ số đều độ rộng, nên giá căn phải.
- Landing và `/moi` giữ Inter, không dùng kiểu tiêu đề nghiêng nổi khối.

## 5. Chuyển động
- **Token:** press 120 · fast 180 · base 240 · sheet 300 · exit 220 ms.
- **Đường cong:** ease-out `(0.23, 1, 0.32, 1)`, sheet `(0.32, 0.72, 0, 1)`.
- **Cấm:**
  - ease-in;
  - scale từ 0 (tối thiểu 0.9 kèm opacity);
  - vòng lặp trôi vô hạn (bỏ Float);
  - danh sách hiện lần lượt;
  - số đếm lên;
  - tab trượt;
  - lò xo ngoài lúc kéo hoặc quán tính;
  - shimmer khi không tải.

**A. Thao tác lặp nhiều lần: ngắn hoặc không có**

| Khoảnh khắc | Chuyển động | ms | Mục đích |
|---|---|---|---|
| Nhấn nút, thẻ | scale 0.97 / 0.98 | 120 vào, 180 ra | phản hồi chạm |
| Chọn hàng giá, tab hãng | đổi màu viền, nền | 180 | báo đã chọn |
| Gắn voucher → giá đổi | giá cũ gạch ngang (màu muted, không mờ); giá mới hiện dần và dịch lên 4 px, không lăn số. Trình đọc màn hình đọc "Giá cũ 26.000đ, sau giảm 21.000đ" | 180 + 240 | "giá thấy là giá sau giảm" |
| Sắp lại hàng giá | đổi chỗ tức thì; hàng rẻ nhất tô nền primarySoft 1 lần | 240 | không mất chỗ đang xem |
| Badge "Rẻ nhất" | hiện dần + scale 0.9→1 | 180 | báo kết quả |
| Chép mã | icon chép thành dấu tích, chữ "Đã chép" (có thông báo cho trình đọc màn hình), rung nhẹ | 180 | xác nhận |
| Mở app hãng | gọi deeplink ngay, hiệu ứng chạy song song | trễ ≤ 200 | không làm chậm việc chính |
| Tấm trượt | mở theo đường cong sheet; kéo thì bám tay; thả dùng lò xo không nảy | 300 / 220 | giữ không gian |
| Toast | hiện dần + dịch 8→0 | 240 / 220 | báo tin |
| Mã sai | lắc ngang ±6 px, 3 nhịp, rung error | 240 | báo lỗi |
| Bản đồ chuyến | ghim rơi −8→0; đường đi tự vẽ; 1 lần mỗi lần tải | 240 / 300 | cho thấy vị trí |
| Ghim quán đang chọn | 2 nhịp lan sóng rồi dừng | 2 × 480 | đánh dấu lựa chọn |

**B. Khoảnh khắc hiếm: được vui hơn, chỉ ở đây**
- Các khoảnh khắc:
  1. **Quà chào mừng sau OTP** (1 lần mỗi tài khoản):
     - hộp quà 3D nảy 0.92→1.06→1 (180 + 180);
     - cuống vé FREGO20 **bấm lỗ** rồi trượt ra (300);
     - confetti nhẹ;
     - rung success.
  2. **Nhận điểm sau báo giá:**
     - chip "+10 điểm" bay tới tổng điểm (300) rồi mờ (220);
     - đồng xu 3D nảy 1 lần;
     - tổng điểm đổi ngay, không đếm lên;
     - rung success.
  3. **Đổi điểm thành công:**
     - vé 3D bấm lỗ + nảy;
     - confetti nhẹ.
  4. **Giới thiệu thành công:** nảy + confetti nhẹ.
  5. **Voucher đầu tiên vào Ví:** vật 3D nảy 1 lần.
- "Bấm lỗ vé" là chuyển động riêng của Frego: vòng tròn đục ở cuống vé hiện ra (scale 0.9→1, 120), cuống tách ra 4 px (180).
- "Nảy" dùng chuỗi timing, không dùng lò xo.
- Mỗi khoảnh khắc ≤ 1,2 s.
- Confetti:
  - 16–20 mảnh hình vé nhỏ hoặc tròn, màu tím, cam deal và trắng, không emoji;
  - rơi và mờ trong 900 ms;
  - `pointerEvents="none"`, tự kết thúc;
  - trên web chỉ 10 mảnh.
- Không âm thanh. Mỗi sự kiện chạy 1 lần (lưu cờ).

**Giảm chuyển động (`useReducedMotion` sẵn có; web `prefers-reduced-motion`)**
- Mọi chuyển động thành opacity 120 ms hoặc tức thì.
- Tắt: confetti, nảy, lắc, lan sóng ghim, ghim rơi, đường đi tự vẽ (vẽ sẵn).
- Mã sai chỉ còn viền đỏ và chữ báo lỗi.

**Rung (`expo-haptics`, đã đồng ý)**
- Chỉ 4 chỗ: chép mã (nhẹ), gắn voucher thành công (success), nhận/đổi điểm và nhận quà (success), mã sai (error).
- Bọc trong `lib/haptics.ts`:
  - bỏ qua trên web;
  - có try/catch, để bản cài cũ nhận EAS update vẫn chạy, chỉ không rung.
- Rung không bao giờ là phản hồi duy nhất.

## 6. Thư viện
- **Thêm:** `expo-haptics`, cài bằng `cd apps/mobile && EXPO_OFFLINE=1 npx expo install expo-haptics`. Cần build native mới để có rung.
- **Không thêm:** Reanimated, gesture-handler, Lottie, Rive, Skia, expo-image.
  - Animated với native driver, PanResponder, expo-linear-gradient, react-native-svg và Image là đủ.
  - Chỉ xét Reanimated nếu kéo tấm trượt bị giật trên Android máy yếu; đây là tiêu chí phải qua khi kiểm tra.

## 7. Màn ưu tiên (top 10)
1. **Trang chủ:**
   - lời chào 30/38;
   - thẻ tìm kiếm e1;
   - banner quà chào mừng thành thẻ vé có hộp quà 3D;
   - DealCard thẻ địa điểm có vật 3D, số 24;
   - bỏ stagger và Float.
2. **So giá + Gắn voucher:**
   - xe 3D kèm logo hãng;
   - hàng giá theo bảng mục 3;
   - chuyển giá cũ → giá mới;
   - thẻ nổi bật "Giá tốt nhất sau voucher".
3. **Ví voucher:** thẻ vé bo 20, cuống deal có vật 3D, mã 20/800.
4. **Ví trống, Ví khách:** vé 3D cỡ 112, tiêu đề 24/800.
5. **Chi tiết voucher, chi tiết mã, mã không còn dùng:**
   - VoucherHero thành thẻ nổi bật;
   - mã hết hạn dùng đồng hồ cát 3D kèm lý do bằng chữ.
6. **Mở app:** xe 3D kèm logo hãng; mã 28/36 đậm 800; chép mã có dấu tích và rung nhẹ.
7. **Xác nhận OTP + quà chào mừng:** khoảnh khắc B1.
8. **Điểm thưởng + Báo giá:**
   - PointsHero gradient một tông, đồng xu 3D, số 36;
   - 3 vật 3D cho rẻ hơn / bằng / đắt hơn;
   - chip "+10 điểm" bay;
   - bỏ ô nhập số tiền đã trả (theo canvas).
9. **Giới thiệu + `/moi`:** hộp quà 3D thay icon đang trôi; giữ cách chép dự phòng.
10. **Bản đồ chuyến, quảng cáo gọn:**
    - ghim cuống vé chứa vật 3D cỡ 40;
    - SponsorCard thẻ địa điểm;
    - popup thành tấm trượt bo 28.

Thanh 5 tab và Khám phá: cơ chế theo kế hoạch Khám phá riêng (đã duyệt); giao diện đã chuyển sang v3.1 trên canvas (04/12/2026, xem mục 8 bước 0). Thanh điều hướng giữ icon nét.

## 8. Thứ tự làm và kiểm tra
0. **Canvas trước:**
   - tải ảnh Thiings cần dùng (320px cho canvas);
   - thêm trang "UI v3.1" gồm 4 màn mẫu theo đúng màn app (Trang chủ, So giá + Gắn voucher, Ví, Quà chào mừng) và 1 bảng thành phần (thẻ, chip, chữ, vật 3D);
   - so cạnh Bump để chắc không giống;
   - (04/12/2026) đã chuyển thêm 38 màn còn lại của nhóm 0–4 sang v3.1 trên cùng trang để duyệt cả luồng;
   - (04/12/2026) đã chuyển nốt nhóm 5 Khám phá (12 màn) và bảng thanh 5 tab sang v3.1: viên quán tặng mã có vật 3D, tim dùng màu đỏ của bộ màu (#D63A3A), chấm vị trí màu Frego không nhấp nháy, bảng Quanh đây có tiêu đề + nút Đóng; mọi liên kết trong v3.1 trỏ tới màn v3.1. Nhãn "Khám phá" trên thanh điều hướng được căn ngang các tab khác (trước lệch 3px). Khi code `NavBar`: căn nhãn cả 5 ô cùng một hàng;
   - (04/12/2026, chủ dự án chốt) giá xe hiện **một số trung bình có dấu ~** thay cho khoảng: "5.000–9.000đ" → "~7.000đ". Trung bình = (thấp + cao) / 2, làm tròn tới nghìn (0,5 nghìn làm tròn lên). Giá cũ gạch ngang cũng dùng ~. Trình đọc màn hình đọc "khoảng 7.000 đồng". Đã đổi trên canvas v3.1 (9 màn). Khi code: thêm hàm định dạng giá trung bình trong `format.ts`, đổi chỗ hiển thị trong app/web; quy tắc ẩn mã "mức giảm < đầu thấp khoảng giá" (spec) vẫn tính trên khoảng bên trong, chỉ đổi chữ báo lỗi;
   - bạn duyệt.
1. **Token:** chữ, bo góc, độ nổi, chuyển động, `goodInk`/`badInk`. Sửa ở `tokens.ts`, `globals.css` và CSS trên canvas.
2. **`components/motion`:**
   - đổi thời lượng;
   - bỏ Float và stagger;
   - sửa Pop;
   - thêm PressScale, PriceSwap, Bounce, Punch (bấm lỗ vé), Confetti, Shake, tất cả qua `useReducedMotion`;
   - thêm `lib/haptics.ts`.
3. **`Object3D` + asset Thiings (`original.png` → xuất đúng cỡ) + `LICENSES.md` + mục "Giấy phép" (ghi Thiings Indie và các thư viện mã nguồn mở).**
4. **Thành phần:** Card, Chip, Sheet theo mục 3.
5. **Màn 1 → 10** theo mục 7.
6. **Web:** `/moi` và landing.

Kiểm tra sau mỗi bước:
- `pnpm test`, `pnpm typecheck`, `pnpm lint`.
- Bản web của app và Expo Go (iOS, Android máy yếu).
- Đo tương phản mọi cặp chữ/nền mới, phải ≥ 4.5:1.
- Bật Reduce Motion và kiểm từng khoảnh khắc.
- Thử cỡ chữ hệ thống lớn nhất.
- Chuỗi có dấu chồng trên chữ hoa ("ẤN ĐỂ NHẬN ỖNG ỮA") ở mọi cỡ display trên Android, xác nhận không bị cắt dấu.
- Mở app hãng trễ ≤ 200 ms.
- Asset < 1,5 MB.
- `/moi` mở trong trình duyệt Zalo, Facebook.
- Cập nhật `docs/progress.md`.

## Nguồn
- Ảnh cửa hàng của Bump:
  - App Store: https://apps.apple.com/us/app/-/id6471519217
  - Google Play: https://play.google.com/store/apps/details?id=co.amo.android.location
- Phân tích ảnh cửa hàng: https://www.floow.design/aso-screens/bump
- Case study của Anagram cho amo: https://www.anagram.club/projects/amo
- Podcast Dive Club với Julien Martin (amo).
- Thiings, bảng giá và giấy phép: https://www.thiings.co/pricing
- Noto 3D Emoji (dự phòng): https://github.com/googlefonts/noto-emoji/tree/main/3D/png/512
- 3dicons (CC0, dự phòng): https://3dicons.co
- Mã nguồn react-native-web: kiểm thấy `hitSlop` không có trong Pressable.

**Chưa kiểm chứng:**
- font Bump dùng;
- chuyển động của Bump trên video thật;
- kích thước của Bump (ước lượng từ ảnh quảng cáo);
- dấu tiếng Việt bị cắt trên Android.

## 9. Canvas: bản đồ nhóm 1 và 2 theo concept Khám phá (5) — CHỜ DUYỆT (04/12/2026)
Góp ý trên canvas: "nâng cấp các bản đồ ở 1. và 2. cùng concept như ở 5." Chỉ sửa board V31 trên canvas, chưa đụng mã app.

Concept 5 đem sang (lấy nguyên từ `V31-KhamPha`):
- Nền bản đồ: đường trắng trên nền xám nhạt, công viên xanh, sông xanh nhạt, tên đường/địa danh chữ xám.
- Chấm vị trí màu Frego, không nhấp nháy; nút "về vị trí của tôi" tròn trắng.
- Quán đang tặng mã là viên trắng có vật 3D và số tiền ("−10.000đ"); địa danh thường là icon nét trong ô xám.
- KHÔNG đem lớp ô lục giác và vòng 1 km (riêng của Khám phá), trừ khi bạn muốn.

Board sẽ sửa:
| Board | Hiện tại | Sau khi sửa |
|---|---|---|
| 1b Chọn điểm đến (`V31-TimKiem`) | bản đồ phẳng | nền mới, quán tặng mã gần đó là viên 3D |
| 1c Đổi điểm đón (`V31-DiemDon`) | bản đồ phẳng | nền mới, chấm vị trí Frego |
| 1d Chọn trên bản đồ (`V31-ChonTrenBanDo`) | bản đồ phẳng + ghim | nền mới, ghim giữa giữ nguyên chức năng |
| 1e Thêm địa điểm (`V31-ThemDiaDiem`) | bản đồ phẳng | nền mới |
| 1f Chọn điểm đón trên bản đồ (`V31-ChonDiemDonBanDo`) | bản đồ phẳng | nền mới, chấm vị trí Frego |
| 2j Bản đồ chuyến (`V31-BanDoChuyen`) | ghim quán tài trợ | nền mới, ghim quán thành viên 3D như 5 |

Kiểm tra: `check31.py` cho từng board; xem ở 390×844; ghim/nút vẫn bấm được (vùng chạm ≥ 44); chữ trên bản đồ đạt 4.5:1; publish rồi trả lời thread.

Cần bạn chốt:
1. Có đem lớp ô lục giác / vòng 1 km sang nhóm 1–2 không? (đề xuất: không)
2. Danh sách board ở trên đã đủ chưa?
