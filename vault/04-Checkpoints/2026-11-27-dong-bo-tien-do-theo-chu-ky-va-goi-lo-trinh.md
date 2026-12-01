# Checkpoint: Đồng bộ Tiến độ theo Chu kỳ (Tuần / Tháng / Năm) & Bảo toàn Lịch tập

- **Ngày**: 2026-11-27
- **Đặc tả liên kết**: `vault/02-Specs/dong-bo-tien-do-theo-chu-ky-va-goi-lo-trinh.md`

## Nguyên nhân gốc rễ đã xử lý

1. **Đổi gói lộ trình ở Lịch tập trước đó làm mất tiến độ đã tick**: `handleChangeDuration`, `handleToggleProblem`, `handleApplyPreset` trong `DemoShell.tsx` gọi `generateTimetable(...)` và thay thế toàn bộ `tasks` với `completed: false`.
2. **Nút `Theo Tuần` / `Theo Tháng` / `Theo Năm` không làm thay đổi số liệu KPI**: `buildDynamicProgressSummary` dùng chung tổng toàn bộ gói (`totalTasksCount`) và toàn bộ nhật ký hôm nay đều rơi đồng thời vào 7 / 30 / 365 ngày.

## Thay đổi đã triển khai

1. **Bảo toàn trạng thái lịch tập (`src/features/demo-shell/components/DemoShell.tsx`)**:
   - Bổ sung `mergeTimetableWithExisting` để khi chuyển đổi qua lại giữa `1 tuần`, `1 tháng`, `2 tháng` hoặc đổi nhóm vấn đề, tất cả bài trùng `id` vẫn giữ nguyên `completed`, `dayIndex`, `slot`, `durationMinutes` cùng các bài tự thêm.
   - Truyền trực tiếp `tasks={activeTasks}` xuống `ProgressView`.

2. **Tính đúng theo từng chu kỳ `Theo Tuần` / `Theo Tháng` / `Theo Năm` (`src/features/progress/services/progressCalculator.ts`, `src/features/progress/components/ProgressView.tsx`)**:
   - **`Theo Tuần`**: xét các bài trong Tuần 1 (`weekNumber === 1`), nên việc đổi gói sang `1 tháng` hay `2 tháng` không làm thay đổi chỉ số Tuần 1 một cách vô lý.
   - **`Theo Tháng`**: xét 4 tuần đầu với chuẩn mục tiêu tháng (`max(monthTasks.length, weekTarget * 4)`) và hệ số quy mô `0.65`.
   - **`Theo Năm`**: xét toàn bộ lộ trình với chuẩn mục tiêu năm (`max(tasks.length, weekTarget * 12)`) và hệ số quy mô `0.35`.
   - Badge trên thẻ `Duy trì lộ trình` hiển thị rõ mục tiêu theo từng chu kỳ (`Tuần 1`, `Tháng`, `Năm`).

## Kết quả xác minh

- `npx prettier --check`: **Pass**
- `npm run typecheck`: **Pass**
- `npm run lint`: **Pass**
- `npm run test` (`vitest run`): **9/9 file test, 64/64 test cases Pass**
- `npx vite build --outDir dist-verify`: **Pass** (`2.12s`)
