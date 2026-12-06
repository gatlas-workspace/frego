---
type: note
status: hieu-luc
---

# Frego · trang mục lục tài liệu

Vault Obsidian của dự án là chính thư mục `docs/`. Trong Obsidian chọn "Open folder as vault" rồi trỏ tới `G:/Dev/Frego/docs`. Agent đọc file này qua đường dẫn bình thường.

## Đọc đầu tiên
- [progress.md](progress.md): mục cuối cùng là trạng thái mới nhất, gồm bước tiếp theo của từng luồng.
- [Known Issues](journal/known-issues/README.md): các bẫy đã biết, chia theo vùng.
- [CLAUDE.md](../CLAUDE.md): quy tắc làm việc, bảng "đụng vùng nào thì đọc gì".

## Sản phẩm và thiết kế
- [spec.md](spec.md): đặc tả sản phẩm.
- [design/v32/README.md](design/v32/README.md): tài liệu thiết kế v3.2 (v32.css, RECIPE32, đặc tả luồng). Bản gốc là canvas "UI v3.2 · bản chốt để code".
- [huong-dan-review.md](huong-dan-review.md), [ra-soat-v32-admin-dn.md](ra-soat-v32-admin-dn.md): rà soát v3.2 với cổng doanh nghiệp và quản trị (G01–G24).

## Kế hoạch
- [plan.md](plan.md): mọi kế hoạch nằm trong một file. Kế hoạch mới nối vào **cuối** file.
- [plans/README.md](plans/README.md): mục lục các khối, khối nào đang hiệu lực, cách quy đổi số dòng cũ.
- Hiện hành:
  - Khối C (thuần Cloudflare, đầu plan.md): HOÃN từ 2026-12-05, không chạy MC0. Xét lại sau ra mắt v3.2 (khối cuối plan.md mục 1).
  - Khối v3.2: hiệu lực cả UI lẫn backend Supabase. Khối cuối plan.md (v3.2 trên Supabase) thắng nếu lệch.

## Quyết định, checklist, nghiên cứu
- [decisions/README.md](decisions/README.md): quyết định có file và quyết định đã chốt trong plan.md.
- [checklists/README.md](checklists/README.md): [lệnh tin cậy](checklists/lenh-tin-cay.md).
- Nghiên cứu và báo cáo spike ở `research/`:
  - [so-sanh-db-cloudflare-supabase.md](research/so-sanh-db-cloudflare-supabase.md)
  - [de-xuat-skill-vault.md](research/de-xuat-skill-vault.md)
  - [tim-duong.md](research/tim-duong.md)

## Sổ ghi chép
- [journal/gotcha-log.md](journal/gotcha-log.md): ghi ngay lỗi khó đoán, tối đa 30 mục.
- [journal/gotcha-luu-tru/README.md](journal/gotcha-luu-tru/README.md): mục đã promote hoặc đã cũ, dời nguyên văn.
- Known Issues theo vùng: [tiền và quyền](journal/known-issues/tien-quyen.md) · [Cloudflare](journal/known-issues/cloudflare.md) · [giao diện](journal/known-issues/giao-dien.md) · [chung](journal/known-issues/chung.md).

## Mẫu ghi chú (`templates/`)
- [plan.md](templates/plan.md) · [decision.md](templates/decision.md) · [spike.md](templates/spike.md)

## Quy ước vault
- Link Markdown tương đối `[tên](duong/dan.md)`, không wikilink. Trích nguồn bằng đường dẫn trong backtick, theo khối và mục.
- Tên file kebab-case không dấu, nội dung tiếng Việt có dấu.
- Frontmatter bắt buộc `type` (plan, decision, spike, known-issue, note) và `status` (nhap, cho-duyet, hieu-luc, da-xong, da-thay-the).
- Ngày trong tài liệu mới dùng dạng `yyyy-mm-dd`. Giao diện app vẫn dùng dd/mm/yyyy.
- Không chèn dòng vào đầu hay giữa plan.md và progress.md, vì nhiều nơi trích theo số dòng.
- Gotcha Log: tối đa 30 mục; quá thì dời nguyên văn sang `journal/gotcha-luu-tru/`, không xóa. Mỗi file Known Issues tối đa 200 dòng.
- Cấu hình Obsidian commit được: `.obsidian/app.json`, `core-plugins.json`, `templates.json`. Không cài plugin cộng đồng. Đã tắt tự sửa link khi đổi tên file.
