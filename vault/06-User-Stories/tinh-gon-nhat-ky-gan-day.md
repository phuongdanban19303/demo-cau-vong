# User Stories: Tinh gọn Nhật ký gần đây trong Tiến bộ

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-04
- **Spec liên quan**: [tinh-gon-nhat-ky-gan-day.md](../02-Specs/tinh-gon-nhat-ky-gan-day.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh theo dõi lịch học và tiến bộ của con trên màn hình điện thoại.
- **Bối cảnh & Nhu cầu cốt lõi**: Khi đã tập từ 4–5 buổi trở lên, khối `Nhật ký gần đây` hiện mỗi buổi thành một thẻ bo viền lớn nhiều dòng khiến trang dài và rối mắt. Phụ huynh cần danh sách gọn nhẹ, dễ quét bằng mắt chỉ trong 1–2 giây mà vẫn sửa nhanh được mức đánh giá.

---

## 2. Danh sách User Stories

### US-01: Quét nhanh danh sách buổi tập gần đây

- **Là một** phụ huynh xem tab Tiến bộ trên mobile,
- **Tôi muốn** các dòng trong `Nhật ký gần đây` hiển thị gọn theo danh sách phân tách mảnh, không lặp lại ghi chú và chỉ mặc định hiện 3 buổi mới nhất kèm nút mở rộng khi có nhiều hơn 3 buổi,
- **Để** màn hình thoáng, dễ đọc và không phải cuộn quá nhiều.
- **Điều kiện hoàn thành (DoD)**:
  - Loại bỏ khung thẻ lồng nhau từng dòng; chuyển sang danh sách đường kẻ mảnh gọn nhẹ.
  - Mỗi dòng hiển thị trên 1–2 hàng súc tích: tiêu đề + thời gian ngắn gọn (`HH:mm · dd/MM`) + nút `Sửa` nhỏ gọn ở hàng trên; huy hiệu 3 mức độ + tóm tắt/ghi chú không trùng lặp ở hàng dưới.
  - Mặc định hiển thị tối đa 3 buổi mới nhất; khi có > 3 buổi, hiển thị nút `Xem thêm (X buổi)` / `Thu gọn`.

---

## 3. Luồng trải nghiệm tổng quan

1. Phụ huynh mở `Lịch học` → tab `Tiến bộ` → cuộn tới `Nhật ký gần đây`.
2. Nhìn lướt 3 buổi mới nhất dạng danh sách gọn, bấm `Xem thêm` nếu muốn xem tiếp (tối đa 8 buổi), hoặc bấm `Sửa` để cập nhật 3 mức độ trong bottom sheet.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ quy chuẩn Minimal Text & Low Cognitive Load: giảm chữ lặp, giữ nút `Sửa` rõ ràng (`aria-label="Sửa mức đánh giá: ..."`), giữ nguyên khả năng hiển thị chi tiết từng bước (`stepSummaries`) nếu bài tập có bước nhỏ.
