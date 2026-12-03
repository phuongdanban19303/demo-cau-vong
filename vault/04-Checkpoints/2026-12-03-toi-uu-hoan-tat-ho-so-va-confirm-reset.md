# Checkpoint: 2026-12-03 — Tối ưu Hoàn tất hồ sơ 5 bước, Confirm Đặt lại dữ liệu & Giữ thông tin đăng ký

## 1. Đã hoàn thành

- Tạo User Story [toi-uu-hoan-tat-ho-so-va-confirm-reset.md](../06-User-Stories/toi-uu-hoan-tat-ho-so-va-confirm-reset.md), Spec [toi-uu-hoan-tat-ho-so-va-confirm-reset.md](../02-Specs/toi-uu-hoan-tat-ho-so-va-confirm-reset.md) và Plan [plan-toi-uu-hoan-tat-ho-so-va-confirm-reset.md](../05-Plans/plan-toi-uu-hoan-tat-ho-so-va-confirm-reset.md).
- Cải tiến [ChildProfileEditor.tsx](../../src/features/parent-onboarding/components/ChildProfileEditor.tsx):
  - Rút gọn phần nhập thông tin bé thành dải tóm tắt gọn khi đã có đủ dữ liệu đăng ký (mở/thu gọn qua nút **Chỉnh sửa thông tin bé** / **Thu gọn thông tin bé**).
  - Chuyển 5 câu hỏi thành **Wizard 5 bước** có thanh tiến độ, 5 tab bước bấm chuyển nhanh và nút **Bước trước** / **Tiếp theo**, chỉ hiển thị 1 câu hỏi mỗi màn hình để tránh cuộn dài trên mobile.
- Bổ sung hộp thoại xác nhận (`Modal` **Xác nhận đặt lại dữ liệu**) trong [ParentSettingsView.tsx](../../src/features/demo-shell/components/ParentSettingsView.tsx) trước khi gọi `onResetFamilyData`.
- Sửa lỗi mất tên gọi ở nhà của bé, ngày sinh và tên phụ huynh trong [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx):
  - Bổ sung logic khôi phục/fallback `resolvedOnboardingState` từ `state.childProfile`, `state.parentProfile` và `accountRecord` kèm `key` đồng bộ cho `ChildProfileEditor`.
  - Cập nhật `handleResetFamilyData` để sau khi reset workspace tài khoản đã đăng nhập sẽ tự khởi tạo lại thông tin bé & phụ huynh từ `accountRecord` qua `initializeAccountWorkspace`.
- Bổ sung CSS mobile-first cho thanh 5 bước và thẻ tóm tắt thông tin bé trong [index.css](../../src/styles/index.css).
- Cập nhật & bổ sung TDD tests trong [ChildProfileEditor.test.tsx](../../src/features/parent-onboarding/components/ChildProfileEditor.test.tsx), [ParentPlanActivation.test.tsx](../../src/features/demo-shell/components/ParentPlanActivation.test.tsx) và [ParentSettingsView.test.tsx](../../src/features/demo-shell/components/ParentSettingsView.test.tsx).
