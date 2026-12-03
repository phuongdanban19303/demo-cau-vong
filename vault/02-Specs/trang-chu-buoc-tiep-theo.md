# Spec: Trang chủ theo tiến độ

- **Ngày tạo**: 2026-12-03
- **Trạng thái**: Implemented

## 1. Mục tiêu

Tạo màn hình mở đầu cho phụ huynh với một việc nên làm tiếp, tiến độ thật và đường dẫn từ tìm hiểu đến thực hành.

## 2. Hành vi

- Đưa khối Bước tiếp theo lên đầu. Khi hồ sơ đã lưu và lịch hôm nay có bài chưa làm, CTA mở tab Hôm nay. Trong các trường hợp còn lại, CTA mở chủ đề đầu tiên còn thiếu. Sau ba chủ đề, CTA mở hồ sơ hoặc Góc Học Tập theo trạng thái hồ sơ.
- Hiển thị ba chủ đề trong một cụm, với thanh tiến độ thật, một gợi ý kế tiếp và dấu xác nhận cho chủ đề đã mở. Phụ huynh tự chọn thứ tự xem.
- Đặt năm banner trong khu vực Khám phá thêm. Giữ điểm đến của từng banner, cuộn đến đúng phần khi chọn hai banner cuối.
- Đưa góc nhìn về phổ tự kỷ về một khối có nội dung mở rộng theo nhu cầu. Khối thực hành có lối vào hồ sơ hoặc học liệu và lối vào Lịch tập cho hồ sơ đã hoàn tất.
- Dùng minh họa 2D của Cùng Con và nội dung đang có. Hiển thị tốt bằng bàn phím và ở khổ điện thoại 320–390 px.

## 3. Tiêu chí nghiệm thu

- Ở 0/3, CTA mở chủ đề đầu tiên. Ở 2/3, CTA mở chủ đề còn thiếu. Gợi ý thay đổi sau khi mở chủ đề.
- Khi còn bài trong lịch hôm nay và đã lưu hồ sơ, CTA hiển thị số bài còn lại và mở tab Hôm nay.
- Ở 3/3, CTA mở đúng hồ sơ hoặc học liệu. Nút Lịch tập đi đến tab đang có.
- Ba chủ đề, năm banner, nguồn tham khảo và phần mở rộng vẫn truy cập được. Popup cuối trang chỉ có thể xuất hiện sau khi người dùng cuộn xuống.
