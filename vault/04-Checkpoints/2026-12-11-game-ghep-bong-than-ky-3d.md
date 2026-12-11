# Checkpoint: Chặng 1 — Khung 3D dùng chung & Game #2: Ghép Bóng Thần Kỳ 3D

- **Ngày**: 2026-12-11
- **Spec**: [game-ghep-bong-than-ky-3d.md](../02-Specs/game-ghep-bong-than-ky-3d.md)
- **Plan**: [game-ghep-bong-than-ky-3d.md](../05-Plans/game-ghep-bong-than-ky-3d.md)

## Thay đổi chính

- **Khung 3D dùng chung (`KidGameStageShell.tsx`)**: Gom toàn bộ nền 3D toàn màn hình theo giới tính (Siêu nhân / Công chúa / Nông trại), bong bóng 3D, thú cưng 3D nhấp nhô, HUD 3D, thanh chọn 3 mức tuổi, nút Loa và màn chúc mừng `+3 sao/ván` dùng chung cho Game #1 và các game tư duy tiếp theo.
- **Bộ 8 nhân vật 3D mới tách nền trong suốt PNG (`src/assets/cards/shadow-wonderland/`)**: Khủng long xanh, Voi con, Hươu cao cổ, Kỳ lân cầu vồng, Cá voi xanh, Gấu trúc, Bướm cầu vồng, Tên lửa sao — đường nét bóng đặc trưng, hoàn toàn khác dàn nhân vật nông trại của Game #1.
- **Nền 3D toàn màn hình riêng biệt cho Game #2 theo từng giới**:
  - Bé trai (`boy`): **Vũ trụ & Thung lũng Khủng long Cầu Vồng 3D** (`src/assets/illustrations/shadow-backdrop-boy.jpg`) + thú 3D mới (Khủng long, Tên lửa, Cá voi) nhấp nhô dưới đồi cỏ.
  - Bé gái (`girl`): **Khu vườn Pha lê & Thác Cầu Vồng 3D** (`src/assets/illustrations/shadow-backdrop-girl.jpg`) + thú 3D mới (Kỳ lân, Bướm, Gấu trúc) nhấp nhô dưới hồ sen.
- **Khu Game hóa phân trang lướt ngang 4 game/trang (`KidGamesSection.tsx`)**:
  - Hiển thị lưới `2×2` gọn đẹp tối đa 4 trò chơi mỗi trang, tự động chia trang vuốt kéo sang ngang (`scroll-snap-type: x mandatory`) kèm nút mũi tên & chấm chuyển trang khi vượt quá 4 game.
- **Game #2 — Ghép bóng thần kỳ 3D (`ShadowMatchGame.tsx` + `shadowMatchEngine.ts`)**:
  - Hỗ trợ song song **chạm chọn** và **kéo – thả hút nam châm** vào ô bóng mờ pastel phát sáng chuẩn dáng nhân vật.
  - Độ khó theo tuổi: `2–4 tuổi` (2 bóng × 2 lượt), `4–6 tuổi` (3 bóng × 2 lượt), `6–8 tuổi` (4 bóng × 2 lượt, bóng nghiêng nhẹ `±14°`).
  - Hoàn thành trọn 2 lượt cộng đúng `+3 sao` (chống cộng đúp), ẩn nút **"Con cần…"**, giữ nguyên âm thanh nền sóng Alpha và giọng đọc tiếng Việt.

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, toàn bộ test Vitest, và `vite build`).
- **Trạng thái dừng kiểm tra**: Đã dừng sau Game #2 chờ người dùng kiểm tra OK trước khi sang Chặng 2 (Game #3: Đoàn Tàu Quy Luật 3D).
