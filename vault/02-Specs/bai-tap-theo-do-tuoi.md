# Spec: Bài tập theo độ tuổi và điều chỉnh lộ trình

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-04

## 1. Mục tiêu và ngữ cảnh

Dùng ba nhóm từ 2 đến dưới 4, từ 4 đến dưới 6 và từ 6 đến dưới 8 tuổi làm điểm bắt đầu. Mức luyện tập đã được bố mẹ xác nhận được lưu riêng với ngày sinh. Nội dung là hoạt động giáo dục tại nhà. Tham khảo gợi ý hoạt động của CDC cho [2 tuổi](https://www.cdc.gov/act-early/milestones/2-years.html), [4 tuổi](https://www.cdc.gov/act-early/milestones/4-years.html), [5 tuổi](https://www.cdc.gov/act-early/milestones/5-years.html) và [6–8 tuổi](https://stacks.cdc.gov/view/cdc/155268).

## 2. Yêu cầu chức năng

- Góc của con chỉ hiện bộ bài theo năm kỹ năng của nhóm tuổi hoặc mức luyện tập đang áp dụng. Chạm vào thẻ để bắt đầu bài tương tác ở chế độ của con. Góc học tập giữ thư viện học liệu của bố mẹ.
- Lịch tập hiển thị mức gợi ý, kèm cách thực hành cho các buổi kỹ năng có hoạt động phù hợp. Các bài liên quan chăm sóc sức khỏe, an toàn và sinh hoạt cố định giữ nguyên.
- Gợi ý tăng hoặc giảm một mức trong Lịch tập sau ba buổi kỹ năng khác nhau gần nhất được bố mẹ xác nhận, cùng ở mức chủ động tốt hoặc cùng còn khó. Tính các buổi có trong lịch và bài tương tác ở Góc của con được thực hành đúng mức đang áp dụng. Buổi chơi cũ chưa có thông tin mức vẫn được tính nếu bài thuộc bộ hiện tại. Mức làm cùng bố mẹ giữ nhịp hiện tại.
- Thông báo nổi dành cho bố mẹ xuất hiện khi có đủ kết quả nhất quán, kể cả khi lưu buổi chơi hoặc đang xem Tiến bộ ở cuối trang. Có thể đóng thông báo và xem lại thông tin trong Lịch học. Khi chạm biên nhóm, thông báo giải thích giữ mức hiện tại.
- Tiến bộ hiển thị số buổi kỹ năng đã được tính để phân biệt với tổng số buổi trong nhật ký.
- Bố mẹ có thể xác nhận hoặc giữ mức hiện tại. Sau mỗi quyết định cần có ba buổi mới. Khi đổi, lưu mức cùng hướng dẫn của buổi chưa tập từ hôm nay. Giữ nguyên mục tiêu, giờ tập, buổi đã ghi nhận hoặc đang thực hiện, điểm thưởng và tuổi hồ sơ.
- Hiệu ứng nhấn nhẹ chạy hữu hạn trên giao diện bố mẹ và tắt khi thiết bị yêu cầu giảm chuyển động.

## 3. Tiêu chí nghiệm thu

- Hồ sơ ở các nhóm tuổi khác nhau nhận các bộ bài khác nhau trong Góc của con. Giao diện của con không có bộ chọn hoặc nút đổi mức.
- Kết quả lẫn lộn, lặp lại cùng buổi hoặc chạm biên nhóm không tạo đề xuất đổi mức.
- Lưu đánh giá thứ ba đúng điều kiện xuất hiện thông báo nổi có nút xem gợi ý. Ở mức cao nhất, ba buổi chủ động tốt hiển thị thông báo giữ mức và không có nút áp dụng mức mới.
- Sau xác nhận, Góc của con và Lịch tập cùng đổi mức. Từ chối và tải lại không làm đề xuất cũ xuất hiện lại. Hồ sơ cũ đọc được khi chưa lưu mức.

## 4. Thiết kế kỹ thuật

- `activities` chứa nội dung gợi ý, `roadmap` hiển thị cách tập theo mức, `demo-shell` quản lý đề xuất và lưu trạng thái gia đình.
- Tiêu chí ba buổi là quy tắc của ứng dụng, phục vụ nhắc bố mẹ cân nhắc mức luyện tập.
