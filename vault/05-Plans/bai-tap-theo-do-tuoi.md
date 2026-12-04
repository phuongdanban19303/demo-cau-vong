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
