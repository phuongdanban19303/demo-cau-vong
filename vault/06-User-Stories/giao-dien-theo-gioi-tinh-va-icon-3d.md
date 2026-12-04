# User Stories: Giao diện & Icon 3D theo Giới tính của Bé (Bé trai / Bé gái)

- **Trạng thái**: Linked to Spec
- **Ngày tạo**: 2026-12-04
- **Spec liên quan**: [giao-dien-theo-gioi-tinh-va-icon-3d.md](../02-Specs/giao-dien-theo-gioi-tinh-va-icon-3d.md)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh (Bố / Mẹ) và Bé (2–8 tuổi) đang sử dụng ứng dụng Cùng Con.
- **Bối cảnh & Nhu cầu cốt lõi**:
  - Bé trai thường hào hứng với hình tượng anh hùng (siêu nhân), chú mèo máy (cảm hứng Doraemon), tên lửa, khủng long; bé gái thường yêu thích công chúa băng giá (cảm hứng Elsa), vương miện công chúa, kỳ lân, bướm tiên.
  - Khi vào app, phụ huynh muốn chọn giới tính cho bé để giao diện và hệ thống icon 3D tự động đổi sang chủ đề sinh động, vui nhộn phù hợp với bé mà vẫn giữ màu pastel dịu mắt, an toàn giác quan và không thay đổi các luồng chức năng khác.
  - Toàn bộ giao diện trên mobile & desktop phải gọn gàng, không tràn viền ngang, không xuống dòng vỡ bố cục.

---

## 2. Danh sách User Stories

### US-01: Chọn giới tính của bé khi đăng ký hoặc cập nhật hồ sơ

- **Là một** phụ huynh tạo tài khoản hoặc chỉnh sửa hồ sơ cho con,
- **Tôi muốn** chọn giới tính **Bé trai** hoặc **Bé gái** ngay ở bước thông tin bé (Đăng ký bước 3, Modal chỉnh sửa thông tin bé, và Cài đặt gia đình),
- **Để** ứng dụng lưu lại và áp dụng giao diện, màu sắc, linh vật và icon 3D đúng sở thích của con.
- **Điều kiện hoàn thành (DoD)**:
  - Có thẻ chọn trực quan `Bé trai` và `Bé gái` kèm icon 3D minh họa ở Đăng ký bước 3, Modal thông tin bé trong `ChildProfileEditor`, và chuyển nhanh trong `ParentSettingsView`.
  - Giới tính được lưu bền vững vào `ChildProfile.gender` trong `localStorage` workspace và hiển thị trên thẻ hồ sơ / tài khoản.

### US-02: Phân biệt 2 giao diện & bộ Icon 3D sinh động theo giới tính

- **Là một** bé trai hoặc bé gái khi sử dụng ứng dụng,
- **Tôi muốn** nhìn thấy các biểu tượng 3D vui nhộn, sinh động đúng chủ đề (**Siêu nhân / Mèo máy / Tên lửa / Khủng long** cho bé trai; **Công chúa băng giá / Vương miện / Kỳ lân / Bướm tiên** cho bé gái),
- **Để** bé thích thú khi học và chơi trong Góc của con cũng như giúp bố mẹ nhận diện rõ hồ sơ bé.
- **Điều kiện hoàn thành (DoD)**:
  - Cài đặt thư viện 3D vector/clay `zdog` (`+ @types/zdog`) kết hợp `three` và SVG 3D bóng mịn.
  - Hiển thị giao diện & bảng màu pastel dịu giác quan phân biệt rõ `[data-child-gender="boy"]` và `[data-child-gender="girl"]`.
  - Linh vật header, hero Góc của con, `HomePopup3DScene`, `PlayfulSticker`, `AnimatedSceneBanner`, và thẻ giải trí/trò chơi thích ứng theo giới tính mà không làm thay đổi logic hay chức năng hiện có.

### US-03: Tối ưu bố cục không tràn viền, không xuống dòng vỡ layout

- **Là một** phụ huynh dùng điện thoại màn hình nhỏ (320px–430px) hoặc máy tính,
- **Tôi muốn** các nút bấm, badge, thanh điều hướng dưới cùng, thẻ demo và tiêu đề không bị tràn viền ngang hay xuống dòng lộn xộn,
- **Để** thao tác mượt mà trên mọi thiết bị mà không ảnh hưởng các chức năng khác.
- **Điều kiện hoàn thành (DoD)**:
  - Kiểm tra và gia cố CSS overflow (`min-width: 0`, `overflow-x: clip`, `white-space: nowrap` hợp lý, responsive clamp trên bottom nav / header / pill / cards / modal).
  - Không thay đổi cấu trúc chức năng ngoài phạm vi giới tính, icon 3D và tối ưu tràn viền/xuống dòng.

---

## 3. Luồng trải nghiệm tổng quan

1. Phụ huynh vào **Đăng ký (Bước 3)** hoặc **Hồ sơ bé / Cài đặt** → chọn **Bé trai** hoặc **Bé gái** (2 tài khoản demo cũng được gắn sẵn `Bé Bông = Bé gái`, `Bé An = Bé trai`).
2. Ứng dụng cập nhật `ChildGenderContext` và thuộc tính `data-child-gender` trên shell.
3. Giao diện, bảng màu pastel, linh vật 3D `ZdogIcon3D`, `HomePopup3DScene` (Three.js), `PlayfulSticker`, và `AnimatedSceneBanner` chuyển đổi đồng bộ theo giới tính của bé.

---

## 4. Ràng buộc & Ghi chú UX

- Tuân thủ `AGENTS.md`: màu pastel dịu mắt, hỗ trợ `prefers-reduced-motion`, tuyệt đối không nhấp nháy gắt gây quá tải giác quan.
- Sử dụng hình tượng lấy cảm hứng từ siêu nhân, mèo máy (Doraemon), công chúa băng giá (Elsa), công chúa cổ tích ở dạng minh họa 3D thân thiện, nguyên bản, an toàn.
