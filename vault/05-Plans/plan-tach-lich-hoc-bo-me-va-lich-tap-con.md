# Plan: Tách Lịch học của bố mẹ với con & Lịch tập của con

- **Spec**: [tach-lich-hoc-bo-me-va-lich-tap-con.md](../02-Specs/tach-lich-hoc-bo-me-va-lich-tap-con.md)
- **User Story**: [tach-lich-hoc-bo-me-va-lich-tap-con.md](../06-User-Stories/tach-lich-hoc-bo-me-va-lich-tap-con.md)
- **Ngày tạo**: 2026-12-03

## Các bước triển khai (TDD)

1. **Red — Cập nhật test Góc bố mẹ**:
   - Cập nhật test trong `ParentMobileShell.test.tsx`, `FamilySchedule.test.tsx`, `nowNextFlow.test.tsx`, `RoadmapView.test.tsx`, `App.test.tsx` kỳ vọng nhãn `Lịch học` và `Lịch học của bố mẹ với ...` ở Góc bố mẹ.
2. **Red — Thêm unit & integration test cho `ChildPracticeSchedule`**:
   - Tạo `src/features/roadmap/components/ChildPracticeSchedule.test.tsx` kiểm tra:
     - Hiển thị `Lịch tập của con`, bộ lọc `Tuần`, dải `T2..CN`, các buổi `Buổi Sáng / Trưa / Chiều / Tối`.
     - Chuyển sang `Bảng tuần` hiển thị lưới `Buổi × T2..CN` với nút `Chơi ngay` gọi `onStartActivity`, bấm tiêu đề thứ quay lại chi tiết ngày.
     - Không có từ khóa/nút quản trị của bố mẹ (`Thời khóa biểu`, `Xem & đánh giá`, `Đổi lộ trình`, `Chỉnh giờ`, `Xóa`).
   - Bổ sung kiểm tra `Lịch tập của con` + `Bảng tuần` trong `App.test.tsx`.
3. **Green — Triển khai code & CSS**:
   - Đổi nhãn `Lịch tập` -> `Lịch học` ở `ParentMobileShell.tsx`, `DemoShell.tsx`, `ParentTodayView.tsx`, `ProgressView.tsx`, `HomePage.tsx` và tiêu đề `Lịch học của bố mẹ với {childDisplayName}` trong `RoadmapView.tsx`.
   - Tạo `ChildPracticeSchedule.tsx`, export từ `src/features/roadmap/index.ts`.
   - Cập nhật `ChildHomeView.tsx` nhận `childScheduleSection?: ReactNode`, và kết nối từ `DemoShell.tsx`.
   - Bổ sung style dịu nhẹ cho `.child-schedule-*` trong `src/styles/index.css`, tái sử dụng `.roadmap-filter-panel`, `.roadmap-day-strip`, `.roadmap-matrix-*` đồng bộ hai góc.
4. **Verify & Checkpoint**:
   - Chạy `npm run lint`, `npm run format:check`, kiểm tra TypeScript trên các file đã sửa, chạy toàn bộ test liên quan và lưu checkpoint vào `vault/04-Checkpoints/`.
