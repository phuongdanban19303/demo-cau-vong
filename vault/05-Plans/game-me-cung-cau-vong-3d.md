# Plan: Mê Cung Cầu Vồng 3D (`rainbow-maze`)

- **Spec**: [game-me-cung-cau-vong-3d.md](../02-Specs/game-me-cung-cau-vong-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước TDD

1. Sinh 5 nhân vật & đạo cụ 3D mới (`astro-bot`, `cloud-fairy`, `star-castle`, `golden-key`, `bush-obstacle`) bằng `image-generator` và tách nền trong suốt `.png` vào `src/assets/cards/rainbow-maze/`.
2. Sinh 2 nền 3D toàn màn hình riêng cho Mê Cung Cầu Vồng 3D: `maze-backdrop-boy.jpg` và `maze-backdrop-girl.jpg` lưu vào `src/assets/illustrations/`.
3. TDD Red → Green cho `rainbowMazeEngine.ts` (`rainbowMazeEngine.test.ts`) kèm kiểm tra đường đi BFS cho toàn bộ bản đồ 3×3, 4×4, 5×5.
4. TDD Red → Green cho `RainbowMazeGame.tsx` (`RainbowMazeGame.test.tsx`), nối vào `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `kidGames.data.ts` và CSS lưới đá cầu vồng 3D trong `src/styles/index.css`.
5. Chạy `npm run verify`, ghi checkpoint và dừng để người dùng kiểm tra.
