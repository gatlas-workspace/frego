---
type: note
status: hieu-luc
---

# Gotcha Log (nhật ký lỗi khó đoán)

Ghi ngay khi gặp một lỗi khó đoán. Ghi ngắn, đủ để người sau không vấp lại.
Bẫy đã xác nhận và có cách phòng ngừa thì nằm ở [Known Issues](known-issues/README.md).

## Quy tắc

- **Chỉ thêm vào CUỐI file.** Không chèn lên đầu hay vào giữa. Hai luồng cùng ghi sẽ không đè nhau.
- **Tối đa 30 mục.** Quá 30 mục thì dời các mục cũ nhất sang `gotcha-luu-tru/<yyyy-mm>.md`.
- Mục đã promote (đã chuyển sang Known Issues) cũng dời sang lưu trữ.
- **Dời nguyên văn, không sửa, không xóa.** Tháng trong tên file lưu trữ là tháng của mục (theo "thời điểm" trong tiêu đề).
- Quy tắc dời đã được chủ sản phẩm duyệt một lần (2026-12-05). Agent dời theo quy tắc này, không phải hỏi lại.
- Cuối phiên: đếm số mục, promote mục đáng giữ, dời mục đã promote hoặc quá giới hạn. Xem [lưu trữ](gotcha-luu-tru/README.md).
- Ngày trong sổ viết dạng ISO `yyyy-mm-dd`.

## Khuôn ghi (chép khối này, điền vào)

```markdown
### <Tiêu đề ngắn> · <yyyy-mm-dd hh:mm> · <luồng A/B>
- Triệu chứng: <thấy gì, lệnh nào, thông báo lỗi>
- Nguyên nhân: <vì sao; chưa rõ thì ghi "chưa rõ">
- Fix/bài học: <đã làm gì; lần sau làm gì>
- promoted: chưa
```

Khi promote: đổi dòng cuối thành `promoted: <file vùng>.md, yyyy-mm-dd`, rồi dời mục sang lưu trữ.

## Các mục

### `expo install` / `pnpm add` lỗi ENOENT `*_tmp_*` · 2026-12-06 10:00 · B
- Triệu chứng: `$env:EXPO_OFFLINE=1; npx expo install <gói>` báo `spawn pnpm ENOENT` (máy không có pnpm trên PATH). Chạy tay `npx -y pnpm@10.28.0 --filter mobile add <gói>@<bản expo chọn>` thì báo `ERR_PNPM_ENOENT ... node_modules\eslint-module-utils_tmp_<số>/node_modules`, `package.json` không đổi.
- Nguyên nhân: dev server Metro (8081) và Next (3000) đang mở file trong `node_modules`, pnpm trên Windows không đổi tên thư mục tạm được.
- Fix/bài học: lấy số bản từ dòng `> pnpm add ...` mà `expo install` in ra, dừng mọi dev server (preview_stop), rồi chạy `npx -y pnpm@10.28.0 --filter mobile add <gói>@<bản>`. Lần cài này pnpm cũng dọn 193 gói thừa; chạy lại typecheck và test sau khi cài.
- promoted: chưa

### Tailwind v4: `max-[420px]:` thắng `max-[374px]:` dù viết sau · 2026-12-06 · landing v3.2
- Triệu chứng: vé đổi điểm ở landing (`nguoi-dat-xe/Rewards.tsx`) có `max-[420px]:max-w-[72px] … max-[374px]:max-w-none`; ở 320px vẫn ra `max-width: 72px`.
- Nguyên nhân: hai biến thể `max-[…]` tuỳ ý cùng khớp ở 320px, thứ tự trong CSS do Tailwind xếp, không theo thứ tự viết trong `className`.
- Fix/bài học: dùng khoảng không chồng nhau, vd. `min-[375px]:max-[420px]:max-w-[72px]`, thay vì viết biến thể nhỏ hơn để ghi đè. Kiểm bằng `getComputedStyle` ở đúng bề rộng.
- promoted: chưa

### MapLibre gắn vào Leaflet: `load` không phát, mức thu phóng lệch 1 · 2026-12-06 · Khám phá
- Triệu chứng: `BaseLayer.web.tsx` đổi nhãn sang tiếng Việt và ẩn ranh giới trong `gl.once('load')`, nhưng trên bản đồ nhãn vẫn kiểu mặc định; `gl.loaded()` và `gl.isStyleLoaded()` luôn `false` dù tile đã vẽ. Lớp `poi` thêm với `minzoom: 15` không hiện ở mức Leaflet 15.
- Nguyên nhân: `load` chờ mọi nguồn của kiểu OpenFreeMap Positron báo xong, có nguồn không bao giờ xong nên sự kiện không phát. `@maplibre/maplibre-gl-leaflet` chạy MapLibre thấp hơn Leaflet 1 mức (tile 512 so với 256).
- Fix/bài học: đổi lớp ở `style.load` (kiểu đã đọc xong là đủ). Ngưỡng `minzoom` của lớp MapLibre tính theo mức MapLibre: Leaflet 15 = MapLibre 14. Kiểm bằng `gl.getLayoutProperty(...)` và `gl.getZoom()`, đừng tin nhãn trên ảnh chụp.
- promoted: chưa

### MapLibre: nhãn ẩn bằng `text-opacity: 0` vẫn chiếm chỗ · 2026-12-06 · Khám phá
- Triệu chứng: ẩn tên phường (`label_other`) bằng `text-opacity` 0 ở mức phố; quanh các tên đó tên đường và điểm nền biến mất, để lại khoảng trống.
- Nguyên nhân: MapLibre xếp nhãn theo minzoom/maxzoom và `visibility`, không xét độ mờ; nhãn mờ 0 vẫn vào bảng va chạm (lớp chắn ghim Frego cố ý dùng đúng điều này).
- Fix/bài học: muốn ẩn hẳn thì `setLayerZoomRange` hoặc `visibility: none`; chỉ dùng độ mờ 0 khi muốn giữ chỗ.
- promoted: chưa

### Một nơi hiện hai lần: ghim Frego và điểm nền OSM lệch toạ độ · 2026-12-06 · Khám phá
- Triệu chứng: "Chung cư 42 Nguyễn Huệ" vừa là ghim Frego màu, vừa là chấm xám của nền bản đồ cách ~100 m.
- Nguyên nhân: toạ độ trong dữ liệu Frego và OSM khác nhau; lớp chắn chỉ đặt đúng chỗ ghim nên không che được chấm nền lệch chỗ. Tên cũng khác hoa thường.
- Fix/bài học: `basePoiDuplicates` (core, có test) so tên không phân biệt hoa thường và dạng Unicode, trong 250 m; bản web dò điểm nền bằng `querySourceFeatures` khi tile tải xong và đặt ô chắn `dup` đúng chỗ. Không lọc lớp nền theo tên (dựng lại mọi tile, ẩn mọi chi nhánh cùng tên).
- promoted: chưa

### PinMap đổi từ chỉ xem sang kéo được thì lệch tâm ghim · 2026-12-06 · QT 14
- Triệu chứng: khung "Sửa địa điểm" bấm "Sửa ghim", bản đồ cao 320 nhưng ô bản đồ thiếu ở nửa dưới và toạ độ báo về lệch ~100 m so với chỗ đầu ghim đỏ.
- Nguyên nhân: hai nhánh `readOnly` / `hideActions` của `PinMap` nằm cùng chỗ trong toán tử ba ngôi, không có `key`, nên React dùng lại một thể hiện. `PinMap` đo khung bằng ResizeObserver đúng một lần lúc gắn (deps `[]`), vẫn theo dõi khung chỉ xem (180 px) đã bị gỡ.
- Fix/bài học: đổi kiểu `PinMap` thì cho mỗi kiểu một `key` riêng (`PoiDrawer.tsx`). Cùng lúc: hộp thoại `Dialog` đặt trong `Drawer` thì Esc đóng cả hai và hai bẫy focus giành nhau, nên hỏi lại ngay trong chân khung.
- promoted: chưa
