# Checkpoint: 2026-12-02 — Lịch tập ngắn mỗi ngày (5–8 phút) đủ mọi dấu hiệu & Minh họa cải thiện Kén ăn

## 1. Đã hoàn thành

- **Đặc tả**: [lich-tap-ngan-moi-ngay-va-minh-hoa-ken-an.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/lich-tap-ngan-moi-ngay-va-minh-hoa-ken-an.md).
- **Cá nhân hóa nhãn giai đoạn tổng quát & nhịp luyện ngắn mỗi ngày (5–8 phút/buổi)**:
  - Cập nhật `getRoadmapStageForWeek` trong [roadmaps.data.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/data/roadmaps.data.ts) thành nhãn tổng quát cho mọi dấu hiệu của bé (không gắn cứng `Khay 80/20` hay `Food Chaining` lên toàn bộ lộ trình).
  - Nâng cấp `generatePersonalizedSchedule` xếp đủ **7/7 ngày/tuần** với **2 buổi ngắn 5–8 phút/ngày**: buổi ưu tiên xoay vòng mục tiêu ưu tiên và buổi thứ 2 phủ đều tất cả nhóm dấu hiệu phụ huynh đã chọn (`communication`, `repetitive`, `sensory`, `feeding-gi`, `emotion-sleep`); riêng các buổi `feeding-gi` vẫn tiến hóa rõ qua 3 giai đoạn (Tuần 1 `Khay 80/20` → Tuần 2–3 `Food Chaining` → Tuần 4 `Tư thế 90–90–90 & mở rộng đa dạng`).
  - Cập nhật `handleCompleteAssessment` trong [DemoShell.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/DemoShell.tsx) để ghép lịch tuần 1 phụ huynh vừa duyệt với kế hoạch ngắn mỗi ngày đa dấu hiệu cho toàn lộ trình; hiển thị badge `Luyện ngắn 5–8p/ngày` trong [RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx).
- **Minh họa chứng minh cải thiện 4 tuần cho dấu hiệu Kén ăn**:
  - Cập nhật `buildMultiWeekSampleData` trong [progressCalculator.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/services/progressCalculator.ts) và banner xem mẫu trong [ProgressView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.tsx) luôn minh họa cụ thể lộ trình cải thiện **dấu hiệu Kén ăn (luyện ngắn 5–8p/ngày)** từ Tuần 1 (`25%`) → Tuần 4 (`100%`, dấu hiệu né tránh giảm về 0), kèm nút `Quay lại tiến độ thật`.
- **Unit Test**: Bổ sung test trong [schedulePreview.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/schedulePreview.test.tsx) và [ProgressView.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`)
- Vitest 9 suite liên quan (`schedulePreview.test.tsx`, `RoadmapView.test.tsx`, `ProgressView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx`, `Modal.test.tsx`, `SolutionsView.test.tsx`, `feedingDemo.test.tsx`, `rewards.test.tsx`): **9/9 files passed, 80/80 tests passed**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)

## 3. Ghi chú vào Supermemory

- Lộ trình cá nhân hóa đã chuyển sang nhịp **luyện ngắn 5–8 phút/buổi, 7/7 ngày/tuần** phủ đủ mọi nhóm dấu hiệu của bé; riêng dấu hiệu Kén ăn vừa tiến hóa theo giai đoạn trong lịch, vừa có chế độ `Xem minh họa 4 tuần` chứng minh rõ kết quả cải thiện qua 4 tuần và nút `Quay lại tiến độ thật`.
