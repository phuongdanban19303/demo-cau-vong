# Rà soát demo cho trẻ và phụ huynh

Ngày 27/11/2026. Phạm vi gồm hai chế độ, 5 nhóm với 16 hoạt động cùng người lớn, 10 trò kiếm sao, học liệu, lịch, nhật ký, tiến bộ và 3 ứng dụng giải trí mô phỏng. Phiên rà soát tập trung vào các thao tác và dữ liệu mà gia đình sẽ thấy khi demo.

## Kết quả kiểm tra

- Đã chạy một lượt đủ 60 giây bằng Chrome ở kích thước 390 × 844 với hồ sơ riêng. Phụ huynh đặt Vẽ tranh giá 3 sao/1 phút, nạp 5 sao, trẻ đổi và còn 2 sao. Quay về rồi chơi tiếp giữ nguyên số dư. Đã thấy lời nhắc hình ở hai mốc, bảng vẽ khóa khi hết giờ và thẻ báo thiếu 1 sao khi thử đổi tiếp. Đo điểm ảnh của canvas trước và sau khi quay lại xác nhận lỗi mất nét cũ trên bảng đang chơi. Lượt trình duyệt dùng chế độ nhắc bằng hình.
- TypeScript và ESLint đạt. Bộ Vitest chạy riêng đạt 64/64 ca trong 9 tệp. Bản dựng production thành công. Vite có cảnh báo kích thước gói.
- `npm run verify` dừng ở Prettier với 76 tệp. Danh mục âm thanh có 289 đường dẫn MP3 riêng biệt, tất cả có tệp tương ứng trong repo.
- Bộ test hiện có bao phủ chọn vai trò, xếp bài Cất giày, kết thúc sớm, ghi nhận, quay lại bài luân phiên, cộng sao và đếm ngược 1 phút. Một số ca đổi sao và báo trước trùng nội dung trong `src/App.test.tsx`. Ca kiểm tra hai tab gọi lần lượt trong một môi trường chạy.

## Các việc ưu tiên trước buổi demo

| Luồng               | Hiện tượng và điều kiện tái hiện                                                                                                                                               | Tiêu chí sửa                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tiến bộ             | Một đáp án đúng, chưa có nhật ký, vẫn suy ra “giảm Meltdown” 1% trong tuần. Điểm và phần trăm tương tác cũng dựa trên trọng số ấn định.                                        | Điều chỉnh cả đặc tả tiến bộ và giao diện. Báo số lượt chơi, bài trong lịch đã làm và mức hỗ trợ đã ghi nhận.                                             |
| Đổi sao             | Khi mô phỏng hai lượt đọc số dư trước khi lượt nào kịp ghi, ví 5 sao cho đổi hai app giá 2 và 3. Cả hai báo thành công, dữ liệu cuối chỉ còn một lượt và dư 2 sao.             | Tuần tự hóa giao dịch và đối soát ví, lịch sử, quyền mở. Hai lượt hợp lệ phải lưu cả hai và còn 0 sao. Thử bằng hai trang trình duyệt độc lập cùng nguồn. |
| Vẽ tranh            | Mở lại bảng vẽ trong thời hạn có dữ liệu nét vẽ nhưng canvas mới chưa được vẽ lại. Nếu trẻ vẽ thêm, ảnh mới có thể thiếu nét trước. Nét đang vẽ lúc hết giờ cũng cần được lưu. | Thử bằng canvas thật. Vẽ hai màu qua hai lần mở, kiểm tra tranh sau khi hết giờ giữ cả hai nét.                                                           |
| Báo sắp hết giờ     | Lời “Còn 30 giây” tồn tại đến khi hiện lời nhắc 10 giây. Chọn đích “Chọn hoạt động mới” hiện dùng cùng thao tác quay về trang chủ.                                             | Khi đồng hồ còn 11 giây, lời nhắc phù hợp với thời gian còn lại. Sau khi hết giờ, trẻ đến đúng màn hình đã được báo trước.                                |
| Học liệu và nhật ký | Bài rửa tay dùng ảnh giày ở bước lau khô. Bài dọn đồ chơi cũng dùng minh họa giày. Với một số kết quả độc lập, bài Ú òa hoặc Xếp tháp có thể ghi “lăn bóng”.                   | Rà từng ảnh và từng câu nhật ký của cả 16 bài bằng mục tiêu của chính bài đó.                                                                             |

## Các trường hợp cần đưa vào đợt sửa tiếp theo

- Bộ tính tiến bộ với 1 bài trong lịch, 0 bài hoàn thành và 1 bản ghi “Chưa thực hiện” cho kết quả 100% “Duy trì lộ trình”. Tính tỉ lệ từ mã nhiệm vụ đã hoàn thành và tổng nhiệm vụ của kỳ. Hiển thị riêng số buổi đã ghi nhật ký.
- Lịch thủ công ghi cố định tuần 1 và Góc của con cũng lọc tuần 1. Khi thêm bài cho một ngày ở tuần 2, cần lưu đúng tuần và kiểm tra lịch mà trẻ nhận.
- Khi trẻ chọn vật thật, trạng thái gửi sang phần xác nhận của phụ huynh có thể vẫn là thao tác trên màn hình. Kiểm tra cả chọn món qua cử chỉ và ghép tất thật.
- Khi một buổi được xác nhận hôm sau, nhật ký hiện có thể lấy ngày xác nhận làm ngày diễn ra hoạt động. Lưu riêng hai thời điểm để báo cáo tuần đúng ngày.
- Một lượt đổi kết thúc sớm vẫn có thể hiện “Đang dùng” ở lịch sử. Nếu bố mẹ sau đó chuyển app sang “Mở tự do”, cờ kết thúc của lượt cũ có thể làm app mở thẳng vào màn hình kết thúc.

Các điểm mã cần sửa nằm trong `src/features/progress/services/progressCalculator.ts`, `src/features/rewards/services/rewardRedemption.ts`, `src/features/rewards/components/EntertainmentAppView.tsx`, `src/features/activities/data/activities.data.ts`, `src/features/activities/components/ActivitySession.tsx` và `src/features/demo-shell/components/DemoShell.tsx`.
