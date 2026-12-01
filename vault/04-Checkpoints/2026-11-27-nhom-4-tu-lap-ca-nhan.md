# Checkpoint: 2026-11-27 — Triển khai Nhóm 4: Tự lập cá nhân (Bài "Cất giày khi về nhà")

## 1. Đã hoàn thành

- Tạo đặc tả tại [nhom-4-tu-lap-ca-nhan.md](../02-Specs/nhom-4-tu-lap-ca-nhan.md).
- Tạo bộ ảnh trình tự cùng đôi giày thể thao xanh ngọc và góc cửa ra vào + kệ thấp (`shoes-step-1-takeoff.svg`, `shoes-step-2-pair.svg`, `shoes-step-3-rack.svg`, `shoes-done-neat.svg`), xuất qua `src/assets/illustrations.ts`.
- Mở khóa nhóm **Tự lập cá nhân** với bài **“Cất giày khi về nhà”** (`self-care-shoes`), tận dụng `RealWorldGuideChildStage.tsx`:
  - Lần lượt hiển thị một ảnh lớn cho từng bước (**Tháo giày**, **Xếp thành đôi**, **Đặt lên kệ**), có nút **Xem lại**, **Sang bước kế tiếp** và **Con muốn nghỉ** (giữ nguyên vị trí bước khi quay lại).
  - Màn hình cuối hiển thị đôi giày nằm ngay ngắn trên kệ kèm lời khen của Cầu Vồng.
  - Bấm qua ảnh không tự đánh dấu xong; mặc định cả 3 bước là **Chưa thực hiện** cho tới khi phụ huynh xác nhận riêng từng bước và có thể kết thúc sớm lưu phần đã làm.
- Mở rộng `ProgressView.tsx` hiển thị chi tiết từng bước và trạng thái tương ứng sau khi lưu và tải lại.

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** (6 tệp test, **31/31** ca kiểm thử đạt).
- `npx vite build --outDir dist-verify`: **PASS** (đã xóa `dist-verify`; `npm run build` vẫn gặp `EPERM` của môi trường trên `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome trên kích thước điện thoại: Chưa xác minh được do `chrome_devtools` MCP chưa kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).

## 3. Ghi chú cho phiên sau

- Còn lại Nhóm 5 (**Chơi cùng nhau — Bóng đến lượt ai?**) để hoàn tất toàn bộ 5 nhóm hoạt động theo kế hoạch.
