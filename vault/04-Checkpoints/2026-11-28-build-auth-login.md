# Checkpoint: 2026-11-28 — Hoàn tất `/build`, `/test`, `/review` & `/ship` (Tính năng Đăng nhập Đa vai trò)

## 1. Đã hoàn thành

- Triển khai đầy đủ feature slice `src/features/auth/` theo spec [auth-login.md](../02-Specs/auth-login.md) và plan [plan-auth-login.md](../05-Plans/plan-auth-login.md):
  - `src/features/auth/types/auth.types.ts` & `src/features/auth/data/accounts.data.ts`: Định nghĩa type và 3 tài khoản demo (`Phụ huynh` - Chị Minh Anh, `Giáo viên` - Cô Thu Hà, `Chuyên gia` - BS. Hoàng Nam).
  - `src/features/auth/services/authService.ts`: Chuẩn hóa SĐT/Email, validate đầu vào, kiểm tra mật khẩu trước khi đối chiếu vai trò, lưu/đọc/xóa `localStorage` an toàn khi dữ liệu hỏng.
  - `src/features/auth/hooks/authContext.ts`, `AuthProvider.tsx`, `useAuth.ts`: Context quản lý trạng thái đăng nhập/đăng xuất với guard tránh trùng provider khi test `<App />` độc lập.
  - `src/features/auth/components/RoleIcon.tsx` & `LoginModal.tsx`: Modal đăng nhập Sensory-Safe chọn vai trò, form SĐT/Email + Mật khẩu (có nút ẩn/hiện mật khẩu), và 3 nút đăng nhập nhanh 1 chạm.
  - Tích hợp vào `src/app/providers.tsx`, `src/App.tsx`, `src/features/demo-shell/components/DemoShell.tsx` và `src/styles/index.css`.
- Bổ sung đầy đủ TDD tests tại `authService.test.ts`, `LoginModal.test.tsx`, và `App.test.tsx`.

## 2. Kết quả Verification (`npm run verify`)

- `typecheck` (`tsc --noEmit`): PASS
- `lint` (`eslint .`): PASS (0 warnings, 0 errors)
- `format:check` (`prettier --check .`): PASS
- `test` (`vitest run`): PASS (7 test files, 19 tests)
- `build` (`tsc -b && vite build`): PASS

## 3. Ghi chú vào Supermemory

- Quyết định quan trọng: Giữ luồng demo mở thẳng 4 bước cho khách, tích hợp nút `Đăng nhập` ở Header mở `LoginModal` với `localStorage` session key `app-cau-vong-auth-session-v1` và 3 vai trò (`parent`, `teacher`, `specialist`).
- Lưu ý bảo toàn kiến trúc: Tách `authContext.ts` khỏi `AuthProvider.tsx` để đáp ứng rule `react-refresh/only-export-components`, và chỉ import qua `@/features/auth` barrel (`index.ts`).
