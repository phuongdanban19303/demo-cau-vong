# Checkpoint: Chặng 4 — Game #5: Bong Bóng Đếm Số 3D

- **Ngày**: 2026-12-11
- **Spec**: [game-bong-bong-dem-so-3d.md](../02-Specs/game-bong-bong-dem-so-3d.md)
- **Plan**: [game-bong-bong-dem-so-3d.md](../05-Plans/game-bong-bong-dem-so-3d.md)

## Thay đổi chính

- **Bộ 7 nhân vật 3D hoàn toàn mới (tách nền trong suốt PNG)** tại `src/assets/cards/bubble-count/`:
  - Rau củ cười tươi: Cà rốt (`carrot`), Bông cải xanh (`broccoli`), Bắp ngô (`corn`).
  - Bé trai (`boy`): Siêu nhân nhí (`superhero`), Khiên ngôi sao (`shield`).
  - Bé gái (`girl`): Công chúa nhí (`princess`), Đũa phép ngôi sao (`wand`).
- **2 nền 3D toàn màn hình riêng cho Game #5 theo giới tính**:
  - Bé trai (`boy`): **Đảo Bong Bóng & Hải Đăng Mây Siêu Nhân 3D** (`src/assets/illustrations/bubble-backdrop-boy.jpg`) + Siêu nhân, Cà rốt, Khiên sao nhấp nhô.
  - Bé gái (`girl`): **Biển Ngọc Trai & Lâu Đài Bong Bóng Tiên Cá 3D** (`src/assets/illustrations/bubble-backdrop-girl.jpg`) + Công chúa, Đũa phép, Bắp ngô nhấp nhô.
- **Game #5 — Bong bóng đếm số 3D (`BubbleCountGame.tsx` + `bubbleCountEngine.ts`)**:
  - Âm thanh thang âm Đô trưởng (`playScaleNote`) khi chạm nổ từng bong bóng + đọc số tiếng Việt.
  - Độ khó theo tuổi: `2–4 tuổi` (3 lượt nổ bong bóng đếm 1–3), `4–6 tuổi` (4 lượt: nổ bóng + chọn đám mây số 3–6), `6–8 tuổi` (4 lượt: nổ bóng + gộp 2 nhóm chọn đám mây số 5–9).
  - Chính thức kích hoạt **Trang 2 lướt ngang (`Trang 1/2` ↔ `Trang 2/2`)** trong Khu Game hóa (4 game/trang), ảnh bìa Game #5 tự đổi Siêu nhân / Công chúa theo giới tính, thưởng `+3 sao/ván`, ẩn nút **"Con cần…"**.

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, toàn bộ test Vitest, và `vite build`).
- **Trạng thái dừng kiểm tra**: Đã dừng sau Game #5 chờ người dùng kiểm tra OK trước khi sang Chặng 5 (Game #6: Gương Cảm Xúc 3D).
