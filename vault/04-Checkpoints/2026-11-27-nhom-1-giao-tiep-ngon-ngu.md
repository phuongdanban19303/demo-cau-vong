# Checkpoint: 2026-11-27 — Triển khai Nhóm 1: Giao tiếp và ngôn ngữ (Bài "Con muốn chơi gì?")

## 1. Đã hoàn thành

- Tạo đặc tả tại [nhom-1-giao-tiep-ngon-ngu.md](../02-Specs/nhom-1-giao-tiep-ngon-ngu.md).
- Bổ sung bộ tranh minh họa đồ vật quen thuộc kích thước thống nhất (`toy-ball.svg`, `toy-car.svg`) qua `src/assets/illustrations.ts`.
- Xây dựng feature slice dùng chung `src/features/activities/` gồm danh mục 5 nhóm (`SkillGroupsCatalog.tsx`), luồng 3 pha cho phụ huynh và trẻ (`ActivitySession.tsx`), định nghĩa bài `"Con muốn chơi gì?"` và bộ định dạng nhật ký (`activities.data.ts`, `activity.types.ts`, `index.ts`).
- Tích hợp điểm vào thống nhất từ **Kỹ năng** (Bước 1, đổi từ **Vấn đề**), **Học liệu** (Bước 2 — `sol-comm-2`), **Lịch tập** (Bước 3 — nhiệm vụ `"Con muốn chơi gì? (Chỉ tay đổi thẻ)"`) và **Tiến bộ** (Bước 4 — mục **Nhật ký thực hành tại nhà**, nhãn `Số liệu minh họa` trên biểu đồ cũ).
- Bảo đảm lưu `localStorage` tương thích ngược với dữ liệu cũ, độc lập với việc đổi lịch/nhóm, và chống trùng bản ghi theo `sessionId` khi nhấn Lưu hai lần.

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền trong repo chưa theo chuẩn Prettier.
- Kiểm tra riêng các tệp đã tạo/sửa với `npx prettier --check`: PASS.
- `npm run typecheck` (`tsc --noEmit`) và `tsc -p tsconfig.app.json --noEmit` / `tsc -p tsconfig.node.json --noEmit`: PASS.
- `npm run lint`: PASS.
- `npm run test`: PASS (6 tệp test, 21/21 ca kiểm thử đạt).
- `npm run build`: Gặp `EPERM` khi ghi `node_modules/.tmp/tsconfig.app.tsbuildinfo` và xóa `dist/`; chạy `npx vite build --outDir dist-verify` PASS (`built in 1.75s`, đã dọn `dist-verify`).
- Kiểm thử trình duyệt kích thước điện thoại: Chưa xác minh được trên Chrome thật do `chrome_devtools` MCP báo không tìm thấy `DevToolsActivePort` (Chrome chưa bật remote debugging).

## 3. Ghi chú cho phiên sau

- Quyết định quan trọng: Giữ mã nhóm kỹ năng (`SkillGroupId`) tách biệt với `ProblemId` của phần học liệu/lịch tập cũ; giữ key `app-cau-vong-demo-state-v3` và tự bổ sung `activityLogs: []` khi đọc dữ liệu phiên bản trước.
- Việc cần lưu ý: Bật `chrome://inspect/#remote-debugging` trên Chrome trước khi kiểm thử trực tiếp trên viewport điện thoại cho các nhóm tiếp theo.
