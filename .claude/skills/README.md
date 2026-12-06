# Skill thiết kế dùng trong dự án

Thêm ngày 05/12/2026, lấy từ bài "5 Skills giúp Claude thiết kế đẹp như designer" (TikTok @marketingthucchien). Claude Code tự nạp các skill trong thư mục này khi mở dự án Frego.

| Skill | Dùng khi | Nguồn (commit) | Giấy phép |
|---|---|---|---|
| `ui-ux-pro-max` | Chọn hệ thiết kế, font, màu; rà UX, tiếp cận; checklist trước khi giao UI app | github.com/nextlevelbuilder/ui-ux-pro-max-skill (6bebbb9), thư mục `.claude/skills/ui-ux-pro-max`, bỏ thư mục `scripts/tests` | MIT |
| `frontend-design` | Tránh giao diện "na ná AI", chọn hướng thị giác riêng cho Frego | github.com/anthropics/skills (c82f95b), `skills/frontend-design` | Apache-2.0 |
| `emil-design-eng` | Độ hoàn thiện thành phần, chi tiết nhỏ, quyết định chuyển động | github.com/emilkowalski/skill (f2a50de) | MIT |
| `animate-expo` | Chuyển động trong app Expo/React Native (Reanimated) | như trên | MIT |
| `animate` | Chuyển động cho web (landing, cổng doanh nghiệp, quản trị) | như trên | MIT |
| `app-store-screenshots` | Làm bộ ảnh giới thiệu app cho App Store, Google Play khi ra mắt | github.com/ParthJadhav/app-store-screenshots (e889033) | MIT |

## Skill quy trình và Cloudflare (thêm 2026-12-05)

Theo đề xuất `docs/research/de-xuat-skill-vault.md`, chủ sản phẩm duyệt 2026-12-05. Trần 13 skill dự án tới hết MC1a; hiện có 11.

| Skill | Dùng khi | Nguồn (commit) | Giấy phép |
|---|---|---|---|
| `spike-report` | Chạy và ghi báo cáo 6 spike MC0 (S‑C1…S‑C6) | Frego tự viết | — |
| `session-handoff` | Cuối phiên, cuối giai đoạn: nối bàn giao vào cuối `docs/progress.md`, dọn Gotcha Log | Frego tự viết, mượn khuôn Session Handoff của thongtincty | — |
| `v32-man-hinh` | Dựng hoặc sửa màn app/web theo bảng V32 | Frego tự viết, mượn ý `review-ui` của thongtincty | — |
| `wrangler` | Lệnh Wrangler, binding, D1, R2, deploy | github.com/cloudflare/skills (47dfc2c), chỉ `SKILL.md` + `references/`, không lấy file MCP | Apache-2.0, xem `VENDOR-cloudflare-skills-NOTICE.md` |
| `workers-best-practices` | Viết hoặc rà Worker | như trên | Apache-2.0 |

**Khi skill vendor khác quyết định của Frego thì quyết định Frego thắng.** Chi tiết ở NOTICE. Đáng nhớ:
- `wrangler` mô tả "dự án mới dùng `cf` CLI": Frego vẫn dùng Wrangler cho cả `apps/web` (đã có `wrangler.jsonc`) lẫn `apps/api` sau này, theo khối C.
- `workers-best-practices` khuyên Zod, Queues/Workflows, RPC `WorkerEntrypoint`: Frego chưa dùng (CF13, CF32, gọi bằng `fetch` theo khối C §2.2).
- Không dùng MCP Cloudflare. Mọi lệnh `--remote`, `deploy`, `secret` hỏi chủ sản phẩm trước.

## Chưa cài: gstack (`/plan-design-review`)
gstack (github.com/garrytan/gstack) phải chạy `./setup`: tự cài bun, build trình duyệt riêng, có telemetry. Vì vậy chưa cài vào dự án. Lần rà v3.1 ngày 05/12/2026 chỉ dùng thang chấm 0–10 trong `plan-design-review/SKILL.md` làm tiêu chí, không chạy lệnh nào của gstack. Muốn cài đầy đủ thì phải hỏi chủ dự án trước.

## Lưu ý
- Kết quả tra cứu của `ui-ux-pro-max` chỉ là gợi ý. CLAUDE.md luôn thắng, gồm: font app Be Vietnam Pro, web Inter, màu chỉ lấy từ token, tương phản 4.5:1, vùng chạm 44px.
- Không dùng `--persist` hay `--force` của `ui-ux-pro-max` khi chưa hỏi, vì chúng ghi file `design-system/` vào dự án.
