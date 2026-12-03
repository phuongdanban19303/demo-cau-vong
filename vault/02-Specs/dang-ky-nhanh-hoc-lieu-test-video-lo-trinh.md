# Spec: Đăng ký nhanh Tên & Năm sinh, Kho Video mở rộng, Bài test từng Video & Lên Lộ trình

- **Trạng thái**: Implemented (typecheck, lint, format:check, build PASS; 31/36 test files PASS)
- **Ngày tạo**: 2026-12-02
- **User Stories liên quan**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../06-User-Stories/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md) (`US-01` → `US-04`)
- **Quy chuẩn áp dụng**: [AGENTS.md](../../AGENTS.md) (Rules 1–5)

---

## 1. Mục tiêu & Ngữ cảnh

Luồng onboarding cũ hiện buộc phụ huynh điền nhiều thông tin cá nhân (`Tháng sinh`, `Người đồng hành chính`, `Khung giờ thuận tiện`) rồi trải qua nhiều bước khảo sát (`Đánh giá quan sát`, `Kết quả mục tiêu`, `Xem trước lịch`) mới được vào giao diện chính. Ngoài ra, màn `Học liệu` hiện ẩn danh sách nếu chưa chọn vấn đề ở Bước 1, và mới chỉ có bài test nhanh cho 3/14 video (`sol-gi-1..3`).

Nâng cấp này tái cấu trúc luồng theo đúng hành trình mới:

1. **Đăng ký siêu gọn (2 trường) & bỏ form khảo sát**: Chỉ cần `Tên gọi của con` + `Năm sinh` (cho phép bỏ trống để vào xem thử nhanh) → bấm vào thẳng ứng dụng tại tab `Học liệu`.
2. **Kho Video & Bài giảng hiện toàn bộ + Lọc theo vấn đề của trẻ**: Hiển thị đủ tất cả video/bài giảng ngay khi vào app, đi kèm bộ lọc rõ ràng theo 5 nhóm vấn đề của trẻ và ô tìm kiếm nhanh.
3. **Bài test riêng sau khi học từng video**: Mở rộng bài test (2 câu/video) cho toàn bộ 14 video; sau khi học/xem xong 1 video, mở bài test của chính video đó và lưu trạng thái đạt bài test bền vững.
4. **Lên lộ trình rèn luyện từ kết quả học**: Tự động sinh lịch tập phù hợp trong tab `Lịch tập` dựa trên các vấn đề đã lọc và các video đã học/vượt qua test (cho phép sửa/bỏ bớt bài).

---

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **FR-1 (Form đăng ký 2 trường & bỏ khảo sát đầu vào)**:
  - Trong `AssessmentFlow` (hoặc view đăng ký gọn thay thế bước đầu):
    - Chỉ giữ **2 trường nhập**:
      1. `Tên gọi của con` (`ImeInput`, tùy chọn — có thể để trống).
      2. `Năm sinh` (input số `min=2010, max=2026`, tùy chọn — nếu có nhập thì kiểm tra hợp lệ `2010..2026`, không chặn nếu bỏ trống).
    - **Ẩn/bỏ hoàn toàn**: `Tháng sinh (1–12)`, `Người đồng hành chính`, `Khung giờ thuận tiện tập cùng con`, và bỏ hoàn toàn các bước khảo sát (`assessment`, `results`, `schedule`) khi khởi tạo mới.
    - Nút xác nhận (`Vào app ngay`) hoàn tất onboarding với cấu hình mặc định an toàn (`companionName: 'Bố mẹ'`, `preferredSlots: ['morning']`, `onboardingState.completed = true`) và chuyển trực tiếp sang `activeMode: 'parent', parentTab: 'materials'`.
- [x] **FR-2 (Hiển thị toàn bộ Video/Bài giảng & Bộ lọc theo vấn đề của trẻ)**:
  - Trong `SolutionsView.tsx` (`Học liệu`):
    - Mặc định hiển thị **toàn bộ 14 video/bài giảng** thuộc `LEARNING_MATERIALS` mà không yêu cầu phải chọn nhóm ở bước khảo sát trước đó.
    - Luôn hiển thị thanh **Bộ lọc theo vấn đề của con** (`Tất cả`, `Giao tiếp & Xã hội`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`) kèm số lượng bài từng nhóm và hỗ trợ đánh dấu các vấn đề phụ huynh muốn tập trung cải thiện.
    - Bổ sung ô tìm kiếm nhanh theo tiêu đề/chủ đề (dùng `ImeInput` hoặc input gọn nhẹ) và giữ bộ thẻ tối giản chữ + ảnh minh họa 2D.
- [x] **FR-3 (Bài test 2 câu theo từng Video bài giảng đã học)**:
  - Mở rộng dữ liệu `MATERIAL_VIDEO_TESTS` / `SOLUTION_QUIZ_CHECKS` sao cho **14/14 video** trong `LEARNING_MATERIALS` đều có đúng **2 câu hỏi trắc nghiệm** đặc thù theo nội dung bài giảng & bảng Nên/Tránh.
  - Khi mở xem một video trong modal (`LearningMaterialDetail`):
    - Người dùng xem video (`DemoVideoStage`); khi video chạy xong hoặc người dùng bấm nút **`Đã xem xong — Làm bài test`**, khối **Bài test cho video này (2 câu)** được mở ra (hoặc cuộn/mở sáng lên).
    - Người dùng chọn đáp án cho 2 câu → bấm **`Kiểm tra kết quả`** (hoặc tự chấm khi chọn đủ 2 câu):
      - Hiển thị số câu đúng (`x/2`) + giải thích từng câu.
      - Nếu đạt `2/2`: đánh dấu `passedMaterialQuizIds` cho video đó; nếu `< 2/2`, cho làm lại không giới hạn.
  - Lưu bền vững `completedVideoIds` (các video đã học xong) và `passedMaterialQuizIds` (các video đã vượt qua test) trong `FamilyState` & `familyStateStorage.ts`.
  - Trên thẻ video và khu **"Bài test của video đã học"** tại `Học liệu`, hiển thị badge trạng thái rõ ràng (`Đã đạt test ✓` / `Đã học · Chưa đạt test` / `Chưa học`).
- [x] **FR-4 (Lên lộ trình rèn luyện cải thiện cùng con từ video & vấn đề đã chọn)**:
  - Cuối/trên màn `Học liệu` có khối hành động **`Lên lộ trình rèn luyện cùng con`**:
    - Hiển thị tóm tắt số video đã học/test đạt & các nhóm vấn đề đang lọc/quan tâm.
    - Khi bấm **`Lên lộ trình rèn luyện`**:
      - Xác định tập `ProblemId[]` và `materialIds` mục tiêu từ: (1) các video đã vượt qua test / đã xem (`passedMaterialQuizIds` / `completedVideoIds` / `viewedMaterialIds`), (2) vấn đề bộ lọc hiện tại nếu chưa học video nào (fallback an toàn sang các nhóm phổ biến nếu chọn `Tất cả`).
      - Tự động sinh/cập nhật bài tập vào `state.tasks` (ưu tiên hoạt động thực hành gắn trực tiếp với từng video đã học/test + bài tập từ `generatePersonalizedSchedule`), cho phép phụ huynh xem, sửa ngày/buổi hoặc xóa bớt ngay tại tab `Lịch tập` (`parentTab: 'schedule'`).
- [x] **FR-5 (Đồng bộ Trang chủ 2D & Tương thích dữ liệu)**:
  - Cập nhật `HOME_ROADMAP_STEPS` trên `HomePage.tsx` phản ánh đúng 4 chặng mới (`1. Thông tin bé` → `2. Video bài giảng` → `3. Bài test ngắn` → `4. Lên lộ trình`).
  - `familyStateStorage.ts` chuẩn hóa tương thích ngược `localStorage` cũ (không lỗi khi thiếu `completedVideoIds` hoặc `passedMaterialQuizIds`), giữ nguyên `Góc của con`, `Hôm nay`, `Tiến bộ`, `SOS khẩn cấp`.

---

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [x] **AC-1 (Đăng ký 2 trường & vào app ngay không cần khảo sát)**:
  - **Given** người dùng mới bấm `Bắt đầu lộ trình của bé` từ `HomePage`, **When** màn hình đăng ký hiển thị, **Then** chỉ thấy ô `Tên gọi của con` và `Năm sinh` (không thấy `Tháng sinh`, `Người đồng hành chính`, `Khung giờ thuận tiện`); **When** bấm `Vào app ngay` (dù nhập hay bỏ trống Tên/Năm sinh), **Then** bỏ qua form khảo sát và vào thẳng tab `Học liệu`.
- [x] **AC-2 (Hiện toàn bộ video & lọc theo vấn đề của trẻ)**:
  - **Given** phụ huynh vừa vào tab `Học liệu` mà chưa từng làm khảo sát, **When** `SolutionsView` render, **Then** hiển thị đủ toàn bộ 14 video/bài giảng thuộc cả 5 nhóm vấn đề cùng bộ lọc theo vấn đề (`Tất cả`, `Giao tiếp & Xã hội`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`), **When** chọn 1 nhóm vấn đề, **Then** danh sách cập nhật đúng các video của nhóm đó.
- [x] **AC-3 (Học xong video → làm bài test 2 câu theo đúng video đó & lưu trạng thái)**:
  - **Given** phụ huynh mở bất kỳ video nào trong 14 học liệu, **When** xác nhận `Đã xem xong — Làm bài test`, **Then** hiển thị đúng 2 câu test của video đó; **When** trả lời đúng 2/2 câu và chấm điểm, **Then** hiển thị `Đạt bài test (2/2)` và lưu bền vững trạng thái đã đạt test qua reload `localStorage`.
- [x] **AC-4 (Lên lộ trình rèn luyện cải thiện cùng con từ video/vấn đề đã học)**:
  - **Given** phụ huynh đã học/đạt test tối thiểu 1 video (hoặc đang lọc vấn đề cụ thể), **When** bấm `Lên lộ trình rèn luyện`, **Then** hệ thống tự động sinh các buổi tập tương ứng trong tab `Lịch tập`, chuyển sang tab `Lịch tập` và cho phép chỉnh sửa/xóa bài tập.
- [x] **AC-5 (Chất lượng mã nguồn & Kiểm thử)**:
  - `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` đều PASS, `0` placeholder (`TODO`, `console.log`, `: any`), và 8/8 file test mục tiêu & liên quan đạt `50/50` PASS (`npx vitest run` toàn repo đạt `31/36` files / `165/186` tests PASS; `5` file test cũ từ nền `27caea8` lỗi sẵn trước khi triển khai).

---

## 4. Thiết kế kỹ thuật & Ranh giới

- **`src/features/assessment/`**:
  - Cập nhật `AssessmentFlow.tsx` tối giản bước nhập thông tin (`Tên gọi của con`, `Năm sinh`) và gọi `onComplete` ngay không qua bước khảo sát.
- **`src/features/solutions/`**:
  - `types/solution.types.ts`: định nghĩa `VideoQuizQuestion` (mỗi video có mảng 2 câu hỏi + giải thích).
  - `data/solutions.data.ts`: bổ sung `MATERIAL_VIDEO_TESTS: Record<string, VideoQuizQuestion[]>` phủ đủ 14/14 học liệu (`sol-comm-1..3`, `sol-rep-1..3`, `sol-cog-socks`, `sol-sen-1..2`, `sol-gi-1..3`, `sol-emo-1..2`).
  - `components/SolutionsView.tsx`: mở mặc định toàn bộ 14 học liệu, bộ lọc theo vấn đề của trẻ + tìm kiếm, modal video tích hợp luồng `Đã xem xong — Làm bài test` (2 câu), danh sách trạng thái test của video đã học, và CTA `Lên lộ trình rèn luyện cùng con`.
- **`src/features/demo-shell/`**:
  - `types/familyState.types.ts` & `services/familyStateStorage.ts`: bổ sung `completedVideoIds: string[]`, `passedMaterialQuizIds: string[]` vào `FamilyState`.
  - `components/DemoShell.tsx`: hoàn tất onboarding dẫn thẳng vào `parentTab: 'materials'`, truyền callback `onMarkVideoCompleted`, `onMarkQuizPassed`, `onBuildRoadmapFromMaterials` sang `SolutionsView`, sinh lịch tập từ các video/vấn đề đã học và chuyển tab `schedule`.
- **`src/features/home/`**:
  - `data/homeRoadmap.data.ts`: đồng bộ nhãn 4 bước lộ trình trên Trang chủ.
