# Plan: Thời khóa biểu Responsive Mobile (Dạng Chấm/Icon Ngộ nghĩnh) & Full trên PC

- **Trạng thái**: Implemented
- **Ngày lập**: 2026-11-27
- **Spec liên quan**: [asd-companion-demo-flow.md](../02-Specs/asd-companion-demo-flow.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, No-Duplicate, Checkpoint)

---

## 1. Mục tiêu

Khắc phục lỗi tràn ngang và chữ bị bóp méo trên màn hình điện thoại khi xem Thời khóa biểu (Bước 3):

- **Trên PC (`>= 768px`)**: Giữ nguyên bảng Thời khóa biểu đầy đủ (thẻ nhiệm vụ có tiêu đề, thời lượng, nút `Xem cách làm`, nút `Hoàn thành`).
- **Trên Mobile (`< 768px`)**:
  - Bảng 7 ngày (`T2`–`CN`) × 3 buổi (`Sáng`, `Chiều`, `Tối`) **co vừa khít 100% chiều ngang màn hình điện thoại, không cần cuộn ngang**.
  - Mỗi ô buổi trên mobile chỉ hiển thị **chấm tròn màu / icon ngộ nghĩnh** đại diện cho từng nhiệm vụ (có dấu check nhỏ khi đã xong).
  - Bấm trực tiếp vào chấm/icon đó sẽ **mở Modal Chi tiết nhiệm vụ** (tên bài tập, mục tiêu, học liệu hướng dẫn đầy đủ & nút `Hoàn thành (+1⭐)`).
  - Hiển thị **chú thích màu gọn** phía trên bảng trên mobile để phụ huynh nhận diện nhanh nhóm vấn đề theo màu.

---

## 2. Danh sách File dự kiến thay đổi

| File                                                   | Mục đích                                                                                                                                                                |
| :----------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/roadmap/data/roadmaps.data.ts`           | Thêm nhãn viết tắt `shortLabel` (`T2`..`CN`) cho tiêu đề cột trên mobile                                                                                                |
| `src/features/roadmap/components/RoadmapView.tsx`      | Render đồng thời nút chấm/icon gọn cho mobile (`.timetable-dot`) và thẻ full cho PC (`.timetable-card`), kèm legend màu gọn                                             |
| `src/styles/index.css`                                 | Media query `@media (max-width: 767px)` bỏ `min-width: 960px` của `.timetable`, ẩn `.timetable-card` trên mobile, hiển thị `.timetable-dot` tròn nổi bật vừa khít 7 cột |
| `src/features/roadmap/components/RoadmapView.test.tsx` | Test TDD: nút chấm/icon mobile mở đúng Modal chi tiết nhiệm vụ & cho phép hoàn thành ngay                                                                               |

---

## 3. Thứ tự TDD

1. **Pha Red**: Thêm test trong `RoadmapView.test.tsx` kiểm tra nút chấm/icon mobile (có `aria-label` rõ tên nhiệm vụ + trạng thái) khi click sẽ mở Modal chi tiết nhiệm vụ & hoàn thành được buổi tập. Chạy `npm run test` xác nhận Red.
2. **Pha Green**: Cập nhật `roadmaps.data.ts`, `RoadmapView.tsx`, và responsive CSS trong `index.css`.
3. **Pha Refactor & `/test`**: Chạy `npm run format && npm run verify` đạt exit code 0, lưu checkpoint `/build`.
