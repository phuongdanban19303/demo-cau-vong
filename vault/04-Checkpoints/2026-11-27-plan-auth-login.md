# Checkpoint: 2026-11-27 — Hoàn tất `/spec` & `/plan` (Tính năng Đăng nhập Đa vai trò)

## 1. Đã hoàn thành

- Tạo đặc tả tính năng tại [auth-login.md](../02-Specs/auth-login.md) theo 4 lựa chọn đã thống nhất với người dùng:
  - Demo Front-End thuần (`localStorage` + tài khoản mẫu + đăng nhập nhanh 1 chạm).
  - Mở app vẫn vào thẳng 4 bước + nút **"Đăng nhập"** trên Header mở Modal.
  - Form Đăng nhập (`SĐT/Email + Mật khẩu`) và Đăng xuất.
  - Hỗ trợ chọn 3 vai trò: **Phụ huynh**, **Giáo viên**, **Chuyên gia**.
- Lập kế hoạch TDD tại [plan-auth-login.md](../05-Plans/plan-auth-login.md) và cập nhật MOC tại [00-Index.md](../00-Index.md).

## 2. Kết quả Verification (`npm run verify`)

- Baseline sạch: `typecheck`, `lint`, `format:check`, `test` (5 test files, 12 tests), `build` đều PASS trước khi vào pha Red.
