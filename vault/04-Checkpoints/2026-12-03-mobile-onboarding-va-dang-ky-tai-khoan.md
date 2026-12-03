# Checkpoint — Mobile Onboarding 4 Slide, Đăng ký 3 Bước & Đăng nhập SĐT/Mật khẩu

- **Ngày**: 2026-12-03
- **User Story & Spec**:
  - [mobile-onboarding-va-dang-ky-tai-khoan.md](../06-User-Stories/mobile-onboarding-va-dang-ky-tai-khoan.md)
  - [mobile-onboarding-va-dang-ky-tai-khoan.md](../02-Specs/mobile-onboarding-va-dang-ky-tai-khoan.md)
  - [plan-mobile-onboarding-va-dang-ky-tai-khoan.md](../05-Plans/plan-mobile-onboarding-va-dang-ky-tai-khoan.md)
- **Thay đổi chính**:
  - **4 Slide Onboarding luân phiên (`OnboardingCarousel`)**: Hiển thị đủ 4 ảnh trong `src/assets/illustrations/onboarding-cau-vong-v1/` (`01` → `04`) trên nền `#FFF8ED` theo bố cục mobile app, tự động chuyển luân phiên mỗi 4s (tôn trọng `prefers-reduced-motion` và tạm dừng khi người dùng tương tác/vuốt), kèm chấm điều hướng và 2 nút **"Bắt đầu ngay"** / **"Đã có tài khoản"**.
  - **Đăng ký 3 bước (`RegisterFlow`)**: (1) SĐT & Mật khẩu → (2) Tên & Email bố mẹ → (3) Tên & Ngày sinh của bé, tự động tính tuổi và phân loại theo 3 nhóm (`Từ 2 đến dưới 4 tuổi`, `Từ 4 đến dưới 6 tuổi`, `Từ 6 đến dưới 8 tuổi`). Đăng ký xong tự động đăng nhập và đi thẳng vào **Tạo hồ sơ cho con (`Hiểu con`)** với thông tin bé và bố mẹ đã điền sẵn.
  - **Đăng nhập ("Đã có tài khoản" — `LoginView`)**: Form SĐT & Mật khẩu hỗ trợ đăng nhập tài khoản vừa đăng ký hoặc 2 tài khoản demo hiển thị rõ SĐT & mật khẩu ngay bên dưới (`0912345678 / 123456` và `0987654321 / 123456`, có nút Điền nhanh).
  - **Màn hình Tài khoản (`DemoAccountView`) & Hồ sơ bé (`ProfileSectionForm`)**: Hiển thị thông tin phụ huynh, ngày sinh, tuổi và nhóm tuổi của bé; hỗ trợ đăng xuất quay về 4 slide chào mừng và xóa dữ liệu tài khoản.
- **Kiểm chứng**: `npm.cmd run format` & `npm.cmd run verify` đạt exit code 0 (`typecheck`, `lint`, `format:check`, 56 file test / 245 tests pass, `vite build` thành công).
