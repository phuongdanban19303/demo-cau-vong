# Checkpoint: Chặng 3 — Game #4: Giỏ Phân Loại Phép Thuật 3D

- **Ngày**: 2026-12-11
- **Spec**: [game-gio-phan-loai-3d.md](../02-Specs/game-gio-phan-loai-3d.md)
- **Plan**: [game-gio-phan-loai-3d.md](../05-Plans/game-gio-phan-loai-3d.md)

## Thay đổi chính

- **Bộ 9 đồ vật hoạt hình 3D cười tươi hoàn toàn mới (không dùng động vật, tách nền trong suốt PNG)** tại `src/assets/cards/sort-items/`:
  - **Trái cây (`fruits`)**: Táo đỏ (`apple`), Chuối vàng (`banana`), Dâu tây (`strawberry`).
  - **Xe cộ (`vehicles`)**: Ô tô xanh (`car`), Máy bay nhỏ (`plane`), Thuyền buồm (`boat`).
  - **Đồ dùng (`school`)**: Ba lô xinh (`backpack`), Quyển sách (`book`), Bút màu (`crayon`).
- **2 nền 3D toàn màn hình riêng cho Game #4 theo giới tính**:
  - Bé trai (`boy`): **Xưởng Đồ Chơi & Sân Chơi Cầu Vồng 3D** (`src/assets/illustrations/sort-backdrop-boy.jpg`) + các bạn đồ vật 3D (Ô tô, Máy bay, Ba lô) nhấp nhô dưới sàn gỗ.
  - Bé gái (`girl`): **Khu Vườn Dã Ngoại & Lều Công Chúa Cầu Vồng 3D** (`src/assets/illustrations/sort-backdrop-girl.jpg`) + các bạn đồ vật 3D (Dâu tây, Quyển sách, Thuyền buồm) nhấp nhô trên thảm cỏ.
- **Game #4 — Giỏ phân loại 3D (`MagicSortGame.tsx` + `magicSortEngine.ts`)**:
  - Món đồ vật 3D nổi trong bong bóng pha lê có thể **kéo – thả hút nam châm** hoặc **chạm trực tiếp chiếc giỏ**, giỏ nảy phồng + bung sao + đếm số món khi xếp đúng.
  - Độ khó theo tuổi: `2–4 tuổi` (2 giỏ, 4 món), `4–6 tuổi` (2 giỏ, 6 món), `6–8 tuổi` (3 giỏ cùng lúc, 9 món).
  - Hoàn thiện đủ 4/4 ô lưới `2×2` trên Trang 1 của Khu Game hóa, thưởng `+3 sao/ván`, ẩn nút **"Con cần…"**, giữ sóng Alpha nền.

## Kết quả kiểm chứng

- `npm run verify`: **PASS** (`typecheck`, `lint`, `format:check`, toàn bộ test Vitest, và `vite build`).
- **Trạng thái dừng kiểm tra**: Đã dừng sau Game #4 chờ người dùng kiểm tra OK trước khi sang Chặng 4 (Game #5: Bong Bóng Đếm Số 3D — sẽ tự mở Trang 2 của carousel lướt ngang!).
