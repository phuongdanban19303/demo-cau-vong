# User Stories: Đăng ký nhanh Tên & Năm sinh, Kho Video theo Vấn đề, Bài test từng Video & Lên Lộ trình

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02
- **Spec liên quan**: [dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md](../02-Specs/dang-ky-nhanh-hoc-lieu-test-video-lo-trinh.md)
- **Tài liệu nguồn**: Yêu cầu trực tiếp từ người dùng (2026-12-02) & [AGENTS.md](../../AGENTS.md) (Rule 1, Rule 5)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Cha mẹ mở App Cầu Vồng muốn vào xem học liệu ngay thay vì phải điền biểu mẫu hồ sơ và khảo sát dài dòng.
- **Bối cảnh & Nhu cầu cốt lõi**: Phụ huynh chỉ muốn nhập thông tin cực gọn (tên & năm sinh của con, hoặc bỏ trống để thử nhanh), sau đó vào thẳng kho video bài giảng, tự chọn lọc theo đúng vấn đề của con, làm bài test ngay cho từng video vừa học để chắc kiến thức, rồi từ đó app tự lên lộ trình tập luyện phù hợp cho hai mẹ con.

---

## 2. Danh sách User Stories

### US-01: Đăng ký tối giản 2 trường (Tên & Năm sinh) và bỏ form khảo sát

- **Là một** phụ huynh mới mở ứng dụng,
- **Tôi muốn** form ban đầu chỉ hỏi **Tên gọi của con** và **Năm sinh** (cho phép bỏ trống để xem thử nhanh), bỏ hoàn toàn các bước khảo sát dài dòng để vào app ngay lập tức,
- **Để** không mất thời gian nhập liệu phức tạp trước khi chạm tới học liệu hữu ích.
- **Điều kiện hoàn thành (DoD)**:
  - Giao diện thông tin bé chỉ hiển thị 2 ô: `Tên gọi của con` và `Năm sinh`, không còn `Tháng sinh`, `Người đồng hành chính`, `Khung giờ thuận tiện` hay màn khảo sát 8 câu quan sát.
  - Bấm `Vào app ngay` đưa thẳng phụ huynh vào màn hình `Học liệu`.

### US-02: Xem toàn bộ Video/Bài giảng & lọc theo vấn đề của con

- **Là một** phụ huynh đã vào ứng dụng,
- **Tôi muốn** thấy **tất cả các loại video và bài giảng** hiện có và lọc nhanh theo từng nhóm vấn đề của trẻ (`Giao tiếp & Xã hội`, `Hành vi lặp lại`, `Xử lý giác quan`, `Ăn uống & Tiêu hóa`, `Cảm xúc & Giấc ngủ`),
- **Để** tự do khám phá toàn bộ kiến thức và tìm đúng bài giảng phù hợp với tình trạng con mình.
- **Điều kiện hoàn thành (DoD)**:
  - Mở tab `Học liệu` thấy ngay toàn bộ 14 video/bài giảng thuộc mọi nhóm, không yêu cầu làm khảo sát Bước 1.
  - Thanh bộ lọc vấn đề luôn hiển thị rõ ràng với số lượng bài tương ứng và hỗ trợ tìm kiếm nhanh.

### US-03: Làm bài test riêng cho từng video bài giảng đã học

- **Là một** phụ huynh vừa xem xong một video bài giảng,
- **Tôi muốn** làm bài test nhanh (2 câu) ngay cho video đó sau khi hoàn thành xem video, và nhìn thấy video nào đã học / đã đạt bài test,
- **Để** kiểm chứng mình đã hiểu đúng phương pháp trước khi thực hành với con.
- **Điều kiện hoàn thành (DoD)**:
  - Tất cả 14 video đều có bộ test riêng 2 câu trắc nghiệm bám sát trọng tâm video và nguyên tắc Nên/Tránh.
  - Khi học xong video (xem hết hoặc bấm `Đã học xong — Làm bài test`), hiển thị phần làm bài test 2 câu, chấm điểm, giải thích đáp án và lưu trạng thái `Đã đạt test (2/2)`.

### US-04: Tự động lên lộ trình rèn luyện cùng con từ video & vấn đề đã học

- **Là một** phụ huynh đã lọc vấn đề, học video và làm bài test xong,
- **Tôi muốn** bấm chuyển sang phần lên lộ trình cải thiện để hệ thống tự gợi ý sẵn lịch tập dựa trên các vấn đề và video tôi đã học (vẫn sửa/bỏ bớt bài được),
- **Để** bắt tay vào đồng hành thực tế cùng con ngay mà không cần tự nghĩ lịch từ đầu.
- **Điều kiện hoàn thành (DoD)**:
  - Có nút/khối `Lên lộ trình rèn luyện cùng con` tại `Học liệu`.
  - Bấm tạo lộ trình tự sinh các buổi tập tương ứng trong tab `Lịch tập`, cho phép chỉnh sửa, bỏ bớt hoặc thêm bài mới dễ dàng.

---

## 3. Luồng trải nghiệm tổng quan

1. **Trang chủ (`HomePage`)** → Bấm **`Bắt đầu lộ trình của bé`** (hoặc vào thẳng từ nút lộ trình).
2. **Thông tin bé tối giản** → Chỉ nhập `Tên gọi của con` + `Năm sinh` (hoặc bỏ trống để thử nhanh) → Bấm **`Vào app ngay`**.
3. **Kho Video & Bài giảng (`Học liệu`)**:
   - Hiển thị tất cả 14 video/bài giảng + Bộ lọc theo 5 nhóm vấn đề của trẻ.
   - Mở video xem → bấm **`Đã học xong — Làm bài test`** → trả lời 2 câu test của riêng video đó → nhận kết quả `Đạt bài test`.
4. **Lên lộ trình rèn luyện (`Lịch tập`)** → Hệ thống tự tạo lộ trình từ các vấn đề & video đã học/test → phụ huynh tùy chỉnh ngày/giờ/bài tập và bắt đầu tập cùng con.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ Rule 5 của `AGENTS.md`: minh họa 2D đồng bộ, thẻ gọn gàng ít chữ thừa, hỗ trợ gõ tiếng Việt (`ImeInput`), tương thích dữ liệu `localStorage` cũ.
- Tuyệt đối giữ nút `SOS khẩn cấp`, `Trang chủ`, `Sang Góc của con` và 4 tab điều hướng dưới cùng (`Hôm nay`, `Học liệu`, `Lịch tập`, `Tiến bộ`).
