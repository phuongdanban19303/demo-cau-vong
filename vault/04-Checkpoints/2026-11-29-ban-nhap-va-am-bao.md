# Bản nháp hỗ trợ và âm báo

- Phạm vi tại [[../02-Specs/sua-ban-nhap-va-am-bao]] do người dùng duyệt.
- Red tái hiện mất kết quả khi mở ABC và giọng nhắc phát lại sau Ồn quá. Cập nhật test mẫu rỗng theo thẻ hỗ trợ đã được ẩn.
- Kết quả hỗ trợ là dữ liệu được lưu khi nhập, không đánh dấu đã hỗ trợ. ABC nhận bản nháp từ yêu cầu.
- remindersMuted lưu theo gia đình và sao lưu trình diễn, mặc định false cho dữ liệu cũ. Các nhắc chuyển việc và giải trí giữ thông báo hình, chặn chuông và giọng đọc khi tắt âm. Nút Bật lại âm báo thuộc Góc con.
- npm run verify đạt kiểu, lint, định dạng, 119 test trong 22 tệp và production build.
- Chrome riêng 390 × 844 xác nhận nội dung hỗ trợ điền vào ABC vẫn chưa ghi bản ABC hoặc xác nhận yêu cầu. Chế độ tắt âm giữ sau tải lại, cảnh báo hình hiện trong lúc không có lệnh phát âm thanh. Bấm thực tế nút Bật lại âm báo hoạt động và mốc sau có lệnh phát âm trở lại. Đã dừng trình duyệt thử và Vite.
- Supermemory chưa kết nối trong phiên.
