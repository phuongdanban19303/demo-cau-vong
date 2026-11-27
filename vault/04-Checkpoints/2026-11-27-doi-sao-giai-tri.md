# Checkpoint: 2026-11-27 — Đổi sao lấy giờ giải trí

## 1. Đã hoàn thành

- Tạo đặc tả tại [doi-sao-giai-tri.md](../02-Specs/doi-sao-giai-tri.md).
- Tạo bộ icon cho 3 ứng dụng giải trí mô phỏng (`app-cartoon.svg`, `app-music.svg`, `app-drawing.svg`) qua `src/assets/illustrations.ts`.
- Xây dựng feature slice `src/features/rewards/`:
  - [ParentRewardsManager.tsx](../../src/features/rewards/components/ParentRewardsManager.tsx): nhãn **“Mô phỏng khóa ứng dụng trên thiết bị”**, cấu hình khóa bằng sao / số sao / số phút (số nguyên dương, hỗ trợ 1 phút), tóm tắt ngay cạnh nút Lưu, nút **Nạp 5 sao demo** (_Sao demo_), lịch sử đổi (_Đang dùng_ / _Đã hết giờ_) và lịch sử ví sao phân biệt _Sao từ hoạt động_, _Sao demo_, _Đổi giờ giải trí_.
  - [ChildRewardsSection.tsx](../../src/features/rewards/components/ChildRewardsSection.tsx): hiển thị số dư ví sao dùng chung, trạng thái từng app (_Đang khóa_, _Chơi tiếp · Còn mm:ss_, _Mở tự do_), xác nhận _“Con dùng X sao để ... trong Y phút nhé?”_ kèm số dư trước → sau (_Đổi và mở_ / _Để sau_) và thông báo thiếu sao (_Con cần thêm X sao_ + _Về hoạt động_).
  - [EntertainmentAppView.tsx](../../src/features/rewards/components/EntertainmentAppView.tsx): mô phỏng tương tác cho **Vẽ tranh** (chọn màu, vẽ `<canvas>`, xóa bảng), **Nghe nhạc** (phát/dừng), **Xem hoạt hình** (phát/tạm dừng cảnh chuyển động), đồng hồ `mm:ss` tính từ `expiresAt`, kiểm tra hạn khi tab quay lại từ nền (`visibilitychange` / `focus`), và khóa ngay về `00:00` khi hết giờ.
  - [rewardRedemption.ts](../../src/features/rewards/services/rewardRedemption.ts): xử lý trừ sao nguyên tử qua `localStorage` để chống trừ trùng khi chạm nhanh 2 lần hoặc đổi đồng thời ở 2 tab.
- Tích hợp vào [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) và [ChildHomeView.tsx](../../src/features/activities/components/ChildHomeView.tsx).

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** (7 tệp test, **39/39** ca kiểm thử đạt — có kiểm thử đồng hồ giả lập `vi.useFakeTimers()`, nạp 2 tab đồng thời và hết hạn khi ở nền).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`; `npm run build` vẫn gặp `EPERM` của môi trường trên `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome thực tế trên kích thước điện thoại: Chưa xác minh được trực tiếp do `chrome_devtools` MCP không kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).
