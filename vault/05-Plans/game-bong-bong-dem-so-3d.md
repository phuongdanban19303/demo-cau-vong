# Plan: Chặng 4 — Game #5: Bong Bóng Đếm Số 3D

- **Spec**: [game-bong-bong-dem-so-3d.md](../02-Specs/game-bong-bong-dem-so-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước TDD

1. Sinh 7 nhân vật 3D mới (`carrot`, `broccoli`, `corn`, `superhero`, `shield`, `princess`, `wand`) bằng `image-generator` và tách nền trong suốt `.png` vào `src/assets/cards/bubble-count/`.
2. Sinh 2 nền 3D toàn màn hình riêng cho Game #5: `bubble-backdrop-boy.jpg` và `bubble-backdrop-girl.jpg` lưu vào `src/assets/illustrations/`.
3. TDD Red → Green cho `bubbleCountEngine.ts` (`bubbleCountEngine.test.ts`) và bổ sung `playScaleNote(stepIndex)` trong `memoryFlipSound.ts`.
4. TDD Red → Green cho `BubbleCountGame.tsx` (`BubbleCountGame.test.tsx`), nối vào `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `kidGames.data.ts` (mở Trang 2 của carousel 4 game/trang!) và CSS trong `src/styles/index.css`.
5. Chạy `npm run verify`, ghi checkpoint và dừng để người dùng kiểm tra Game #5.
