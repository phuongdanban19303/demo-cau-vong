# Checkpoint — Hai hành trình phụ huynh (Rút Hiểu con còn 4 phần — bỏ Thời gian đồng hành)

- **Ngày**: 2026-12-03
- **Thay đổi theo yêu cầu người dùng**:
  - Loại bỏ Phần 5 (`availability` / `Thời gian đồng hành`) khỏi `ProfileSection`, `PROFILE_SECTION_ORDER`, `PROFILE_SECTIONS_META`, `ProfileSectionForm`, `UnderstandChildView` và `familyStateStorage.normalizeConfirmedSections` để phụ huynh có thể học cùng con linh hoạt bất cứ lúc nào.
  - Cập nhật copy từ `5 phần` sang `4 phần` trong `UnderstandChildView`, `HomePage`, `discoveryContent.data.ts`, và `parentPlan.ts`.
  - Cho phép `createParentPlanDraft` dựng bản nháp lộ trình 4 tuần trực tiếp ngay cả khi chưa cấu hình `slotTimeWindows` (chỉ kiểm tra cửa sổ giờ nếu phụ huynh/bản ghi cũ có thiết lập cụ thể).
  - Căn lại `.understand-overview-grid` thành 4 cột trên desktop (`>= 1024px`) và 2 cột trên tablet (`>= 768px`).
- **Kiểm chứng**: Chạy `npm.cmd run format && npm.cmd run verify` (bao gồm `typecheck`, `lint`, `format:check`, toàn bộ Vitest suite và `vite build`).
