# Checkpoint: 2026-11-27 — Hoàn thiện Luồng Demo Tổng thể (App Cầu Vồng)

## 1. Đã hoàn thành

- Triển khai đầy đủ luồng demo 4 bước theo spec [asd-companion-demo-flow.md](../02-Specs/asd-companion-demo-flow.md):
  1. `src/features/assessment/`: Chọn 1–5 nhóm vấn đề của trẻ kèm mức độ quan sát và lưu ý ranh giới y khoa.
  2. `src/features/solutions/`: Lọc giải pháp & học liệu (Video mẫu, Hướng dẫn từng bước, Thẻ trực quan).
  3. `src/features/roadmap/`: Sinh lộ trình 1 tuần / 1 tháng / 2 tháng, checklist thực hành, Token Economy (+1 sao, không trừ sao) và modal SOS Hạ nhiệt Meltdown 4 bước.
  4. `src/features/progress/`: Dashboard theo Tuần / Tháng / Năm và Báo cáo Tổng kết Lộ trình (Trước vs. Sau).
  5. `src/features/demo-shell/`: Thanh Stepper 4 bước, lưu trạng thái `localStorage` và nút Reset Demo.

## 2. Kết quả Verification (`npm run verify`)

- `typecheck` (`tsc --noEmit`): PASS
- `lint` (`eslint .`): PASS
- `format:check` (`prettier --check .`): PASS
- `test` (`vitest run`): PASS (5 test files, 10 tests)
- `build` (`tsc -b && vite build`): PASS (`dist/assets/index-BSStGI8u.js` 252.23 kB)

## 3. Ghi chú cho phiên sau

- Có thể chạy `npm run dev` để xem trực tiếp trên trình duyệt tại `http://localhost:5173`.
- Khi cần mở rộng sang vai trò Giáo viên (Teacher Portal) hoặc Bác sĩ (Clinical Portal), bắt đầu bằng `/spec` theo `AGENTS.md`.
