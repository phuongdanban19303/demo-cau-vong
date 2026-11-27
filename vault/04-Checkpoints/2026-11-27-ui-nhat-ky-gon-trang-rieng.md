# Checkpoint: 2026-11-27 — Sửa UI Nhật ký gọn hơn, mở Trang Nhật ký riêng & hiển thị rõ Chưa thực hiện

## 1. Đã hoàn thành

- Tạo đặc tả tại [ui-nhat-ky-gon-trang-rieng.md](../02-Specs/ui-nhat-ky-gon-trang-rieng.md).
- Sửa lỗi mất nhãn **Chưa thực hiện** trong [index.css](../../src/styles/index.css):
  - Trước đây `.ui-badge--neutral` dùng cùng nền `var(--bg-subtle)` với `.activity-log-item` nên badge `Chưa thực hiện` chìm vào nền. Đã cập nhật `.ui-badge--neutral` (`#e2e8f0`, chữ `#334155`, viền `1px solid #cbd5e1`) và nút lọc `.activity-log-filter-btn--neutral` để nổi bật rõ ràng trên mọi nền.
- Thiết kế lại phần Nhật ký gọn hơn & tách sang trang riêng:
  - Tạo [logFormatting.ts](../../src/features/progress/services/logFormatting.ts) và [ActivityLogList.tsx](../../src/features/progress/components/ActivityLogList.tsx) dùng chung cho bản xem gọn và trang đầy đủ, kèm thanh lọc bấm trực tiếp **Tất cả / Con tự làm / Có gợi ý / Chưa thực hiện**.
  - Trong [ProgressView.tsx](../../src/features/progress/components/ProgressView.tsx), chỉ hiển thị tối đa **3 buổi gần nhất** ở chế độ dòng gọn (vẫn giữ nhãn chi tiết các bước nếu có) cùng nút **Xem trang Nhật ký (N buổi)**.
  - Tạo trang riêng [ActivityJournalView.tsx](../../src/features/progress/components/ActivityJournalView.tsx) (`step = 6` trong [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx)) với nút **Quay lại Tiến bộ**, bộ lọc mức hỗ trợ và phân trang (6 buổi/trang).

## 2. Kết quả Verification

- `npx prettier --check` tất cả tệp tạo/sửa: **PASS**.
- `npm run typecheck` (`tsc --noEmit`) & `npm run lint` (`eslint .` — 0 lỗi, 0 cảnh báo): **PASS**.
- `npm run test` (`vitest run`): **PASS** — **9 tệp test, 59/59 ca kiểm thử đạt** (gồm [ProgressView.test.tsx](../../src/features/progress/components/ProgressView.test.tsx) và [App.test.tsx](../../src/App.test.tsx)).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
