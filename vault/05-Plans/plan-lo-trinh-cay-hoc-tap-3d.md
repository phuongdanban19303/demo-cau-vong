# Plan: Triển khai Trang Lộ Trình Cây Học Tập 3D (TDD)

> **Spec:** [[02-Specs/lo-trinh-cay-hoc-tap-3d]]
> **Ngày:** 2026-12-10

## Các bước triển khai

1. **Sinh tài sản hình ảnh nhân vật 3D clay pastel** (`src/assets/illustrations/learning-path/`):
   - 4 ảnh nhân vật mascot 3D clay dịu giác quan (kết nối, ngôn ngữ, cảm xúc, khám phá) đồng bộ bảng màu pastel Cầu Vồng.
2. **Mở rộng barrel export của `solutions`** (nếu cần):
   - Export `evaluateUnifiedLessonSuitability`, `computeUnifiedProgress`, `lessonMatchesAge`, `resolveChildStudyAge`, `StudyLessonPage`, `StudyIcon3D` từ `src/features/solutions/index.ts` để giữ đúng nguyên tắc feature isolation (không deep-import).
3. **TDD Service `learningPathBuilder`** (`src/features/learning-path/services/`):
   - Viết `learningPathBuilder.test.ts` trước (Red): test sắp xếp ưu tiên cụm theo hồ sơ bé, fallback khi chưa có hồ sơ, tạo nhánh đơn/đôi, xác định nút `current`, tính trạng thái cột mốc cụm.
   - Cài đặt `learningPathBuilder.ts` + `pathVisuals.data.ts` + `learningPath.types.ts` (Green).
4. **TDD UI Components** (`src/features/learning-path/components/`):
   - Viết `learningPath.test.tsx` (Red): render cây phân cụm, tối giản text, chạm nút mở Bottom Sheet, bấm "Học ngay" mở `StudyLessonPage`, bấm quay lại trở về cây, nút "Về bài đang học".
   - Cài đặt `PathNode3D.tsx`, `PathLessonSheet.tsx`, `LearningPathEntryCard.tsx`, `LearningPathPage.tsx`, `LearningPathPage.module.css` (Green).
5. **Tích hợp Phương án B vào `DemoShell`, `HomePage`, `SolutionsView`**:
   - Thêm `learning-path` vào `activeOverlay` của `DemoShell`, truyền `hideBottomNav={activeOverlay === 'learning-path'}`.
   - Thêm `LearningPathEntryCard` (thẻ nhân vật 3D nổi bật) lên `HomePage` và lối vào gọn trên tab `Góc Học Tập`.
6. **Verify & Checkpoint**:
   - Chạy `npm run verify` và ghi checkpoint tại `vault/04-Checkpoints/2026-12-10-lo-trinh-cay-hoc-tap-3d.md`.
