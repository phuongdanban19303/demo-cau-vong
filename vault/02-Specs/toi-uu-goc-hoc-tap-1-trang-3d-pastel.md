# Spec: Tối ưu Góc Học Tập 1 trang, đúng độ tuổi bé & giao diện 3D pastel

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-07
- **User Story**: [toi-uu-goc-hoc-tap-1-trang-3d-pastel.md](../06-User-Stories/toi-uu-goc-hoc-tap-1-trang-3d-pastel.md)

## 1. Mục tiêu & Ngữ cảnh

Hiện tại tab **Góc Học Tập** bị tách làm 2 màn hình riêng biệt (`StudyCatalog` 16 bài học và `ReferenceMaterialsView` 22 học liệu theo hồ sơ) thông qua nút chuyển qua lại ở đầu/cuối trang, đồng thời hiển thị dropdown `<select>` cho phép tự chọn độ tuổi dù hồ sơ bé đã có tuổi. Điều này gây khó hiểu về các học liệu hiện có và thao tác thừa.

Mục tiêu:

1. Gộp toàn bộ học liệu về **1 trang Góc Học Tập duy nhất**, giải thích rõ cấu trúc các học liệu hiện có bằng thẻ trực quan ngắn gọn.
2. Thay dropdown chọn độ tuổi bằng **nhãn hiển thị đúng độ tuổi thật của bé** từ hồ sơ (`birthDate` → tuổi + nhóm tuổi, fallback `ageGroup`), tự động lọc bài học theo đúng tuổi đó.
3. Nâng cấp giao diện sang **màu sắc pastel dịu mắt, hiệu ứng nổi 3D clay/soft-depth và bộ icon 3D đẹp hơn** (dùng `ZdogIcon3D` + icon SVG 3D nhiều lớp).

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Thanh lọc 2 tab + nút icon phễu Modal 3D đa chủ đề**:
  - Thanh lọc chính chỉ hiển thị **2 tab** (`Phù hợp với [Tên bé]` và `Tất cả`) cùng **1 nút icon phễu cute 3D** bên cạnh.
  - Bấm nút phễu mở **Modal 3D có hiệu ứng chuyển động mượt** (`framer-motion` + thẻ 3D pastel, hỗ trợ `prefers-reduced-motion`): cho phép bật/tắt `Chỉ xem bài đã lưu` và **chọn nhiều chủ đề cùng lúc** trong 9 chủ đề (`Giao tiếp & Xã hội`, `Hiểu lời & Làm theo`, `Tập nói & Diễn đạt`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`, `Ồn ào & Mạnh tay`, `Tự làm đau`), kèm `Xóa chọn` và `Áp dụng`.
  - Độ tuổi của bé hiển thị **gọn dạng badge/pill** ngay trên đầu trang cho biết học liệu đang hiển thị cho lứa tuổi nào (ví dụ: `Độ tuổi học liệu: Từ 2 đến dưới 4 tuổi`), không `<select>`.

- [ ] **Phân trang danh sách học liệu**:
  - Danh sách học liệu hiển thị **6 bài / trang** kèm thanh phân trang 3D pastel (`Trang trước`, số trang, `Trang sau` và `Trang X / Y`), tự động về trang 1 khi thay đổi bộ lọc hoặc tìm kiếm.

- [ ] **Đồng bộ mở trang mới & 3 tab (Video · Bài đọc · Trắc nghiệm) & Khóa kép ở Trắc nghiệm**:
  - Tất cả học liệu thực hành (`LEARNING_MATERIALS`, `SHEET_EXERCISES`) và bài học giao tiếp (`STUDY_LESSONS`) khi bấm mở đều chuyển sang **cùng một mẫu trang chi tiết mới toàn màn hình** (có nút `Về danh mục`, địa chỉ `?bai=...`, tiêu đề, nút lưu/thực hành và khôi phục bộ lọc, số trang, vị trí cuộn khi quay lại), không dùng bottom-sheet modal cho nội dung học liệu.
  - Cả học liệu thực hành (`LearningMaterialDetail`) và bài học giao tiếp (`StudyLessonPage`) dùng chung 3 tab:
    1. **Video**: Video minh họa / Video demo kèm nút `Đã xem xong Video` (hoặc tự hoàn thành khi xem hết).
    2. **Bài đọc**: Toàn bộ nội dung hướng dẫn / bài đọc + nguồn sách kèm nút `Đã đọc xong bài`.
    3. **Trắc nghiệm**: **Chỉ mở khóa làm câu hỏi khi đã hoàn thành CẢ Video VÀ Bài đọc**; nếu chưa hoàn thành đủ, hiển thị trạng thái từng phần (`Video`, `Bài đọc`) và nút chuyển nhanh sang tab còn thiếu. Khi mở khóa, cả học liệu thực hành lẫn bài học giao tiếp đều dùng chung component `MaterialQuizPanel` (step pills, progress bar, option card chữ cái A/B/C/D, gợi ý từng câu, `Câu trước` / `Câu tiếp` / `Kiểm tra kết quả` / `Làm lại quiz`).

- [ ] **Thống kê tiến độ chuẩn & ngắn gọn trên Header**:
  - Chỉ hiển thị **2 badge ngắn gọn** tính trên đúng tập học liệu đang hiển thị (`allEntries.length` = tổng học liệu + bài học giao tiếp đúng độ tuổi bé): `Đã học X/Y` và `Đạt quiz X/Y`.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** phụ huynh mở Góc Học Tập, **When** xem thanh lọc, **Then** chỉ có 2 tab (`Phù hợp với ...`, `Tất cả`) và nút phễu mở Modal 3D đa chủ đề; nhãn độ tuổi gọn nhẹ `Độ tuổi học liệu: ...`; danh sách phân trang tối đa 6 thẻ/trang.
- [ ] **Given** phụ huynh mở Modal lọc 3D và chọn nhiều chủ đề cùng lúc, **When** bấm `Áp dụng`, **Then** lưới hiển thị đúng hợp các chủ đề đã chọn.
- [ ] **Given** phụ huynh bấm `Mở học liệu` trên bất kỳ thẻ học liệu nào, **When** nội dung mở ra, **Then** hiển thị trên 1 trang mới toàn màn hình có nút `Về danh mục` và 3 tab đồng bộ (không mở modal popup), và quiz chỉ mở khi hoàn thành cả Video và Bài đọc.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/components/ui/ZdogIcon3D.tsx` & `ZdogIcon3D.test.tsx`: bổ sung `'study-corner'`.
- `src/features/solutions/services/studyCatalog.ts` & `studyLessonRoute.ts`: hỗ trợ resolve `StudyAge` từ `ageInMonths` + `childAgeGroup`, lưu `group` và `scope` vào position.
- `src/features/solutions/components/StudyIcon3D.tsx`: bộ icon 3D pastel cho 6 nhóm kỹ năng & tổng quan học liệu.
- `src/features/solutions/components/SolutionsView.tsx`, `StudyCatalog.module.css`, `StudyLessonPage.tsx`: giao diện Góc Học Tập 1 trang thống nhất, 3D pastel, không `<select>` độ tuổi.
- `src/features/demo-shell/components/DemoShell.tsx`: truyền đầy đủ thông tin tuổi chính xác của bé (`ageInMonths` + `ageExactLabel`) xuống `SolutionsView`.
- `src/styles/index.css`: tinh chỉnh style 3D pastel cho các thẻ và bộ lọc trong `solutions-view`.
