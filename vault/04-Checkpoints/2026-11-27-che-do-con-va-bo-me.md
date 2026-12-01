# Checkpoint: 2026-11-27 — Hai chế độ “Góc của con” và “Góc bố mẹ”

## 1. Đã hoàn thành

- Tạo đặc tả tại [che-do-con-va-bo-me.md](../02-Specs/che-do-con-va-bo-me.md).
- Tạo hai hình minh họa cho màn hình chọn chế độ: `mascot-with-ball.svg` (**Góc của con**) và `parent-child-play.svg` (**Góc bố mẹ**), xuất qua `src/assets/illustrations.ts`.
- Xây dựng [RoleGate.tsx](../../src/features/demo-shell/components/RoleGate.tsx) hiển thị **“Ai đang dùng Cầu Vồng?”**, ghi nhớ chế độ đã chọn vào `localStorage` mà vẫn giữ nguyên dữ liệu lịch và nhật ký cũ.
- Xây dựng [ChildHomeView.tsx](../../src/features/activities/components/ChildHomeView.tsx):
  - Hiển thị câu **“Hôm nay con muốn chơi gì?”**, tối đa 3 thẻ từ lịch hôm nay (tự gợi ý các bài đã sẵn sàng khi lịch trống).
  - Nút **“Chọn trò khác”** cho phép trẻ khám phá đủ 5 nhóm bằng hình và nhãn thân thiện (_Con muốn nói_, _Con tìm hình_, _Con vận động_, _Con tự làm_, _Chơi cùng nhau_).
  - Hỗ trợ nút **“Chơi tiếp”** khi chuyển chế độ giữa chừng, giữ nguyên bước hoặc người đang đến lượt.
  - Ẩn toàn bộ công cụ quản lý lịch, biểu đồ, xác nhận hỗ trợ và nút Reset khỏi Góc của con; đặt nút **“Dành cho bố mẹ”** kèm hộp thoại xác nhận **“Mở Góc bố mẹ?”** (`Mở` / `Quay lại`).
- Mở rộng [ActivitySession.tsx](../../src/features/activities/components/ActivitySession.tsx), [RoadmapView.tsx](../../src/features/roadmap/components/RoadmapView.tsx) và [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx):
  - Thẻ chuẩn bị ngắn cho trẻ khi mở bài từ Góc của con và màn hình hoàn thành với nút **“Về Góc của con”**.
  - Lưu buổi trẻ vừa chơi/dừng sớm vào **“Buổi chờ ghi nhận”** (không tự ghi vào Tiến bộ khi bố mẹ chưa xác nhận).
  - Bố mẹ xếp được bất kỳ bài nào trong 6 bài vào lịch hôm nay ở **Lịch tập**, theo dõi **Lịch hôm nay** & **Buổi chờ ghi nhận** ngay đầu Góc bố mẹ, và chuyển qua lại bằng nút **“Sang Góc của con”**.

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** (6 tệp test, **35/35** ca kiểm thử đạt).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`; `npm run build` vẫn gặp `EPERM` của môi trường trên `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome trên kích thước điện thoại: Chưa xác minh được trực tiếp do `chrome_devtools` MCP không kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).
