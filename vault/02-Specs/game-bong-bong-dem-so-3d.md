# Spec: Game #5 — Bong Bóng Đếm Số 3D (`bubble-count`)

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-bong-bong-dem-so-3d.md](../06-User-Stories/game-bong-bong-dem-so-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai Chặng 4 trong lộ trình Khu Game hóa: **Game #5 — Bong Bóng Đếm Số 3D** rèn tư duy số học, đếm tuần tự và gộp nhóm trực quan cho trẻ `2–8 tuổi`, sử dụng dàn **7 nhân vật 3D hoàn toàn mới** (_Rau củ cười tươi + Siêu nhân nhí/Khiên sao cho bé trai; Công chúa nhí/Đũa phép sao cho bé gái_), **2 nền 3D toàn màn hình riêng biệt** và kích hoạt **Trang 2** của carousel lướt ngang trong Khu Game hóa.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Bộ 7 nhân vật 3D mới (tách nền trong suốt PNG)** tại `src/assets/cards/bubble-count/`:
  - Rau củ 3D: Cà rốt (`carrot`), Bông cải xanh (`broccoli`), Bắp ngô (`corn`).
  - Bé trai (`boy`): Siêu nhân nhí (`superhero`), Khiên ngôi sao (`shield`).
  - Bé gái (`girl`): Công chúa nhí (`princess`), Đũa phép ngôi sao (`wand`).
- [ ] **2 nền 3D toàn màn hình riêng cho Game #5 theo giới tính**:
  - `boy`: **Thành Phố Đám Mây & Đảo Bong Bóng Siêu Nhân 3D** (`src/assets/illustrations/bubble-backdrop-boy.jpg`).
  - `girl`: **Biển Ngọc Trai & Lâu Đài Bong Bóng Tiên Cá 3D** (`src/assets/illustrations/bubble-backdrop-girl.jpg`).
- [ ] **Độ khó thích ứng độ tuổi (`2–4`, `4–6`, `6–8`)**:
  - `2–4 tuổi`: 3 lượt/ván, chế độ chạm nổ bong bóng đếm `1 – 3`.
  - `4–6 tuổi` _(mặc định)_: 4 lượt/ván, 2 lượt chạm nổ bong bóng (`3 – 6`) + 2 lượt đếm hình chọn đám mây số (`3 – 6`).
  - `6–8 tuổi`: 4 lượt/ván, 2 lượt chạm nổ bong bóng (`5 – 9`) + 2 lượt gộp 2 nhóm trực quan chọn đám mây số (`5 – 9`, VD: `3 + 4 = 7`).
- [ ] **Âm thanh thang âm & Hiệu ứng 3D dịu giác quan**:
  - Hàm `playScaleNote(stepIndex)` trong `memoryFlipSound.ts`: mỗi bong bóng chạm nổ phát nốt nhạc thang âm Đô trưởng tăng dần êm tai + đọc số tiếng Việt (`"Một"`, `"Hai"`, `"Ba"`...).
  - Đủ đúng số mục tiêu: tự khóa chạm thêm, bung sao `MemorySparkleBurst`, khen bé và tự chuyển mượt sang lượt tiếp theo.
  - Chọn sai đám mây số: lắc ngang dịu nhẹ + gợi ý đếm lại (không báo lỗi đỏ).
  - Dùng chung `KidGameStageShell`: ẩn nút **"Con cần…"**, chọn nhanh 3 mức tuổi, nút Loa bật/tắt, sóng Alpha nền, hoàn thành trọn ván cộng đúng `+3 sao` (chống cộng đúp).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** bé mở Khu Game hóa, **When** xem danh sách trò chơi, **Then** thấy 5 trò chơi chia thành **2 trang lướt ngang** (`Trang 1/2` có 4 game, `Trang 2/2` có **Bong bóng đếm số 3D**).
- [ ] **Given** bé vào **Bong bóng đếm số 3D** ở mức `2–4`, `4–6`, `6–8`, **When** bắt đầu ván, **Then** số lượt và phạm vi đếm khớp từng nhóm tuổi; đổi mức tuổi tạo ván mới ngay.
- [ ] **Given** bé chạm nổ đủ `targetCount` bong bóng ở lượt `pop`, **When** chạm bong bóng cuối, **Then** tự khóa bong bóng còn lại và chuyển mượt sang lượt kế tiếp.
- [ ] **Given** bé ở lượt chọn đám mây số (`pick-number` / `sum-groups`), **When** chạm số sai, **Then** không chuyển lượt và không cộng sao; khi hoàn thành lượt cuối của ván gọi `onEarnStar` đúng 1 lần với `starsEarned: 3`.
- [ ] **Given** bé trai hoặc bé gái vào Game #5, **When** kiểm tra nền 3D và bộ nhân vật, **Then** `data-scene-world` là `bubble-count-boy` hoặc `bubble-count-girl` và sử dụng nhân vật phù hợp giới tính.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice: `src/features/kid-games/`
  - `data/bubbleCount.data.ts`
  - `services/bubbleCountEngine.ts` + `bubbleCountEngine.test.ts`
  - `components/BubbleCountGame.tsx` + `BubbleCountGame.test.tsx`
  - Cập nhật `kidGame.types.ts`, `kidGames.data.ts`, `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `memoryFlipSound.ts`, `index.ts`.
