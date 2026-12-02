# Checkpoint: 2026-12-02 — Tích hợp bài học kén ăn theo dấu hiệu và theo dõi theo tuần / giai đoạn

## 1. Đã hoàn thành

- **Đặc tả & Loại bỏ luồng demo kén ăn tách rời khỏi UI chính**:
  - Tạo đặc tả tại [tich-hop-ken-an-theo-dau-hieu-va-giai-doan.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/tich-hop-ken-an-theo-dau-hieu-va-giai-doan.md).
  - Gỡ CTA `Mở Luồng Demo Kén ăn (5 bước)` và state/modal `FeedingDemoFlow` khỏi [ParentTodayView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/ParentTodayView.tsx) và [DemoShell.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/DemoShell.tsx) (vẫn giữ [src/features/feeding-demo/](file:///e:/Trung/Code/demo-cau-vong/src/features/feeding-demo/index.ts) để đảm bảo unit test `feedingDemo.test.tsx` tiếp tục pass).
- **Cá nhân hóa Học liệu theo dấu hiệu cụ thể (`Học liệu`)**:
  - Cập nhật `sol-gi-2` (Khay 80/20 & Bát không cảm ơn), thêm `sol-gi-3` (Food Chaining & tư thế 90–90–90), và bổ sung `SOLUTION_QUIZ_CHECKS` trong [solutions.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/solutions/data/solutions.data.ts) và [recommendations.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/assessment/data/recommendations.data.ts).
  - Cập nhật [SolutionsView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/solutions/components/SolutionsView.tsx) nhận `observedSymptoms` và `childName`, ưu tiên sắp xếp học liệu khớp dấu hiệu lên đầu với badge `Khớp dấu hiệu:`, và hiển thị `Kiểm tra nhanh hiểu đúng (1 câu)` trong modal chi tiết học liệu.
- **Lộ trình phân giai đoạn theo tuần (`Lịch tập`)**:
  - Thêm `RoadmapStageInfo`, `getRoadmapStageForWeek(weekNumber)`, và phân hóa lịch thực hành `feeding-gi` qua các giai đoạn tuần trong [roadmaps.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/data/roadmaps.data.ts) và [index.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/index.ts).
  - Hiển thị banner giai đoạn (`Giai đoạn 1/2/3`) cho tuần đang chọn trong [RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx).
- **Theo dõi thay đổi qua các tuần và giai đoạn (`Tiến bộ`)**:
  - Bổ sung `WeeklyStageSummary` và `buildWeeklyStageProgression` trong [progressCalculator.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/services/progressCalculator.ts) và [index.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/index.ts).
  - Thêm section `Thay đổi qua các tuần và giai đoạn` và nút `Xem minh họa 4 tuần` (`handleSeedMultiWeekDemo` từ [DemoShell.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/DemoShell.tsx)) vào [ProgressView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.tsx), cùng CSS hỗ trợ tại [index.css](file:///e:/Trung/Code/demo-cau-vong/src/styles/index.css).

## 2. Kết quả Verification

Chạy sau khi hoàn tất toàn bộ chỉnh sửa:

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npx vitest run src/features/solutions/components/SolutionsView.test.tsx src/features/roadmap/components/RoadmapView.test.tsx src/features/progress/components/ProgressView.test.tsx src/features/feeding-demo/feedingDemo.test.tsx src/App.test.tsx src/components/ui/Modal.test.tsx src/features/rewards/rewards.test.tsx`: PASS — **7/7 test files, 72/72 tests**:
  - `Modal.test.tsx`: 1/1 passed
  - `SolutionsView.test.tsx`: 6/6 passed
  - `ProgressView.test.tsx`: 8/8 passed
  - `feedingDemo.test.tsx`: 5/5 passed
  - `rewards.test.tsx`: 19/19 passed
  - `RoadmapView.test.tsx`: 13/13 passed
  - `App.test.tsx`: 20/20 passed
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`, built in `3.24s`)

## 3. Ghi chú vào Supermemory

- Đã chuyển luồng Demo Kén ăn từ flow 5 bước độc lập thành trải nghiệm tích hợp xuyên suốt vào `Học liệu` (khớp theo `observedSymptoms` + quiz 1 câu), `Lịch tập` (chia 3 giai đoạn theo tuần), và `Tiến bộ` (so sánh tuần/giai đoạn + seed minh họa 4 tuần).
