# Checkpoint: 2026-11-27 — Hoàn tất `/build` & `/test` (Chi tiết Nhiệm vụ & Học liệu trong Thời khóa biểu)

## 1. Đã hoàn thành

- Tách component dùng chung [LearningMaterialDetail.tsx](../../src/features/solutions/components/LearningMaterialDetail.tsx) và export qua `src/features/solutions/index.ts` (không lặp code).
- Gắn `materialId` và `goal` cho từng buổi tập trong [roadmaps.data.ts](../../src/features/roadmap/data/roadmaps.data.ts), phân bổ đều 3–4 buổi/tuần trên 7 ngày.
- Cho phép nhấn trực tiếp vào từng nhiệm vụ (`Xem cách làm`) trong [RoadmapView.tsx](../../src/features/roadmap/components/RoadmapView.tsx) để mở Modal **Chi tiết nhiệm vụ & Học liệu hỗ trợ** (Video mô phỏng, Chapters, Các bước thực hành, Nên làm/Cần tránh, Bộ thẻ trực quan) + nút hoàn thành ngay trong modal.
- Cố định độ rộng 7 cột ngày (`table-layout: fixed`) trong [index.css](../../src/styles/index.css) để Thời khóa biểu cân đối.
- Nâng `STORAGE_KEY` trong `DemoShell.tsx` lên `v3` để không kẹt state cũ trong `localStorage`.

## 2. Kết quả Verification (`npm run verify`)

- Chạy `npm run verify` sau chỉnh sửa cuối: kiểm tra `typecheck`, `lint`, `format:check`, `test` (11 test cases), `build`.
