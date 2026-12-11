# Plan: Khu Game hóa & Game Lật Thẻ Nông Trại 3D

- **Spec**: [game-hoa-lat-the-3d.md](../02-Specs/game-hoa-lat-the-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước triển khai (Atomic TDD Steps)

1. **Sinh bộ tài sản mỹ thuật 3D đồng bộ (`image-generator`)**:
   - Sinh 8 ảnh nhân vật nông trại phong cách **3D Toy / Clay Pastel bo tròn mịn** trên nền trắng sạch, lưu vào `src/assets/cards/memory-farm/`:
     - `pig.png`, `cat.png`, `dog.png`, `chick.png`, `cow.png`, `duck.png`, `rabbit.png`, `sheep.png`
   - Sinh 1 ảnh nền **Nông trại cầu vồng pastel** (16:9) lưu vào `src/assets/illustrations/memory-farm-backdrop.png`.
2. **Định nghĩa Type, Data & Pure Engine (TDD Red → Green)**:
   - Viết unit test `src/features/kid-games/services/memoryFlipEngine.test.ts` phủ toàn bộ cấu hình độ tuổi (`2-4`, `4-6`, `6-8`), xáo bài, lật thẻ, khóa thẻ thứ 3, ghép đúng/sai, hoàn thành ván.
   - Viết unit test `src/features/kid-games/services/calmAmbientSound.test.ts` phủ bật/tắt sóng Alpha an toàn khi trình duyệt không có/có `AudioContext`.
   - Triển khai `kidGame.types.ts`, `memoryFarm.data.ts`, `kidGames.data.ts`, `memoryFlipEngine.ts`, `memoryFlipSound.ts`, `calmAmbientSound.ts`.
3. **Xây dựng Giao diện 3D Lấp Lánh & Khu Game hóa (TDD Red → Green)**:
   - Cập nhật/viết test `src/features/kid-games/kidGames.test.tsx` phủ:
     - Khu Game hóa chỉ hiển thị game mới (**Lật Thẻ Nông Trại 3D**), không còn 10 game cũ.
     - Lưới theo tuổi (`2-4` 4 thẻ + peek 2s, `4-6` 8 thẻ, `6-8` 12 thẻ) và nút chuyển mức tuổi.
     - Lật thẻ, ghép sai tự úp lại, ghép hết cặp cộng đúng `+3 sao` (chống cộng đúp), chơi ván mới cộng tiếp `+3 sao`.
     - Nút Loa góc trên phải mặc định BẬT và bật/tắt âm thanh + giọng đọc.
   - Triển khai `MemoryFlipCard3D.tsx`, `MemorySparkleBurst.tsx`, `MemoryFlipSceneBackdrop.tsx`, `KidGameSession.tsx`, `KidGamesSection.tsx`, CSS 3D + shimmer + sparkle + `prefers-reduced-motion` trong `src/styles/index.css`.
   - Dọn bỏ `KidVisualIllustration.tsx` nếu không còn nơi nào dùng.
4. **Tích hợp vào Góc của con (`ChildHomeView` & `DemoShell`) + Cập nhật test toàn cục**:
   - Nối `practiceLevel` (từ `getPracticeLevel(state)`) vào `KidGamesSection` & `KidGameSession`.
   - Cập nhật `handleEarnKidGameStar` cộng theo `starsEarned` (`+3 sao`) với giao dịch `Hoàn thành ván (Lật thẻ nông trại 3D)`.
   - Tích hợp hook âm thanh nền sóng Alpha ở `DemoShell` / `ChildHomeView` (mặc định BẬT, có nút tắt/bật ở topbar Góc của con, tôn trọng `remindersMuted`).
   - Cập nhật test liên quan (`InteractiveLessons.test.tsx`, `App.test.tsx`, `ChildHomeView.test.tsx`).
5. **Kiểm chứng toàn diện & Checkpoint**:
   - Chạy `npm run verify` (`typecheck`, `lint`, `format:check`, `test`, `build`).
   - Mở preview trên trình duyệt bằng subagent `browser` để kiểm tra hình ảnh 3D, hiệu ứng lật thẻ lấp lánh, độ tuổi, cộng +3 sao và nút âm thanh nền.
   - Ghi checkpoint vào `vault/04-Checkpoints/`.
