# User Stories: Mobile Onboarding 4 Slide, Đăng ký & Đăng nhập Tài khoản

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-03
- **Spec liên quan**: [mobile-onboarding-va-dang-ky-tai-khoan.md](../02-Specs/mobile-onboarding-va-dang-ky-tai-khoan.md)
- **Tài liệu nguồn**: Yêu cầu trực tiếp từ người dùng (tham khảo bố cục app Vuihoc + bộ 4 ảnh `src/assets/illustrations/onboarding-cau-vong-v1/`)

---

## 1. Chân dung người dùng (Persona)

- **Vai trò chính**: Phụ huynh có con từ 2 đến dưới 8 tuổi lần đầu tải và mở ứng dụng Cầu Vồng trên điện thoại, hoặc phụ huynh quay lại đăng nhập tài khoản đã có.
- **Bối cảnh & Nhu cầu cốt lõi**: Muốn hiểu nhanh giá trị của ứng dụng qua các màn hình giới thiệu trực quan, sau đó đăng ký tài khoản thật (bố mẹ + thông tin cơ bản của bé để phân loại độ tuổi) trước khi vào tạo hồ sơ đồng hành chi tiết cho con.

---

## 2. Danh sách User Stories

### US-01: Xem 4 slide giới thiệu luân phiên khi mở app

- **Là một** phụ huynh mới mở ứng dụng Cầu Vồng,
- **Tôi muốn** xem 4 màn hình giới thiệu (từ `onboarding-cau-vong-v1`) tự động chuyển luân phiên và có thể vuốt hoặc chạm chấm điều hướng,
- **Để** nắm được tổng quan ứng dụng trước khi quyết định bắt đầu đăng ký hoặc đăng nhập.
- **Điều kiện hoàn thành (DoD)**:
  - Hiển thị đủ 4 ảnh `01` → `04` đúng tỷ lệ gốc trên nền kem `#FFF8ED` dạng mobile full-screen (không hiện thanh menu chính).
  - Tự động luân phiên qua 4 slide (tạm dừng khi người dùng tương tác hoặc bật `prefers-reduced-motion`).
  - Có 2 nút rõ ràng bên dưới: **"Bắt đầu ngay"** và **"Đã có tài khoản"**.

### US-02: Đăng ký tài khoản mới theo 3 bước (SĐT → Bố mẹ → Bé)

- **Là một** phụ huynh chưa có tài khoản,
- **Tôi muốn** bấm **"Bắt đầu ngay"** và điền lần lượt: (1) SĐT & Mật khẩu, (2) Tên & Email bố mẹ, (3) Tên & Ngày sinh của bé,
- **Để** hệ thống tạo tài khoản, tự tính tuổi và phân loại bé vào đúng nhóm tuổi trước khi tạo hồ sơ chuyên sâu cho con.
- **Điều kiện hoàn thành (DoD)**:
  - Validate SĐT Việt Nam, mật khẩu tối thiểu 6 ký tự, email hợp lệ, tên bố mẹ & tên bé không rỗng.
  - Khi chọn ngày sinh của bé, tự động tính tuổi và hiển thị nhóm tuổi: `Từ 2 đến dưới 4 tuổi`, `Từ 4 đến dưới 6 tuổi`, `Từ 6 đến dưới 8 tuổi`.
  - Đăng ký xong chuyển thẳng vào màn hình **Tạo hồ sơ cho con (`Hiểu con`)** với Tên bé, Ngày sinh/Nhóm tuổi và Tên bố mẹ đã điền sẵn.

### US-03: Đăng nhập với SĐT & Mật khẩu (kèm 2 tài khoản demo hiển thị bên dưới)

- **Là một** phụ huynh đã có tài khoản (hoặc người kiểm thử app),
- **Tôi muốn** bấm **"Đã có tài khoản"** để nhập SĐT và mật khẩu đăng nhập, đồng thời nhìn thấy 2 tài khoản demo (SĐT + mật khẩu) hiển thị ngay bên dưới form,
- **Để** trải nghiệm đăng nhập như ứng dụng di động thật và truy cập lại đúng dữ liệu gia đình của mình.
- **Điều kiện hoàn thành (DoD)**:
  - Form đăng nhập gồm SĐT và Mật khẩu (có bật/tắt ẩn hiện mật khẩu), báo lỗi rõ ràng khi sai thông tin.
  - Hiển thị 2 tài khoản demo với SĐT và mật khẩu cụ thể ngay dưới form để nhập lên ô đăng nhập.
  - Hỗ trợ đăng nhập cả 2 tài khoản demo lẫn các tài khoản mới đăng ký trên thiết bị.

---

## 3. Luồng trải nghiệm tổng quan

1. Mở app lần đầu → **4 Slide Onboarding Carousel** (`Bắt đầu ngay` / `Đã có tài khoản`).
2. Chọn **Bắt đầu ngay** → **Bước 1: SĐT & Mật khẩu** → **Bước 2: Tên & Email bố mẹ** → **Bước 3: Tên & Ngày sinh bé (phân loại 3 nhóm tuổi)** → **Tạo hồ sơ cho con (`Hiểu con`)**.
3. Chọn **Đã có tài khoản** → **Nhập SĐT & Mật khẩu** (có 2 tài khoản demo SĐT + pass hiển thị bên dưới) → Vào màn hình phù hợp với trạng thái tài khoản (`Hôm nay` nếu đã kích hoạt lộ trình, hoặc `Hiểu con` nếu chưa hoàn tất hồ sơ).

---

## 4. Ràng buộc & Ghi chú UX

- Giao diện mobile-first thực thụ: ẩn bottom navigation và header phụ huynh trong suốt luồng Welcome/Register/Login.
- Tuân thủ phong cách 2D dịu mắt, chữ ngắn gọn, tương phản tốt và tôn trọng `prefers-reduced-motion`.
