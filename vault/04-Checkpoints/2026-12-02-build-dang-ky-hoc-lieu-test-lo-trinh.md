# Checkpoint: 2026-12-02 — Hoàn tất `/build`, `/test` & `/review` Luồng Đăng ký 2 trường, Học liệu 14 Video, Test từng Video & Lên Lộ trình

- **User Stories**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../06-User-Stories/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md) (`Approved`)
- **Spec**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../02-Specs/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md) (`Implemented`)
- **Plan**: [plan-dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../05-Plans/plan-dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md) (`Implemented`)

---

## 1. Đã triển khai theo TDD

1. **Form đăng ký tối giản 2 trường & bỏ khảo sát đầu vào ([AssessmentFlow.tsx](../../src/features/assessment/components/AssessmentFlow.tsx))**:
   - Chỉ giữ 2 trường `Tên gọi của con` (`ImeInput`) và `Năm sinh` (đều cho phép bỏ trống để vào thử nhanh; chỉ kiểm tra khoảng `2010–2026` khi người dùng nhập năm sinh).
   - Loại bỏ `Tháng sinh`, `Người đồng hành chính`, `Khung giờ thuận tiện` và các bước khảo sát/chọn mục tiêu trước khi vào app; nút `Vào app ngay` đưa thẳng vào tab `Học liệu`.
2. **Kho 14 Video/Bài giảng & Bộ lọc theo vấn đề ([SolutionsView.tsx](../../src/features/solutions/components/SolutionsView.tsx))**:
   - Hiển thị sẵn toàn bộ `14/14` video/bài giảng thuộc `LEARNING_MATERIALS` ngay từ đầu không qua điều kiện Bước 1.
   - Thanh bộ lọc đủ 5 nhóm vấn đề của trẻ (`Giao tiếp & Xã hội`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`) kèm ô tìm kiếm từ khóa.
3. **Bài test 2 câu cho từng Video đã học ([solutions.data.ts](../../src/features/solutions/data/solutions.data.ts), [DemoVideoStage.tsx](../../src/features/solutions/components/DemoVideoStage.tsx), [LearningMaterialDetail.tsx](../../src/features/solutions/components/LearningMaterialDetail.tsx))**:
   - Phủ đủ `14/14` video trong `MATERIAL_VIDEO_TESTS` (2 câu trắc nghiệm + giải thích mỗi video).
   - Video chạy hết timeline hoặc người dùng bấm `Đã xem xong — Làm bài test` sẽ mở bài test 2 câu ngay trong modal; đạt `2/2` lưu bền vững vào `completedVideoIds` & `passedMaterialQuizIds` tại [familyStateStorage.ts](../../src/features/demo-shell/services/familyStateStorage.ts).
4. **Lên lộ trình rèn luyện & đồng bộ Trang chủ ([DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx), [homeRoadmap.data.ts](../../src/features/home/data/homeRoadmap.data.ts))**:
   - Nút `Lên lộ trình rèn luyện cùng con` tự sinh bài tập tương ứng vấn đề đang lọc & video đã học/test đạt rồi chuyển sang tab `Lịch tập`.
   - Đồng bộ 4 bước lộ trình trên `HomePage` (`1. Thông tin bé`, `2. Video bài giảng`, `3. Bài test ngắn`, `4. Lên lộ trình`).

---

## 2. Kết quả `/review` & `/test`

- **Rà soát code hygiene**:
  - `TODO|FIXME|console.log|: any|as any` trong `src/`: `0` vi phạm.
  - Deep cross-feature imports trong `src/features/`: `0` vi phạm.
- **Verification**:
  - `npm run format` / `npm run format:check`: PASS.
  - `npm run typecheck`: PASS.
  - `npm run lint`: PASS.
  - `npm run build`: PASS (`2310` modules).
  - `npx vitest run` (toàn repo): `31/36` file test PASS (`165/186` tests PASS), trong đó 8/8 file test mục tiêu & liên quan (`assessmentFlow.test.tsx`, `SolutionsView.test.tsx`, `HomePage.test.tsx`, `ParentMobileShell.test.tsx`, `FamilySchedule.test.tsx`, `familyStateStorage.test.ts`, `ProgressView.test.tsx`, `App.test.tsx`) đạt `50/50` PASS; `5` file test cũ từ nền `27caea8` lỗi sẵn trước khi triển khai vẫn giữ nguyên (`JournalState.test.tsx`, `FamilyPrivacy.test.tsx`, `nowNextFlow.test.tsx`, `demoShowcaseIntegration.test.tsx`, `needRequests.test.tsx`).
