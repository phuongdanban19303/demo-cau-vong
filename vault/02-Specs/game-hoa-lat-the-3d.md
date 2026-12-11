# Spec: Khu Game hóa & Game Lật Thẻ Nông Trại 3D

- **Trạng thái**: Implemented
- **Ngày tạo**: 2026-12-11
- **User Stories**: [game-hoa-lat-the-3d.md](../06-User-Stories/game-hoa-lat-the-3d.md)

## 1. Mục tiêu & Ngữ cảnh

Xây dựng lại khu trò chơi trong **Góc của con** thành mục **Game hóa** tinh gọn, bỏ toàn bộ 10 game trắc nghiệm cũ, bắt đầu bằng **Game Lật Thẻ Nông Trại 3D** (cảm hứng Enspire) với đồ họa 3D Toy/Clay Pastel đồng bộ, hiệu ứng lật thẻ 3D + filter lấp lánh mượt mà dịu mắt, độ khó tự động theo độ tuổi, thưởng `+3 sao` mỗi ván hoàn thành, và âm thanh nền sóng Alpha êm dịu cho Góc của con.

## 2. Yêu cầu chức năng (Functional Requirements)

- [ ] **Khu Game hóa (`KidGamesSection`)**:
  - Bỏ toàn bộ 10 game cũ trong `src/features/kid-games/data/kidGames.data.ts`.
  - Hiển thị trực tiếp khu **Game hóa** trong `ChildHomeView`, đưa **Lật Thẻ Nông Trại 3D** làm game đầu tiên (kèm trạng thái gọn để sẵn sàng thêm game mới).
- [ ] **Độ khó thích ứng theo độ tuổi (`ChildAgeGroup = '2-4' | '4-6' | '6-8'`)**:
  - `2-4`: lưới `2×2` (4 thẻ / 2 cặp) + pha nhìn lướt đầu ván `2000ms` (peek) rồi tự úp mượt.
  - `4-6` _(mặc định khi chưa có tuổi)_: lưới `4×2` (8 thẻ / 4 cặp).
  - `6-8`: lưới `4×3` (12 thẻ / 6 cặp).
  - Có thanh chọn nhanh 3 mức tuổi (`2–4 tuổi`, `4–6 tuổi`, `6–8 tuổi`) ngay trên màn chơi.
- [ ] **Bộ nhân vật 3D Toy/Clay Pastel & Nền 3D toàn màn hình theo giới tính**:
  - 8 nhân vật nông trại 3D tạo bằng `image-generator` lưu tại `src/assets/cards/memory-farm/`: Heo hồng, Mèo cam, Cún vàng, Gà con, Bò sữa, Vịt trắng, Thỏ bông, Cừu trắng.
  - Nền 3D toàn màn hình (`100dvh` full-bleed) tự đổi theo giới tính bé: **Thế giới Siêu nhân Cầu Vồng 3D** (`boy`: `memory-backdrop-boy.jpg` + Siêu nhân/Tên lửa 3D bay nhẹ + thú cưng 3D + bong bóng cầu vồng 3D), **Vương quốc Công chúa Cầu Vồng 3D** (`girl`: `memory-backdrop-girl.jpg` + Công chúa/Kỳ lân 3D + thú cưng 3D + bong bóng cầu vồng 3D), hoặc **Nông trại Cầu Vồng 3D** khi chưa chọn giới tính.
  - Ẩn hoàn toàn nút nổi **"Con cần…"** khi bé đang trong màn chơi game để màn chơi tập trung toàn khung.
- [ ] **Cơ chế thẻ 3D, hiệu ứng lấp lánh & luật chơi**:
  - Lật thẻ 3D lò xo (`rotateY` + `preserve-3d`), ánh sáng lướt chéo (_holographic sheen_), nghiêng nhẹ 3D khi tương tác.
  - Khóa chọn thẻ thứ 3 trong lúc đang so sánh 2 thẻ.
  - Ghép đúng: 2 thẻ nảy vui, phát sáng viền vàng pastel, bung hạt sao lấp lánh, giữ mở, đọc tên con vật & khen bé.
  - Ghép chưa đúng: lắc ngang dịu nhẹ (không dùng màu đỏ gắt), giữ mở `900ms` để bé ghi nhớ rồi tự úp mượt lại.
  - Hỗ trợ đầy đủ `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`).
- [ ] **Thưởng +3 sao & Chơi lại**:
  - Hoàn thành toàn bộ cặp trong 1 ván cộng đúng `+3 sao` (chống cộng đúp trong cùng ván).
  - Ghi nhận giao dịch `delta: 3` vào `starTransactions` tại `DemoShell`.
  - Nút **Chơi ván mới** tạo ván xáo bài mới và cho phép nhận tiếp `+3 sao` khi hoàn thành.
- [ ] **Âm thanh nền sóng Alpha ở Góc của con & Âm thanh Game**:
  - Âm thanh nền sóng Alpha / sóng biển êm dịu bằng Web Audio API cho Góc của con: mặc định **BẬT**, kích hoạt mượt sau thao tác chạm đầu tiên, có nút tắt/bật ngay trên thanh đầu Góc của con, tự động tắt khi bật chế độ Yên tĩnh (`remindersMuted`).
  - Âm thanh trong game lật thẻ: mặc định **BẬT**, có nút Loa góc trên phải tắt/bật ngay — gồm hiệu ứng Web Audio (_pop_, _ting_, _fanfare_ dịu) + giọng đọc tiếng Việt (`speakVietnamese`).

## 3. Tiêu chí nghiệm thu (Acceptance Criteria / TDD Cases)

- [ ] **Given** bé mở Góc của con, **When** xem mục Game hóa, **Then** chỉ thấy trò chơi mới (**Lật Thẻ Nông Trại 3D**), không còn 10 trò cũ, và thấy nút bật/tắt âm thanh nền sóng Alpha ở trạng thái đang bật mặc định.
- [ ] **Given** bé ở nhóm tuổi `2-4`, **When** bắt đầu game Lật Thẻ, **Then** bàn chơi có đúng 4 thẻ (2 cặp), tất cả thẻ mở lướt trong 2 giây đầu rồi tự động úp lại.
- [ ] **Given** bé ở nhóm tuổi `4-6` (hoặc chưa có hồ sơ tuổi), **When** bắt đầu game Lật Thẻ, **Then** bàn chơi có đúng 8 thẻ (4 cặp) ở trạng thái úp sẵn sàng chơi.
- [ ] **Given** bé ở nhóm tuổi `6-8`, **When** bắt đầu game Lật Thẻ, **Then** bàn chơi có đúng 12 thẻ (6 cặp); bấm chuyển mức tuổi trên thanh chơi sẽ tạo ván mới đúng số thẻ tương ứng.
- [ ] **Given** bé mở 2 thẻ khác nhau, **When** hệ thống kiểm tra, **Then** khóa lật thẻ thứ 3 trong lúc so sánh và tự úp cả 2 thẻ sau ~900ms mà không cộng sao.
- [ ] **Given** bé ghép đúng tất cả các cặp trong ván, **When** cặp cuối khớp, **Then** gọi callback thưởng đúng `+3` sao đúng 1 lần (kể cả bấm nhanh), hiện màn chúc mừng với nút **Chơi ván mới** và **Về Góc của con**.
- [ ] **Given** bé bấm **Chơi ván mới**, **When** hoàn thành ván thứ 2, **Then** tiếp tục cộng thêm `+3` sao.
- [ ] **Given** bé bấm tắt âm thanh nền hoặc bật chế độ Yên tĩnh (`remindersMuted`), **When** kiểm tra trạng thái âm thanh nền, **Then** sóng Alpha dừng ngay lập tức; nút Loa trong game tắt/bật đúng hiệu ứng + giọng đọc.

## 4. Thiết kế kỹ thuật & Ranh giới

- **Feature slice**: `src/features/kid-games/`
  - `types/kidGame.types.ts` — Định nghĩa `KidGameDefinition`, `MemoryCardItem`, `MemoryDifficultyConfig`, `MemoryDeckCard`, `KidGameRewardPayload`.
  - `data/memoryFarm.data.ts` & `data/kidGames.data.ts` — Danh mục 8 nhân vật nông trại 3D + cấu hình 3 mức tuổi + catalog Game hóa (`KID_GAMES`).
  - `services/memoryFlipEngine.ts` — Pure engine: sinh bộ bài xáo trộn (hỗ trợ RNG tùy chọn để test deterministic), lật thẻ, so sánh cặp, hoàn thành ván.
  - `services/memoryFlipSound.ts` — Web Audio API: tiếng _pop_, _ting_, _fanfare_ dịu nhẹ.
  - `services/calmAmbientSound.ts` — Web Audio API: sóng Alpha / sóng biển pastel êm dịu cho Góc của con (singleton an toàn SSR/jsdom, fade-in/out êm).
  - `components/KidGamesSection.tsx` — Khu **Game hóa** gọn đẹp trong Góc của con.
  - `components/MemoryFlipCard3D.tsx` — Thẻ bài 3D nổi khối, lật lò xo, sheen lấp lánh, nghiêng nhẹ.
  - `components/MemorySparkleBurst.tsx` — Hiệu ứng chùm sao pastel bay tỏa khi ghép đúng.
  - `components/MemoryFlipSceneBackdrop.tsx` — Nền nông trại cầu vồng pastel 2.5D (ảnh nền + mây trôi nhẹ).
  - `components/KidGameSession.tsx` — Điều phối màn chơi Lật Thẻ 3D (HUD Enspire, chọn mức tuổi, peek 2s, thưởng +3 sao, màn chúc mừng).
  - `index.ts` — Barrel export sạch cho `DemoShell` và `ChildHomeView`.
- **Tích hợp ngoài feature**:
  - `src/features/activities/components/ChildHomeView.tsx` — Thêm nút bật/tắt âm thanh nền sóng Alpha ở topbar Góc của con.
  - `src/features/demo-shell/components/DemoShell.tsx` — Truyền `practiceLevel` (độ tuổi bé), `remindersMuted`, cập nhật `handleEarnKidGameStar` hỗ trợ `starsEarned` (`+3` sao) và đồng bộ trạng thái âm thanh nền Góc của con.
  - `src/styles/index.css` — Style cho Khu Game hóa, Thẻ 3D, Filter lấp lánh, Nền nông trại 2.5D và `@media (prefers-reduced-motion: reduce)`.
