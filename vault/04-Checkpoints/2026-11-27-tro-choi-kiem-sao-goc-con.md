# Checkpoint: 2026-11-27 — Trò chơi ghép chữ & chọn hình kiếm sao trong Góc của con

## 1. Đã hoàn thành

- Tạo đặc tả tại [tro-choi-kiem-sao-goc-con.md](../02-Specs/tro-choi-kiem-sao-goc-con.md).
- Tạo feature slice mới `src/features/kid-games/`:
  - [kidGame.types.ts](../../src/features/kid-games/types/kidGame.types.ts) & [kidGames.data.ts](../../src/features/kid-games/data/kidGames.data.ts) — 6 trò chơi đa dạng phù hợp trẻ nhỏ (**Ghép chữ theo hình**, **Điền chữ còn thiếu**, **Chọn hình theo gợi ý**, **Tìm hình khác biệt**, **Đếm số đồ vật**, **Chọn màu & hình khối**), mỗi trò gồm **6 lượt** (trong khoảng 5–10 lượt).
  - [KidVisualIllustration.tsx](../../src/features/kid-games/components/KidVisualIllustration.tsx) — bộ hình minh họa SVG rõ nét, tươi sáng cho đồ vật, con vật, số đếm và hình khối màu sắc.
  - [KidGameSession.tsx](../../src/features/kid-games/components/KidGameSession.tsx) — màn chơi từng lượt cộng **+1 sao** ngay khi chọn/ghép đúng (`awardedRoundsRef` chống cộng trùng, không trừ sao khi thử lại), hỗ trợ giọng tiếng Việt MP3 tự nhiên.
  - [KidGamesSection.tsx](../../src/features/kid-games/components/KidGamesSection.tsx) & [index.ts](../../src/features/kid-games/index.ts).
- Tích hợp vào [ChildHomeView.tsx](../../src/features/activities/components/ChildHomeView.tsx), [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) và [index.css](../../src/styles/index.css): dùng chung ví sao `state.stars` toàn app.
- Sinh bổ sung 31 tệp âm thanh MP3 tiếng Việt nâng tổng số lên 138 clip trong [vietnameseAudioManifest.ts](../../src/utils/vietnameseAudioManifest.ts).

## 2. Kết quả Verification

- `npx prettier --check` tất cả tệp tạo/sửa: **PASS**.
- `npm run typecheck` (`tsc --noEmit`), `npm run lint` (`eslint .`): **PASS**.
- `npm run test` (`vitest run`): **PASS** — **9 tệp test, 56/56 ca kiểm thử đạt** (gồm [kidGames.test.tsx](../../src/features/kid-games/kidGames.test.tsx) và [App.test.tsx](../../src/App.test.tsx)).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
