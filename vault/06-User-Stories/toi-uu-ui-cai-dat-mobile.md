# User Stories: Tối ưu UI trang Cài đặt Mobile & Bảng giao tiếp nhanh

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-03
- **Spec liên quan**: [toi-uu-ui-cai-dat-mobile.md](../02-Specs/toi-uu-ui-cai-dat-mobile.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh sử dụng App Cầu Vồng trên điện thoại di động.
- **Bối cảnh & Nhu cầu cốt lõi**: Cần trang Cài đặt gọn gàng, đồng nhất cỡ chữ và bố cục kiểu ứng dụng mobile, không bị chồng chéo giao diện với thanh điều hướng dưới cùng, tách phần cấu hình Bảng giao tiếp nhanh sang màn hình con riêng, và bảo vệ nút Đăng xuất ở cuối trang bằng hộp thoại xác nhận.

---

## 2. Danh sách User Stories

### US-01: Nút Đăng xuất ở cuối trang kèm xác nhận

- **Là một** phụ huynh,
- **Tôi muốn** nút Đăng xuất được đặt ở cuối cùng của trang Cài đặt và hiển thị hộp thoại xác nhận khi chạm vào,
- **Để** không chạm nhầm làm đăng xuất ngoài ý muốn và dễ tìm thấy thao tác tài khoản ở cuối màn hình.
- **Điều kiện hoàn thành (DoD)**:
  - Nút Đăng xuất không còn nằm trong thẻ thông tin phụ huynh ở giữa trang.
  - Nút Đăng xuất nằm ở cuối trang Cài đặt (khi đang đăng nhập).
  - Chạm Đăng xuất mở hộp thoại xác nhận có nút Hủy và Xác nhận đăng xuất; chỉ gọi `onSignOut` khi người dùng xác nhận.

### US-02: Thu gọn Bảng giao tiếp nhanh thành 1 nút bấm mở trang con

- **Là một** phụ huynh,
- **Tôi muốn** mục Bảng giao tiếp nhanh “Con cần…” trong Cài đặt chỉ hiển thị thẻ tóm tắt gọn với 1 nút bấm để mở sang trang thiết lập riêng,
- **Để** màn hình Cài đặt chính ngắn gọn, nhất quán với mục Quản lý giờ giải trí và dễ thao tác trên điện thoại.
- **Điều kiện hoàn thành (DoD)**:
  - Màn hình Cài đặt chính chỉ hiển thị thẻ tóm tắt gọn (số thẻ ưu tiên đang chọn, trạng thái giọng đọc) và 1 nút bấm điều hướng.
  - Chạm nút sẽ chuyển vào trang thiết lập Bảng giao tiếp nhanh có nút Quay lại cài đặt, chọn 1–2 thẻ ưu tiên, bật/tắt giọng đọc và nút mở Bản in thẻ.

### US-03: Đồng nhất phông cỡ chữ, layout thẻ và tối ưu mobile tránh chồng chéo

- **Là một** phụ huynh dùng demo trên màn hình điện thoại,
- **Tôi muốn** tất cả thẻ trong trang Cài đặt đồng nhất kích thước chữ, khoảng cách, cấu trúc tiêu đề – nội dung – nút bấm và thanh điều hướng đáy không đè lên nội dung,
- **Để** trải nghiệm giống ứng dụng di động thực thụ, dễ đọc và không bị chồng chéo giao diện.
- **Điều kiện hoàn thành (DoD)**:
  - Hệ thống class CSS thống nhất cho card header, title, subtitle, detail row, action button trên trang Cài đặt và các trang con.
  - Thanh điều hướng đáy `.bottom-nav` bám sát đáy màn hình với nền đục/mờ che phủ sạch, đủ khoảng đệm dưới cùng để nội dung không bị cắt hoặc chui dưới góc thanh điều hướng.
