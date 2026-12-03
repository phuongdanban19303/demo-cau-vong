# Plan: Rút gọn luồng Hoàn tất hồ sơ 5 bước, Confirm Đặt lại dữ liệu & Giữ thông tin đăng ký

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [toi-uu-hoan-tat-ho-so-va-confirm-reset.md](../02-Specs/toi-uu-hoan-tat-ho-so-va-confirm-reset.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Chuyển `ChildProfileEditor` thành luồng 5 bước ngắn gọn (1 câu hỏi/màn hình + thẻ tóm tắt thông tin bé thu gọn), thêm hộp thoại xác nhận cho nút **Đặt lại dữ liệu ban đầu**, và sửa triệt để lỗi mất tên gọi ở nhà/ngày sinh khi reset hoặc mở lại hồ sơ từ tài khoản đã đăng ký.

## 2. Danh sách File dự kiến thay đổi

| File                                                                    | Mục đích                                                                      |
| :---------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| `src/features/parent-onboarding/components/ChildProfileEditor.test.tsx` | Cập nhật test theo luồng 5 bước gọn + kiểm tra thẻ tóm tắt & nút Chỉnh sửa    |
| `src/features/demo-shell/components/ParentPlanActivation.test.tsx`      | Cập nhật luồng đi qua các bước 1→5 trong `ChildProfileEditor`                 |
| `src/features/demo-shell/components/ParentSettingsView.test.tsx`        | Bổ sung test confirm Modal cho nút **Đặt lại dữ liệu ban đầu**                |
| `src/features/demo-shell/components/DemoShell.tsx`                      | Bảo toàn tên/ngày sinh từ `accountRecord` khi mở Editor & sau khi reset       |
| `src/features/parent-onboarding/components/ChildProfileEditor.tsx`      | Wizard 5 bước gọn nhẹ + dải tóm tắt thông tin bé đóng/mở                      |
| `src/features/demo-shell/components/ParentSettingsView.tsx`             | Confirm Modal cho **Đặt lại dữ liệu ban đầu**                                 |
| `src/styles/index.css`                                                  | CSS gọn cho step pills, compact identity summary bar và thanh điều hướng bước |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Cập nhật `ChildProfileEditor.test.tsx`, `ParentPlanActivation.test.tsx`, `ParentSettingsView.test.tsx` (kèm test khôi phục tên/ngày sinh sau reset).
2. **Pha Green**: Triển khai thay đổi trong `ChildProfileEditor.tsx`, `ParentSettingsView.tsx`, `DemoShell.tsx`, `index.css`.
3. **Pha Refactor & `/test`**: Format, chạy `npm run verify` / build và ghi checkpoint vào `vault/04-Checkpoints/`.
