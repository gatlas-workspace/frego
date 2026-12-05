---
type: note
status: hieu-luc
---

# Known Issues (sổ bẫy đã xác nhận)

Bẫy đã xác nhận, có cách phòng ngừa. Đụng vùng nào thì chỉ đọc file của vùng đó, không đọc cả sổ.

| File | Vùng | Đọc khi đụng |
|---|---|---|
| [tien-quyen.md](tien-quyen.md) | Lệnh tin cậy, POLICY, vai trò, phí | `packages/core/src/commands`, `packages/core/src/db/memory.ts`, RPC SQL, `admin-ops.ts`, quyền |
| [cloudflare.md](cloudflare.md) | D1, Workers, R2, wrangler, deploy | `apps/web/wrangler.jsonc`, `apps/api` (dự kiến), spike MC0, mọi lệnh deploy |
| [giao-dien.md](giao-dien.md) | Mobile, web trong Zalo/Facebook, định dạng, tiếp cận | `apps/mobile`, `apps/web`, `packages/core/src/format.ts` |
| [chung.md](chung.md) | Máy dev, git, tài liệu | Lệnh `pnpm`, `db:test`, sửa `docs/plan.md` hoặc `docs/progress.md` |

## Quy tắc

- Mỗi file vùng **tối đa 200 dòng**. Vượt thì tách thêm file vùng, cập nhật bảng trên. Không xóa mục.
- Mục mới thêm vào **cuối** file vùng.
- Mục hết hiệu lực: không xóa, thêm dòng `Trạng thái: đã hết hiệu lực (yyyy-mm-dd, lý do)` ngay dưới tiêu đề.
- Ghi nguồn theo khối và mục, ví dụ "plan.md khối C §4.4". Số dòng chỉ để tham khảo, phải kèm ngày đo.
- Chỗ chưa kiểm được trong repo thì ghi rõ "chưa kiểm".
- Ngày trong sổ viết dạng ISO `yyyy-mm-dd`.

## Khuôn ghi một mục

```markdown
### <Tiêu đề> (yyyy-mm-dd)
- Triệu chứng: <thấy gì>
- Nguyên nhân: <vì sao>
- Fix: <đã sửa thế nào, hoặc "chưa sửa">
- Phòng ngừa: <lần sau làm gì để không vấp>
- Nguồn: <file + khối + mục; số dòng kèm ngày đo; hoặc "chưa kiểm">
```

## Cách promote từ Gotcha Log

1. Chọn mục trong [gotcha-log.md](../gotcha-log.md) đã rõ nguyên nhân và có cách phòng ngừa, hoặc đã gặp lại lần thứ hai.
2. Kiểm lại trong repo. Viết lại theo khuôn trên, thêm vào cuối file vùng phù hợp.
3. Ở mục gốc trong Gotcha Log, đổi `promoted: chưa` thành `promoted: <file vùng>.md, yyyy-mm-dd`.
4. Dời nguyên văn mục gốc sang `../gotcha-luu-tru/<yyyy-mm>.md` (xem [lưu trữ](../gotcha-luu-tru/README.md)).
5. Việc này làm ở cuối phiên.

## Nguồn của sổ

- Cấu trúc theo đề xuất [de-xuat-skill-vault.md](../../research/de-xuat-skill-vault.md) §4.2, §4.5, đã duyệt 2026-12-05.
- 8 mục seed theo đề xuất §4.2; mỗi mục đã kiểm lại trong repo ngày 2026-12-05.
