# Plan: Chặng 1 — Khung 3D dùng chung & Game #2: Ghép Bóng Thần Kỳ 3D

- **Spec**: [game-ghep-bong-than-ky-3d.md](../02-Specs/game-ghep-bong-than-ky-3d.md)
- **Ngày tạo**: 2026-12-11

## Các bước TDD

1. Sinh 8 ảnh nhân vật 3D đất sét mới (`dino`, `elephant`, `giraffe`, `unicorn`, `whale`, `panda`, `butterfly`, `rocket`) bằng `image-generator`, xử lý tách nền trong suốt `.png` chuẩn lưu vào `src/assets/cards/shadow-wonderland/`.
2. Tách `KidGameStageShell.tsx` từ `KidGameSession.tsx` giữ nguyên 100% hành vi của Game #1 (`memory-flip`).
3. TDD Red → Green cho `shadowMatchEngine.ts` (`shadowMatchEngine.test.ts`).
4. TDD Red → Green cho `ShadowMatchGame.tsx` (`ShadowMatchGame.test.tsx`), nối vào `KidGameSession.tsx` và `KID_GAMES` (`kidGames.data.ts`), cập nhật `InteractiveLessons.test.tsx` (`KID_GAMES` có 2 game).
5. Bổ sung CSS cho sân chơi Ghép Bóng 3D trong `src/styles/index.css` (bóng mờ pastel phát sáng, hút nam châm, rung dịu, `prefers-reduced-motion`).
6. Chạy `npm run verify`, ghi checkpoint và dừng để người dùng kiểm tra.
