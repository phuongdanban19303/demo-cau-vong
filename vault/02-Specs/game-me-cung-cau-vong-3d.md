# Spec: Mê Cung Cầu Vồng 3D (`rainbow-maze`)

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-me-cung-cau-vong-3d.md](../06-User-Stories/game-me-cung-cau-vong-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai trò chơi **Mê Cung Cầu Vồng 3D** rèn tư duy lập kế hoạch, định hướng không gian và giải quyết vấn đề cho trẻ `2–8 tuổi`, sử dụng dàn **nhân vật & đạo cụ 3D hoàn toàn mới** (_Robot Phi Hành Gia Nhí_ cho bé trai, _Tiên Mây Nhí_ cho bé gái, _Ngôi nhà Pha lê Sao_, _Chìa khóa Sao_, _Bụi Nấm Hoa_) cùng **2 nền 3D toàn màn hình riêng biệt**.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Bộ 5 nhân vật & đạo cụ 3D mới (tách nền trong suốt PNG)** tại `src/assets/cards/rainbow-maze/`:
  - Nhân vật dẫn đường bé trai: Robot Phi Hành Gia Nhí (`astro-bot.png`).
  - Nhân vật dẫn đường bé gái: Tiên Mây Nhí (`cloud-fairy.png`).
  - Đích đến: Ngôi nhà Pha lê Ngôi sao (`star-castle.png`).
  - Vật phẩm mở khóa (`6–8 tuổi`): Chìa khóa Ngôi sao (`golden-key.png`).
  - Chướng ngại dễ thương: Bụi nấm hoa pastel (`bush-obstacle.png`).
- [ ] **2 nền 3D toàn màn hình riêng cho Mê Cung Cầu Vồng 3D theo giới tính**:
  - `boy`: **Thành Phố Nổi Robot & Cầu Ánh Sáng 3D** (`src/assets/illustrations/maze-backdrop-boy.jpg`).
  - `girl`: **Khu Vườn Mê Cung Hoa Hồng & Đèn Sao 3D** (`src/assets/illustrations/maze-backdrop-girl.jpg`).
- [ ] **Độ khó thích ứng độ tuổi (`2–4`, `4–6`, `6–8`)** — 2 màn/ván, mọi bản đồ đều được kiểm chứng có lời giải bằng BFS:
  - `2–4 tuổi`: Lưới `3×3`, 1–2 chướng ngại, hiện hào quang gợi ý nhẹ ở ô kế tiếp trên đường đi đúng.
  - `4–6 tuổi` _(mặc định)_: Lưới `4×4`, 3–4 bụi nấm hoa cần đi vòng.
  - `6–8 tuổi`: Lưới `5×5`, có **Chìa khóa Sao** bắt buộc nhặt trước khi mở cổng về đích.
- [ ] **Điều khiển đa phương thức & Hiệu ứng 3D dịu giác quan**:
  - Chạm trực tiếp vào ô đá kề bên (trên/dưới/trái/phải), HOẶC bấm 4 nút mũi tên 3D lớn bên dưới, HOẶC phím mũi tên bàn phím.
  - Mỗi ô đã đi qua sáng dải màu cầu vồng pastel.
  - Đụng bụi nấm hoa hoặc tới đích khi chưa có chìa khóa: lắc dịu nhẹ + gợi ý êm (không phạt hay dùng màu đỏ gắt).
  - Dùng chung `KidGameStageShell`: ẩn nút **"Con cần…"**, chọn nhanh 3 mức tuổi, nút Loa bật/tắt, sóng Alpha nền, hoàn thành trọn 2 màn cộng đúng `+3 sao` (chống cộng đúp).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** mọi bản đồ mê cung ở cả 3 nhóm tuổi `2–4`, `4–6`, `6–8`, **When** chạy kiểm tra đường đi BFS, **Then** 100% bản đồ đều có đường đi hợp lệ từ điểm xuất phát → (Chìa khóa nếu có) → Đích.
- [ ] **Given** bé mở Khu Game hóa, **When** xem Trang 2, **Then** thấy **Bong bóng đếm số 3D** và **Mê cung cầu vồng 3D** với ảnh bìa tự đổi theo giới tính.
- [ ] **Given** bé ở mức `2–4`, `4–6`, `6–8`, **When** vào game, **Then** kích thước lưới tương ứng `3×3` (9 ô), `4×4` (16 ô), `5×5` (25 ô, có chìa khóa sao).
- [ ] **Given** bé bấm đụng chướng ngại hoặc tới đích khi chưa nhặt chìa khóa ở mức `6–8`, **When** kiểm tra vị trí, **Then** nhân vật không bước vào chướng ngại và chưa hoàn thành màn cho tới khi nhặt chìa khóa.
- [ ] **Given** bé hoàn thành trọn 2 màn mê cung, **When** về đích màn 2, **Then** gọi `onEarnStar` đúng 1 lần với `starsEarned: 3`, hiện màn chúc mừng; bấm **Chơi ván mới** và thắng ván 2 cộng tiếp `+3 sao`.
- [ ] **Given** bé trai hoặc bé gái vào Mê Cung Cầu Vồng 3D, **When** kiểm tra nền 3D, **Then** `data-scene-world` là `rainbow-maze-boy` hoặc `rainbow-maze-girl`.

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice: `src/features/kid-games/`
  - `data/rainbowMaze.data.ts`
  - `services/rainbowMazeEngine.ts` + `rainbowMazeEngine.test.ts`
  - `components/RainbowMazeGame.tsx` + `RainbowMazeGame.test.tsx`
  - Cập nhật `kidGame.types.ts`, `kidGames.data.ts`, `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `index.ts`.
