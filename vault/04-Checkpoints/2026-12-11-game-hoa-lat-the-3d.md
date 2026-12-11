# Checkpoint: Khu Game hóa & Game Lật Thẻ Nông Trại 3D

- **Ngày**: 2026-12-11
- **Spec**: [game-hoa-lat-the-3d.md](../02-Specs/game-hoa-lat-the-3d.md)
- **Plan**: [game-hoa-lat-the-3d.md](../05-Plans/game-hoa-lat-the-3d.md)

## Thay đổi chính

- **Khu Game hóa mới trong Góc của con**: Bỏ toàn bộ 10 game trắc nghiệm cũ và thay trực tiếp `kidGamesSection` bằng khối **Game hóa** gọn đẹp ngay trong `ChildHomeView`, mở đầu bằng **Lật thẻ nông trại 3D**.
- **Bộ mỹ thuật 3D Clay Pastel & Nền 3D toàn màn hình theo giới tính**:
  - Sinh 8 nhân vật nông trại (`pig`, `cat`, `dog`, `chick`, `cow`, `duck`, `rabbit`, `sheep`) tại `src/assets/cards/memory-farm/`.
  - Sinh 2 nền 3D toàn màn hình (`100dvh` full-bleed): **Siêu nhân Cầu Vồng** (`src/assets/illustrations/memory-backdrop-boy.jpg`) và **Công chúa Cầu Vồng** (`src/assets/illustrations/memory-backdrop-girl.jpg`) bên cạnh nền Nông trại mặc định (`memory-farm-backdrop.jpg`).
  - Hiệu ứng động sống động: bong bóng xà phòng cầu vồng 3D bay nổi, nhân vật 3D (`ZdogIcon3D` Siêu nhân/Tên lửa hoặc Công chúa/Kỳ lân) lơ lửng trên trời, các bạn thú 3D nhấp nhô dưới đồi cỏ và ánh sáng cầu vồng lấp lánh dịu mắt.
  - Bỏ nút nổi **"Con cần…"** khi bé đang chơi game để tối ưu trải nghiệm toàn màn hình.
- **Thẻ bài 3D lấp lánh & Độ khó theo độ tuổi**:
  - `2–4 tuổi`: 4 thẻ (2×2) + nhìn lướt 2 giây đầu.
  - `4–6 tuổi` (mặc định): 8 thẻ (4×2).
  - `6–8 tuổi`: 12 thẻ (4×3), kèm thanh chuyển nhanh 3 mức tuổi.
  - Lật lò xo 3D (`framer-motion` + CSS `preserve-3d`), ánh sáng lướt chéo (_holographic sheen_), bung sao pastel khi ghép đúng, lắc dịu khi chưa khớp, hỗ trợ `prefers-reduced-motion`.
- **Thưởng +3 sao/ván**: Hoàn thành trọn 1 ván cộng đúng `+3 sao` (chống cộng đúp trong cùng ván), chơi ván mới tiếp tục nhận `+3 sao`.
- **Âm thanh sóng Alpha & Âm thanh tương tác**:
  - Sóng Alpha / sóng biển êm dịu Web Audio cho Góc của con (mặc định BẬT, có nút `Sóng êm: Bật/Tắt` trên topbar và tự tắt khi bật chế độ Yên tĩnh).
  - Hiệu ứng _pop/ting/fanfare_ + giọng đọc tiếng Việt trong game lật thẻ (mặc định BẬT, nút Loa 3D góc trên phải).

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, toàn bộ 86 file test Vitest, và `vite build`).
