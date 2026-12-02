# Checkpoint: 2026-12-02 — Bottom-Sheet Modal kéo xuống để đóng khi Đánh giá

## 1. Đã hoàn thành

- Tạo đặc tả [bottom-sheet-danh-gia.md](../02-Specs/bottom-sheet-danh-gia.md).
- Nâng cấp [Modal.tsx](../../src/components/ui/Modal.tsx) & [index.css](../../src/styles/index.css) hỗ trợ `variant="sheet"`:
  - Trượt từ cạnh dưới màn hình lên (`.ui-modal-backdrop--sheet`, `.ui-modal--sheet`, `@keyframes ui-sheet-slide-up`).
  - Hỗ trợ kéo xuống (`pointer`/`mouse`/`touch`) từ thanh nắm (`.ui-modal-sheet-handle-bar`) hoặc header modal: kéo xuống `>= 80px` tự đóng, kéo `< 80px` đàn hồi lại; chạm nền mờ ngoài sheet cũng đóng.
- Áp dụng Bottom-Sheet cho tất cả điểm mở Đánh giá:
  - [ParentTodayView.tsx](../../src/features/demo-shell/components/ParentTodayView.tsx) (`Bài hôm nay` → `Đánh giá buổi tập` / `Sửa đánh giá`).
  - [RoadmapView.tsx](../../src/features/roadmap/components/RoadmapView.tsx) (`Theo ngày` → `Đánh giá buổi tập` / `Sửa đánh giá` và modal chi tiết bài tập).
  - [ProgressView.tsx](../../src/features/progress/components/ProgressView.tsx) (`Sửa ghi nhận`).
  - [FeedingStep4Roadmap.tsx](../../src/features/feeding-demo/components/FeedingStep4Roadmap.tsx) (`Đánh giá sau bữa ăn`).
- Tối ưu form đánh giá [TaskEvaluationPanel.tsx](../../src/features/roadmap/components/TaskEvaluationPanel.tsx) & [SessionReviewForm.tsx](../../src/features/activities/components/SessionReviewForm.tsx):
  - Thêm `embedded` bỏ tiêu đề lặp và viền trên thừa khi nằm trong bottom-sheet, dùng `ImeInput` cho ô ghi chú, và thu gọn 4 ô đếm `− / 0 / +` cân đối trên mobile.
- Bổ sung test TDD trong [Modal.test.tsx](../../src/components/ui/Modal.test.tsx) và [RoadmapView.test.tsx](../../src/features/roadmap/components/RoadmapView.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- Prettier trên toàn bộ tệp đã sửa/tạo: PASS (`exit 0`)
- `npx vitest run src/components/ui/Modal.test.tsx src/features/roadmap/components/RoadmapView.test.tsx src/features/progress/components/ProgressView.test.tsx src/features/feeding-demo/feedingDemo.test.tsx src/features/activities/components/ActivitySession.test.tsx src/App.test.tsx`: **6/6 file PASS (62/62 tests)**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)
