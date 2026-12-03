# Checkpoint: 2026-12-03 — Tối ưu UI trang Cài đặt Mobile & Bảng giao tiếp nhanh

## 1. Đã hoàn thành

- Tạo User Story [toi-uu-ui-cai-dat-mobile.md](../06-User-Stories/toi-uu-ui-cai-dat-mobile.md), Spec [toi-uu-ui-cai-dat-mobile.md](../02-Specs/toi-uu-ui-cai-dat-mobile.md) và Plan [plan-toi-uu-ui-cai-dat-mobile.md](../05-Plans/plan-toi-uu-ui-cai-dat-mobile.md).
- Cập nhật [ParentSettingsView.tsx](../../src/features/demo-shell/components/ParentSettingsView.tsx):
  - Di chuyển nút **Đăng xuất** khỏi thẻ thông tin phụ huynh xuống cuối cùng của trang Cài đặt.
  - Bổ sung hộp thoại xác nhận (`Modal` `Xác nhận đăng xuất`) với 2 nút **Hủy** và **Đăng xuất** trước khi gọi `onSignOut`.
  - Đồng nhất toàn bộ 5 thẻ theo cấu trúc `.settings-card` (hộp icon pastel, tiêu đề `.settings-card__title`, mô tả `.settings-card__subtitle`, badge trạng thái bên phải, khối thông tin `.settings-info-box` và nút CTA đầy chiều ngang).
  - Chuyển **Bảng giao tiếp nhanh “Con cần…”** sang thẻ tóm tắt 1 nút bấm (**Thiết lập thẻ “Con cần…”**) mở trang con riêng có nút **Quay lại cài đặt**.
- Cập nhật [QuickNeedSettingsCard.tsx](../../src/features/quick-need/components/QuickNeedSettingsCard.tsx) hỗ trợ `displayMode?: 'compact' | 'editor'` (giữ mặc định `'editor'` tương thích ngược) và `onBackFromEditor`.
- Đồng nhất header thẻ & topbar trang con trong [ParentRewardsManager.tsx](../../src/features/rewards/components/ParentRewardsManager.tsx) dùng chung `.settings-card` và `.settings-subpage-topbar`.
- Cập nhật [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) để quản lý `settingsSubPage` (giữ đúng trang con khi đóng `QuickNeedPrintModal` và reset về `'main'` khi chuyển tab / bấm lại tab **Cài đặt**).
- Cập nhật [index.css](../../src/styles/index.css): chuẩn hóa thang cỡ chữ Settings, neo gọn `.mobile-parent-shell .bottom-nav` sát đáy màn hình với nền mờ che phủ sạch tránh chữ/viền thẻ lọt dưới thanh điều hướng, hỗ trợ `overflow-wrap: anywhere` cho email dài trên màn hình mobile hẹp.
- Bổ sung & cập nhật test TDD trong [ParentSettingsView.test.tsx](../../src/features/demo-shell/components/ParentSettingsView.test.tsx), [FamilyPrivacy.test.tsx](../../src/features/demo-shell/components/FamilyPrivacy.test.tsx) và [quickNeed.test.tsx](../../src/features/quick-need/quickNeed.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`, bao gồm format file checkpoint)
- `npm run test`: **59 / 60 test files passed (256 / 257 tests passed)** — toàn bộ test liên quan (`ParentSettingsView.test.tsx`: 3/3, `FamilyPrivacy.test.tsx`: 3/3, `quickNeed.test.tsx`: 5/5, `rewards.test.tsx`: 19/19, `ParentMobileShell.test.tsx`: 3/3, `App.test.tsx`: toàn bộ) đều PASS; 1 test fail sẵn từ thay đổi `HomePage.test.tsx` đang có trong working tree trước đó (ngoài phạm vi nhiệm vụ).
- `npx vite build --outDir <scratch>`: PASS (2351 modules transformed; `npm run build` trực tiếp bị `EPERM` khóa tệp cũ trong `dist/assets/` và `node_modules/.tmp/` trên Windows).

## 3. Ghi chú cho phiên sau

- Mọi thao tác trên `ParentSettingsView` đã tách sạch các sub-page (`rewards`, `quick-need`) dùng inline view kèm `.settings-subpage-topbar` thay vì xếp chồng modal.
- Cần giữ lại kiểm tra trên `HomePage.test.tsx` ở luồng `lam-moi-banner-trang-chu` đang sửa dở trong working tree.
