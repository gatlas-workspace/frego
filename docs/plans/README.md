---
type: note
status: hieu-luc
---

# Mục lục kế hoạch trong plan.md

Mọi kế hoạch nằm trong một file: [plan.md](../plan.md) (3336 dòng, 15 khối, đo 2026-12-05).
Thư mục này chỉ có trang mục lục. Không tạo `docs/plans/<tên>.md` cho kế hoạch mới.

Đọc kèm: [progress.md](../progress.md), [mục lục quyết định](../decisions/README.md), [đề xuất skill và vault](../research/de-xuat-skill-vault.md).

## Bảng các khối

- "Dòng bắt đầu" đo bằng `grep -n "^# " docs/plan.md` ngày 2026-12-05. Chỉ để tham khảo.
- "Trạng thái thực tế" có thể khác tiêu đề khối. Bảng này thắng tiêu đề.
- Mã trạng thái lấy theo frontmatter của vault (`hieu-luc`, `cho-duyet`, `da-xong`, `da-thay-the`). Riêng bảng này thêm `dang-do` cho khối làm dở và `hoan` cho khối hoãn.

| # | Khối (tiêu đề rút gọn) | Dòng bắt đầu | Trạng thái thực tế | Ghi chú và nguồn |
|---|---|---|---|---|
| 1 | Kế hoạch code v3.2 theo phương án C (thuần Cloudflare) | 1 | `hoan` từ 2026-12-05 (B4 đổi về A tới ra mắt v3.2; khối 15). Không chạy MC0 | Tiêu đề còn ghi "CHỜ DUYỆT". Đã chốt 05/12: giữ C, chạy spike trước; CF2, CF3, CF19; CF39 không miễn trừ (khối C §10 "Đã chốt"). Bước tiếp: MC0 và M0a (progress.md mục 05/12 "Chốt tiếp", dòng 312–321). Cổng G‑C ở khối C §7 |
| 2 | Kế hoạch code Frego v3.2 và hệ thống build | 1208 | `hieu-luc` cả UI lẫn backend (B4 = A, 2026-12-05). Phần sửa và bổ sung ở khối 15 | Khối C dòng 7: "thay phần backend… Phần UI của khối đó giữ nguyên". Quyết định B1, B3, B4, B11 đã chốt ở khối v3.2 §8 |
| 3 | Nối app v3.2 với quản trị và cổng doanh nghiệp (G01–G24) | 1781 | Canvas đã làm. Phần code `da-thay-the`: phần lớn G01–G24 đã gộp vào khối v3.2 (§3.1, §4; ánh xạ ở khối 15 mục 2) | Khối v3.2 §1 "Mục tiêu" liệt kê G01–G24. Khối C §6.1 ánh xạ lại, ví dụ M5-backend nêu G03, G05, G11, G14, G21. Canvas bản 1796467011-69a1 (progress.md mục 05/12 "Rà soát liên kết v3.2", dòng 231–278). Nguồn mã G: [ra-soat-v32-admin-dn.md](../ra-soat-v32-admin-dn.md) |
| 4 | Sửa lỗi ưu tiên sau đợt thử vai trò (27/11) | 1877 | `da-xong` | progress.md "Đã xong" → "Sửa lỗi ưu tiên sau đợt thử vai trò" (dòng 87). Ghi ở đó: chưa chạy `db:test` cho 3 migration mới |
| 5 | Popup quảng cáo nhà tài trợ sau khi chọn hãng ở So giá | 1945 | `da-xong` | progress.md "Đã xong" → "Popup quảng cáo nhà tài trợ" (dòng 72) |
| 6 | Gợi ý địa chỉ khi gõ + chọn điểm đến trên bản đồ | 2001 | `da-xong` | progress.md "Đã xong" → "Gợi ý địa chỉ khi gõ" (dòng 60). Goong chưa thử với key thật |
| 7 | Nền bản đồ như thongtincty + đường đi thật | 2035 | `da-xong` | progress.md "Đã xong" → "Nền Positron + đường đi thật" (dòng 52) |
| 8 | Bản đồ thật + quán tài trợ quanh điểm đến | 2066 | `da-xong` | progress.md "Đã xong" → "Bản đồ thật + quán tài trợ" (dòng 46). Chưa thử trên máy thật |
| 9 | Giới thiệu bạn bè (referral) | 2110 | `da-xong`, dù tiêu đề ghi "CHỜ DUYỆT" | progress.md "Đã xong" → "Bản 3.0 – phần máy chủ và web" (dòng 34): thưởng 200/100. Đã kiểm có `apps/mobile/src/app/gioi-thieu.tsx` và RPC `apply_referral_code` trong `supabase/migrations/20261127001200_v3_referral_cover_photo.sql` |
| 10 | Đưa UI v3 vào code (bản 3.0) — ĐÃ DUYỆT 27/11 | 2155 | `da-xong` | progress.md "Đã xong" → "Bản 3.0 – UI v3 vào code" (dòng 33) và "Bản 3.0.6" (dòng 27). Giao diện sẽ được dựng lại theo V32 (khối v3.2) |
| 11 | Khám phá: bản đồ, nơi yêu thích, bản đồ khám phá (bản 2) — ĐÃ DUYỆT 04/12 | 2187 | `dang-do` | Mục "Trả lời 4 câu (04/12/2026) — đang làm". Kiểm 2026-12-05: đã có `packages/core/src/hexgrid.ts`, `packages/core/src/services/explore.ts`, `supabase/migrations/20261204001400_explore.sql`, `expo-task-manager` trong `apps/mobile/package.json`. Chưa có route `(tabs)/kham-pha`. Phần còn lại xếp vào M8 của khối v3.2 §4. progress.md dòng 95 còn ghi "chưa code": đã cũ |
| 12 | Phụ lục chuyển động chi tiết cho v3.1 | 2249 | `da-thay-the` | Khối tự ghi là gộp vào khối UI v3.1. Khối v3.1 đã bị v3.2 thay, nên phụ lục cũng bị thay |
| 13 | UI v3.1 — lấy cảm hứng từ Bump | 2330 | `da-thay-the` bởi v3.2 | Khối v3.2 §1 nhắm 64 bảng V32 trên canvas "UI v3.2 · bản chốt để code". Vài quyết định trong khối này vẫn được khối v3.2 dẫn là đã chốt: `expo-haptics` (dòng 2335, 2550), giá "~7.000đ" (dòng 2594), không thêm Reanimated/gesture-handler (dòng 2551, chờ spike S3), mua Thiings trước phát hành (dòng 2333) |
| 14 | Thiết lập skill và vault Obsidian | 2665 | `da-xong` | progress.md mục "2026-12-05 · Thiết lập skill và vault Obsidian". Mốc "Để sau" (MC0, MC1a) chờ câu 9 của khối 15 |
| 15 | v3.2 trên Supabase (phương án A), hoãn khối C | 2674 | `cho-duyet` | Thay ý B4 ở khối v3.2 §8; đánh dấu khối 1 hoãn |
| 16 | Dựng toàn bộ front-end v3.2 trước | 3340 | `dang-lam` | Mục "Đã chốt (05/12/2026)": phạm vi QT 1–13, UI trên DEMO, nhánh `dong-bo-may`, push vẫn hỏi |
| 17 | Đợt 9: sửa lệch giao diện theo báo cáo so sánh v3.2 | 3369 | `dang-lam` | Nằm trong khối 16. Báo cáo `docs/research/so-sanh-giao-dien-v32-2026-12-06.md` |
| 18 | QT 14 · Quản lý địa điểm (bảng `pois`) | 3387 | `cho-duyet` | Trả lời phần trang `/quan-tri/dia-diem` của G14. 10 câu chờ chốt. Số dòng khối 16–18 đo 2026-12-06 |
| 19 | Chỉ đường trong app + avatar chạy theo tuyến (Khám phá, Đặt xe) | 3531 | `dang-lam` | 8 câu đã chốt 2026-12-06 (mục "Đã chốt" cuối khối); canvas 5k1–5k4 đã vẽ và sửa theo góp ý (đường vẽ cùng avatar, nút Google Maps, bỏ Xem lại); chờ duyệt bảng rồi mới code |

Số dòng trong cột "Ghi chú" đo ngày 2026-12-05.

## Quy ước

### Kế hoạch mới
- Kế hoạch mới **nối vào CUỐI** [plan.md](../plan.md). Không chèn lên đầu hay vào giữa. Quyết định của chủ sản phẩm ngày 2026-12-05 (trả lời câu 2 của [đề xuất](../research/de-xuat-skill-vault.md) §9).
- Lý do: chèn lên đầu hay vào giữa làm lệch mọi trích dẫn `plan.md:NNN` và `progress.md:NNN` đang có.
- Viết theo [mẫu kế hoạch](../templates/plan.md). Khi nối vào plan.md thì bỏ phần frontmatter của mẫu, vì frontmatter chỉ có tác dụng ở đầu file.
- Nối xong thì thêm một hàng vào bảng trên, ghi dòng bắt đầu và ngày đo.
- Trích nguồn theo khối và mục, ví dụ "plan.md khối C §4.4". Số dòng chỉ để tham khảo, luôn kèm ngày đo.

### Bảng độ lệch số dòng
Ít nhất ba khối đầu (khối C, khối v3.2, khối "Nối app v3.2") từng được **chèn lên đầu** file. Vì vậy các trích dẫn `plan.md:NNN` viết trước lúc chèn nay trỏ sai dòng. Cộng thêm số dưới đây để ra dòng hiện tại (đo 2026-12-05).

| Trích dẫn nằm ở | Số dòng tính theo bản | Cộng thêm | Ví dụ đã kiểm |
|---|---|---|---|
| plan.md khối C (dòng 1–1205; 3 chỗ: dòng 165, 391, 798) | Trước khi chèn khối C. Khi đó khối v3.2 ở dòng 1 (plan.md dòng 8 có ghi) | **+1207** = 1205 dòng khối C + dòng `---` (1206) + dòng trống (1207) | Dòng 798 trỏ `:215` → dòng 1422 "Tổng thô: M0a–M7 khoảng 14–16 tuần công". Dòng 391 trỏ `:160` → dòng 1367 "Trừ ví: chạy hai lần không trừ thêm…" |
| plan.md khối v3.2 (dòng 1208–1777; 18 chỗ, từ dòng 1225 tới 1740) | Trước khi chèn khối v3.2. Khi đó khối "Nối app v3.2" ở dòng 1 | **+1780** = 1207 + 573 dòng khối v3.2 (gồm dòng `---` 1779 và dòng trống 1780) | Dòng 1248 trỏ `:62` → dòng 1842 "G01: tính phí khi người dùng mở app hãng kèm mã". Dòng 1225 trỏ `:814` → dòng 2594 (giá "~7.000đ"). Dòng 1451 trỏ `:771` → dòng 2551 "Không thêm: Reanimated, gesture-handler…" |
| [ra-soat-v32-admin-dn.md](../ra-soat-v32-admin-dn.md) (3 chỗ: dòng 104, 142, 212) | Trước khi chèn khối "Nối app v3.2" | **+1876** | `:336` → dòng 2212 (script nhập pois). `:365` → dòng 2241 (bạn bè, "Không làm đợt này") |
| [so-sanh-db-cloudflare-supabase.md](../research/so-sanh-db-cloudflare-supabase.md) (10 dòng có trích dẫn) | Trước khi chèn khối C | **+1207** | `:137` → dòng 1344 "M0b". `:155` → dòng 1362 "M3" |
| [de-xuat-skill-vault.md](../research/de-xuat-skill-vault.md) | Bản hiện tại | 0 | `:937–940` → CF39 ở khối C §10 |
| plan.md từ dòng 1781 trở xuống | Không có trích dẫn `plan.md:NNN` (grep 2026-12-05) | — | — |

- Từ nay kế hoạch mới chỉ nối vào cuối, nên các độ lệch trên không đổi nữa.
- Chưa kiểm: hết mọi trích dẫn trong từng file. Mỗi dòng của bảng chỉ kiểm 2–3 ví dụ. Các file khác ngoài danh sách trên chưa rà.
