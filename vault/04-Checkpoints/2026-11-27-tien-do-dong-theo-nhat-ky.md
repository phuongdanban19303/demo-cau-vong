# Checkpoint: 2026-11-27 — Tiến độ tự điều chỉnh theo nhật ký, trò chơi và feedback bố mẹ

## 1. Đã hoàn thành

- Tạo đặc tả tại [tien-do-dong-theo-nhat-ky.md](../02-Specs/tien-do-dong-theo-nhat-ky.md).
- Tạo bộ tính toán động [progressCalculator.ts](../../src/features/progress/services/progressCalculator.ts):
  - `buildDynamicProgressSummary` tổng hợp trực tiếp 3 nguồn dữ liệu: tiến độ lịch tập (`completedTasksCount / totalTasksCount`), nhật ký thực hành và ghi chú feedback của bố mẹ (`activityLogs`), cùng số lượt trò chơi kiếm sao con làm đúng ở Góc của con (`starTransactions` `tx-kidgame-*`).
  - Loại bỏ các con số tĩnh cố định (`72% / +22% / -18%`): khi chưa có dữ liệu khởi đầu từ `0%`, khi có nhật ký/bài tập/trò chơi thì tự động cập nhật **Duy trì lộ trình**, **Tăng tương tác**, **Giảm Meltdown**, chuỗi điểm **Xu hướng cải thiện** (`T2..CN` / `Tuần 1..4` / `Q1..Q4`), biểu đồ **So sánh Trước vs. Sau lộ trình** và trích dẫn **Ghi nhận gần nhất** từ feedback bố mẹ theo từng nhóm vấn đề.
- Cập nhật [ProgressView.tsx](../../src/features/progress/components/ProgressView.tsx) và [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) để truyền đủ `starTransactions` và hiển thị nhãn `Theo dữ liệu thực tế` / `Chưa có nhật ký` cùng số lượt trò chơi con làm đúng.

## 2. Kết quả Verification

- `npx prettier --check` tất cả các tệp tạo/sửa: **PASS**.
- `npm run typecheck` (`tsc --noEmit`) & `npm run lint` (`eslint .`): **PASS**.
- `npm run test` (`vitest run`): **PASS** — **9 tệp test, 56/56 ca kiểm thử đạt** (gồm [ProgressView.test.tsx](../../src/features/progress/components/ProgressView.test.tsx)).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
