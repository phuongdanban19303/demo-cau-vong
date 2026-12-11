# Plan: Chặng 2 — Game #3: Đoàn Tàu Quy Luật 3D

- **Spec**: [game-doan-tau-quy-luat-3d.md](../02-Specs/game-doan-tau-quy-luat-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước TDD

1. Sinh 6 nhân vật hành khách 3D mới (`bear`, `fox`, `koala`, `penguin`, `frog`, `owl`) bằng `image-generator` và tách nền trong suốt `.png` vào `src/assets/cards/pattern-train/`.
2. Sinh 2 nền 3D toàn màn hình riêng cho Game #3: `train-backdrop-boy.jpg` và `train-backdrop-girl.jpg` lưu vào `src/assets/illustrations/`.
3. TDD Red → Green cho `patternTrainEngine.ts` (`patternTrainEngine.test.ts`) và bổ sung `playTrainWhistle()` trong `memoryFlipSound.ts`.
4. TDD Red → Green cho `PatternTrainGame.tsx` (`PatternTrainGame.test.tsx`), nối vào `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `kidGames.data.ts` và CSS hoạt ảnh đoàn tàu 3D trong `src/styles/index.css`.
5. Chạy `npm run verify`, ghi checkpoint và dừng để người dùng kiểm tra Game #3.
