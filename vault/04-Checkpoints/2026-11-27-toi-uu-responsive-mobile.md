# Checkpoint: Tối ưu toàn bộ Responsive cho Mobile

- **Ngày**: 2026-11-27
- **Phạm vi**: `src/styles/index.css`

## Các tối ưu Mobile (`<= 767px` & `<= 640px`)

1. **Khung ứng dụng, Topbar & Menu đáy**:
   - Đặt `html, body { overflow-x: clip; }` để chống tràn ngang toàn trang.
   - `.app-shell` hỗ trợ `env(safe-area-inset-bottom)` cho thiết bị tai thỏ.
   - `.topbar__actions` cho phép xuống dòng gọn (`flex-wrap: wrap`), thu nhỏ nút trên `<= 640px`.
   - `.bottom-nav` tối ưu chiều cao, khoảng đệm an toàn và cỡ chữ gọn trên màn `<= 640px`.

2. **Bố cục Góc bố mẹ (Bước 1–4)**:
   - **Bước 1 & 2**: Thu gọn chiều cao tối thiểu thẻ vấn đề, `.step-cta-card` và `.step-footer` xếp dọc nút bấm rộng `100%` dễ thao tác một tay; `.ui-modal` mở rộng tối đa `92dvh` và giảm padding trên `<= 640px`.
   - **Bước 3 (Thời khóa biểu)**: `.timetable th .timetable-today-pill` thu gọn kích thước trên `<= 767px` khớp lưới 7 chấm tròn; `.schedule-today-bar__controls` chuyển thành lưới 2 cột (select bài & nút thêm trọn dòng, 2 select Ngày & Buổi chia đôi); `.daily-routines-chips` và `.task-modal-manage-fields` xếp dọc gọn gàng.
   - **Bước 4 (Tiến bộ)**: `.grid-4` hiển thị lưới 2×2 gọn trên mobile, `.celebration-banner` căn dọc cân đối, và `.chart-tooltip` chuyển `position: static; width: 100%` ở `<= 640px` để khi chạm xem số liệu không bị cắt khỏi mép màn hình.

3. **Góc của con & Trò chơi tự lập**:
   - `.child-cards-grid`, `.child-groups-grid`, `.kid-games-grid` hiển thị **2 cột cân đối** (`repeat(2, minmax(0, 1fr))`) với chiều cao thẻ & ảnh thu gọn vừa mắt.
   - `.kid-game-options-grid` tự chia cột linh hoạt (`repeat(auto-fit, minmax(105px, 1fr))`) và `.kid-game-compare-row` chuyển 1 cột gọn gàng trên mobile.

## Kết quả xác minh

- `npx prettier --check src/styles/index.css`: **Pass**.
- `npm run typecheck`, `npm run lint`, `npm run test` (64/64 tests), `npx vite build --outDir dist-verify`: **Pass**.
- **Lưu ý kiểm thử trình duyệt thực tế**: Không kết nối được `chrome_devtools` MCP trên máy (`DevToolsActivePort` chưa được bật trong `chrome://inspect/#remote-debugging`).
