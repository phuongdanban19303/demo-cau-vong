# Plan: Tối ưu UI trang Cài đặt Mobile & Bảng giao tiếp nhanh

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-12-03
- **Spec liên quan**: [toi-uu-ui-cai-dat-mobile.md](../02-Specs/toi-uu-ui-cai-dat-mobile.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Thiết kế lại `ParentSettingsView` theo chuẩn giao diện ứng dụng mobile nhất quán về phông/cỡ chữ và bố cục thẻ, đưa **Bảng giao tiếp nhanh “Con cần…”** thành thẻ tóm tắt 1 nút bấm chuyển sang trang con, đưa nút **Đăng xuất** xuống cuối cùng kèm hộp thoại xác nhận, và loại bỏ tình trạng chồng chéo giao diện trên màn hình di động.

## 2. Danh sách File dự kiến thay đổi

| File                                                             | Mục đích                                                                      |
| :--------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| `src/features/demo-shell/components/ParentSettingsView.test.tsx` | Test mới cho layout Cài đặt, confirm Đăng xuất và điều hướng trang con        |
| `src/features/demo-shell/components/FamilyPrivacy.test.tsx`      | Cập nhật luồng bấm qua nút trang con Bảng giao tiếp nhanh trước khi mở Bản in |
| `src/features/quick-need/components/QuickNeedSettingsCard.tsx`   | Hỗ trợ `displayMode="compact" \| "editor"` và nút **Quay lại cài đặt**        |
| `src/features/rewards/components/ParentRewardsManager.tsx`       | Đồng nhất class tiêu đề/topbar với hệ thống thẻ Cài đặt mới                   |
| `src/features/demo-shell/components/ParentSettingsView.tsx`      | Sắp xếp lại thứ tự thẻ, nút Đăng xuất cuối trang + confirm Modal, sub-pages   |
| `src/features/demo-shell/components/DemoShell.tsx`               | Reset sub-page Cài đặt khi đổi/chọn lại tab Cài đặt                           |
| `src/styles/index.css`                                           | CSS thống nhất font scale, card anatomy, mobile subpage & docked bottom-nav   |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Tạo `ParentSettingsView.test.tsx` kiểm tra vị trí nút Đăng xuất ở cuối, confirm dialog (Hủy vs Xác nhận), nút chuyển trang Bảng giao tiếp nhanh & Quay lại cài đặt; cập nhật `FamilyPrivacy.test.tsx`. Chạy Vitest xác nhận fail đúng yêu cầu mới.
2. **Pha Green**: Cập nhật `QuickNeedSettingsCard.tsx`, `ParentRewardsManager.tsx`, `ParentSettingsView.tsx`, `DemoShell.tsx`, và `src/styles/index.css`. Chạy Vitest xác nhận pass toàn bộ.
3. **Pha Refactor & `/test`**: Rà soát code sạch, chạy `npm run format:check` & `npm run verify`, và ghi checkpoint vào `vault/04-Checkpoints/`.
