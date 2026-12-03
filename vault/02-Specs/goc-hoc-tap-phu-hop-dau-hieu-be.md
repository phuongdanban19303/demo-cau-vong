# Spec: Góc Học Tập phù hợp dấu hiệu bé, Tab lọc riêng & Tối ưu giao diện toàn diện

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-03

## 1. Mục tiêu & Ngữ cảnh

Trong `SolutionsView`, khi phụ huynh mở **Góc Học Tập** sau khi hoàn tất hồ sơ 5 câu hỏi (hoặc khảo sát dấu hiệu), hiện chưa có tab lọc riêng các bài học phù hợp với bé, các thẻ chỉ hiện dòng khớp dấu hiệu khi có `observedSymptoms` riêng (bỏ qua nhóm kỹ năng, mục tiêu, mức hỗ trợ và khả năng giao tiếp/hình ảnh đã khai báo), và giao diện giữa thư viện — chi tiết học liệu — trình phát minh họa chưa tối ưu đồng bộ cho mobile.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Bộ đánh giá mức độ phù hợp (`evaluateMaterialSuitability`)**:
  - Tổng hợp đồng bộ các tín hiệu của bé: `observedSymptoms`, `selectedProblemIds`, `selectedGoalIds`, `capabilities` (`communicationLevel`, `visualSupport`, `adultSupport`), `autismSupportLevel`, `childAgeGroup` và `materialFeedback`.
  - Chấm điểm ưu tiên sắp xếp danh sách và tạo mô tả ngắn gọn, rõ ràng (`fitSummaryText`) giải thích vì sao bài học phù hợp với bé.
- [ ] **Tab lọc riêng “Phù hợp với <tên bé>”**:
  - Thêm tab `Phù hợp với <tên bé> (N)` vào đầu thanh lọc `.solutions-filter-bar`.
  - Khi ở chế độ `personalized` và có bài phù hợp (`suitableCount > 0`, `initialFilterProblem === 'all'`), mặc định chọn tab `Phù hợp với <tên bé>`; khi ở `discovery` hoặc chưa có tiêu chí phù hợp thì mặc định chọn `Tất cả (22)`.
  - Hiển thị dải tóm tắt dấu hiệu/nhu cầu đang lọc của bé + lối tắt điều chỉnh hồ sơ.
- [ ] **Hiển thị chữ giải thích phù hợp bên dưới bài học**:
  - Mỗi thẻ phù hợp hiển thị khối `.solution-card__suitability` bên dưới phần mô tả/nội dung thẻ ghi rõ: **Phù hợp với <tên bé>:** + lý do cụ thể (dấu hiệu khớp / mục tiêu / nhóm kỹ năng & khả năng giao tiếp).
  - Trong `LearningMaterialDetail`, hiển thị banner `.material-suitability-banner` ở đầu trang chi tiết khi bài có lý do phù hợp.
- [ ] **Tối ưu giao diện tất cả màn hình trong Góc Học Tập**:
  - Chuẩn hóa header thẻ thư viện (`.solutions-hero-card`), search bar, tab lọc, thẻ học liệu, khối CTA lộ trình cuối trang, trang chi tiết (`LearningMaterialDetail`), và trình phát (`DemoVideoStage`) để đồng nhất cỡ chữ, dễ chạm trên mobile và loại bỏ inline style rời rạc.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1**: Given `SolutionsView` có `selectedProblemIds` hoặc `observedSymptoms` hoặc `selectedGoalIds`, When render ở chế độ `personalized`, Then có tab lọc `Phù hợp với <tên bé> (N)` hiển thị đúng số bài phù hợp và mặc định lọc ra các bài phù hợp.
- [ ] **AC-2**: Given mỗi bài học phù hợp với dấu hiệu/hồ sơ của bé, When xem danh sách và khi mở chi tiết bài học, Then bên dưới thẻ và trong chi tiết đều hiển thị dòng chữ giải thích lý do phù hợp với bé.
- [ ] **AC-3**: Given người dùng chuyển sang `Tất cả (22)` hoặc `Đã lưu` hoặc 7 nhóm kỹ năng, When bấm tab lọc, Then bộ lọc hoạt động chính xác; chế độ `discovery` không có hồ sơ vẫn mặc định `Tất cả (22)`.
- [ ] **AC-4**: Given người dùng mở bài học và bấm **Bắt đầu cùng con** hoặc xem phần minh họa/câu hỏi củng cố, Then mọi thành phần hiển thị đầy đủ, gọn gàng trên mobile.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice `src/features/solutions/`:
  - `services/materialSuitability.ts` + `services/materialSuitability.test.ts`
  - `components/SolutionsView.tsx` + `components/SolutionsView.test.tsx`
  - `components/LearningMaterialDetail.tsx`
  - `components/DemoVideoStage.tsx`
- Tích hợp tại `src/features/demo-shell/components/DemoShell.tsx` (truyền thêm `selectedGoalIds`, `childAgeGroup`, `autismSupportLevel`, `capabilities`).
- CSS tại `src/styles/index.css`.
