---
type: spike
status: nhap
---

<!--
Mẫu báo cáo spike MC0 (S‑C1…S‑C6, plan.md khối C §7).
Lưu ở docs/research/spike-sc<số>-<chu-de>.md.
Mã nguồn spike đặt NGOÀI repo (ví dụ G:/Dev/frego-spikes/sc<số>-…), không lọt vào pnpm-workspace.yaml.
Cài thư viện chỉ trong thư mục spike (CF2).
-->

# Spike S‑C<số>: <chủ đề> (yyyy-mm-dd)

## Câu hỏi
- <Spike này trả lời câu gì.>
- **Đạt khi:** <ngưỡng, chép từ plan.md khối C §7.>

## Tài nguyên
- Chỉ dùng tài nguyên tên `frego-spike-*` (D1, Worker, R2…). Không đụng staging hay production.

| Loại | Tên | Vùng / gợi ý vị trí | Tạo lúc |
|---|---|---|---|
| D1 | `frego-spike-…` | … | yyyy-mm-dd hh:mm |

- Thư mục mã spike: <đường dẫn ngoài repo>.

## Cách đo
- Mạng và máy: <4G Viettel/Vina/Mobi, wifi FPT/VNPT, máy nào>.
- Số lượt: <ví dụ 200 đọc + 200 ghi>.
- Đo riêng từng đoạn: <ví dụ điện thoại → Worker; Worker → D1>.
- Lệnh đã chạy: <ghi lại nguyên văn>.

## Số đo
| Phép đo | Số lượt | p50 | p95 | Ghi chú |
|---|---|---|---|---|
| … | … | … ms | … ms | … |

## Kết luận
- **Đạt / Không đạt:** <chọn một, so với ngưỡng ở mục Câu hỏi.>
- **Đường lùi (nếu không đạt):** <theo plan.md khối C §7, cột "Không đạt thì lùi".>
- Ảnh hưởng tới cổng G‑C: <…>

## Nguồn
- <URL tài liệu đã đọc, kèm ngày truy cập yyyy-mm-dd.>

## Chưa kiểm
- <Điều chưa xác minh được, ghi "chưa kiểm". Không có thì ghi "không".>

## Dọn dẹp
- Xóa tài nguyên `frego-spike-*` **phải hỏi chủ sản phẩm trước**. Chưa được đồng ý thì để nguyên.
- Danh sách tài nguyên còn lại: <…>
- Trạng thái dọn: <chưa hỏi / đã hỏi, chờ trả lời / đã xóa ngày yyyy-mm-dd>.
