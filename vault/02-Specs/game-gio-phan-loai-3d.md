# Spec: Game #4 — Giỏ Phân Loại Phép Thuật 3D (`magic-sort`)

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-gio-phan-loai-3d.md](../06-User-Stories/game-gio-phan-loai-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai Chặng 3 trong lộ trình Khu Game hóa: **Game #4 — Giỏ Phân Loại Phép Thuật 3D** rèn tư duy phân loại & khái niệm nhóm cho trẻ `2–8 tuổi`, sử dụng bộ **9 đồ vật hoạt hình 3D cười tươi hoàn toàn mới** (không dùng động vật) và **2 nền 3D toàn màn hình riêng cho bé trai & bé gái**.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Bộ 9 đồ vật hoạt hình 3D mới (tách nền trong suốt PNG)** tại `src/assets/cards/sort-items/`:
  - **Trái cây (`fruits`)**: Táo đỏ (`apple`), Chuối vàng (`banana`), Dâu tây (`strawberry`).
  - **Xe cộ (`vehicles`)**: Ô tô xanh (`car`), Máy bay (`plane`), Thuyền buồm (`boat`).
  - **Đồ dùng (`school`)**: Ba lô (`backpack`), Quyển sách (`book`), Bút màu (`crayon`).
- [ ] **2 nền 3D toàn màn hình riêng cho Game #4 theo giới tính**:
  - `boy`: **Xưởng Đồ Chơi & Sân Chơi Cầu Vồng 3D** (`src/assets/illustrations/sort-backdrop-boy.jpg`).
  - `girl`: **Khu Vườn Dã Ngoại & Tiệm Bánh Cầu Vồng 3D** (`src/assets/illustrations/sort-backdrop-girl.jpg`).
- [ ] **Độ khó thích ứng độ tuổi (`2–4`, `4–6`, `6–8`)**:
  - `2–4 tuổi`: 2 giỏ (_Trái cây_, _Xe cộ_), 4 món/ván.
  - `4–6 tuổi` _(mặc định)_: 2 giỏ (chọn 2 nhóm trong 3 nhóm), 6 món/ván.
  - `6–8 tuổi`: 3 giỏ cùng lúc (_Trái cây_, _Xe cộ_, _Đồ dùng_), 9 món/ván.
- [ ] **Tương tác kép & Hiệu ứng 3D dịu giác quan**:
  - Món đồ hiện tại nổi trong bong bóng pha lê 3D có thể **kéo – thả hút nam châm** vào giỏ HOẶC **chạm trực tiếp chiếc giỏ** (dễ cho bé 2–4 tuổi).
  - Bỏ đúng giỏ: món đồ bay vào giỏ, giỏ nảy phồng + bung sao `MemorySparkleBurst` + cập nhật số món trong giỏ + tiếng _ting_ + đọc khen tiếng Việt.
  - Bỏ chưa đúng giỏ: giỏ lắc ngang dịu nhẹ + gợi ý êm (không báo lỗi đỏ).
  - Dùng chung `KidGameStageShell`: ẩn nút **"Con cần…"**, chọn nhanh 3 mức tuổi, nút Loa bật/tắt, sóng Alpha nền, hoàn thành trọn ván cộng đúng `+3 sao` (chống cộng đúp).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** bé mở Khu Game hóa, **When** xem danh sách trò chơi, **Then** thấy đủ 4 trò chơi trên Trang 1 (`Lật thẻ nông trại 3D`, `Ghép bóng thần kỳ 3D`, `Đoàn tàu quy luật 3D`, `Giỏ phân loại phép thuật 3D`).
- [ ] **Given** bé vào **Giỏ phân loại phép thuật 3D** ở mức `2–4`, `4–6`, `6–8`, **When** bắt đầu ván, **Then** số giỏ & tổng số món tương ứng là `(2 giỏ, 4 món)`, `(2 giỏ, 6 món)`, `(3 giỏ, 9 món)`; đổi mức tuổi tạo ván mới ngay.
- [ ] **Given** bé chạm sai giỏ, **When** kiểm tra, **Then** món đồ không biến mất, bộ đếm không tăng và không cộng sao.
- [ ] **Given** bé phân loại đúng hết tất cả các món trong ván, **When** hoàn thành món cuối, **Then** gọi `onEarnStar` đúng 1 lần với `starsEarned: 3`, hiện màn chúc mừng; bấm **Chơi ván mới** và thắng ván 2 cộng tiếp `+3 sao`.
- [ ] **Given** bé trai hoặc bé gái vào Game #4, **When** kiểm tra nền 3D, **Then** `data-scene-world` là `magic-sort-boy` hoặc `magic-sort-girl`.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice: `src/features/kid-games/`
  - `data/sortItems.data.ts`
  - `services/magicSortEngine.ts` + `magicSortEngine.test.ts`
  - `components/MagicSortGame.tsx` + `MagicSortGame.test.tsx`
  - Cập nhật `kidGame.types.ts`, `kidGames.data.ts`, `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `index.ts`.
