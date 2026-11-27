# Đặc tả: Tooltip tương tác khi di chuột trên biểu đồ Tiến bộ

## Bối cảnh

Ở **Bước 4: Biểu đồ Tiến bộ & Tổng kết Lộ trình**, phụ huynh cần di chuột vào bất kỳ điểm mốc hoặc cột/thanh dữ liệu nào trên 2 biểu đồ để xem ngay số liệu chi tiết, mức thay đổi và nguồn đóng góp mà không phải dò mắt xuống tận phần nhận xét bên dưới.

## Yêu cầu chức năng

1. **Biểu đồ Xu hướng cải thiện (`ProgressTrendChart`)**:
   - Hỗ trợ tương tác `hover` (`onMouseEnter` / `onMouseLeave`), bàn phím (`onFocus`) và chạm/click trên từng cột mốc (`T2..CN`, `Tuần 1..4`, `Q1..Q4`).
   - Khi đang di chuột vào mốc `i`:
     - Vẽ đường gióng dọc mảnh tại cột mốc đó và làm nổi bật 2 điểm dữ liệu (`Tương tác & Tự chủ`, `Căng thẳng / Meltdown`).
     - Hiện **Tooltip nổi** định vị thông minh theo tỉ lệ hoành độ của điểm đang trỏ (không tràn mép trái/phải) hiển thị:
       - Tên mốc (`T2`..`CN`, `Tuần 1`..`4`, `Q1`..`Q4`).
       - Điểm `Tương tác & Tự chủ` (kèm chênh lệch so với mốc trước nếu có).
       - Điểm `Căng thẳng / Meltdown` (kèm chênh lệch so với mốc trước nếu có).
       - Chi tiết hoạt động đóng góp tại mốc (số nhật ký từ bố mẹ, số lượt trò chơi đúng của bé, hoặc bài lịch tập hoàn thành).
   - Khi rời chuột ra khỏi biểu đồ (`onMouseLeave`), ẩn tooltip.

2. **Biểu đồ So sánh Trước vs. Sau lộ trình (`BeforeAfterChart`)**:
   - Mỗi nhóm vấn đề (`Giao tiếp & Xã hội`, `Hành vi lặp lại`, ...) hỗ trợ `hover` (`onMouseEnter` / `onMouseLeave`), `onFocus` và chạm/click.
   - Khi di chuột vào nhóm bất kỳ:
     - Tô nền highlight cho hàng đang xem.
     - Hiện **Tooltip nổi** hiển thị tên nhóm, điểm **Trước lộ trình**, điểm **Sau lộ trình** (`+X điểm`), số nhật ký / lượt trò chơi đóng góp và ghi nhận chi tiết (`highlight`).
   - Khi rời chuột ra khỏi biểu đồ (`onMouseLeave`), ẩn tooltip.
