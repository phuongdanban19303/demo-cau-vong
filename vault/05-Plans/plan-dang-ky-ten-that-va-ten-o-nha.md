# Tên thật và tên ở nhà Implementation Plan

> **For agentic workers:** Thực hiện trực tiếp theo TDD; xem spec đi kèm.

**Goal:** Bước đăng ký lưu riêng tên thật và tên gọi ở nhà.
**Architecture:** Trường tùy chọn trên bản ghi đã lưu và ChildProfile, trường bắt buộc ở đầu vào đăng ký mới.
**Tech Stack:** React 19, TypeScript, ImeInput, Vitest.
**Spec:** [dang-ky-ten-that-va-ten-o-nha.md](../02-Specs/dang-ky-ten-that-va-ten-o-nha.md).

## Global Constraints

- Giữ tên ở nhà trong child.name; fullName tùy chọn để đọc tài khoản cũ.
- Không thêm dependency, không đổi banner, không commit thay đổi đang có.

## Review Focus

- Hai tên khác nhau không ghi đè lẫn nhau.
- Khoảng trắng không được coi là tên hợp lệ.
- Tải lại hồ sơ và bản nháp không làm mất tên thật.
- Tài khoản cũ vẫn hoạt động.

## Task: Hai tên trong đăng ký và lưu hồ sơ

- [x] Red: Cập nhật MobileWelcomeFlow.test.tsx và accountRegistry.test.ts; thêm test workspaceTransfer.test.ts cho hai tên sau tải lại.
- [x] Green: RegisterFlow.tsx thêm state/input/validation; accountRegistry.ts thêm validation/lưu; auth.types.ts và care.ts thêm trường; workspaceTransfer.ts và familyStateStorage.ts chuyển/lưu fullName.
- [x] Chạy test liên quan rồi npm.cmd run verify.
- [x] Review diff, cập nhật spec và checkpoint.
