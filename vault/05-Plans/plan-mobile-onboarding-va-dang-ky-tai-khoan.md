# Plan: Triển khai Mobile Onboarding 4 Slide, Đăng ký 3 Bước & Đăng nhập

- **Trạng thái**: Approved (Thực thi ngay theo luồng TDD)
- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [mobile-onboarding-va-dang-ky-tai-khoan.md](../02-Specs/mobile-onboarding-va-dang-ky-tai-khoan.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Triển khai luồng mở đầu chuẩn mobile app cho App Cầu Vồng: 4 slide giới thiệu luân phiên (`onboarding-cau-vong-v1`) → chọn **Bắt đầu ngay** (đăng ký 3 bước SĐT/Pass → Bố mẹ → Bé + phân loại 3 nhóm tuổi 2–4, 4–6, 6–8) hoặc **Đã có tài khoản** (đăng nhập SĐT/Pass kèm 2 tài khoản demo hiển thị bên dưới) → đăng ký xong vào thẳng **Tạo hồ sơ cho con (`Hiểu con`)**.

## 2. Danh sách File dự kiến thay đổi

| File                                                               | Mục đích                                                                                         |
| :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `src/assets/illustrations.ts`                                      | Export `ONBOARDING_SLIDES` từ 4 PNG `onboarding-cau-vong-v1`                                     |
| `src/types/care.ts`                                                | Thêm `ChildAgeGroup = '2-4' \| '4-6' \| '6-8'`, `birthDate?: string`, `ageGroup?: ChildAgeGroup` |
| `src/features/auth/types/auth.types.ts`                            | Mở rộng `DemoSession`, `AccountProfile`, `RegisterAccountInput`                                  |
| `src/features/auth/services/childAge.ts`                           | Logic tính tuổi từ ngày sinh & phân loại 3 nhóm tuổi                                             |
| `src/features/auth/services/accountRegistry.ts`                    | Quản lý đăng ký, đăng nhập SĐT/pass & 2 tài khoản demo                                           |
| `src/features/auth/services/demoSession.ts`                        | Hỗ trợ đọc/lưu session cho cả demo & tài khoản đăng ký                                           |
| `src/features/auth/data/demoAccounts.data.ts`                      | Thông tin 2 tài khoản demo (`0912345678 / 123456`, `0987654321 / 123456`)                        |
| `src/features/auth/components/OnboardingCarousel.tsx`              | 4 slide chạy luân phiên, vuốt/chấm điều hướng, 2 CTA                                             |
| `src/features/auth/components/RegisterFlow.tsx`                    | Form đăng ký 3 bước (SĐT+Pass → Bố mẹ → Bé + Nhóm tuổi)                                          |
| `src/features/auth/components/LoginView.tsx`                       | Form đăng nhập SĐT+Pass & thẻ hiển thị 2 tài khoản demo                                          |
| `src/features/auth/components/MobileWelcomeFlow.tsx`               | Điều phối Welcome Carousel ↔ Register ↔ Login                                                    |
| `src/features/auth/components/DemoAccountView.tsx`                 | Giao diện tài khoản mobile sau khi đã đăng nhập                                                  |
| `src/features/auth/index.ts`                                       | Public barrel export                                                                             |
| `src/services/familyWorkspace.ts`                                  | Hỗ trợ workspace key cho tài khoản đăng ký & `ACCOUNT_REGISTRY_STORAGE_KEY`                      |
| `src/features/demo-shell/services/familyStateStorage.ts`           | Normalize `birthDate` & `ageGroup` trong `ChildProfile`                                          |
| `src/features/demo-shell/services/workspaceTransfer.ts`            | Hỗ trợ `accountId` linh hoạt                                                                     |
| `src/features/parent-onboarding/components/ProfileSectionForm.tsx` | Hiển thị & chỉnh `birthDate` + nhóm tuổi trong Phần 1 `Hiểu con`                                 |
| `src/features/parent-onboarding/services/journeyReadiness.ts`      | Chấp nhận `birthDate` hợp lệ (hoặc `birthYear`) ở Phần 1                                         |
| `src/features/demo-shell/components/DemoShell.tsx`                 | Hiển thị `MobileWelcomeFlow` khi chưa đăng nhập (trừ legacy active)                              |
| `src/styles/index.css`                                             | CSS mobile-app onboarding carousel, form đăng ký/đăng nhập, responsive                           |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**:
   - Viết `src/features/auth/services/childAge.test.ts` (test 3 nhóm tuổi 2–4, 4–6, 6–8 và ngoài khoảng).
   - Viết `src/features/auth/services/accountRegistry.test.ts` (đăng ký, trùng SĐT, đăng nhập 2 tài khoản demo & tài khoản mới, sai mật khẩu).
   - Viết `src/features/auth/components/MobileWelcomeFlow.test.tsx` (carousel 4 slide, auto-advance & reduced motion, luồng đăng ký 3 bước, luồng đăng nhập với 2 tài khoản demo).
   - Cập nhật `DemoAccountView.test.tsx`, `App.test.tsx`, `ParentMobileShell.test.tsx`, `ChildSandbox.test.tsx`, `ParentPlanActivation.test.tsx` theo spec mới.
2. **Pha Green**:
   - Triển khai lần lượt services, types, components, tích hợp `DemoShell` và `ProfileSectionForm`.
3. **Pha Refactor & `/test`**:
   - Loại bỏ duplication, kiểm tra no-placeholder & strict TypeScript, chạy `npm run format && npm run verify`.

## 4. Phân công Subagent

- Tự triển khai trực tiếp các module cốt lõi và chạy `npm run verify`; có thể dùng `browser` subagent để kiểm tra giao diện mobile thực tế nếu cần.
