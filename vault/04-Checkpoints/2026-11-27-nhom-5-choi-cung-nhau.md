# Checkpoint: 2026-11-27 — Triển khai Nhóm 5: Chơi cùng nhau (Bài "Bóng đến lượt ai?")

## 1. Đã hoàn thành

- Tạo đặc tả tại [nhom-5-choi-cung-nhau.md](../02-Specs/nhom-5-choi-cung-nhau.md).
- Tạo hai thẻ lượt dễ phân biệt bằng hình và chữ (`turn-child.svg` cho **Lượt con**, `turn-parent.svg` cho **Lượt bố/mẹ**) và tái sử dụng hình quả bóng `toy-ball.svg` qua `src/assets/illustrations.ts`.
- Mở khóa nhóm **Chơi cùng nhau** với bài **“Bóng đến lượt ai?”** (`social-turn-ball`, nhãn **Luân phiên**), hoàn tất đủ **5 nhóm và 6 bài** truy cập từ trang **Kỹ năng**.
- Tạo `TurnTakingChildStage.tsx` và mở rộng `ActivitySession.tsx`:
  - Màn hình chuẩn bị hướng dẫn bóng mềm, ngồi đối diện và cho chọn người bắt đầu (**Lượt con** hoặc **Lượt bố/mẹ**).
  - Khi chơi chỉ hiển thị một thẻ của người đang giữ lượt, nút **Đổi lượt** đổi sang người còn lại, gia đình chủ động chọn lúc **Kết thúc trò chơi**.
  - Bấm **Con muốn nghỉ** rồi **Tiếp tục chơi** vẫn giữ đúng người đang đến lượt.
  - Màn hình phụ huynh hỗ trợ ghi quan sát (ví dụ: _Con lăn bóng lại cho mẹ sau một lần nhắc_) kèm gợi ý nhanh, không dùng số lần bấm đổi thẻ để đánh giá.
- Trang **Tiến bộ** phân biệt rõ **Lăn bóng tới rổ** (`Vận động tinh và thô` / `Thô`) với **Bóng đến lượt ai?** (`Chơi cùng nhau` / `Luân phiên`).

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** (6 tệp test, **34/34** ca kiểm thử đạt).
- `npx vite build --outDir dist-verify`: **PASS** (đã xóa `dist-verify`; `npm run build` vẫn gặp `EPERM` của môi trường trên `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome trên kích thước điện thoại: Chưa xác minh được trực tiếp do `chrome_devtools` MCP không kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).
