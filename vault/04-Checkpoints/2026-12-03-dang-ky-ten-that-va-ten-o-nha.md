# Checkpoint: Đăng ký tên thật và tên gọi ở nhà

- Yêu cầu: Thêm ô “Tên thật của con” và đổi nhãn “Tên gọi của bé” thành “Tên gọi ở nhà của bé” ở bước 3 đăng ký.
- Đã thêm ImeInput và kiểm tra tên thật/tên ở nhà bắt buộc, loại khoảng trắng đầu/cuối khi lưu. Tên ở nhà giữ trong `child.name`; tên thật lưu riêng ở `child.fullName`.
- Thêm trường tùy chọn `fullName` trên bản ghi tài khoản đã lưu và ChildProfile để tương thích tài khoản cũ/demo. Khởi tạo workspace và tải lại hồ sơ chính/bản nháp giữ cả hai tên. Không đổi schema hoặc luồng banner.
- Story, spec và plan theo slug `dang-ky-ten-that-va-ten-o-nha` đã hoàn tất.
- TDD: Test đầu thất bại vì nhãn cũ, thiếu tên thật và dữ liệu không lưu/khôi phục tên thật; sau sửa, 16 test liên quan đạt. Thêm trường hợp tài khoản cũ không có fullName vẫn đăng nhập. Test App toàn luồng được cập nhật để nhập cả hai tên.
- Review độc lập không phát hiện lỗi quan trọng trong phạm vi thay đổi.
- `npm.cmd run verify` cuối exit 0: typecheck, lint, format, toàn bộ 252 test và build đạt. Log: `output/verify-child-names-final.log`. Cảnh báo React act và bundle lớn hiện có không làm thất bại harness.
- Giữ các thay đổi đang có trong workspace; không commit/publish. Supermemory không kết nối nên lưu ngữ cảnh bằng checkpoint cục bộ.
