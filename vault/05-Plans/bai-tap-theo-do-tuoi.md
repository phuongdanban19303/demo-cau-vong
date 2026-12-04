# Plan: Bài tập theo độ tuổi

- **Ngày lập**: 2026-12-04
- **Spec liên quan**: [Bài tập theo độ tuổi](../02-Specs/bai-tap-theo-do-tuoi.md)
- **Tuân thủ**: `AGENTS.md` (TDD, kiểm tra và checkpoint).

## 1. Mục tiêu thay đổi

Thêm nội dung theo mức luyện tập và gợi ý điều chỉnh dựa trên đánh giá của bố mẹ trong lịch tập.

## 2. File dự kiến thay đổi

| Khu vực                                                | Mục đích                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| `activities/data/agePractice.data.ts`                  | Nội dung thực hành ba nhóm tuổi và cách hỗ trợ theo mức.   |
| `demo-shell/services/practiceLevel.ts` và bài kiểm thử | Xét đánh giá, điều chỉnh buổi tương lai và lưu quyết định. |
| `demo-shell/components/`                               | Bộ bài theo tuổi và lời nhắc xác nhận trong luồng bố mẹ.   |
| `demo-shell/services/familyStateStorage.ts`            | Đọc mức luyện tập trong dữ liệu gia đình.                  |
| `roadmap/`                                             | Đọc cách tập theo mức trong lịch và buổi tập.              |

## 3. Thứ tự TDD

1. Kiểm thử bảng bài học, biên nhóm, đánh giá lặp và giữ lịch sử.
2. Kiểm thử giao diện Góc của con và Lịch tập cùng đổi mức khi xác nhận. Đi từ bộ bài của con vào hoạt động tương tác và kiểm tra dữ liệu buổi chờ bố mẹ xác nhận.
3. Chạy `npm run verify` và rà soát luồng bố mẹ.

## 4. Kiểm tra khả năng nhìn thấy gợi ý

1. Kiểm thử tính buổi chơi cũ và trạng thái tại biên mức trong `practiceLevel.test.ts`.
2. Kiểm thử hiện thông báo nổi sau khi bố mẹ lưu buổi thứ ba, đóng thông báo và xem lại trong `AgePracticeFlow.test.tsx`.
3. Dùng chung kết quả xét mức cho thông báo nổi và thẻ Tiến bộ. Giữ thao tác xác nhận mức qua hộp thoại hiện tại.

## 5. Tính đánh giá từ bài giao tiếp trong lịch mẫu

1. Kiểm thử ba buổi trong lịch giao tiếp do `generateTimetable` tạo cho bé 2–4 tuổi, gồm bài không có trò trên màn hình.
2. Dùng chung cách nhận diện và hướng dẫn bài theo mức cho bộ đếm và chi tiết lịch. Hiển thị tiến độ đếm ngay trong Lịch tuần.
3. Kiểm thử lưu từng đánh giá từ Lịch tuần đến khi xuất hiện đề xuất mức 4–6 tuổi.

## 6. Tính đánh giá từ lịch luyện chuyển hoạt động

1. Kiểm thử nhật ký của lộ trình `Căng thẳng khi đổi việc` với thẻ Bây giờ – Tiếp theo và đồng hồ màu, gồm bài trùng tên ở các ngày khác nhau.
2. Mở rộng danh mục bài thực hành trực tiếp trong `taskPractice.ts` để lịch và bộ đếm dùng chung điều kiện.
3. Kiểm thử mở Tiến bộ với đánh giá đã lưu ở mức 2–4 tuổi và 4–6 tuổi. Kiểm tra thông báo giữ mức hoặc đề xuất giảm mức.
