# Plan: Tối ưu Tiến bộ, Lịch tuần, Góc Học Tập & Khảo sát dấu hiệu dạng từng bước

- **Spec**: [toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md](../02-Specs/toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md)
- **User Story**: [toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md](../06-User-Stories/toi-uu-tien-bo-goc-hoc-tap-va-khao-sat-buoc.md)
- **Ngày tạo**: 2026-12-03

## Các bước triển khai (TDD)

1. **Red — Cập nhật & bổ sung test**:
   - `ProgressView.test.tsx`: khẳng định không còn `Làm lại Demo từ đầu` và `Quay lại Lịch học`/`Quay lại Lịch tập`.
   - `RoadmapView.test.tsx`: khẳng định không còn `Về Học liệu` và `Xem Tiến bộ của bé`.
   - `SolutionsView.test.tsx`: khẳng định không còn `Về Hôm nay` và kiểm tra ẩn/hiện `Lên lộ trình rèn luyện cùng con` theo `hasCompletedTrainingSurvey`.
   - `TrainingSetupWizard.test.tsx` & `App.test.tsx`: kiểm tra stepper từng bước (chọn triệu chứng ở các nhóm rồi chuyển sang bước `Lộ trình` áp dụng lộ trình).
2. **Green — Cập nhật UI & Logic**:
   - `ProgressView.tsx` & `src/styles/index.css`: bỏ footer 2 nút, tối ưu layout mobile cho KPI, 3 mức, biểu hiện và nhật ký.
   - `RoadmapView.tsx`: bỏ footer 2 nút (`Về Học liệu`, `Xem Tiến bộ của bé`).
   - `SolutionsView.tsx` & `DemoShell.tsx`: bỏ `Về Hôm nay`, thêm `hasCompletedTrainingSurvey={observedSymptoms.length > 0}` để ẩn CTA lên lộ trình khi đã trả lời dấu hiệu.
   - `TrainingSetupWizard.tsx` & `src/styles/index.css`: dựng lại dạng wizard từng bước giống `ChildProfileEditor` (tiến độ, stepper 8 bước, 1 nhóm/màn hình, điều hướng `Bước trước` / `Tiếp theo`).
3. **Verify & Checkpoint**:
   - Chạy Prettier, `npm run lint`, `npm run format:check`, kiểm tra TypeScript trên file sửa và chạy toàn bộ Vitest liên quan.
   - Ghi checkpoint vào `vault/04-Checkpoints/`.
