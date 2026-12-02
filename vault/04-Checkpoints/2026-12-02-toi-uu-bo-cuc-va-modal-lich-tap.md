# Checkpoint: 2026-12-02 — Tối ưu bố cục tách khối, ít chữ và Bottom-Sheet Modal trang Lịch tập

## 1. Đã hoàn thành

- **Đặc tả**: [toi-uu-bo-cuc-va-modal-lich-tap.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/toi-uu-bo-cuc-va-modal-lich-tap.md).
- **Tách riêng 4 khối rõ ràng & nổi bật** trong [RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx) và [index.css](file:///e:/Trung/Code/demo-cau-vong/src/styles/index.css):
  1. **Hồ sơ · bé** (`roadmap-section-card--profile`, viền xanh ngọc): Khung giờ thuận tiện + 2 nút mở modal (`Mục tiêu & sở thích`, `Đổi mục tiêu`) + `Gợi ý lại lịch`.
  2. **Lộ trình & nhịp tuần** (`roadmap-section-card--plan`, viền xanh dương): Gói lộ trình (`1 tuần / 1 tháng / 2 tháng`), thanh tiến độ, chọn tuần, badge giai đoạn, phản hồi nhịp tuần.
  3. **Thêm & thao tác nhanh** (`roadmap-section-card--actions`, viền vàng ấm): `+ Thêm buổi tập`, `+ Tạo bài riêng`, `Hoàn thành mẫu tuần`, `Chuyển việc Bây giờ → Tiếp theo`, và hàng `Nếp sinh hoạt lặp đều mỗi ngày` (`Xem 3 nếp`).
  4. **Lịch tuần / theo ngày** (`roadmap-schedule-section`): Thanh chuyển `Theo ngày` / `Bảng tuần`, chú thích màu gọn, thẻ buổi tập ít chữ lặp lại.
- **Chuyển toàn bộ form thêm/tùy chỉnh/chi tiết sang Bottom-Sheet Modal (`variant="sheet"`, kéo xuống để đóng)**:
  - `Thêm buổi tập vào lịch tuần` (`showScheduleModal`)
  - `Tạo bài riêng cho bé` (`showCustomForm`, dùng `ImeInput`)
  - `Tùy chỉnh bài tập` (`editingTaskId`, dùng `ImeInput`)
  - `Mục tiêu & sở thích` (`showProfileDetails`)
  - `Chọn mục tiêu ưu tiên` (`showGoalPicker` & `pendingPromoteGoalId`)
  - `Nếp sinh hoạt mỗi ngày (TEACCH)` (`showDailyRoutines`)
- **Cập nhật test**: [RoadmapView.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.test.tsx), [FamilySchedule.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/FamilySchedule.test.tsx), và [App.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/App.test.tsx).

## 2. Kết quả Verification

Chạy sau khi hoàn tất toàn bộ chỉnh sửa (`task-612`):

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`)
- Targeted Vitest suite (`RoadmapView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx`, `Modal.test.tsx`, `SolutionsView.test.tsx`, `ProgressView.test.tsx`, `feedingDemo.test.tsx`, `rewards.test.tsx`): **8/8 files passed, 75/75 tests passed**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`, built in `3.73s`)

## 3. Ghi chú vào Supermemory

- Trang `Lịch tập` không còn xổ form inline dài dòng; mọi thao tác thêm/chỉnh sửa/xem mục tiêu/3 nếp sinh hoạt đều mở bằng `<Modal variant="sheet">` hỗ trợ kéo xuống để đóng, văn bản được rút gọn rõ ràng theo từng khối màu.
