# Plan: Đoạn giới thiệu trước đăng ký

- **Ngày lập**: 2026-12-03
- **Đặc tả**: [Đoạn giới thiệu trước đăng ký](../02-Specs/gioi-thieu-truoc-dang-ky.md)

1. Cập nhật test cho ba chủ đề quảng cáo và kiểm tra lại tự mở màn slide sau 12 giây, Bỏ qua, giảm chuyển động và hai biểu mẫu.
2. Tạo ba tranh với ImageGen, thay chữ và cho mỗi banner một khối hình và nội dung. Giữ màn bốn slide sau quảng cáo.
3. Kiểm tra giữ và thả bằng đồng hồ giả lập, sau đó bổ sung xử lý sự kiện và giữ thời gian còn lại của cảnh.
4. Chạy `npm run verify`. Dùng subagent `browser` kiểm tra trên các khổ điện thoại và desktop.
