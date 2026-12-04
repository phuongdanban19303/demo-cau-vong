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

## 5. Đánh giá trong lịch mẫu của bé 2–4 tuổi

- Tái hiện lỗi trên lịch mẫu giao tiếp có bốn bài mỗi tuần. Trước sửa, bộ đếm chỉ nhận bài có hoạt động tương tác.
- Cập nhật hướng dẫn và điều kiện tính buổi cho các bài thực hành giao tiếp trực tiếp. Lịch tuần hiển thị số buổi đã tính và kết quả ba buổi gần nhất khi giữ mức.
- Kiểm thử hồi quy dữ liệu đã lưu và thử luồng đánh giá ba buổi từ Lịch tuần. Hai trường hợp thất bại trước khi sửa. Sau khi sửa, cả 12 kiểm thử liên quan đạt.
- `npm run verify` đạt đủ các bước với 288/288 kiểm thử và build thành công.

## 6. Đánh giá trong lịch luyện chuyển hoạt động

- Tái hiện trường hợp Tiến bộ có 16 buổi đã lưu cho bài thẻ Bây giờ – Tiếp theo và đồng hồ màu, nhưng bộ đếm chưa tính các buổi này.
- Thêm các bài thực hành trực tiếp của nhóm chuyển hoạt động và mở rộng cách chơi vào cách phân loại buổi tập. Các mục theo dõi sức khỏe vẫn hiển thị trong nhật ký.
- Kiểm thử các buổi trùng tên ở nhiều ngày và mở lại Tiến bộ với 16 đánh giá đã lưu. Ba trường hợp thất bại trước khi sửa. Sau khi sửa, cả 15 kiểm thử liên quan đạt.
- `npm run verify` đạt đủ các bước với 291/291 kiểm thử và build thành công.
