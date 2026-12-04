# Checkpoint: 2026-12-04 — Bài tập theo độ tuổi

## 1. Đã hoàn thành

- `/spec`: Viết user story và đặc tả cho ba nhóm tuổi, lượt đánh giá và quyền xác nhận của bố mẹ.
- `/plan`: Mô tả cách kiểm thử nội dung, lịch sử và đồng bộ giữa Góc học tập với Lịch tập. Lần chạy đầu báo định dạng của bản kế hoạch và đã sửa bằng Prettier.
- `/build`: Thêm 15 bài gợi ý, lưu mức luyện tập riêng và bổ sung cách tập cho buổi phù hợp sắp tới. Các kiểm thử mới thất bại trước khi triển khai và đã đạt sau khi triển khai.
- `/test`: Kiểm tra chọn nhóm, xác nhận tăng hoặc giảm mức, từ chối, tải lại và giữ lịch sử trong bộ kiểm thử.
- Sau phản hồi của người dùng, chuyển bộ bài sang Góc của con và chỉ hiển thị mức đang áp dụng. Kiểm tra mở bài, giữ mức khi tải lại và lưu lượt chơi chờ bố mẹ xác nhận.

## 2. Kết quả kiểm tra

- `npm run verify`: Qua typecheck, lint, format, 281 test và build.
- Kiểm tra trên Chrome chưa chạy được vì yêu cầu cấp quyền điều khiển hết thời gian.
- Bộ kiểm thử và Vite vẫn báo cảnh báo React `act` và kích thước chunk vốn có từ lần kiểm tra ban đầu.

## 3. Ghi chú phiên

- Mức luyện tập độc lập với tuổi hồ sơ. Cần ba buổi có đánh giá mới để gợi ý tiếp sau khi bố mẹ quyết định.

## 4. Thông báo khi đánh giá đủ ba buổi

- Cập nhật story, spec và kế hoạch để bố mẹ thấy số buổi được tính và nhận thông báo nổi khi lưu kết quả đủ điều kiện.
- Bổ sung ba trường hợp kiểm thử cho dữ liệu cũ, thông báo đổi mức và thông báo ở mức cao nhất. Đã ghi nhận lỗi trước khi sửa và cả 9 kiểm thử của tính năng đạt sau thay đổi.
- Tính các buổi cũ thuộc bộ bài đang áp dụng và tiếp tục giữ yêu cầu xác nhận của bố mẹ khi đổi mức.
- `npm run verify` qua typecheck, lint và định dạng. Một test tích hợp hết thời gian khi chạy toàn bộ với cấu hình mặc định, đạt khi chạy riêng. Chạy lại cả bộ với `--maxWorkers=3 --testTimeout=12000` đạt 285/285.
