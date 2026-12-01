# Plan: Tính năng Đăng nhập Đa vai trò (Front-End Demo)

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-11-27
- **Spec liên quan**: [auth-login.md](../02-Specs/auth-login.md)
- **Tuân thủ**: `AGENTS.md` (Spec-First, TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Xây dựng feature slice `src/features/auth/` hoàn chỉnh theo kiến trúc feature-based và tích hợp vào `DemoShell` / `AppProviders` để phụ huynh, giáo viên và chuyên gia có thể đăng nhập qua form (`SĐT/Email + Mật khẩu`) hoặc đăng nhập nhanh 1 chạm qua Modal trên Header, lưu phiên bằng `localStorage` và đăng xuất an toàn.

---

## 2. Danh sách File đã tạo mới / thay đổi

| File                                               | Mục đích                                                                                              |
| :------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `src/features/auth/types/auth.types.ts`            | Định nghĩa type nghiêm ngặt cho vai trò, tài khoản demo, thông tin đăng nhập, phiên làm việc          |
| `src/features/auth/data/accounts.data.ts`          | Dữ liệu tài khoản mẫu & metadata 3 vai trò (`Phụ huynh`, `Giáo viên`, `Chuyên gia`)                   |
| `src/features/auth/services/authService.ts`        | Validation input, xác thực SĐT/Email + mật khẩu, quick login, lưu/đọc/xóa `localStorage` an toàn      |
| `src/features/auth/services/authService.test.ts`   | Unit test cho validation, login theo vai trò, sai thông tin, nhầm vai trò, persistence & hỏng dữ liệu |
| `src/features/auth/hooks/authContext.ts`           | Tạo React Context tách biệt khỏi component để tuân thủ ESLint `react-refresh`                         |
| `src/features/auth/hooks/AuthProvider.tsx`         | Provider quản lý session đăng nhập toàn app (có guard tránh lồng provider)                            |
| `src/features/auth/hooks/useAuth.ts`               | Hook truy cập trạng thái & hành động đăng nhập/đăng xuất                                              |
| `src/features/auth/components/RoleIcon.tsx`        | Component icon thống nhất theo vai trò (`Phụ huynh`, `Giáo viên`, `Chuyên gia`)                       |
| `src/features/auth/components/LoginModal.tsx`      | Modal đăng nhập chọn vai trò, form SĐT/Email + Mật khẩu (ẩn/hiện), nút đăng nhập nhanh 1 chạm         |
| `src/features/auth/components/LoginModal.test.tsx` | Component test kiểm tra hiển thị, validation lỗi, ẩn/hiện mật khẩu, login form & quick login 1 chạm   |
| `src/features/auth/index.ts`                       | Barrel export public API của feature `auth`                                                           |
| `src/app/providers.tsx` & `src/App.tsx`            | Gắn `AuthProvider` cho ứng dụng                                                                       |
| `src/features/demo-shell/components/DemoShell.tsx` | Nút `Đăng nhập` / badge tài khoản + vai trò / nút `Đăng xuất` trên Header & thanh ngữ cảnh vai trò    |
| `src/styles/index.css`                             | CSS cho modal đăng nhập, role pills, nút quick-demo, header user chip                                 |
| `src/App.test.tsx`                                 | Bổ sung integration test luồng mở app → đăng nhập → giữ phiên → đăng xuất                             |

---

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết test trước cho `authService.test.ts`, `LoginModal.test.tsx`, `App.test.tsx`; chạy `npm run test` xác nhận fail đúng kỳ vọng.
2. **Pha Green**: Cài đặt module `src/features/auth/` và tích hợp vào `providers.tsx`, `App.tsx`, `DemoShell.tsx`, `index.css`.
3. **Pha Refactor & `/test` (`/review`)**: Tách helper dùng chung `RoleIcon` và `createAndSaveSession`, rà soát strict TypeScript & feature isolation, chạy `npm run format` và `npm run verify`.
