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

Chưa có mục. (Mục đầu tiên thêm ngay dưới dòng này; khi thêm thì xóa dòng "Chưa có mục" này.)
