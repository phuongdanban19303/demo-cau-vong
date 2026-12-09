# Spec: Tách Lịch học của bố mẹ với con & Lịch tập của con

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-03

## 1. Mục tiêu & Ngữ cảnh

Tách rõ hai góc nhìn về lịch trong ứng dụng:

- **Góc bố mẹ**: đóng vai trò **Lịch học của bố mẹ với con** (tab `Lịch học`, tiêu đề `Lịch học của bố mẹ với <tên bé>`, kèm toàn bộ công cụ lập lộ trình, kéo-thả, chỉnh giờ, xem học liệu hướng dẫn, đánh giá 3 mức và xem tiến bộ).
- **Góc của con**: hiển thị **Lịch tập của con** với giao diện đồng bộ trực quan (chọn `Tuần 1..4`, nút `Bảng tuần`, nút `Hôm nay`, dải chọn ngày `T2..CN`, xem theo buổi `Sáng / Trưa / Chiều / Tối` hoặc lưới `Buổi × T2..CN`) được giản lược dành riêng cho trẻ chạm **Chơi ngay**.

## 2. Yêu cầu chức năng (Functional Requirements)

- [x] Đổi nhãn tab điều hướng Góc bố mẹ từ `Lịch tập` sang `Lịch học` (giữ `id: 'schedule'` để tương thích dữ liệu đã lưu), cập nhật nhãn nút liên kết tại `ParentTodayView`, `HomePage`, `ProgressView` và `DemoShell`.
- [x] Trong `RoadmapView`, cập nhật tiêu đề thành `Lịch học của bố mẹ với {childDisplayName}`, cập nhật `aria-label` và mô tả phù hợp vai trò bố mẹ đồng hành học cùng con.
- [x] Tạo component `ChildPracticeSchedule` trong `src/features/roadmap/` (export qua `src/features/roadmap/index.ts`) nhận `tasks`, `currentWeek`, `todaySlotSchedule`, `childName`, `onStartActivity`.
- [x] `ChildPracticeSchedule` hỗ trợ:
  - Chọn tuần (`Tuần 1..4`), nút `Bảng tuần`, nút `Hôm nay`, dải `T2..CN` (chấm đánh dấu ngày có bài, nhãn `Nay` cho hôm nay).
  - Chế độ xem theo ngày: vùng `Lịch trình hôm nay của con` gồm 4 buổi `Buổi Sáng`, `Buổi Trưa`, `Buổi Chiều`, `Buổi Tối`, hiển thị các bài tập trong `(selectedWeek, selectedDayIndex)` (với hôm nay tự bổ sung `todaySlotSchedule` cho các buổi chưa có bài riêng).
  - Chế độ `Bảng tuần`: lưới `Buổi × T2..CN` với thẻ bài tập pastel (`domain-{problemId}`), tên thân thiện với bé (`linkedActivity.childTitle ?? task.title`), nút `Chơi ngay` (nếu có hoạt động tương tác và chưa xong), nhãn `Đã xong` hoặc `Cùng bố mẹ`. Không hiển thị kéo-thả, `Xem & đánh giá`, `Chỉnh giờ`, `Xóa`, `Đổi lộ trình` hay từ khóa `Thời khóa biểu`.
- [x] `ChildHomeView` nhận prop `childScheduleSection?: ReactNode` và `DemoShell` truyền `<ChildPracticeSchedule />` vào `ChildHomeView`.
- [x] Tối ưu trải nghiệm cuộn ngang cho `Bảng tuần` trên di động (dùng chung cho `RoadmapView` và `ChildPracticeSchedule`): vùng thẻ giữ `touch-action: pan-x pan-y` để vuốt ngang mượt ở mọi điểm (trên cảm ứng chỉ tay nắm `⋮⋮` dùng `touch-action: none` để kéo đổi ô), bổ sung dải nhảy nhanh `T2..CN` cuộn thẳng tới từng cột thứ (bỏ 2 nút mũi tên `<` `>`), và bóng mờ cạnh bảng báo còn cột ẩn.
- [x] Tối ưu trải nghiệm kéo/cuộn ngang `Bảng tuần` trên máy tính: kéo chuột trái trực tiếp trên ô trống/cột tiêu đề để lia ngang bảng (`mouse drag-to-pan`), hỗ trợ `Shift + cuộn chuột`, mở rộng breakpoint hiển thị đủ 7 cột từ `>= 900px` và tăng độ dày thanh cuộn đáy (`12px`) — không thêm thanh trượt `Kéo xem nhanh`.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] Given phụ huynh đang ở Góc bố mẹ, When xem menu dưới cùng và vào tab lịch, Then thấy tab `Lịch học`, tiêu đề `Lịch học của bố mẹ với <tên bé>`, 3 sub-tab `Hôm nay / Lịch tuần / Tiến bộ` và đầy đủ công cụ `Bảng tuần`, `Chỉnh giờ`, `Đánh giá`, `Đổi lộ trình`.
- [ ] Given trẻ đang ở Góc của con với danh sách lịch tuần, When xem `Lịch tập của con`, Then thấy thanh chọn `Tuần`, nút `Bảng tuần`, dải `T2..CN` và 4 buổi `Buổi Sáng / Trưa / Chiều / Tối`.
- [ ] Given trẻ bấm `Bảng tuần` trong `Lịch tập của con`, When xem lưới `Buổi × T2..CN`, Then thấy các bài tập theo đúng tuần/thứ/buổi, bấm `Chơi ngay` kích hoạt `onStartActivity(activityId, taskId)`, bấm thứ trong bảng quay về chi tiết ngày đó, và không xuất hiện các từ/nút quản trị của bố mẹ (`Thời khóa biểu`, `Xem & đánh giá`, `Đổi lộ trình`, `Chỉnh giờ`, `Xóa`).
- [ ] Edge case: Khi `tasks` trống nhưng có `todaySlotSchedule`, vẫn hiển thị lịch 4 buổi cho hôm nay; khi cả `tasks` và `todaySlotSchedule` đều trống, không hiển thị khung lịch rỗng.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slices:
  - `src/features/roadmap/components/ChildPracticeSchedule.tsx` + `ChildPracticeSchedule.test.tsx` (export qua `src/features/roadmap/index.ts`)
  - `src/features/roadmap/components/RoadmapView.tsx`
  - `src/features/activities/components/ChildHomeView.tsx`
  - `src/features/demo-shell/components/ParentMobileShell.tsx`, `DemoShell.tsx`, `ParentTodayView.tsx`
  - `src/features/progress/components/ProgressView.tsx`
  - `src/features/home/components/HomePage.tsx` (chỉ đổi nhãn nút `Xem lịch tập` -> `Xem lịch học` nếu cần, giữ nguyên cấu trúc)
- Không deep-import nội bộ giữa các feature; giữ không tạo circular dependency giữa `activities` và `roadmap`.
