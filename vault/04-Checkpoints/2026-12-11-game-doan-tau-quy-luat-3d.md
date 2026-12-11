# Checkpoint: Chặng 2 — Game #3: Đoàn Tàu Quy Luật 3D

- **Ngày**: 2026-12-11
- **Spec**: [game-doan-tau-quy-luat-3d.md](../02-Specs/game-doan-tau-quy-luat-3d.md)
- **Plan**: [game-doan-tau-quy-luat-3d.md](../05-Plans/game-doan-tau-quy-luat-3d.md)

## Thay đổi chính

- **Bộ 6 nhân vật hành khách 3D hoàn toàn mới (tách nền trong suốt PNG)** tại `src/assets/cards/pattern-train/`: Gấu bông (`bear`), Cáo cam (`fox`), Gấu túi Koala (`koala`), Chim cánh cụt (`penguin`), Ếch xanh (`frog`), Cú mèo tím (`owl`).
- **2 nền 3D toàn màn hình riêng cho Game #3 theo từng giới tính**:
  - Bé trai (`boy`): **Đường ray Cầu Vồng & Cối xay gió trên mây** (`src/assets/illustrations/train-backdrop-boy.jpg`) + thú 3D mới (Gấu, Cáo, Chim cánh cụt) nhấp nhô dưới đồi.
  - Bé gái (`girl`): **Thảo nguyên Kẹo ngọt & Nhà bánh Macaron Cầu Vồng** (`src/assets/illustrations/train-backdrop-girl.jpg`) + thú 3D mới (Koala, Cú mèo, Ếch xanh) nhấp nhô dưới đồng hoa.
- **Game #3 — Đoàn tàu quy luật 3D (`PatternTrainGame.tsx` + `patternTrainEngine.ts`)**:
  - Đầu tàu 3D cầu vồng phả mây bông, bánh xe xoay mượt, toa hộp quà `?` phát sáng, đoàn tàu lăn bánh vào/ra mỗi lượt kèm tiếng còi tàu êm (`playTrainWhistle`) và giọng đọc tiếng Việt khen bé.
  - Độ khó theo tuổi: `2–4 tuổi` (3 chuyến, quy luật `ABAB`, 4 toa, 2 đáp án), `4–6 tuổi` (3 chuyến, `AABAAB` & `ABCABC`, 6 toa, 3 đáp án), `6–8 tuổi` (4 chuyến, `ABBABB` / `AABBAA` / `ABCABC`, 6 toa, 3 đáp án).
  - Hoàn thành trọn ván cộng đúng `+3 sao` (chống cộng đúp), dùng chung `KidGameStageShell` (ẩn nút **"Con cần…"**, giữ sóng Alpha nền).

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, toàn bộ test Vitest, và `vite build`).
- **Trạng thái dừng kiểm tra**: Đã dừng sau Game #3 chờ người dùng kiểm tra OK trước khi sang Chặng 3 (Game #4: Giỏ Phân Loại Phép Thuật 3D).
