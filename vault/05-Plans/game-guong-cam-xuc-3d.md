# Plan: Gương Cảm Xúc 3D (`emotion-mirror`)

- **Spec**: [game-guong-cam-xuc-3d.md](../02-Specs/game-guong-cam-xuc-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước TDD

1. Sinh 4 biểu cảm Bạn Mây Sao 3D (`happy`, `sad`, `surprised`, `worried`) và 4 món quà quan tâm 3D (`gift-hug`, `gift-balloon`, `gift-lamp`, `gift-tissue`), tách nền trong suốt `.png` vào `src/assets/cards/emotions/`.
2. Sinh 2 nền 3D toàn màn hình riêng cho Gương Cảm Xúc 3D: `emotion-backdrop-boy.jpg` và `emotion-backdrop-girl.jpg` lưu vào `src/assets/illustrations/`.
3. TDD Red → Green cho `emotionMirrorEngine.ts` (`emotionMirrorEngine.test.ts`).
4. TDD Red → Green cho `EmotionMirrorGame.tsx` (`EmotionMirrorGame.test.tsx`), nối vào `KidGameSession.tsx`, `KidGamesSection.tsx`, `MemoryFlipSceneBackdrop.tsx`, `kidGames.data.ts` (hoàn thiện 7/7 game!) và CSS gương 3D trong `src/styles/index.css`.
5. Chạy `npm run verify`, ghi checkpoint vào `vault/04-Checkpoints/` và tạo `walkthrough.md` tổng kết trọn bộ 7 trò chơi 3D.
