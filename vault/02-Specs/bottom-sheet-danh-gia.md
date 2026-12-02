# Spec: Bottom-Sheet Modal kéo xuống để đóng khi ấn Đánh giá ở mọi nơi

- **Trạng thái**: Approved
- **Ngày tạo**: 2026-12-02

## 1. Mục tiêu & Ngữ cảnh

Khi phụ huynh bấm **Đánh giá buổi tập** / **Sửa đánh giá** / **Sửa ghi nhận** / **Hoàn thành & đánh giá**, hiện tại form đánh giá đang mở chen ngang bên trong thẻ (ở tab **Hôm nay** và **Lịch tập**) khiến thẻ bị kéo dài đột ngột, hoặc mở hộp thoại ở giữa màn hình.

Cải tiến này chuẩn hóa tất cả điểm mở **Đánh giá** hiển thị dưới dạng **Bottom-Sheet Modal trượt từ dưới lên** (`Modal variant="sheet"`), có thanh nắm kéo ở đỉnh và hỗ trợ **kéo xuống để đóng**, đồng thời làm gọn giao diện form đánh giá bên trong.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **`Modal` hỗ trợ `variant="sheet"`**:
  - Trượt từ cạnh dưới màn hình lên (`ui-modal-backdrop--sheet`, `ui-modal--sheet`), có thanh nắm kéo (`.ui-modal-sheet-handle-bar`) ở đỉnh.
  - Kéo xuống bằng cảm ứng/chuột (`pointerdown` → `pointermove` → `pointerup`) từ thanh nắm hoặc tiêu đề modal: sheet dịch chuyển theo tay; khi kéo xuống `>= 80px` và thả tay sẽ gọi `onClose()`; nếu kéo `< 80px` sẽ đàn hồi về vị trí cũ.
  - Bấm vào vùng nền mờ bên ngoài sheet hoặc nút **Đóng** cũng đóng modal.
- [ ] **Áp dụng Bottom-Sheet cho toàn bộ luồng Đánh giá**:
  - Tab **Hôm nay** (`ParentTodayView.tsx`): bấm **Đánh giá buổi tập** / **Sửa đánh giá** mở sheet từ dưới lên chứa `TaskEvaluationPanel` (`embedded`).
  - Tab **Lịch tập** (`RoadmapView.tsx`): bấm **Đánh giá buổi tập** / **Sửa đánh giá** trong danh sách ngày mở sheet từ dưới lên chứa `TaskEvaluationPanel` (`embedded`); modal chi tiết bài tập (`Xem cách làm`) cũng dùng `variant="sheet"`.
  - Tab **Tiến bộ** (`ProgressView.tsx`): modal **Sửa ghi nhận** dùng `variant="sheet"`.
  - Luồng **Kén ăn 5 bước** (`FeedingStep4Roadmap.tsx`): modal **Đánh giá sau bữa ăn** dùng `variant="sheet"`.
- [ ] **Tối ưu giao diện `TaskEvaluationPanel` & `SessionReviewForm`**:
  - Bỏ tiêu đề lặp lại khi `embedded` trong sheet modal.
  - Dùng `ImeInput` cho ô **Con đã làm được gì trong buổi này?**.
  - Thu gọn khoảng cách lưới 4 ô đếm `− / 0 / +` để hiển thị cân đối trong bottom-sheet trên mobile.

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** `Modal` mở với `variant="sheet"`, **When** người dùng kéo thanh nắm xuống `>= 80px` rồi thả, **Then** gọi `onClose()`; **When** kéo `< 80px` rồi thả, **Then** không đóng.
- [ ] **Given** đang ở tab **Hôm nay** hoặc **Lịch tập** (`Theo ngày`), **When** bấm **Đánh giá buổi tập**, **Then** mở `role="dialog"` dạng bottom-sheet (`.ui-modal--sheet`) từ dưới lên, điền nội dung và bấm **Lưu đánh giá** sẽ lưu kết quả và tự đóng sheet.

## 4. Thiết kế kỹ thuật & Ranh giới

- `src/components/ui/Modal.tsx` & `src/components/ui/Modal.test.tsx`
- `src/features/roadmap/components/TaskEvaluationPanel.tsx`
- `src/features/demo-shell/components/ParentTodayView.tsx`
- `src/features/roadmap/components/RoadmapView.tsx`
- `src/features/progress/components/ProgressView.tsx`
- `src/features/feeding-demo/components/FeedingStep4Roadmap.tsx`
- `src/styles/index.css`
