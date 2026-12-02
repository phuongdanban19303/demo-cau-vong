# Checkpoint: 2026-12-02 — Gộp Mục tiêu & sở thích với Đổi mục tiêu thành 1 khối thống nhất

## 1. Đã hoàn thành

- **Đặc tả**: [gop-muc-tieu-so-thich-lich-tap.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/gop-muc-tieu-so-thich-lich-tap.md).
- **Gộp 2 nút & 2 modal thành 1 điểm vào thống nhất** trong [RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx) và [index.css](file:///e:/Trung/Code/demo-cau-vong/src/styles/index.css):
  - Trên thẻ `Hồ sơ`: bỏ nút `Đổi mục tiêu` tách rời, giữ nút `Mục tiêu & sở thích (n)` rộng đủ 1 hàng (`roadmap-profile-trigger-btn`, `white-space: nowrap`) để không bị tụt số `(n)` xuống dòng, bên dưới là `Gợi ý lại lịch`.
  - Trong bottom-sheet modal `Mục tiêu & sở thích`: gộp phần nhập `Sở thích / đồ quen` (`ImeInput`), danh sách chọn & sắp xếp mục tiêu (`Ưu tiên #1/2` lên đầu -> `Theo dõi` -> `Chưa chọn`), và footer (`Đánh giá lại`, `Xong`, `Áp dụng lịch`).
  - Mỗi thẻ mục tiêu dùng bố cục 2 hàng (`.roadmap-goal-card`): hàng trên chứa tiêu đề + badge trạng thái; hàng dưới chứa các nút thao tác ngang (`Đưa lên ưu tiên` | `Bỏ chọn` / `Thêm theo dõi`) với `white-space: nowrap`, không còn hiện tượng chữ tụt nhiều dòng hay nút xếp chồng.
- **Unit Test**: Cập nhật [RoadmapView.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.test.tsx) xác nhận không còn nút `Đổi mục tiêu` tách rời và mọi thao tác đổi ưu tiên đều chạy trong modal `Mục tiêu & sở thích`.

## 2. Kết quả Verification

Chạy sau chỉnh sửa cuối (`task-710`):

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`)
- Targeted Vitest suite (`RoadmapView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx`, `Modal.test.tsx`, `SolutionsView.test.tsx`, `ProgressView.test.tsx`, `feedingDemo.test.tsx`, `rewards.test.tsx`): **8/8 files passed, 76/76 tests passed**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`, built in `3.63s`)

## 3. Ghi chú vào Supermemory

- Phần `Mục tiêu & sở thích` và `Đổi mục tiêu` trong `Lịch tập` đã gộp chung vào 1 nút và 1 bottom-sheet modal thống nhất, tối ưu bố cục 2 hàng cho từng thẻ mục tiêu để tránh tụt dòng trên mobile.
