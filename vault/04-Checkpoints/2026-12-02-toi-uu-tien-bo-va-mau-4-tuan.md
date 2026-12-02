# Checkpoint: 2026-12-02 — Tối ưu trang Tiến bộ gọn rõ và chế độ Xem minh họa 4 tuần có nút Quay lại tiến độ thật

## 1. Đã hoàn thành

- **Đặc tả**: [toi-uu-tien-bo-va-mau-4-tuan.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/toi-uu-tien-bo-va-mau-4-tuan.md).
- **Chế độ Xem minh họa 4 tuần không làm bẩn dữ liệu thật**:
  - Thêm hàm thuần `buildMultiWeekSampleData` trong [progressCalculator.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/services/progressCalculator.ts) (export qua [progress/index.ts](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/index.ts)).
  - Gỡ hàm `handleSeedMultiWeekDemo` ghi thẳng vào state thật trong [DemoShell.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/DemoShell.tsx), đồng thời lọc bỏ các bản ghi `demo-stage-w*` / `demo-obs-w1` / `demo-obs-w4` cũ nếu còn lưu trên trình duyệt.
  - Bổ sung trạng thái xem trước cục bộ `showSample4Weeks` trong [ProgressView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.tsx): khi bấm `Xem minh họa 4 tuần`, hiển thị rõ banner `Đang xem mẫu 4 tuần` và nút **`Quay lại tiến độ thật`** ngay trên thẻ để chuyển về tiến độ thật, giữ nguyên KPI, mục tiêu và nhật ký thật.
- **Tối ưu giao diện `Tiến bộ` ngắn gọn, ít chữ**:
  - Thu gọn header, sắp xếp 4 KPI theo lưới 2×2 (`progress-kpi-grid`), rút gọn văn bản mô tả thừa và làm gọn hàng tuần/giai đoạn trong [ProgressView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.tsx) và [index.css](file:///e:/Trung/Code/demo-cau-vong/src/styles/index.css).
  - Đưa form `Ghi nhận quan sát mới` (`BehaviorObservationForm`) vào `<Modal variant="sheet">` (kéo xuống để đóng).
- **Unit Test**: Thêm test kiểm tra chuyển đổi `Xem minh họa 4 tuần` ↔ `Quay lại tiến độ thật` và mở form quan sát bằng bottom-sheet trong [ProgressView.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/progress/components/ProgressView.test.tsx).

## 2. Kết quả Verification

Chạy sau chỉnh sửa cuối (`task-680`):

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`)
- Targeted Vitest suite (`ProgressView.test.tsx`, `RoadmapView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx`, `Modal.test.tsx`, `SolutionsView.test.tsx`, `feedingDemo.test.tsx`, `rewards.test.tsx`): **8/8 files passed, 76/76 tests passed**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`, built in `3.83s`)

## 3. Ghi chú vào Supermemory

- Chức năng `Xem minh họa 4 tuần` trong `Tiến bộ` đã chuyển sang preview cục bộ không ghi vào state thật và có nút `Quay lại tiến độ thật`.
