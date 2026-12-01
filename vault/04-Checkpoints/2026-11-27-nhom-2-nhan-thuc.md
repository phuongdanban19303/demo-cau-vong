# Checkpoint: 2026-11-27 — Triển khai Nhóm 2: Nhận thức (Bài "Tìm chiếc tất giống nhau")

## 1. Đã hoàn thành

- Tạo đặc tả tại [nhom-2-nhan-thuc.md](../02-Specs/nhom-2-nhan-thuc.md).
- Chuẩn bị bộ hình hai đôi tất cùng nền, cùng kích thước và cùng hướng đặt: `sock-blue-stripe.svg` (tất sọc xanh) và `sock-yellow-dot.svg` (tất chấm vàng), xuất qua `src/assets/illustrations.ts`.
- Mở khóa nhóm **Nhận thức** trên trang **Kỹ năng** với bài **“Tìm chiếc tất giống nhau”**, đồng thời bổ sung học liệu `sol-cog-socks` và nhiệm vụ lịch tập tương ứng.
- Tạo `MatchPairChildStage.tsx` và mở rộng `ActivitySession.tsx`:
  - Hiển thị chiếc tất mẫu trong giỏ ở đầu màn hình, câu **“Con tìm chiếc giống mẫu nhé”**, hai lựa chọn bên dưới, nút **“Con muốn nghỉ”** dùng chung.
  - Khi ghép đúng, hiển thị hai chiếc tất cạnh nhau thành một đôi (**“Thành một đôi rồi!”**).
  - Khi chọn sai, giữ nguyên mẫu trong giỏ, hiện lời nhắc nhẹ và cho thử lại trong cùng lượt chơi.
  - Hỗ trợ **“Đổi vị trí đáp án”** và **“Đổi mẫu tất”**, đối chiếu theo mã mẫu chứ không theo vị trí.
  - Bổ sung chế độ **“Chơi bằng tất thật”** ở phần phụ huynh để người lớn xác nhận điều quan sát được và chọn 1 trong 3 mức hỗ trợ chung, lưu đúng 1 bản ghi cho mỗi buổi.

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `tsc -p tsconfig.app.json --noEmit`, `tsc -p tsconfig.node.json --noEmit`: **PASS**.
- `npm run lint`: **PASS**.
- `npm run test`: **PASS** (6 tệp test, **24/24** ca kiểm thử đạt).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`; `npm run build` vẫn bị `EPERM` hệ thống trên thư mục có sẵn `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome trên kích thước điện thoại: Chưa xác minh được do `chrome_devtools` MCP chưa kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).

## 3. Ghi chú cho phiên sau

- Tiếp tục giữ kiến trúc tách stage con (`MatchPairChildStage`, v.v.) trong `src/features/activities/components/` để `ActivitySession.tsx` dùng lại mượt mà cho Nhóm 3 (Vận động tinh và thô), Nhóm 4 (Tự lập cá nhân) và Nhóm 5 (Chơi cùng nhau).
