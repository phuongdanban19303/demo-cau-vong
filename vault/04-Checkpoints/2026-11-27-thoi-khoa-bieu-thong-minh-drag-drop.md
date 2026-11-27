# Checkpoint: Tái thiết kế Thời khóa biểu Đồng hành & Kéo-thả (Drag & Drop)

- **Ngày**: 2026-11-27
- **Đặc tả liên kết**: `vault/02-Specs/thoi-khoa-bieu-thong-minh-drag-drop.md`

## Thay đổi đã triển khai

1. **Tái thiết kế Thời khóa biểu phụ huynh (`src/features/roadmap/`)**:
   - Đánh dấu nổi bật cột **Hôm nay** (`getTodayDayIndex`) bằng `.timetable-col--today` và huy hiệu `Hôm nay`.
   - Bổ sung dải **Nếp sinh hoạt lặp đều mỗi ngày (TEACCH)** (`DAILY_FIXED_ROUTINES`) giúp phụ huynh phân biệt rõ nếp ổn định hàng ngày (`Cất giày khi về nhà`, `Rửa tay sạch trước khi ăn`, `Tắt màn hình 45p trước ngủ`) với các bài tập kỹ năng rải nhẹ theo ngày.
   - Cho phép chọn ngày (`Ngày Thứ 2 .. Ngày CN` hoặc `Ngày hôm nay`) và buổi (`Buổi Sáng / Buổi Chiều / Buổi Tối`) khi thêm bài thực hành vào lịch.
   - Bổ sung **Kéo & Thả (Drag & Drop)** trên từng thẻ nhiệm vụ (`draggable`, `data-task-id`) thả vào bất kỳ ô `(dayIndex, slot)` nào (`onMoveTask` / `moveTaskInList`), kèm mục đổi ngày/buổi và nút **Xóa khỏi lịch** ngay trong modal chi tiết (`onDeleteTask` / `deleteTaskInList`) để đảm bảo dùng tốt cả trên di động và hỗ trợ truy cập.
   - Kích hoạt logic điều chỉnh nhịp độ thực sự cho nút **Còn khó khăn** / **Bình thường** / **Hợp tác tốt** (`adjustTasksForWeekPace`): khi chọn `Còn khó khăn`, rút gọn thời lượng các bài chưa xong về tối đa `10p` và chèn thẻ `Thư giãn cảm giác & Điều hòa nhịp thở` (`5p`) nếu ngày hôm nay chưa có.

2. **Lịch trình trực quan Sáng → Chiều → Tối bên Góc của con (`src/features/activities/components/ChildHomeView.tsx`, `src/features/demo-shell/components/DemoShell.tsx`)**:
   - Thêm khu vực `Lịch trình hôm nay của con` (`Sáng → Chiều → Tối`) đọc dữ liệu thực tế từ `todayTasks` trong tuần, tự điền nếp sinh hoạt cố định cho buổi trống và cho phép trẻ chạm để mở hoạt động tương ứng hoặc xem trạng thái `Đã xong`.

## Kết quả xác minh

- `npx prettier --check` trên toàn bộ file đặc tả, mã nguồn và test đã chỉnh sửa: **Pass**.
- `npm run typecheck`: **Pass**.
- `npm run lint`: **Pass**.
- `npm run test` (`vitest run`): **9/9 file test, 61/61 test cases Pass**.
- `npx vite build --outDir dist-verify`: **Pass** (`3.50s`).
