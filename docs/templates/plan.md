---
type: plan
status: cho-duyet
---

<!--
Mẫu kế hoạch. Kế hoạch mới NỐI VÀO CUỐI docs/plan.md (quyết định 2026-12-05), không chèn đầu hay giữa.
Khi nối vào plan.md: bỏ khối frontmatter ở trên, giữ từ dòng tiêu đề trở xuống.
Nối xong: thêm một hàng vào docs/plans/README.md (dòng bắt đầu, ngày đo).
Ngày trong tài liệu ghi yyyy-mm-dd. Câu ngắn, tiếng Việt có dấu.
-->

# Kế hoạch: <tên ngắn> — CHỜ DUYỆT (yyyy-mm-dd)

## Mục tiêu
- <Làm xong thì người dùng / chủ sản phẩm thấy gì.>

## Giả định
- <Điều đang tin là đúng nhưng chưa kiểm. Ghi "chưa kiểm" nếu không kiểm được.>

## Câu cần chủ sản phẩm chốt
1. <Câu hỏi> — (a) … / (b) … **Khuyến nghị:** …

## Phạm vi
**Gồm**
- …

**Để sau**
- …

## Các bước
Mỗi bước có bước kiểm tra riêng.

| # | Bước | Kiểm tra |
|---|---|---|
| 1 | … | <lệnh test, typecheck, ảnh so với canvas…> |
| 2 | … | … |

## Rủi ro
| Rủi ro | Cách giảm |
|---|---|
| … | … |

## Tiêu chí xong
- Chạy `test`, `typecheck`, `lint` và báo kết quả.
- Có đụng SQL (khi CF39 còn hiệu lực): `db:test` xanh trên CI.
- …

## Liên quan
- Nguồn ghi theo khối và mục, ví dụ "plan.md khối C §4.4". Số dòng chỉ tham khảo, kèm ngày đo.
- Quyết định liên quan: mã trong `docs/decisions/README.md`.
