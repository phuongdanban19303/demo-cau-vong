# Checkpoint: Mê Cung Cầu Vồng 3D (`rainbow-maze`)

- **Ngày**: 2026-12-11
- **Spec**: [game-me-cung-cau-vong-3d.md](../02-Specs/game-me-cung-cau-vong-3d.md)
- **Plan**: [game-me-cung-cau-vong-3d.md](../05-Plans/game-me-cung-cau-vong-3d.md)

## Thay đổi chính

- **Bộ 5 nhân vật & đạo cụ 3D hoàn toàn mới (tách nền trong suốt PNG)** tại `src/assets/cards/rainbow-maze/`:
  - Nhân vật dẫn đường bé trai: **Robot Phi Hành Gia Nhí** (`astro-bot.png`).
  - Nhân vật dẫn đường bé gái: **Tiên Mây Nhí** (`cloud-fairy.png`).
  - Đạo cụ mê cung: **Ngôi nhà Pha lê Ngôi sao** (`star-castle.png`), **Chìa khóa Ngôi sao** (`golden-key.png`), **Bụi nấm hoa pastel** (`bush-obstacle.png`).
- **2 nền 3D toàn màn hình riêng cho Mê Cung Cầu Vồng 3D theo giới tính**:
  - Bé trai (`boy`): **Thành Phố Nổi Robot & Cầu Ánh Sáng Cầu Vồng 3D** (`src/assets/illustrations/maze-backdrop-boy.jpg`).
  - Bé gái (`girl`): **Khu Vườn Mê Cung Hoa Hồng & Đèn Sao Cổ Tích 3D** (`src/assets/illustrations/maze-backdrop-girl.jpg`).
- **Mê Cung Cầu Vồng 3D (`RainbowMazeGame.tsx` + `rainbowMazeEngine.ts`)**:
  - 100% bản đồ ở cả 3 mức tuổi được kiểm chứng có lời giải bằng thuật toán BFS trong unit test.
  - Điều khiển linh hoạt: chạm trực tiếp ô đá kề bên, bấm 4 nút mũi tên 3D lớn bên dưới hoặc phím mũi tên bàn phím; để lại vệt bậc đá cầu vồng lấp lánh sau mỗi bước đi kèm âm thang nhạc êm tai.
  - Độ khó theo tuổi (2 màn/ván, hoàn thành cộng **`+3 sao`**): `2–4 tuổi` (lưới `3×3` + hào quang gợi ý ô kế tiếp), `4–6 tuổi` (lưới `4×4`), `6–8 tuổi` (lưới `5×5` + nhặt Chìa khóa Sao mở cổng).
  - Đưa lên **Trang 2** của Khu Game hóa phân trang 4 game/trang (ảnh bìa tự đổi giữa Robot Nhí / Tiên Mây theo giới tính), ẩn nút **"Con cần…"**, giữ sóng Alpha nền.

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, toàn bộ test Vitest, và `vite build`).
- **Trạng thái dừng kiểm tra**: Đã dừng sau Mê Cung Cầu Vồng 3D chờ người dùng kiểm tra OK.
