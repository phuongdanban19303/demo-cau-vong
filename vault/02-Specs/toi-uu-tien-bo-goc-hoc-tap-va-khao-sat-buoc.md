# Spec: Tối ưu Tiến bộ, Lịch tuần, Góc Học Tập & Khảo sát dấu hiệu dạng từng bước

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-03

## 1. Mục tiêu & Ngữ cảnh

Tinh giản điều hướng thừa trên mobile, tối ưu bố cục trang **Tiến bộ**, cập nhật điều kiện hiển thị thẻ lên lộ trình ở **Góc Học Tập**, và chuyển phần câu hỏi dấu hiệu (`TrainingSetupWizard`) sang UI stepper từng bước tương tự **Hoàn thiện hồ sơ** (`ChildProfileEditor`).

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] **Tiến bộ (`ProgressView`)**:
  - Bỏ nút `Làm lại Demo từ đầu` và nút `Quay lại Lịch học` / `Quay lại Lịch tập` ở cuối trang.
  - Tối ưu bố cục mobile: thanh lọc thời gian 3 ô đều nhau, 3 thẻ KPI căn thẳng hàng baseline, hàng tiêu đề `Phân tích theo biểu hiện của con` + nút `Chọn lại biểu hiện` nằm gọn, thẻ biểu hiện & thẻ `Nhật ký gần đây` thoáng và nhất quán.
- [x] **Lịch tuần (`RoadmapView`)**:
  - Bỏ cụm nút cuối trang `Về Học liệu` và `Xem Tiến bộ của bé`.
- [x] **Góc Học Tập (`SolutionsView` & `DemoShell`)**:
  - Bỏ nút `Về Hôm nay` trong khung `Bước tiếp theo: Lộ trình đồng hành cùng ...`.
  - Chỉ hiển thị khung `Bước tiếp theo: Lộ trình đồng hành cùng ...` (`Lên lộ trình rèn luyện cùng con`) khi bên lịch chưa trả lời các câu hỏi dấu hiệu (`observedSymptoms.length === 0`, truyền qua `hasCompletedTrainingSurvey`).
- [x] **Khảo sát dấu hiệu (`TrainingSetupWizard`)**:
  - Thiết kế giống **Hoàn thiện hồ sơ**: Hero Card với thanh tiến độ + stepper 8 bước (7 nhóm dấu hiệu + bước `Lộ trình`), hiển thị mỗi lần 1 nhóm câu hỏi với `QuestionHeader` (`Nhóm X/7` + trạng thái `Đã chọn` / `Không bắt buộc`), nút `Bước trước` / `Tiếp theo` và nút nhảy nhanh tới `Xem lộ trình gợi ý` khi đã chọn dấu hiệu.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] `ProgressView` không còn nút `Làm lại Demo từ đầu` và `Quay lại Lịch học`/`Quay lại Lịch tập`, vẫn giữ 3 KPI, phân bổ 3 mức độ, lọc `Theo tuần`/`Theo tháng`, phân tích theo biểu hiện và nhật ký sửa được.
- [ ] `RoadmapView` không còn nút `Về Học liệu` và `Xem Tiến bộ của bé`.
- [ ] `SolutionsView` trong `context="personalized"` không có nút `Về Hôm nay`; khi `hasCompletedTrainingSurvey={true}` không hiển thị khung `Lên lộ trình rèn luyện cùng con`; khi `hasCompletedTrainingSurvey={false}` hiển thị khung này với nút `Lên lộ trình rèn luyện cùng con`.
- [ ] `TrainingSetupWizard` hiển thị thanh bước 7 nhóm + `Lộ trình`, chỉ render 1 nhóm mỗi bước (không đổ dài cả 7 nhóm cùng lúc), cho phép chuyển nhóm qua thanh bước hoặc `Tiếp theo`/`Bước trước` và chọn lộ trình ở bước cuối.
