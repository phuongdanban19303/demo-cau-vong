# Checkpoint: 2026-12-03 — Hoàn tất Trang chủ theo tiến độ

## 1. Đã hoàn thành

- Đưa gợi ý bước tiếp theo lên đầu, dùng chủ đề đã xem, hồ sơ và số bài còn lại trong lịch hôm nay để chọn hành động.
- Thêm thanh tiến độ và cụm ba chủ đề. Đưa bộ banner sang Khám phá thêm và các ý đọc sâu vào mục mở rộng.
- Đưa Lịch tập vào cụm thực hành. Popup cuối trang đợi người dùng cuộn xuống.

## 2. Xác minh

- 16 test của Trang chủ và luồng phụ huynh đạt. Lint các file thay đổi, kiểm tra định dạng và Vite production bundle đạt.
- Chrome đạt ở 320 × 640, 390 × 844 và 1366 × 900. Kiểm tra riêng màn hình desktop cao đến 1400 px xác nhận popup không che lối vào khi mới mở Trang chủ.
- `npm run verify` đạt cả năm bước và 258 test trong bản kiểm tra tách riêng có thay đổi Trang chủ. Trong workspace chính, hai lỗi TypeScript ở `materialSuitability.ts` của thay đổi Góc Học Tập đang chặn lệnh verify toàn dự án.
