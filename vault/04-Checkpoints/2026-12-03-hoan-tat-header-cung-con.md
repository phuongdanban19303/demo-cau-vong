# Checkpoint: 2026-12-03 — Hoàn tất header Cùng Con

## 1. Đã hoàn thành

- Đổi tên hiển thị của khu vực phụ huynh thành “Cùng Con”. Bố trí linh vật và tên cùng nút thao tác, với độ tuổi và số sao ở hàng phụ trên màn hình nhỏ.
- Dùng nền tím pastel nhẹ và giữ vùng chạm nút cao ít nhất 44 px.

## 2. Xác minh

- Hai suite liên quan đến header và luồng phụ huynh đạt 23 bài kiểm thử.
- Chrome đạt ở 320 × 640, 390 × 844 và 1366 × 900 cho cả hai trạng thái hồ sơ. Tên vừa một dòng ở 320 px. Chạm, nhấp và Enter đều mở đúng điểm đến.
- `npm run verify` đạt cả năm bước. Vitest chạy thành công 258 bài kiểm thử.
