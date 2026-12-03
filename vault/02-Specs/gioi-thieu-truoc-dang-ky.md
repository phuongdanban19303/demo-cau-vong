# Spec: Đoạn giới thiệu trước đăng ký

- **Ngày tạo**: 2026-12-03
- **Trạng thái**: Implemented

## Ba banner quảng cáo

| Thời điểm | Tiêu đề                | Tóm tắt                                           |
| --------- | ---------------------- | ------------------------------------------------- |
| 0–4 giây  | Phổ tự kỷ là gì?       | Khác biệt phát triển, với nhu cầu hỗ trợ đa dạng. |
| 4–8 giây  | Cho bố mẹ có con tự kỷ | Hiểu con và tìm bài tập phù hợp.                  |
| 8–12 giây | Bắt đầu thế nào?       | Tạo hồ sơ, chọn bài tập và theo dõi lịch.         |

Mỗi banner gồm một tranh 2D, một tiêu đề và một câu ngắn trong cùng thẻ. Phần giải thích về phổ tự kỷ tham khảo [WHO](https://www.who.int/en/news-room/fact-sheets/detail/autism-spectrum-disorders).

## Trải nghiệm

- Quảng cáo tự phát một lượt khi mở app, chuyển cảnh và chuyển động nhẹ. Sau tổng cộng 12 giây chạy, app tự mở màn bốn slide giới thiệu.
- Nhấn giữ ở hình hoặc chữ của banner sẽ dừng chuyển cảnh, chuyển động và thanh tiến độ. Thả tay tiếp tục từ thời điểm dừng. Đưa tiêu điểm bàn phím vào banner cũng tạm dừng cho tới khi rời tiêu điểm.
- Không có âm thanh. Chữ hiển thị bằng HTML để dấu tiếng Việt rõ ở các kích thước màn hình.
- Nút **Bỏ qua** ở dưới quảng cáo đưa đến đúng màn bốn slide. Màn đó tự chuyển slide và có nút **Tạo tài khoản** và **Đăng nhập**. Khi quay lại từ biểu mẫu, người dùng trở về màn slide.
- Khi thiết bị bật giảm chuyển động, app vào thẳng màn slide và người dùng có thể chọn slide thủ công.
- Giao diện hoạt động trên điện thoại 320–390 px và desktop. Người đã có phiên đăng nhập vào app theo luồng hiện có.
