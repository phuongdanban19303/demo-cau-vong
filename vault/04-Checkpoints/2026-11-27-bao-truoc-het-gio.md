# Checkpoint: 2026-11-27 — Báo trước khi hết giờ giải trí

## 1. Đã hoàn thành

- Tạo đặc tả tại [bao-truoc-het-gio.md](../02-Specs/bao-truoc-het-gio.md).
- Mở rộng `src/features/rewards/` và [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx):
  - **Góc bố mẹ ([ParentRewardsManager.tsx](../../src/features/rewards/components/ParentRewardsManager.tsx))**: thêm phần **“Báo trước khi hết giờ”** ngay cạnh cấu hình thời lượng, tự động dùng mốc mặc định theo thời lượng (`5 phút, 1 phút` cho lượt > 5 phút; `30 giây, 10 giây` cho lượt demo 1 phút; lọc chỉ giữ mốc ngắn hơn thời lượng), chọn kiểu nhắc (**Chỉ nhắc bằng hình** mặc định hoặc **Hình kèm giọng đọc**), và chọn hoạt động tiếp theo (**Xem tranh vừa vẽ** / **Về Góc của con** / **Chọn hoạt động mới**).
  - **Góc của con ([EntertainmentAppView.tsx](../../src/features/rewards/components/EntertainmentAppView.tsx))**:
    - Đặt đồng hồ `mm:ss` cạnh dải màu thu ngắn dần (`Thanh thời gian còn lại`).
    - Mốc đầu hiển thị lời nhắc nhẹ ở mép màn hình mà không chặn vùng vẽ/nút điều khiển.
    - Mốc cuối nêu rõ hành động sắp xảy ra kèm hình và tên hoạt động tiếp theo đã chọn; đọc một lần nhẹ nhàng khi bật giọng đọc; không còi/rung/nhấp nháy/đếm từng giây.
    - Ghi nhận `shownWarningMilestones` trên lượt mở đang hiệu lực để mỗi mốc chỉ nhắc một lần kể cả sau tải lại; nếu trẻ quay lại lúc còn 8 giây và chưa thấy mốc cuối thì chỉ hiện mốc cuối; nếu đã hết giờ thì vào thẳng màn hình kết thúc.
    - Nút **“Con xong rồi”** cho trẻ chủ động kết thúc sớm; lưu nét vẽ trước khi rời và hiển thị **“Tranh của con đây”** cùng một nút lớn dẫn tới hoạt động tiếp theo mà không đặt nút đổi thêm sao tại màn hình chuyển tiếp.

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** (7 tệp test, **43/43** ca kiểm thử đạt — kiểm chứng bằng đồng hồ giả lập ở `00:30`, `00:25` sau tải lại, `00:10`, `00:08`, `00:00`, tắt tiếng và bấm _Con xong rồi_).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`; `npm run build` vẫn gặp `EPERM` của môi trường trên `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome thực tế trên kích thước điện thoại: Chưa xác minh được trực tiếp do `chrome_devtools` MCP không kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).
