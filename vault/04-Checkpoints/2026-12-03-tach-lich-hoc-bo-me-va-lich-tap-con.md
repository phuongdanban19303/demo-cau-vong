# Checkpoint: Tách Lịch học của bố mẹ với con & Lịch tập của con

- **Ngày**: 2026-12-03
- **Spec**: [tach-lich-hoc-bo-me-va-lich-tap-con.md](../02-Specs/tach-lich-hoc-bo-me-va-lich-tap-con.md)
- **Plan**: [plan-tach-lich-hoc-bo-me-va-lich-tap-con.md](../05-Plans/plan-tach-lich-hoc-bo-me-va-lich-tap-con.md)

## Thay đổi chính

1. **Góc bố mẹ — Lịch học của bố mẹ với con**:
   - Đổi nhãn tab điều hướng tại `ParentMobileShell.tsx` từ `Lịch tập` sang `Lịch học` (giữ `id: 'schedule'`).
   - Cập nhật tiêu đề và nhãn tại `RoadmapView.tsx` (`Lịch học của bố mẹ với {childDisplayName}`), `DemoShell.tsx`, `ParentTodayView.tsx` (`Xem lịch học`), `ProgressView.tsx` (`Quay lại Lịch học`), `HomePage.tsx` (`Xem lịch học`).
2. **Góc của con — Lịch tập của con**:
   - Tạo `ChildPracticeSchedule.tsx` trong `src/features/roadmap/` (export qua `src/features/roadmap/index.ts`), nhận `tasks`, `currentWeek`, `todaySlotSchedule`, `childName`, `onStartActivity`.
   - Hiển thị thanh lọc `Tuần 1..4`, nút `Bảng tuần`, nút `Hôm nay`, dải 7 ngày `T2..CN` cùng chế độ xem theo buổi (`Buổi Sáng / Trưa / Chiều / Tối`) và lưới `Bảng tuần` (`Buổi × T2..CN`) dùng màu pastel `domain-*`, nút `Chơi ngay` / nhãn `Đã xong` / `Cùng bố mẹ` (không hiển thị nút quản trị người lớn hay từ khóa `Thời khóa biểu`).
   - Tái sử dụng `ScheduleFilterBar.tsx` giữa `RoadmapView.tsx` và `ChildPracticeSchedule.tsx` để tránh trùng lặp JSX.
   - Kết nối qua prop `childScheduleSection` của `ChildHomeView.tsx` từ `DemoShell.tsx` (không tạo circular import giữa `activities` và `roadmap`).
3. **Styles & Tests**:
   - Bổ sung `.child-schedule-*` trong `src/styles/index.css`.
   - Thêm `ChildPracticeSchedule.test.tsx` và cập nhật `App.test.tsx`, `RoadmapView.test.tsx`, `ParentMobileShell.test.tsx`, `FamilySchedule.test.tsx`, `nowNextFlow.test.tsx`.

## Kiểm chứng

- `npm run lint`: PASS
- `npm run format:check`: PASS
- 7 bộ test Vitest (`ChildPracticeSchedule.test.tsx`, `RoadmapView.test.tsx`, `ChildHomeView.test.tsx`, `ParentMobileShell.test.tsx`, `FamilySchedule.test.tsx`, `nowNextFlow.test.tsx`, `App.test.tsx`): PASS (38/38 tests)
- `npm run typecheck`: còn 3 lỗi có sẵn từ trước ở file ngoài phạm vi (`ChildProfileEditor.tsx`, `materialSuitability.ts`), không phát sinh lỗi mới trong các file vừa tạo/sửa.
