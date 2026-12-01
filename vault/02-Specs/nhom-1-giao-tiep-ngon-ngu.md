# Spec: Nhóm 1 — Giao tiếp và ngôn ngữ (Bài "Con muốn chơi gì?")

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-11-27
- **Kế hoạch tham chiếu**: [plan-5-nhom-hoat-dong.md](./plan-5-nhom-hoat-dong.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai nhóm hoạt động đầu tiên **“Giao tiếp và ngôn ngữ”** với bài **“Con muốn chơi gì?”**, đồng thời thiết lập khung dùng chung cho cả 5 nhóm hoạt động để trẻ và phụ huynh cùng thực hành tại nhà trên một thiết bị.

Mục tiêu quan sát của bài: trẻ bày tỏ một lựa chọn (chạm thẻ trên màn hình, chỉ đồ thật hoặc nói) và thấy phụ huynh đáp lại bằng cách đưa đúng món đồ trẻ chọn.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] Đổi nhãn điểm vào Bước 1 từ **“Vấn đề”** thành **“Kỹ năng”** và hiển thị danh mục **5 nhóm hoạt động** theo kế hoạch:
  1. Giao tiếp và ngôn ngữ (Sẵn sàng — bài “Con muốn chơi gì?”)
  2. Nhận thức (Sắp ra mắt)
  3. Vận động tinh và thô (Sắp ra mắt)
  4. Tự lập cá nhân (Sắp ra mắt)
  5. Chơi cùng nhau (Sắp ra mắt)
- [x] Các nhóm chưa triển khai có trạng thái rõ ràng (“Sắp ra mắt”) và không dẫn vào trang rỗng.
- [x] Dùng chung một danh mục hoạt động (`src/features/activities/`) và một luồng **“Bắt đầu cùng con”** mở được từ:
  - Trang **Kỹ năng** (Bước 1)
  - Trang **Học liệu** (Bước 2 — gắn với học liệu giao tiếp đổi thẻ/chỉ tay)
  - Trang **Lịch tập** (Bước 3 — gắn với nhiệm vụ giao tiếp trong thời khóa biểu)
- [x] Màn hình chuẩn bị của phụ huynh hiển thị tên bài, đồ dùng cần chuẩn bị (quả bóng và ô tô đồ chơi), hai thẻ xem trước cùng kích thước và một câu hướng dẫn.
- [x] Màn hình của trẻ hiển thị một yêu cầu duy nhất **“Con muốn chơi gì?”**, hai thẻ lớn **“Bóng”** và **“Ô tô”** dùng tranh đồ vật quen thuộc cùng tỉ lệ, nền dịu, chữ rõ, nút **“Con muốn nghỉ”** dễ tìm, âm thanh mặc định tắt, không nhấp nháy hay đồng hồ thúc giục.
- [x] Cả hai lựa chọn **Bóng** và **Ô tô** đều hợp lệ; chạm thẻ sẽ làm nổi nhẹ thẻ được chọn; đồng thời có lối cho phụ huynh ghi nhận khi trẻ chỉ hoặc nói ngoài màn hình.
- [x] Màn hình ghi nhận của phụ huynh hướng dẫn đưa món đồ thật cho con, cho chọn món đã chọn, cách trẻ bày tỏ (`Chạm thẻ trên màn hình`, `Chỉ đồ thật`, `Nói / phát âm`) và 3 mức hỗ trợ chung (`Con tự làm`, `Có gợi ý`, `Chưa thực hiện`), tạo câu tóm tắt cụ thể (ví dụ: `Con tự chỉ quả bóng`).
- [x] Lưu nhật ký vào `localStorage` tương thích ngược với dữ liệu cũ (giữ lịch cũ, khởi tạo mảng nhật ký rỗng nếu chưa có), độc lập với việc đổi lịch/đổi nhóm. Bấm Lưu hai lần chỉ tạo một bản ghi theo `sessionId`.
- [x] Trang **Tiến bộ** hiển thị thời điểm, hoạt động, câu ghi nhận và mức hỗ trợ của từng buổi đã lưu; gắn nhãn rõ ràng cho biểu đồ số liệu minh họa hiện có.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** người dùng mở ứng dụng ở tab **Kỹ năng**, **When** xem danh mục nhóm, **Then** thấy đủ 5 nhóm theo kế hoạch; nhóm **Giao tiếp và ngôn ngữ** mở được bài “Con muốn chơi gì?”; 4 nhóm còn lại hiển thị trạng thái chưa triển khai và không dẫn vào trang rỗng.
- [ ] **Given** phụ huynh bấm **“Bắt đầu cùng con”**, **When** ở màn hình chuẩn bị, **Then** thấy tên bài, danh sách chuẩn bị quả bóng + ô tô đồ chơi, hai hình minh họa cùng kích thước nền đơn giản và câu hướng dẫn.
- [ ] **Given** đang ở màn hình trẻ, **When** trẻ chạm **“Ô tô”** (hoặc **“Bóng”**), **Then** thẻ được làm nổi nhẹ, không báo sai, và có thể chuyển sang màn hình ghi nhận với lựa chọn đã điền sẵn.
- [ ] **Given** trẻ chỉ quả bóng thật ngoài màn hình, **When** phụ huynh chọn lối ghi nhận ngoài màn hình, chọn `Quả bóng`, `Chỉ đồ thật`, `Con tự làm` rồi bấm Lưu 2 lần, **Then** nhật ký chỉ lưu 1 bản ghi với nội dung `Con tự chỉ quả bóng`.
- [ ] **Given** đã lưu nhật ký từ **Học liệu** hoặc **Lịch tập**, **When** tải lại trang và mở tab **Tiến bộ**, **Then** vẫn thấy đầy đủ bản ghi gồm thời điểm, tên bài, nội dung và mức hỗ trợ; dữ liệu `localStorage` phiên bản cũ không bị lỗi.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice mới: `src/features/activities/` (`types/activity.types.ts`, `data/activities.data.ts`, `components/ActivitySession.tsx`, `components/SkillGroupsCatalog.tsx`, `index.ts`).
- Tài sản hình ảnh: `src/assets/cards/toy-ball.svg`, `src/assets/cards/toy-car.svg`, xuất qua `src/assets/illustrations.ts`.
- Tích hợp qua barrel `@/features/activities` vào `DemoShell.tsx`, `SolutionsView.tsx`, `RoadmapView.tsx`, `ProgressView.tsx`.
