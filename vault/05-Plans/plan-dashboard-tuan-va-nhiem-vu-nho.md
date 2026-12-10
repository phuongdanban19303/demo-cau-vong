# Plan: Triển khai Tính năng 1/3 — Dashboard Tuần này, Nhiệm vụ nhỏ & Nghỉ thở 1 phút (TDD)

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-10
- **Spec liên quan**: [dashboard-tuan-va-nhiem-vu-nho.md](../02-Specs/dashboard-tuan-va-nhiem-vu-nho.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Xây dựng tính năng **Dashboard “Tuần này của nhà mình”** (4 chỉ số 7 ngày từ dữ liệu thật, 3 nhiệm vụ nhỏ 5 phút lưu theo ngày và nút **Nghỉ thở 1 phút**) tích hợp gọn đẹp ngay trên Trang chủ (`HomePage`) mà không ảnh hưởng luồng hiện có.

## 2. Danh sách File dự kiến thay đổi

| File                                                                                           | Mục đích                                                                           |
| :--------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `src/features/home/services/weeklyDashboard.ts`                                                | Pure helper tính 4 chỉ số 7 ngày và trạng thái 3 nhiệm vụ nhỏ từ dữ liệu thật      |
| `src/features/home/services/weeklyDashboard.test.ts`                                           | Unit tests cho toàn bộ ca tính toán (có dữ liệu, trống dữ liệu, đổi ngày, bỏ chọn) |
| `src/features/home/components/WeeklyHomeDashboard.tsx`                                         | Component UI Dashboard + 3 nhiệm vụ nhỏ + Ngăn kéo Nghỉ thở 1 phút                 |
| `src/features/home/components/WeeklyHomeDashboard.module.css`                                  | CSS pastel responsive (`2×2` mobile / `4 cột` desktop), `prefers-reduced-motion`   |
| `src/features/home/components/WeeklyHomeDashboard.test.tsx`                                    | Component tests cho tương tác nhiệm vụ nhỏ, thở 1 phút, nhảy trang                 |
| `src/features/home/components/HomePage.tsx`, `src/features/home/index.ts`                      | Gắn `WeeklyHomeDashboard` (optional prop) và export qua barrel `index.ts`          |
| `src/features/demo-shell/types/familyState.types.ts`, `familyStateStorage.ts`, `DemoShell.tsx` | Lưu `parentMicroMissions` theo ngày và truyền dữ liệu thật xuống `HomePage`        |
| `src/features/demo-shell/components/WeeklyDashboardFlow.test.tsx`                              | Integration test lưu bền vững qua reload & cách ly tài khoản                       |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết `weeklyDashboard.test.ts` và `WeeklyHomeDashboard.test.tsx`, chạy Vitest xác nhận fail.
2. **Pha Green**: Triển khai `weeklyDashboard.ts`, `WeeklyHomeDashboard.tsx`, styles, cập nhật `FamilyState` & `DemoShell.tsx` cho tới khi pass.
3. **Pha Refactor & Kiểm thử thực tế**: Tích hợp `WeeklyDashboardFlow.test.tsx`, kiểm thử trực tiếp trên trình duyệt ở `390×844` và `1280×800`, chạy `npm run verify` và ghi checkpoint.
