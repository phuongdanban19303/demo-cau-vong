# User Stories: Bài tập theo độ tuổi

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-04
- **Spec liên quan**: [Bài tập theo độ tuổi](../02-Specs/bai-tap-theo-do-tuoi.md)
- **Tài liệu nguồn**: Yêu cầu điều chỉnh bài học và lộ trình dựa trên kết quả tập của con.

## 1. Chân dung người dùng

- **Vai trò chính**: Bố mẹ đồng hành cùng con.
- **Bối cảnh**: Bố mẹ cần chọn được bài vừa sức và biết khi nào nên đổi độ khó.

## 2. Danh sách User Stories

### US-01: Xem bài theo nhóm tuổi

- **Là một** phụ huynh, **tôi muốn** xem bài và cách tập theo ba nhóm tuổi, **để** chọn hoạt động vừa sức với con.
- **Điều kiện hoàn thành**: Góc của con hiển thị bộ bài vừa mức và mở thẳng hoạt động tương tác. Lịch tập của bố mẹ dùng cùng mức để gợi ý cách tập.

### US-02: Điều chỉnh theo kết quả

- **Là một** phụ huynh, **tôi muốn** xem lý do tăng hoặc giảm độ khó và tự quyết định, **để** hỗ trợ con theo nhịp hiện tại.
- **Điều kiện hoàn thành**: Chỉ sau khi xác nhận mới đổi gợi ý bài học và cách tập sắp tới.

### US-03: Thấy gợi ý ngay sau đánh giá

- **Là một** phụ huynh, **tôi muốn** thấy thông báo khi đủ kết quả và biết tiến độ tính buổi, **để** hiểu vì sao ứng dụng đang gợi ý đổi mức hoặc giữ mức.
- **Điều kiện hoàn thành**: Thông báo xuất hiện trong vùng nhìn thấy của bố mẹ, kể cả khi đang xem cuối màn hình Tiến bộ. Khi chạm mức cao nhất hoặc thấp nhất, thông báo giải thích giữ mức hiện tại.
- Bố mẹ có thể dùng đánh giá các bài giao tiếp trong lịch mẫu của bé 2–4 tuổi, kể cả bài thực hành trực tiếp như ú òa hoặc đọc sách. Số buổi đã tính cũng hiện trong Lịch tuần.
- Đánh giá bài luyện chuyển hoạt động bằng thẻ lịch hoặc đồng hồ hình ảnh trong Lịch học được tính khi bé thực hành ở mức hiện tại. Hai buổi cùng tên được tính riêng nếu thuộc hai mục khác nhau trong lịch.

## 3. Luồng trải nghiệm

1. Xem bài theo nhóm tuổi hoặc mức luyện tập đã chọn.
2. Bố mẹ đánh giá các buổi trong Lịch tập.
3. Khi đủ dữ liệu nhất quán, bố mẹ xem gợi ý, xác nhận hoặc giữ mức hiện tại.

## 4. Ràng buộc UX

- Dùng học liệu, hình ảnh và hoạt động tương tác sẵn có. Hướng dẫn chi tiết mở khi chọn bài.
- Bố mẹ nhận lời nhắc chuyển động nhẹ và hỗ trợ giảm chuyển động.
