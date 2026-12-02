# Checkpoint: 2026-12-02 — Tối ưu UI Hôm nay & Form Ghi nhận quan sát

## 1. Đã hoàn thành

- Tạo đặc tả [toi-uu-ui-hom-nay-va-quan-sat.md](../02-Specs/toi-uu-ui-hom-nay-va-quan-sat.md).
- Sửa [ParentTodayView.tsx](../../src/features/demo-shell/components/ParentTodayView.tsx) & [index.css](../../src/styles/index.css):
  - Badge thời lượng/trạng thái (`.today-task-badge`, `.mobile-task-header .ui-badge`) và nút `Xem lịch tập` (`.today-schedule-link-btn`) giữ trên 1 dòng không rớt chữ.
  - Các nút hành động phụ trong `.mobile-task-actions` giữ `white-space: nowrap`, cỡ chữ & padding cân đối để **Đánh giá buổi tập** và **Hoàn thành** luôn cùng chiều cao trên 1 hàng.
- Sửa [BehaviorObservationForm.tsx](../../src/features/progress/components/BehaviorObservationForm.tsx), [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) & [index.css](../../src/styles/index.css):
  - Cố định `.ui-modal__header` ở đầu modal và chỉ cuộn `.ui-modal__body`.
  - Hỗ trợ prop `embedded` khi nhúng trong modal ở `DemoShell.tsx` để không lồng `<Card>` và không lặp tiêu đề phụ.
  - Chuẩn hóa nhóm `Trạng thái quan sát` thành danh sách nút đều nhau (`.obs-status-group`), cân chỉnh cặp ô **Số lần (tùy chọn)** & **Số phút (tùy chọn)** bằng lưới `.obs-counts-grid` (`align-items: end`) và dùng `ImeInput` cho các ô nhập văn bản.
- Bổ sung test TDD trong [BehaviorObservationForm.test.tsx](../../src/features/progress/components/BehaviorObservationForm.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- Prettier (`BehaviorObservationForm.tsx`, `BehaviorObservationForm.test.tsx`, `ParentTodayView.tsx`, `DemoShell.tsx`, `index.css`, `toi-uu-ui-hom-nay-va-quan-sat.md`): PASS (`exit 0`)
- `npx vitest run src/features/progress/components/BehaviorObservationForm.test.tsx src/features/progress/components/ProgressView.test.tsx src/App.test.tsx`: **3/3 file PASS (29/29 tests)**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)
