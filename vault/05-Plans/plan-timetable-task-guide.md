# Plan: Chi tiết Nhiệm vụ & Kéo Học liệu vào Thời khóa biểu + Cân đối Lưới Lịch

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-11-27
- **Spec liên quan**: [asd-companion-demo-flow.md](../02-Specs/asd-companion-demo-flow.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation qua `index.ts`, No-Duplicate, Checkpoint)

---

## 1. Vấn đề cần xử lý (Từ phản hồi thực tế & ảnh chụp màn hình)

1. **Nhấn vào nhiệm vụ trên Thời khóa biểu chưa xem được cách làm**:
   - Hiện thẻ trên lịch chỉ có nút `Hoàn thành`, chưa mở được hướng dẫn chi tiết.
   - Cần nhấn vào thẻ nhiệm vụ (hoặc nút `Xem cách làm`) để mở modal **Chi tiết Nhiệm vụ & Học liệu Hỗ trợ** (lôi trực tiếp học liệu tương ứng từ Bước 2 sang: Video mô phỏng + Chapters, Các bước làm, Nên làm/Cần tránh, Bộ thẻ trực quan) + nút `Hoàn thành (+1⭐)` ngay trong modal.
2. **Cột ngày trên Thời khóa biểu chưa đều (ảnh chụp)**:
   - Hiện các cột có thẻ (`Thứ 2`, `Thứ 4`, `Thứ 6`) phình to trong khi `Thứ 3`, `Thứ 5`, `Thứ 7`, `CN` bị bóp hẹp.
   - Sửa CSS bằng `table-layout: fixed` để 7 cột `Thứ 2` → `CN` rộng đều nhau, đồng thời phân bổ thêm bài tập hợp lý trong tuần (5–6 ngày/tuần khi chọn 1 vấn đề) để lịch trực quan và cân đối hơn.

---

## 2. Thiết kế Kiến trúc & Ranh giới Feature (Không trùng lặp code)

- **`src/features/solutions/`**:
  - Tách phần nội dung chi tiết học liệu (Video player + Chapters + Steps + Do/Don't + Visual Cards) thành component tái sử dụng `LearningMaterialDetail.tsx`.
  - Export `LearningMaterialDetail` qua `src/features/solutions/index.ts` (đúng luật không deep-import).
- **`src/features/roadmap/`**:
  - Thêm trường `materialId: string` và `goal: string` vào `TimetableTask` (`roadmap.types.ts`).
  - Map mỗi `TaskBlueprint` trong `roadmaps.data.ts` tới đúng `materialId` tương ứng trong `LEARNING_MATERIALS` (ví dụ: `sol-comm-1`, `sol-emo-1`, `sol-emo-2`...) và phân bổ đều 5 buổi/tuần trên 7 ngày.
  - Trong `RoadmapView.tsx`:
    - Click vào phần thân thẻ nhiệm vụ (hoặc nút `Hướng dẫn`) mở `<Modal>` hiển thị: Thông tin buổi tập + `<LearningMaterialDetail />` (kéo từ `@/features/solutions`) + nút `Đánh dấu hoàn thành (+1⭐)`.
- **`src/styles/index.css`**:
  - Đặt `.timetable { table-layout: fixed; min-width: 960px; }` và `.slot-header { width: 4.75rem; }` để 7 cột ngày chia đều chính xác.
  - Bổ sung style hover nhẹ cho thẻ nhiệm vụ có thể bấm mở chi tiết.

---

## 3. Danh sách File dự kiến thay đổi

| File                                                           | Mục đích                                                                                                      |
| :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| `src/features/solutions/components/LearningMaterialDetail.tsx` | Tách component chi tiết học liệu dùng chung (Video, Chapters, Steps, Do/Don't, Visual Cards)                  |
| `src/features/solutions/components/SolutionsView.tsx`          | Dùng `<LearningMaterialDetail />` trong modal Bước 2                                                          |
| `src/features/solutions/index.ts`                              | Export `LearningMaterialDetail`                                                                               |
| `src/features/roadmap/types/roadmap.types.ts`                  | Thêm `materialId` và `goal` vào `TimetableTask`                                                               |
| `src/features/roadmap/data/roadmaps.data.ts`                   | Gắn `materialId` khớp với `LEARNING_MATERIALS` và phân bổ đều ngày trong tuần                                 |
| `src/features/roadmap/components/RoadmapView.tsx`              | Cho phép nhấn vào nhiệm vụ để mở Modal Chi tiết + Học liệu hướng dẫn & hoàn thành ngay                        |
| `src/features/roadmap/components/RoadmapView.test.tsx`         | Test TDD: nhấn nhiệm vụ mở modal hiển thị hướng dẫn, Video mô phỏng, Nên/Tránh và hoàn thành ngay trong modal |
| `src/styles/index.css`                                         | Cân đều 7 cột thời khóa biểu (`table-layout: fixed`) và style thẻ tương tác                                   |

---

## 4. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Cập nhật `RoadmapView.test.tsx` kiểm tra:
   - Nhấn vào 1 nhiệm vụ trên Thời khóa biểu mở Modal chứa tiêu đề nhiệm vụ, `Các bước thực hành`, `Nên làm` / `Cần tránh`, nút `Phát video mô phỏng`, và nút `Hoàn thành (+1⭐)` trong modal gọi `onToggleTask`.
   - Chạy `npm run test` xác nhận test mới **FAIL (Red)**.
2. **Pha Green**: Tách `LearningMaterialDetail`, gắn `materialId` vào `TimetableTask`, cập nhật `RoadmapView` và CSS `table-layout: fixed`.
3. **Pha Refactor & `/test`**: Chạy `npm run format && npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`).
4. **Cập nhật `/ship` checkpoint** và thông báo user kiểm tra lại trên `http://localhost:5174/`.
