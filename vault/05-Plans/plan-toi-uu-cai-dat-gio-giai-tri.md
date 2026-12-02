# Plan: Tối ưu Quản lý giờ giải trí thành 1 nút bấm & Rút gọn trang Cài đặt

- **Spec tham chiếu**: [toi-uu-cai-dat-gio-giai-tri.md](../02-Specs/toi-uu-cai-dat-gio-giai-tri.md)
- **Ngày lập**: 2026-12-02

## Các bước triển khai (TDD)

1. **Red (Tests)**:
   - Cập nhật & bổ sung test trong `src/features/rewards/rewards.test.tsx`:
     - Kiểm tra `ParentRewardsManager` mặc định chỉ hiển thị thẻ tóm tắt gọn với nút **Cấu hình giờ giải trí** (chưa hiện form chi tiết).
     - Kiểm tra bấm **Cấu hình giờ giải trí** mở giao diện chọn 3 hình thức (`Xem hoạt hình`, `Nghe nhạc`, `Vẽ tranh`), chỉ hiện form của hình thức đang chọn.
     - Kiểm tra chuyển tab sang `Vẽ tranh`, kiểm tra validation, mốc nhắc, nghe thử, lưu cấu hình, nạp 5 sao demo, và mở/đóng phần lịch sử (`Xem lịch sử đổi giờ & ví sao`).
   - Cập nhật luồng E2E trong `src/App.test.tsx` đi qua nút **Cấu hình giờ giải trí** → chọn tab hình thức → lưu & đóng, cộng thêm kiểm tra nút **Quay lại cài đặt**.
2. **Green (Implementation)**:
   - Cập nhật `src/features/rewards/components/ParentRewardsManager.tsx` với thẻ tóm tắt 1 nút bấm, bộ chọn 3 hình thức (`role="tablist"` / `role="tab"`), phần lịch sử thu gọn mặc định, và hỗ trợ điều khiển view từ `DemoShell` cũng như chế độ tự mở `Modal` khi render độc lập.
   - Cập nhật `src/features/demo-shell/components/DemoShell.tsx` để chuyển view mượt trong modal Cài đặt (`main` ↔ `rewards`) và làm gọn khoảng cách form thông tin bé.
   - Bổ sung CSS trong `src/styles/index.css` cho thẻ rút gọn và bộ chọn tab responsive trên mobile.
3. **Verify & Checkpoint**:
   - Chạy `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test` (kiểm tra các suite liên quan và toàn repo), `npm run build` (hoặc ghi nhận tình trạng cụ thể).
   - Lưu checkpoint vào `vault/04-Checkpoints/2026-12-02-toi-uu-cai-dat-gio-giai-tri.md`.
