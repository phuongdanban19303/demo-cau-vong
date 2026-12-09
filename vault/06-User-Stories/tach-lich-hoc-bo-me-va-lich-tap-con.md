# User Stories: Tách Lịch học của bố mẹ với con & Lịch tập của con

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-03
- **Spec liên quan**: [tach-lich-hoc-bo-me-va-lich-tap-con.md](../02-Specs/tach-lich-hoc-bo-me-va-lich-tap-con.md)
- **Tài liệu nguồn**: Yêu cầu người dùng tách biệt lịch ở Góc bố mẹ và Góc của con

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh đồng hành (`Bố/Mẹ`) và Trẻ (`Con`)
- **Bối cảnh & Nhu cầu cốt lõi**:
  - Ở **Góc bố mẹ**, phụ huynh cần xem **Lịch học của bố mẹ với con** để nắm lộ trình đồng hành, chuẩn bị học liệu, xếp khung giờ, kéo-thả điều chỉnh và ghi nhận đánh giá sau buổi học cùng con.
  - Ở **Góc của con**, trẻ cần một **Lịch tập của con** có giao diện trực quan tương tự (chọn tuần, xem bảng tuần theo buổi `Sáng / Trưa / Chiều / Tối` và dải ngày `T2..CN`) nhưng tinh giản toàn bộ nút quản trị của bố mẹ để con dễ nhìn và chạm **Chơi ngay**.

---

## 2. Danh sách User Stories

### US-01: Góc bố mẹ hiển thị Lịch học của bố mẹ với con

- **Là một** `phụ huynh`,
- **Tôi muốn** tab điều hướng và màn hình lịch trong Góc bố mẹ thể hiện rõ là **Lịch học của bố mẹ với con**,
- **Để** phân biệt rạch ròi vai trò đồng hành/học cách hỗ trợ con của bố mẹ với phần thực hành của bé.
- **Điều kiện hoàn thành (DoD)**:
  - Tab điều hướng dưới cùng của Góc bố mẹ dùng nhãn `Lịch học`.
  - Màn hình lịch tuần (`RoadmapView`) hiển thị tiêu đề `Lịch học của bố mẹ với <tên bé>` và giữ đầy đủ chức năng `Hôm nay / Lịch tuần / Tiến bộ`, `Tuần 1..4`, `Bảng tuần`, kéo-thả, chỉnh giờ, đánh giá, xóa.
  - Ở chế độ `Bảng tuần` trên điện thoại và máy tính, kéo trực tiếp trên bảng/ô trống (hoặc vuốt ngang trên thẻ bài khi dùng cảm ứng) để cuộn mượt sang các thứ ẩn (trên cảm ứng chỉ tay nắm `⋮⋮` kích hoạt kéo-thả đổi chỗ), kèm dải chọn nhanh `T2..CN` (không nút mũi tên, không thanh trượt `Kéo xem nhanh`) và bóng mờ báo hiệu còn cột ẩn.

### US-02: Góc của con có Lịch tập của con với giao diện tương tự

- **Là một** `trẻ sử dụng Góc của con`,
- **Tôi muốn** xem **Lịch tập của con** với bộ lọc `Tuần`, nút `Bảng tuần`, `Hôm nay`, dải ngày `T2..CN` và lưới `Buổi × T2..CN` dịu mắt,
- **Để** tự nhìn thấy bài tập theo từng buổi/ngày và chạm chơi ngay mà không bị rối bởi các nút chỉnh sửa hay đánh giá của người lớn.
- **Điều kiện hoàn thành (DoD)**:
  - `ChildHomeView` hiển thị khu `Lịch tập của con` (qua `ChildPracticeSchedule`) gồm: thanh lọc `Tuần 1..4`, nút `Bảng tuần`, nút `Hôm nay`, dải 7 ngày `T2..CN`.
  - Chế độ ngày hiển thị các buổi `Sáng / Trưa / Chiều / Tối` (`Lịch trình hôm nay của con`) với sticker trực quan và nút mở bài tập.
  - Chế độ `Bảng tuần` hiển thị bảng `Buổi × T2..CN` với các thẻ bài pastel theo nhóm kỹ năng và nút `Chơi ngay` (hoặc trạng thái `Đã xong`), không chứa từ `Thời khóa biểu`, `Nhật ký`, `Đánh giá lại` hay nút chỉnh/xóa của bố mẹ.

---

## 3. Luồng trải nghiệm tổng quan

1. Bố mẹ mở tab **Lịch học** ở menu dưới cùng -> xem `Hôm nay` / `Lịch tuần` (`Lịch học của bố mẹ với <bé>`) / `Tiến bộ`.
2. Bấm **Sang Góc của con** -> nhìn thấy **Lịch tập của con** với dải chọn tuần, chọn thứ `T2..CN` và nút `Bảng tuần` giống bố cục quen thuộc, chạm **Chơi ngay** để vào bài tập ngay.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ phong cách pastel dịu giác quan, không nhấp nháy gắt, giữ tối giản chữ cho trẻ.
- Giữ ranh giới feature slice: `ChildPracticeSchedule` đặt trong `src/features/roadmap/` (export qua `@/features/roadmap`) và truyền qua slot `childScheduleSection` của `ChildHomeView` để tránh phụ thuộc vòng giữa `activities` và `roadmap`.
