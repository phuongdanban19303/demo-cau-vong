# Checkpoint: 2026-12-02 — Ứng dụng trực tiếp Sở thích / đồ quen làm mồi khích lệ trên Hôm nay & Lịch tập

## 1. Đã hoàn thành

- **Đặc tả**: [ung-dung-so-thich-khich-le-truc-tiep.md](file:///e:/Trung/Code/demo-cau-vong/vault/02-Specs/ung-dung-so-thich-khich-le-truc-tiep.md).
- **Hiển thị trực tiếp `favoriteNote` ngay sau khi nhập (không cần tạo lại lịch)**:
  - **Trang `Hôm nay`** ([ParentTodayView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/ParentTodayView.tsx) & [DemoShell.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/demo-shell/components/DemoShell.tsx)): Nhận `favoriteNote` từ `childProfile` và hiển thị ngay dải **`Đồ khích lệ hôm nay: <sở thích>`** trong khung `Bài hôm nay`, cùng dòng `Khích lệ:` trên các buổi có ghi chú riêng.
  - **Trang `Lịch tập`** ([RoadmapView.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.tsx) & [index.css](file:///e:/Trung/Code/demo-cau-vong/src/styles/index.css)):
    - Thêm dòng giải thích công dụng ngay dưới ô nhập trong modal `Mục tiêu & sở thích`.
    - Hiển thị tóm tắt `Đồ khích lệ:` trong khối Hồ sơ.
    - Hiển thị trực tiếp dòng `Khích lệ: <task.personalNote hoặc favoriteNote>` trên thẻ buổi tập (chế độ `Theo ngày`) và **`Mồi khích lệ cho <tên bé>:`** trong modal chi tiết `Xem cách làm`.
- **Unit Test**: Bổ sung kiểm chứng hiển thị trực tiếp `favoriteNote` trên thẻ bài và modal chi tiết trong [RoadmapView.test.tsx](file:///e:/Trung/Code/demo-cau-vong/src/features/roadmap/components/RoadmapView.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npm run format:check`: PASS (`exit 0`)
- Vitest 9 suite liên quan (`RoadmapView.test.tsx`, `schedulePreview.test.tsx`, `ProgressView.test.tsx`, `FamilySchedule.test.tsx`, `App.test.tsx`, `Modal.test.tsx`, `SolutionsView.test.tsx`, `feedingDemo.test.tsx`, `rewards.test.tsx`): **9/9 files passed, 80/80 tests passed**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)

## 3. Ghi chú vào Supermemory

- Trường `Sở thích / đồ quen` (`childProfile.favoriteNote`) giờ được ứng dụng trực tiếp làm mồi khích lệ con ngay trên `Hôm nay`, thẻ buổi tập `Lịch tập`, và modal `Xem cách làm` mà không cần bấm `Gợi ý lại lịch`.
