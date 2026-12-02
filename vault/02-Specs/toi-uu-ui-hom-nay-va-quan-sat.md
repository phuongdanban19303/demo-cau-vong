# Spec: Tối ưu UI Hôm nay (Bài hôm nay) & Form Ghi nhận quan sát

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02

## 1. Mục tiêu & Ngữ cảnh

1. Trên tab **Hôm nay** (`ParentTodayView`), trong thẻ bài tập hôm nay:
   - Badge thời lượng (`15 phút`) bị bẻ xuống 2 dòng (`15` / `phút`).
   - Nút `Đánh giá buổi tập` bị rớt chữ xuống 2 dòng, khiến chiều cao lệch với nút `Hoàn thành` bên cạnh.
2. Trong hộp thoại **Ghi nhận quan sát hành vi / sinh hoạt** (`BehaviorObservationForm` trong `Modal`):
   - Tiêu đề modal bị cuộn trôi lên trên khi nội dung dài, lại lồng thêm `<Card>` và tiêu đề phụ bên trong.
   - Nhóm nút **Trạng thái quan sát** xếp kích thước lệch nhau.
   - Cặp ô **Số lần (tùy chọn)** và **Thời lượng phút (tùy chọn)** bị lệch chiều cao do nhãn bên phải rớt 2 dòng.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Tab Hôm nay (`ParentTodayView.tsx` & `index.css`)**:
  - Giữ badge thời lượng/trạng thái ở `.mobile-task-header` và nút `Xem lịch tập` trên 1 dòng (`white-space: nowrap; flex-shrink: 0;`).
  - Chuẩn hóa các nút hành động phụ trong `.mobile-task-actions` cùng chiều cao, không rớt chữ `Đánh giá buổi tập`.
- [ ] **Modal & `BehaviorObservationForm.tsx`**:
  - Cố định `.ui-modal__header` ở đỉnh modal, cho phép `.ui-modal__body` cuộn mượt bên dưới.
  - Thêm prop tùy chọn `embedded?: boolean` cho `BehaviorObservationForm`: khi `embedded` (trong Modal ở `DemoShell.tsx`), không bọc `<Card>` lồng bên trong và bỏ tiêu đề phụ thừa.
  - Chuẩn hóa nhóm `Trạng thái quan sát` gọn đều (`.obs-status-group`), cân bằng cặp ô `Số lần` và `Số phút` trên lưới 2 cột đều (`.obs-counts-grid`, `align-items: end`), và dùng `ImeInput` cho các ô nhập văn bản tiếng Việt.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** `BehaviorObservationForm` mở với `embedded`, **Then** không lặp lại `<h3 ...>Ghi nhận dấu hiệu & bối cảnh</h3>` thừa và vẫn lưu đúng nhóm dấu hiệu, trạng thái, bối cảnh, số lần, số phút và ảnh hưởng sinh hoạt.
- [ ] **Given** màn hình **Hôm nay** có bài tập và modal **Ghi nhận quan sát**, **When** chạy kiểm thử, **Then** toàn bộ luồng đánh giá, hoàn thành và ghi nhận quan sát hoạt động đúng.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/features/demo-shell/components/ParentTodayView.tsx`
- `src/features/progress/components/BehaviorObservationForm.tsx`
- `src/features/demo-shell/components/DemoShell.tsx`
- `src/styles/index.css`
