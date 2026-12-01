# Checkpoint: 2026-11-27 — Trò tư duy cho trẻ & 10 Hoạt động tương tác với bố mẹ

## 1. Đã hoàn thành

- Tạo đặc tả tại [tro-tu-duy-va-10-hoat-dong-tuong-tac.md](../02-Specs/tro-tu-duy-va-10-hoat-dong-tuong-tac.md).
- Bổ sung **4 trò chơi Tư duy** vào [kidGames.data.ts](../../src/features/kid-games/data/kidGames.data.ts) (tổng **10 trò tự chơi ở Góc của con**, 6 lượt/trò, tự cộng `+1 sao/lượt` và **không** tạo buổi chờ bố mẹ ghi nhận):
  - _Tìm quy luật tiếp theo_ (`kid-logic-pattern`)
  - _Phân loại cùng nhóm_ (`kid-logic-category`)
  - _Nhiều hơn hay ít hơn?_ (`kid-logic-compare`)
  - _Ghép cặp liên hệ_ (`kid-logic-pair`)
- Cập nhật [kidGame.types.ts](../../src/features/kid-games/types/kidGame.types.ts), [KidGameSession.tsx](../../src/features/kid-games/components/KidGameSession.tsx), [KidGamesSection.tsx](../../src/features/kid-games/components/KidGamesSection.tsx) và [index.css](../../src/styles/index.css) để hiển thị chuỗi quy luật (`patternSequence`) và khung so sánh hai bên (`compareGroups`).
- Bổ sung **10 hoạt động tương tác với bố mẹ** vào [activities.data.ts](../../src/features/activities/data/activities.data.ts) (nâng tổng lên **16 hoạt động** phủ đều 5 nhóm kỹ năng).
- Cập nhật [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx), [SkillGroupsCatalog.tsx](../../src/features/activities/components/SkillGroupsCatalog.tsx) và [ActivitySession.tsx](../../src/features/activities/components/ActivitySession.tsx): chỉ hoạt động tương tác cùng bố mẹ mới cần bố mẹ ghi nhận, và khi lưu lần đầu hợp lệ (`supportLevel !== 'not-done'`) sẽ **cộng +1 sao** vào ví sao cho bé (chống cộng trùng).
- Sinh đầy đủ 261 tệp MP3 giọng tiếng Việt chuẩn tại `public/audio/vi/` ([vietnameseAudioManifest.ts](../../src/utils/vietnameseAudioManifest.ts)).

## 2. Kết quả Verification

- `npx prettier --check` tất cả các tệp tạo/sửa: **PASS**.
- `npm run typecheck` (`tsc --noEmit`) & `npm run lint` (`eslint .`): **PASS**.
- `npm run test` (`vitest run`): **PASS** — **9 tệp test, 58/58 ca kiểm thử đạt** (gồm [kidGames.test.tsx](../../src/features/kid-games/kidGames.test.tsx) và [App.test.tsx](../../src/App.test.tsx)).
- `npx vite build --outDir dist-verify`: **PASS** (đã dọn `dist-verify`).
