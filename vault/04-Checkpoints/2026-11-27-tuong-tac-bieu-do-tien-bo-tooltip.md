# Checkpoint: Tooltip tương tác khi di chuột trên biểu đồ Tiến bộ

- **Ngày**: 2026-11-27
- **Đặc tả liên kết**: `vault/02-Specs/tuong-tac-bieu-do-tien-bo-tooltip.md`

## Thay đổi đã triển khai

1. **Bổ sung dữ liệu chi tiết theo điểm mốc & nhóm vấn đề** (`src/features/progress/types/progress.types.ts`, `src/features/progress/services/progressCalculator.ts`):
   - `TrendPoint` ghi nhận thêm `logsCount`, `gameWinsCount`, `tasksCount` cho từng mốc thời gian (`T2..CN`, `Tuần 1..4`, `Q1..Q4`).
   - `DomainProgressPoint` ghi nhận thêm `logsCount`, `gameWinsCount` cho từng nhóm vấn đề.

2. **Tooltip tương tác khi di chuột / focus / chạm trên 2 biểu đồ** (`src/features/progress/components/ProgressTrendChart.tsx`, `src/features/progress/components/BeforeAfterChart.tsx`, `src/styles/index.css`):
   - **Biểu đồ Xu hướng cải thiện**: di chuột vào từng mốc hiện đường gióng dọc, làm nổi bật 2 điểm dữ liệu và bật tooltip (`role="tooltip"`) hiển thị điểm `Tương tác & Tự chủ`, `Căng thẳng / Meltdown`, chênh lệch so với mốc trước và số buổi nhật ký / lượt trò chơi / lịch tập đóng góp tại mốc đó.
   - **Biểu đồ So sánh Trước vs. Sau lộ trình**: di chuột vào từng hàng nhóm vấn đề sẽ tô nền highlight và bật tooltip hiển thị điểm `Trước lộ trình`, `Sau lộ trình` (`+X điểm`), số lượng đóng góp và nhận xét chi tiết.

## Kết quả xác minh

- `npx prettier --check`: **Pass**
- `npm run typecheck`: **Pass**
- `npm run lint`: **Pass**
- `npm run test` (`vitest run`): **9/9 file test, 62/62 test cases Pass**
- `npx vite build --outDir dist-verify`: **Pass** (`2.25s`)
