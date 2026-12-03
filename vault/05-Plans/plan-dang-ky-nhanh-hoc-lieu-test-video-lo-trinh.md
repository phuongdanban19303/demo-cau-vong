# Plan: Đăng ký nhanh 2 trường, Kho 14 Video & Bộ lọc Vấn đề, Bài test từng Video & Lên Lộ trình (TDD)

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-02
- **User Stories**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../06-User-Stories/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md)
- **Spec liên quan**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../02-Specs/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation `@/`, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

1. **Rút gọn Form đăng ký còn 2 trường (`Tên gọi của con`, `Năm sinh`) & bỏ khảo sát đầu vào**: Cho phép bỏ trống để xem thử nhanh; bấm `Vào app ngay` hoàn tất onboarding và vào thẳng tab `Học liệu` (`materials`).
2. **Mở toàn bộ 14 Video/Bài giảng + Bộ lọc theo vấn đề của trẻ trong `SolutionsView`**: Không ẩn dưới trạng thái rỗng từ Bước 1; thêm thanh lọc vấn đề đủ 5 nhóm (`Giao tiếp & Xã hội`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`) + ô tìm kiếm nhanh.
3. **Bài test 2 câu cho từng Video bài giảng (`14/14` video)**: Thêm bộ câu hỏi `MATERIAL_VIDEO_TESTS` phủ toàn bộ `LEARNING_MATERIALS`; xem hết video hoặc bấm `Đã xem xong — Làm bài test` sẽ mở bài test 2 câu, chấm điểm, giải thích đáp án và lưu `completedVideoIds`, `passedMaterialQuizIds` vào `FamilyState`.
4. **Lên lộ trình rèn luyện cùng con (`Học liệu` → `Lịch tập`)**: Nút `Lên lộ trình rèn luyện cùng con` tự sinh lịch tập từ các vấn đề đang lọc/quan tâm và video đã học/vượt qua test, chuyển sang tab `Lịch tập` để phụ huynh sửa hoặc bỏ bớt bài.
5. **Đồng bộ `HomePage`**: Cập nhật 4 chặng lộ trình trên Trang chủ khớp với luồng mới.

---

## 2. Danh sách File dự kiến thay đổi

| Module       | File                                                                                   | Mục đích                                                                                                                             |
| :----------- | :------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| `home`       | `src/features/home/data/homeRoadmap.data.ts`, `HomePage.test.tsx`                      | Cập nhật 4 bước lộ trình trên Trang chủ khớp luồng mới                                                                               |
| `assessment` | `src/features/assessment/components/AssessmentFlow.tsx`, `assessmentFlow.test.tsx`     | Giữ form 2 trường (`Tên gọi của con`, `Năm sinh`), bỏ khảo sát bước đầu, vào thẳng app                                               |
| `solutions`  | `src/features/solutions/types/solution.types.ts`, `data/solutions.data.ts`             | Định nghĩa `VideoQuizQuestion`, bộ `MATERIAL_VIDEO_TESTS` (2 câu × 14 video)                                                         |
| `solutions`  | `src/features/solutions/components/DemoVideoStage.tsx`                                 | Hỗ trợ callback `onComplete` khi video chạy hết timeline                                                                             |
| `solutions`  | `src/features/solutions/components/SolutionsView.tsx`, `SolutionsView.test.tsx`        | Mở toàn bộ 14 học liệu, bộ lọc 5 vấn đề + tìm kiếm, bài test 2 câu sau khi xem xong video, danh sách video đã học & nút lên lộ trình |
| `demo-shell` | `src/features/demo-shell/types/familyState.types.ts`, `services/familyStateStorage.ts` | Thêm `completedVideoIds`, `passedMaterialQuizIds` kèm runtime normalization tương thích ngược                                        |
| `demo-shell` | `src/features/demo-shell/components/DemoShell.tsx`, `familyStateStorage.test.ts`       | Hoàn tất đăng ký vào thẳng `materials`, nối callback test video & tự động tạo lịch tập khi bấm lên lộ trình                          |
| `styles`     | `src/styles/index.css`                                                                 | Style cho search bar học liệu, badge trạng thái video test, khối test 2 câu và thanh CTA lên lộ trình                                |
| Root tests   | `src/App.test.tsx`                                                                     | Cập nhật kịch bản E2E đăng ký 2 trường → học liệu 14 bài + lọc → test video 2 câu → lên lộ trình                                     |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**:
   - Cập nhật/bổ sung test trước:
     - `src/features/assessment/assessmentFlow.test.tsx`: kiểm chứng form chỉ còn `Tên gọi của con` + `Năm sinh`, bỏ trống vẫn vào app ngay, bỏ form khảo sát đầu vào, giữ IME gõ tiếng Việt.
     - `src/features/solutions/components/SolutionsView.test.tsx`: kiểm chứng hiện đủ 14 video mà không cần chọn nhóm Bước 1, lọc theo vấn đề & từ khóa, bắt buộc/mở khóa test 2 câu sau khi xem xong video (`Đã xem xong — Làm bài test`), chấm điểm 2/2 và gọi callback lên lộ trình.
     - `src/features/home/components/HomePage.test.tsx` & `src/App.test.tsx`: kiểm chứng luồng E2E từ Home → đăng ký 2 trường → thẳng `Học liệu` → học & vượt qua bài test video (lưu qua reload) → `Lên lộ trình rèn luyện` → sang `Lịch tập` có buổi tập tương ứng.
   - Chạy `npx vitest run ...` xác nhận Red.
2. **Pha Green**:
   - Cập nhật types & data (`solution.types.ts`, `solutions.data.ts`, `homeRoadmap.data.ts`, `familyState.types.ts`, `familyStateStorage.ts`).
   - Cập nhật UI components (`AssessmentFlow.tsx`, `DemoVideoStage.tsx`, `SolutionsView.tsx`, `DemoShell.tsx`, `index.css`).
   - Chạy lại toàn bộ các test vừa cập nhật + các test hiện hữu liên quan để xác nhận Green.
3. **Pha Refactor & `/test` (`/review`)**:
   - Rà soát không placeholder (`TODO`, `FIXME`, `console.log`, `: any`), kiểm tra ranh giới `@/features/<slice>`, chạy `npm run format`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` và `npx vitest run`, ghi checkpoint `/build`.
