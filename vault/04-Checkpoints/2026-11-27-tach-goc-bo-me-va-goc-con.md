# Checkpoint: 2026-11-27 — Tách rạch ròi Góc bố mẹ (Theo dõi) và Góc của con (Tất cả trò chơi)

## 1. Đã hoàn thành

- Tạo đặc tả tại [tach-goc-bo-me-va-goc-con.md](../02-Specs/tach-goc-bo-me-va-goc-con.md).
- Làm gọn **Góc bố mẹ** trong [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx):
  - Đổi tên tab 1 từ `Kỹ năng` sang **Đánh giá** (`MENU_TABS`), gỡ bỏ `SkillGroupsCatalog` (`Bước 1: Chọn hoạt động tương tác cùng con`) khỏi màn hình Bước 1 bên Góc bố mẹ.
  - Góc bố mẹ giờ tập trung đúng 4 phần theo dõi: **Đánh giá** (`Lịch hôm nay`, `Buổi chờ ghi nhận`, `Bước 1: Bé đang cần hỗ trợ ở nhóm nào?`), **Học liệu**, **Lịch tập**, **Tiến bộ** (và **Quản lý giờ giải trí** trên header).
- Chuyển toàn bộ các trò chơi tương tác với bố mẹ sang **Góc của con** trong [ChildHomeView.tsx](../../src/features/activities/components/ChildHomeView.tsx) & [index.css](../../src/styles/index.css):
  - Hiển thị ngay mục **Chơi tương tác cùng bố mẹ** với thanh chuyển 5 nhóm kỹ năng (`Con muốn nói`, `Con tìm hình`, `Con vận động`, `Con tự làm`, `Chơi cùng nhau`) chứa đủ 16 hoạt động tương tác.
  - Khi chơi xong hoạt động tương tác bên Góc của con, hệ thống gửi sang **Buổi chờ ghi nhận** bên Góc bố mẹ để bố mẹ xác nhận và cộng **+1 sao** cho bé.
- Cập nhật luồng E2E trong [App.test.tsx](../../src/App.test.tsx) và sửa trùng export trong [index.ts](../../src/features/progress/index.ts).

## 2. Kết quả Verification

- `npx prettier --check` tất cả các tệp tạo/sửa: **PASS**.
- `npm run typecheck` (`tsc --noEmit`) & `npm run lint` (`eslint .` — 0 lỗi, 0 cảnh báo): **PASS**.
- `npm run test` (`vitest run`): **PASS** — **9 tệp test, 59/59 ca kiểm thử đạt**.
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
