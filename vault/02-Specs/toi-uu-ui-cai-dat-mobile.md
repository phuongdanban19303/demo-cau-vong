# Spec: Tối ưu UI trang Cài đặt Mobile & Bảng giao tiếp nhanh

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-03

## 1. Mục tiêu & Ngữ cảnh

Trang Cài đặt (`ParentSettingsView`) hiện có kích thước chữ và bố cục giữa các thẻ thiếu đồng nhất, nút **Đăng xuất** nằm giữa trang trong thẻ phụ huynh và đăng xuất ngay không có xác nhận, phần **Bảng giao tiếp nhanh “Con cần…”** hiển thị toàn bộ tùy chọn inline gây dài trang và bị thanh điều hướng đáy che khuất trên màn hình mobile.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Đăng xuất ở cuối & có confirm**: Di chuyển nút **Đăng xuất** ra khỏi thẻ thông tin phụ huynh xuống cuối cùng của `ParentSettingsView`. Khi chạm **Đăng xuất**, mở `Modal` xác nhận (`Hủy` / `Đăng xuất`) trước khi gọi `onSignOut`.
- [ ] **Bảng giao tiếp nhanh thành 1 nút bấm chuyển trang con**: Trong `ParentSettingsView`, hiển thị `QuickNeedSettingsCard` ở chế độ `compact` (tóm tắt số thẻ ưu tiên + 1 nút mở trang). Khi bấm sẽ chuyển sang trang con `quick-need` (`displayMode="editor"`) có nút **Quay lại cài đặt**, bộ chọn 1–2 thẻ ưu tiên, tùy chọn đọc tiếng và nút **Bản in thẻ “Con cần…”**.
- [ ] **Đồng nhất phông cỡ chữ & layout thẻ**: Chuẩn hóa hệ thống class `.settings-card`, `.settings-card__header`, `.settings-card__icon`, `.settings-card__title`, `.settings-card__subtitle`, `.settings-info-box`, `.settings-subpage-topbar` để tất cả thẻ trên trang Cài đặt và các trang con dùng cùng một thang cỡ chữ, căn lề, khoảng cách và kiểu nút bấm.
- [ ] **Tối ưu mobile & chống chồng chéo giao diện**: Neo thanh `.bottom-nav` của `.mobile-parent-shell` gọn gàng sát đáy (không để thẻ nội dung lộ viền hoặc chữ đè dưới các góc nổi), xử lý `overflow-wrap` cho email/chuỗi dài trên màn hình hẹp, và đảm bảo khi bấm lại tab **Cài đặt** từ trang con sẽ trở về màn hình chính Cài đặt.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **AC-1**: Given phụ huynh đang đăng nhập mở tab Cài đặt, When xem thẻ thông tin phụ huynh, Then không có nút Đăng xuất trong thẻ phụ huynh; nút Đăng xuất nằm ở cuối trang Cài đặt.
- [ ] **AC-2**: Given phụ huynh bấm nút Đăng xuất ở cuối trang Cài đặt, When hộp thoại xác nhận mở ra, Then bấm **Hủy** giữ nguyên phiên đăng nhập (`onSignOut` chưa được gọi); bấm **Đăng xuất** trong hộp thoại mới gọi `onSignOut`.
- [ ] **AC-3**: Given phụ huynh mở tab Cài đặt, When xem mục Bảng giao tiếp nhanh “Con cần…”, Then chỉ hiển thị thẻ tóm tắt gọn và 1 nút bấm chuyển trang; các nút chọn ưu tiên từng thẻ và nút Bản in thẻ nằm trong trang con sau khi bấm, kèm nút **Quay lại cài đặt**.
- [ ] **AC-4**: Given `QuickNeedSettingsCard` được render độc lập không truyền `displayMode`, When kiểm tra giao diện, Then vẫn giữ hành vi editor mặc định để tương thích ngược với unit test độc lập.
- [ ] **AC-5**: Given mở Bản in thẻ từ trang con Bảng giao tiếp nhanh, When `QuickNeedPrintModal` mở và đóng lại, Then thanh điều hướng bị ẩn lúc in và quay về trang Cài đặt sạch sẽ không chồng backdrop.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slices:
  - `src/features/demo-shell/components/ParentSettingsView.tsx`
  - `src/features/demo-shell/components/DemoShell.tsx`
  - `src/features/quick-need/components/QuickNeedSettingsCard.tsx`
  - `src/features/rewards/components/ParentRewardsManager.tsx` (đồng nhất topbar & typography thẻ compact)
  - `src/styles/index.css`
- Public API (`index.ts`): Giữ nguyên barrel exports, mở rộng props tùy chọn tương thích ngược cho `QuickNeedSettingsCardProps`.
