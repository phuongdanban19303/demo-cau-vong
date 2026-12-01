# Checkpoint: 2026-11-27 — Học liệu theo Bước 1 & Video Demo 2 phút theo từng nhóm

## 1. Đã hoàn thành

- Tạo đặc tả tại [hoc-lieu-theo-buoc-1-va-video-demo.md](../02-Specs/hoc-lieu-theo-buoc-1-va-video-demo.md).
- Cập nhật [SolutionsView.tsx](../../src/features/solutions/components/SolutionsView.tsx):
  - Lọc chặt chẽ các học liệu khớp với các nhóm phụ huynh đã chọn ở **Bước 1 (Đánh giá)**, hiển thị banner **“Đang hiển thị học liệu theo Bước 1”** kèm nút **“Điều chỉnh ở Bước 1”**.
  - Sửa bộ đếm `Đã xem` chỉ tính các bài thuộc các nhóm Bước 1 đang chọn; tự reset bộ lọc nếu nhóm đang chọn bị bỏ khỏi Bước 1 và hiện hướng dẫn rõ nếu Bước 1 chưa chọn nhóm nào.
- Xây dựng trình phát Video Demo ~2 phút [DemoVideoStage.tsx](../../src/features/solutions/components/DemoVideoStage.tsx) và thiết kế lại trang chi tiết [LearningMaterialDetail.tsx](../../src/features/solutions/components/LearningMaterialDetail.tsx) + [index.css](../../src/styles/index.css):
  - Minh họa SVG trực quan riêng cho từng trong 5 loại nhóm (`communication`, `repetitive`, `sensory`, `feeding-gi`, `emotion-sleep`).
  - Đồng hồ chạy thực (`00:00 / 02:xx`), tua nhanh qua các **Mốc thời gian video**, phụ đề động theo từng mốc, nút **Nghe thuyết minh** tiếng Việt và bố cục rõ ràng 3 phần (Các bước thực hành đánh số, Nguyên tắc thực hành Nên làm/Cần tránh, Bộ thẻ trực quan).

## 2. Kết quả Verification

- `npx prettier --check` tất cả tệp tạo/sửa: **PASS**.
- `npm run typecheck` (`tsc --noEmit`) & `npm run lint` (`eslint .` — 0 lỗi, 0 cảnh báo): **PASS**.
- `npm run test` (`vitest run`): **PASS** — **9 tệp test, 59/59 ca kiểm thử đạt** (gồm [SolutionsView.test.tsx](../../src/features/solutions/components/SolutionsView.test.tsx)).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
