# Checkpoint: Tối ưu Tiến bộ, Lịch tuần, Góc Học Tập & Khảo sát dấu hiệu dạng từng bước

- **Ngày**: 2026-12-03
- **Spec**: [toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md](../02-Specs/toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md)
- **Plan**: [plan-toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md](../05-Plans/plan-toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md)

## Thay đổi chính

1. **Trang Tiến bộ (`ProgressView.tsx` & `src/styles/index.css`)**:
   - Bỏ nút `Quay lại Lịch học` và `Làm lại Demo từ đầu` ở cuối trang (đã có trong Cài đặt).
   - Tối ưu bố cục mobile: thanh lọc thời gian 3 ô đều nhau (`.progress-range-bar`), 3 thẻ KPI căn thẳng hàng baseline (`.progress-kpi-card--compact`), tiêu đề `Phân tích theo biểu hiện của con` + nút `Chọn lại biểu hiện` nằm trên cùng 1 hàng gọn, và thẻ `Nhật ký gần đây` tách rõ meta + nút `Sửa` + badge trạng thái.
2. **Trang Lịch tuần (`RoadmapView.tsx`)**:
   - Bỏ cụm nút cuối trang `Về Học liệu` và `Xem Tiến bộ của bé`.
3. **Trang Góc Học Tập (`SolutionsView.tsx` & `DemoShell.tsx`)**:
   - Bỏ nút `Về Hôm nay` trong thẻ `Bước tiếp theo: Lộ trình đồng hành cùng ...`.
   - Thêm prop `hasCompletedTrainingSurvey={observedSymptoms.length > 0}` để chỉ hiển thị khung `Lên lộ trình rèn luyện cùng con` khi chưa trả lời khảo sát dấu hiệu.
4. **Khảo sát dấu hiệu thiết lập lộ trình (`TrainingSetupWizard.tsx`)**:
   - Chuyển sang UI dạng từng bước đồng bộ với **Hoàn thiện hồ sơ**: thanh tiến độ `ProgressBar`, stepper 8 bước (`.training-stepper-bar`: 7 nhóm dấu hiệu + bước `Lộ trình`), hiển thị 1 nhóm mỗi màn hình với hiệu ứng chuyển bước mượt và nút `Xem lộ trình gợi ý`.

## Kiểm chứng

- `npm run lint`: PASS
- `npm run format:check`: PASS
- 6 bộ test Vitest (`TrainingSetupWizard.test.tsx`, `ChildPracticeSchedule.test.tsx`, `ProgressView.test.tsx`, `RoadmapView.test.tsx`, `SolutionsView.test.tsx`, `App.test.tsx`): PASS (36/36 tests)
- `npm run typecheck`: Không phát sinh lỗi mới trong các file vừa sửa; còn 3 lỗi có sẵn ở file ngoài phạm vi (`ChildProfileEditor.tsx`, `materialSuitability.ts`).
