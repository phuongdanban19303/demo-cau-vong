# Bật tiếng thẻ ngay trên điện thoại

Người dùng yêu cầu sửa trạng thái im lặng trong bảng Con cần ngày 2026-11-29.

- Có nút Bật âm thanh ngay trong bảng khi âm đọc thẻ đang tắt, và Tắt âm thanh khi bật, kể cả màn phản hồi thẻ.
- Cú chạm bật gọi unlockSpeechAudio và đọc thử trực tiếp trong trình xử lý sự kiện, lưu quickNeedSoundEnabled và thoát trạng thái im lặng đã chọn trước đó.
- Không tạo yêu cầu hỗ trợ từ thao tác bật tiếng. Đóng hoặc tải lại vẫn giữ thiết lập.
- Thẻ Ồn quá tiếp tục chủ động tắt tiếng. Bật lại luôn là thao tác người dùng.
- Nhãn hiển thị mô tả cài đặt tiếng thẻ của ứng dụng, không khẳng định đã thay đổi quyền hệ điều hành.

Kiểm tra hồi quy luồng bật từ dữ liệu cũ, qua tải lại, đọc thẻ, tắt và chọn Ồn quá. Chạy đầy đủ harness.
