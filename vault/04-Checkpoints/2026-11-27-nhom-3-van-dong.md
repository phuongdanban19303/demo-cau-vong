# Checkpoint: 2026-11-27 — Triển khai Nhóm 3: Vận động tinh và thô

## 1. Đã hoàn thành

- Tạo đặc tả tại [nhom-3-van-dong.md](../02-Specs/nhom-3-van-dong.md).
- Tạo bộ hình minh họa SVG mới trong `src/assets/cards/`:
  - `sticker-peel.svg` & `sticker-place.svg` (cận cảnh bàn tay bóc và dán hình dán lớn trên cùng tờ giấy có ô đích).
  - `ball-roll-eyelevel.svg` (minh họa ngang tầm nhìn từ điểm bắt đầu tới chiếc rổ).
- Mở khóa nhóm **Vận động tinh và thô** trong `SkillGroupsCatalog.tsx` với cả hai bài riêng kèm nhãn **Tinh** và **Thô**:
  - **Dán hình vào ô** (`motor-fine-sticker`, nhãn **Tinh**): cho xem từng ảnh và xem lại (`RealWorldGuideChildStage.tsx`), ghi riêng mức hỗ trợ động tác bóc và động tác dán, thể hiện tình huống **“Bố bóc sẵn một góc, con tự dán”**, cho phép đánh dấu **“Chưa thực hiện”** kể cả sau khi xem hết ảnh.
  - **Lăn bóng tới rổ** (`motor-gross-roll-ball`, nhãn **Thô**): câu hướng dẫn **“Con lăn bóng về phía rổ nhé”**, mời gia đình đặt điện thoại xuống thực hành, ghi nhận được cả trường hợp bóng lăn về phía rổ nhưng chưa tới đích.
- Hiển thị nhãn **Tinh** / **Thô** và câu tóm tắt phân biệt rõ buổi tập tay vs tập lăn bóng trong `ProgressView.tsx`.

## 2. Kết quả Verification

- `npm run verify`: Dừng ở bước `prettier --check .` do 95 tệp nền có sẵn trong repo; kiểm tra riêng các tệp đã tạo/sửa bằng `npx prettier --check` đạt **PASS**.
- `npm run typecheck`, `npm run lint`: **PASS**.
- `npm run test`: **PASS** (6 tệp test, **28/28** ca kiểm thử đạt).
- `npx vite build --outDir dist-verify`: **PASS** (đã xóa `dist-verify`; `npm run build` vẫn gặp `EPERM` của môi trường trên `node_modules/.tmp` và `dist/`).
- Kiểm thử trình duyệt Chrome trên kích thước điện thoại: Chưa xác minh được do `chrome_devtools` MCP chưa kết nối được tới Chrome (`DevToolsActivePort` không tồn tại).

## 3. Ghi chú cho phiên sau

- `RealWorldGuideChildStage.tsx` đã sẵn sàng tái sử dụng cho chuỗi bước của Nhóm 4 (**Tự lập cá nhân — Cất giày khi về nhà**).
