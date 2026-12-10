# Kế hoạch triển khai (TDD) — Tính năng 2/3: Truyện Xã Hội

- **Ngày tạo:** 2026-12-10
- **Spec:** [[02-Specs/truyen-xa-hoi]]
- **Trạng thái:** Implemented

---

## Các bước triển khai

1. **Sinh bộ 4 tranh minh họa 3D Pixar-style đồng bộ** tại `src/assets/illustrations/social-stories/`:
   - `haircut.webp`, `bedtime.webp`, `loud-noise.webp`, `wait-turn.webp` (16:9, tông pastel dịu mắt).
2. **Tạo feature slice `src/features/social-stories/` (TDD):**
   - `types/socialStory.types.ts`
   - `services/socialStoryUtils.test.ts` (Red) → `services/socialStoryUtils.ts` (Green)
   - `data/socialStories.data.ts` (4 truyện chuẩn Carol Gray, 4–5 trang/truyện)
   - `components/SocialStoryReader.tsx` + `.module.css`
   - `components/SocialStoriesLibrary.tsx` + `.module.css`
   - `components/SocialStoriesLibrary.test.tsx` (test lọc chủ đề, mở reader, đọc từng trang, hoàn thành truyện, đọc to)
   - `index.ts` (barrel export)
3. **Lưu trữ & Tích hợp vào `DemoShell`:**
   - Thêm `completedSocialStoryIds?: string[]` vào `FamilyState` (`familyState.types.ts`) và chuẩn hóa trong `familyStateStorage.ts`.
   - Thêm 2 sub-tab `Bài học bố mẹ` | `Truyện Xã Hội` trong tab `materials` của `DemoShell.tsx`.
   - Viết integration test `src/features/demo-shell/components/SocialStoriesFlow.test.tsx`.
4. **Kiểm thử giao diện & Verify:**
   - Kiểm thử trực quan trên Mobile (`390×844`) & Desktop (`1280×800`).
   - Chạy `npm run verify` và ghi checkpoint tại `vault/04-Checkpoints/2026-12-10-truyen-xa-hoi.md`.
