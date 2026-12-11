# Spec: Game #3 — Đoàn Tàu Quy Luật 3D (`pattern-train`)

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-doan-tau-quy-luat-3d.md](../06-User-Stories/game-doan-tau-quy-luat-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Triển khai Chặng 2 trong lộ trình Khu Game hóa: **Game #3 — Đoàn Tàu Quy Luật 3D** rèn tư duy logic và nhận biết chuỗi lặp lại cho trẻ `2–8 tuổi`, với dàn **6 hành khách thú 3D mới** tách nền trong suốt và **2 nền 3D toàn màn hình riêng cho bé trai & bé gái**.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Bộ 6 nhân vật hành khách 3D mới (tách nền trong suốt PNG)** tại `src/assets/cards/pattern-train/`:
  - Gấu bông (`bear`), Cáo cam (`fox`), Gấu túi Koala (`koala`), Chim cánh cụt (`penguin`), Ếch xanh (`frog`), Cú mèo tím (`owl`).
- [ ] **Nền 3D toàn màn hình riêng cho Game #3 theo giới tính**:
  - `boy`: **Cầu Vồng Đường Ray Trên Mây 3D** (`src/assets/illustrations/train-backdrop-boy.jpg`).
  - `girl`: **Đoàn Tàu Kẹo Ngọt & Thảo Nguyên Cầu Vồng 3D** (`src/assets/illustrations/train-backdrop-girl.jpg`).
- [ ] **Độ khó quy luật thích ứng theo độ tuổi (`2–4`, `4–6`, `6–8`)**:
  - `2–4 tuổi`: 3 lượt/ván, quy luật `ABAB` (4 toa: 3 toa hiện + 1 toa `?`), 2 đáp án.
  - `4–6 tuổi` _(mặc định)_: 3 lượt/ván, quy luật `AABAAB` & `ABCABC` (6 toa: 5 toa hiện + 1 toa `?`), 3 đáp án.
  - `6–8 tuổi`: 4 lượt/ván, quy luật `ABBABB`, `AABBAA`, `ABCABC` (6 toa: 5 toa hiện + 1 toa `?`), 3 đáp án.
- [ ] **Hoạt ảnh Đoàn tàu 3D & Âm thanh dịu giác quan**:
  - Đầu tàu 3D cầu vồng có ống khói phả mây bông pastel và bánh xe xoay nhẹ, lăn bánh êm vào màn hình ở mỗi lượt.
  - Chọn đúng: hành khách nhảy vào toa `?`, bung sao `MemorySparkleBurst`, phát tiếng còi tàu êm (`playTrainWhistle`) + giọng đọc tiếng Việt khen bé, tàu lăn bánh chạy qua sang lượt tiếp theo.
  - Chọn sai: nút lắc ngang dịu nhẹ + gợi ý êm (không báo lỗi đỏ gắt).
  - Dùng chung `KidGameStageShell`: ẩn nút **"Con cần…"**, chọn nhanh 3 mức tuổi, nút Loa bật/tắt, sóng Alpha nền, hoàn thành trọn ván cộng đúng `+3 sao` (chống cộng đúp).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** bé mở Khu Game hóa, **When** xem danh sách trò chơi, **Then** thấy 3 trò chơi (**Lật thẻ nông trại 3D**, **Ghép bóng thần kỳ 3D**, **Đoàn tàu quy luật 3D**).
- [ ] **Given** bé chơi **Đoàn tàu quy luật 3D** ở mức `2–4`, `4–6`, `6–8`, **When** bắt đầu ván, **Then** số toa tàu, số đáp án và số lượt khớp đúng quy luật từng độ tuổi; đổi mức tuổi trên HUD tạo ván mới ngay.
- [ ] **Given** bé chạm đáp án sai, **When** hệ thống kiểm tra, **Then** không chuyển lượt và không cộng sao.
- [ ] **Given** bé hoàn thành toàn bộ các lượt trong ván, **When** chọn đúng đáp án của lượt cuối, **Then** gọi `onEarnStar` đúng 1 lần với `starsEarned: 3`, hiện màn chúc mừng; bấm **Chơi ván mới** và thắng ván 2 cộng tiếp `+3 sao`.
- [ ] **Given** bé trai hoặc bé gái vào Game #3, **When** kiểm tra nền 3D, **Then** `data-scene-world` là `pattern-train-boy` hoặc `pattern-train-girl` (tách biệt hoàn toàn với Game #1 và Game #2).

## 4. Thiết kế kỹ thuật & Ranh giới

- Feature slice: `src/features/kid-games/`
  - `data/patternTrain.data.ts`
  - `services/patternTrainEngine.ts` + `patternTrainEngine.test.ts`
  - `components/PatternTrainGame.tsx` + `PatternTrainGame.test.tsx`
  - Cập nhật `kidGame.types.ts`, `kidGames.data.ts`, `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `memoryFlipSound.ts`, `index.ts`.
