# Spec — Góc Học Tập 16 bài

- **Trạng thái** — Implemented
- **Ngày tạo** — 2026-12-07
- [User Story](../06-User-Stories/goc-hoc-tap-16-bai.md)
- [Kế hoạch nghiệm thu](https://chatgpt.com/space/page_4a2992e28d2c819198f25cadc918bed5)
- [Bảng tra cứu](https://docs.google.com/spreadsheets/d/1Ds1Z6Xo8Fkk5eJ5xPnmiJxnKlbYen9cZZGgtuWwxgv0/edit#gid=900297563)

## 1. Mục tiêu

Phụ huynh chọn một kỹ năng theo tuổi, xem minh họa và tự kiểm tra cách áp dụng dựa trên hai phần scan của sách _Đánh thức ngôn ngữ ở trẻ tự kỷ_ trong `docs/`. Số trang hiển thị theo trang in.

## 2. Yêu cầu chức năng

- Giữ cổng hồ sơ đã lưu trong `DemoShell` và điểm vào `ParentMobileShell`. Hồ sơ có ngày sinh đầy đủ dùng số tháng tuổi đã tròn để chọn mặc định. Dùng khoảng 24–47, 48–71, 72–96 và từ 97 tháng. Với dữ liệu còn thiếu hoặc dưới 24 tháng, chọn “Tất cả”.
- Dùng giao của tuổi và nhóm bài. Giữ đúng 16 mã, phân bố 3 + 3 + 3 + 3 + 2 + 2. Mỗi bài có một mã cố định và có thể thuộc nhiều tuổi. Nhóm tuổi biên tập lấy từ các ca gắn với bài trong Sheet, bỏ CA36 chưa rõ tuổi.
- Chỉ đưa bài đủ video demo, bài đọc có nguồn và trắc nghiệm có đáp án, giải thích, trang nguồn vào danh mục. Dùng nguồn đã đọc rõ. Viết diễn giải ngắn theo nội dung đã đối chiếu.
- Mở một trang có địa chỉ theo mã bài, nút quay lại và ba tab. Demo dùng chung Ca 16 V5, có nhãn, chỉ phát khi bấm và dừng khi rời tab. Lưu kết quả đã đạt với mã bài ổn định. Làm lại xóa lượt trả lời đang hiển thị.
- Quay lại khôi phục hai bộ lọc, vị trí cuộn và tiêu điểm trên thẻ. Giữ luồng học liệu theo hồ sơ và chi tiết Lịch học.

## 3. Tiêu chí nghiệm thu

- Hồ sơ chưa lưu thấy cổng hồ sơ cả khi điều hướng trực tiếp. Hồ sơ cũ thiếu ngày sinh mặc định “Tất cả”. Các giá trị 47, 48, 71, 72, 96 và 97 tháng phân nhóm đúng.
- Tuổi và nhóm bài trả đúng các mã sau khi áp dụng đồng thời. Nhóm không có bài cho phép đổi bộ lọc. Bài thiếu một trong ba phần bị loại.
- Một bài mở từ hai độ tuổi có cùng địa chỉ và kết quả. Đáp án đúng, sai và thao tác làm lại cập nhật phản hồi đúng nguồn.
- Danh mục và ba tab dùng được bằng bàn phím hoặc cảm ứng ở 320, 360, 390, 430, 768 CSS px, và ở zoom 200%. Sai số tràn ngang tối đa 1 CSS px. Chuyển động nhẹ và tắt hiệu ứng tại `prefers-reduced-motion: reduce`.

## 4. Ranh giới triển khai

Bổ sung danh mục, dữ liệu bài và trang bài vào `src/features/solutions/`. `DemoShell` giữ cổng truy cập và lưu tiến độ theo hồ sơ. `LearningMaterialDetail` tiếp tục phục vụ các luồng hiện có.
