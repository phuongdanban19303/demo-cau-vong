# Đặc tả: Đồng bộ Tiến độ theo Chu kỳ (Tuần / Tháng / Năm) & Bảo toàn Lịch tập khi Đổi Gói Lộ trình

## Vấn đề hiện tại

1. **Đổi gói lộ trình làm mất tiến độ đã hoàn thành & nhảy số không nhất quán**:
   - Trong `DemoShell`, `handleChangeDuration`, `handleToggleProblem` và `handleApplyPreset` gọi `generateTimetable(...)` và ghi đè toàn bộ `tasks` với `completed: false`, khiến các buổi phụ huynh đã tick `Hoàn thành` ở Tuần 1 bị xóa sạch khi chuyển giữa `1 tuần`, `1 tháng`, `2 tháng`.
   - Ngoài ra, chỉ số `Duy trì lộ trình` không phân biệt theo chu kỳ đang chọn (`Theo Tuần` / `Theo Tháng` / `Theo Năm`), nên chỉ số Tuần bị thay đổi mỗi lần phụ huynh đổi độ dài gói tổng.
2. **Nút `Theo Tuần` / `Theo Tháng` / `Theo Năm` chưa làm thay đổi KPI khi dữ liệu phát sinh trong hiện tại**:
   - Tất cả KPI hiện gộp chung `completedTasksCount / totalTasksCount` và mọi nhật ký hôm nay đều lọt cùng lúc vào 7 ngày, 30 ngày, 365 ngày -> bấm giữa 3 nút cho ra cùng một bộ số.

## Giải pháp chuẩn

1. **Bảo toàn trạng thái khi tái sinh lịch (`DemoShell.tsx`)**:
   - Tạo helper hợp nhất danh sách task khi đổi gói hoặc đổi nhóm vấn đề: với mỗi task trùng `id` đã tồn tại trước đó, **giữ nguyên** `completed`, `dayIndex`, `slot`, `durationMinutes` đã tùy chỉnh.
2. **Phân tách phép tính theo đúng chu kỳ `Theo Tuần` / `Theo Tháng` / `Theo Năm` (`progressCalculator.ts`)**:
   - **`Theo Tuần`**:
     - Phạm vi lịch tập: các bài thuộc **Tuần 1** (`weekNumber === 1`).
     - Mục tiêu chuẩn tuần: `max(week1Tasks.length, 4)` (hoặc `totalTasksCount` nếu không truyền `tasks`).
     - Tỉ lệ tăng tương tác & giảm Meltdown: phản ánh hiệu quả ngắn hạn trong tuần (`scale = 1`).
   - **`Theo Tháng`**:
     - Phạm vi lịch tập: các bài thuộc **4 tuần đầu** (`weekNumber <= 4`).
     - Mục tiêu chuẩn tháng (4 tuần): `max(monthTasks.length, weekTarget * 4)`.
     - Hệ số quy mô chu kỳ: `scale = 0.65` (thể hiện mức tiến bộ tích lũy trên chặng 1 tháng).
   - **`Theo Năm`**:
     - Phạm vi lịch tập: toàn bộ bài lộ trình.
     - Mục tiêu chuẩn năm (chặng 12 tuần tập trung): `max(allTasks.length, weekTarget * 12)`.
     - Hệ số quy mô chu kỳ: `scale = 0.35` (thể hiện độ phủ trên chặng dài hạn).
   - Thẻ KPI `Duy trì lộ trình` hiển thị rõ badge theo chu kỳ: ví dụ `4/4 buổi (Tuần 1)` / `4/16 buổi (Tháng)` / `4/48 buổi (Năm)` kèm số phiên tập.
