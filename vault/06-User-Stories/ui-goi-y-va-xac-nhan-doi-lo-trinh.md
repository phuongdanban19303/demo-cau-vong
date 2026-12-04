# User Stories: Nâng cấp UI thông báo gợi ý và hộp thoại xác nhận đổi lộ trình

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-04
- **Spec liên quan**: [ui-goi-y-va-xac-nhan-doi-lo-trinh.md](../02-Specs/ui-goi-y-va-xac-nhan-doi-lo-trinh.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh nhận gợi ý tăng/giảm độ khó bài tập sau 3 buổi kỹ năng nhất quán.
- **Bối cảnh & Nhu cầu cốt lõi**: Thông báo nổi hiện tại có khung tím nhạt đơn điệu, nút đóng `×` đè sát góc và nút `Xem gợi ý` chiếm riêng một hàng lỏng lẻo; hộp thoại xác nhận chỉ có 1 câu chữ thuần khiến phụ huynh khó hình dung mức đang đổi từ đâu sang đâu và đổi từ tuần học nào trở đi.

---

## 2. Danh sách User Stories

### US-01: Thông báo gợi ý tăng/giảm độ khó dễ nhìn, mượt mà

- **Là một** phụ huynh,
- **Tôi muốn** thông báo nổi gợi ý điều chỉnh mức độ hiển thị màu pastel phân biệt rõ tăng mức (xanh ngọc dịu) và giảm mức (vàng kem ấm áp), bố cục gọn cân đối, nút đóng không đè viền và có chuyển động mượt mà tôn trọng `prefers-reduced-motion`,
- **Để** dễ nhận biết gợi ý ngay mà không bị chói hoặc rối mắt.

### US-02: Hộp thoại xác nhận rõ lộ trình từ tuần học hiện tại trở đi

- **Là một** phụ huynh bấm `Xem gợi ý`,
- **Tôi muốn** hộp thoại xác nhận thể hiện trực quan `Mức hiện tại → Mức mới`, nêu rõ phạm vi áp dụng **kể từ Tuần học hiện tại trở đi** và cam kết giữ nguyên buổi đã tập cùng điểm sao cũ,
- **Để** yên tâm bấm `Áp dụng mức mới` hoặc `Giữ mức hiện tại`.
