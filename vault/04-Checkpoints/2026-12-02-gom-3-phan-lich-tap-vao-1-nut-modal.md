# Checkpoint: 2026-12-02 — Gộp 3 khối điều khiển Lịch tập vào 1 nút mở Bottom-Sheet Modal

## 1. Đã hoàn thành

- **Đặc tả**: [gom-3-phan-lich-tap-vao-1-nut-modal.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/gom-3-phan-lich-tap-vao-1-nut-modal.md).
- **Gom 3 khối điều khiển vào 1 nút duy nhất trên màn hình `Lịch tập`** trong [RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx) và [index.css](file:///e:/Trung/Code/demo-cau-vong/src/styles/index.css):
  - Trên màn hình chính chỉ hiển thị 1 thẻ tóm tắt gọn (`Tuần x/y · hoàn thành/tổng buổi`, badge giai đoạn) và nút **`Tùy chỉnh & thêm lịch`**, giúp phần **Lịch tuần / Theo ngày** hiện ngay trên màn hình đầu tiên.
  - Bấm `Tùy chỉnh & thêm lịch` mở bottom-sheet modal (`variant="sheet"`) chứa đủ 3 khối rõ ràng (`Hồ sơ`, `Lộ trình & nhịp tuần`, `Thêm & thao tác nhanh`).
  - **Không chồng chéo modal**: tự động đóng `showControlSheet` trước khi mở các modal con (`Mục tiêu & sở thích`, `Thêm buổi tập`, `Tạo bài riêng`, `Xem 3 nếp`, `Chuyển việc Bây giờ → Tiếp theo`).
  - **Không tụt dòng**: chuyển `Hoàn thành mẫu tuần` và `Chuyển việc Bây giờ → Tiếp theo` sang nút full-width 1 hàng (`roadmap-full-row-btn`, `white-space: nowrap`) cùng `roadmap-nowrap-action` cho các nút thao tác.
- **Unit Test**: Cập nhật [RoadmapView.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.test.tsx), [FamilySchedule.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/FamilySchedule.test.tsx), và [App.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/App.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`)
- Vitest 9 suite liên quan (`schedulePreview.test.tsx`, `RoadmapView.test.tsx`, `ProgressView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx`, `Modal.test.tsx`, `SolutionsView.test.tsx`, `feedingDemo.test.tsx`, `rewards.test.tsx`): **9/9 files passed, 80/80 tests passed**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)

## 3. Ghi chú vào Supermemory

- Trang `Lịch tập` đã gộp 3 phần điều khiển (`Hồ sơ`, `Lộ trình & nhịp tuần`, `Thêm & thao tác nhanh`) vào 1 nút `Tùy chỉnh & thêm lịch` mở bottom-sheet modal không chồng chéo và không tụt dòng.
