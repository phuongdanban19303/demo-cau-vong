# Bật tiếng thẻ trên điện thoại

- Phạm vi tại [[../02-Specs/bat-am-thanh-the-tren-dien-thoai]].
- Red xác nhận bảng đang tắt tiếng không có đường bật trực tiếp.
- Thêm nút Bật âm thanh và Tắt âm thanh ngay trong bảng thẻ và màn phản hồi. Cú chạm bật kích hoạt Web Audio và phát câu mẫu trong cùng trình xử lý sự kiện, lưu thiết lập để dùng sau tải lại.
- Bật tiếng từ trạng thái im lặng là thao tác chủ động, không tạo yêu cầu hỗ trợ. Thẻ Ồn quá tiếp tục tắt tiếng.
- npm run verify đạt kiểu, lint, định dạng, 120 test trong 22 tệp và production build. Test kiểm tra thứ tự kích hoạt trước đọc, lưu lựa chọn và bật lại sau Ồn quá.
- Chrome riêng 390 × 844 với thao tác chạm theo tọa độ xác nhận nút bật phát MP3 mẫu, giữ thiết lập qua tải lại, thẻ Giúp con và Đọc lại phát đúng MP3, tắt và Ồn quá giữ im lặng, bật lại được ngay trên màn phản hồi.
- Tham khảo WebKit về thao tác người dùng khi phát audio trên iOS. Chưa có thiết bị iPhone thật để kiểm tra loa. Bản sửa trong workspace, không có thao tác triển khai Vercel trong phiên.
- Supermemory chưa kết nối.
