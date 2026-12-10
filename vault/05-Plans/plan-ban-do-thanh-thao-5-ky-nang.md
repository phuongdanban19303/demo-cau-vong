# Kế hoạch triển khai (TDD) — Tính năng 3/3: Bản đồ thành thạo 5 kỹ năng & Đánh giá lại 4 tuần

- **Ngày tạo:** 2026-12-10
- **Spec:** [[02-Specs/ban-do-thanh-thao-5-ky-nang]]
- **Trạng thái:** Implemented

---

## Các bước triển khai

1. **Service tính toán (TDD):**
   - Viết `src/features/progress/services/skillMastery.test.ts` (Red)
   - Viết `src/features/progress/services/skillMastery.ts` (Green)
2. **Component giao diện Bản đồ thành thạo & Mốc 4 tuần:**
   - Viết `src/features/progress/components/SkillMasteryMap.tsx` + `.module.css`
   - Viết `src/features/progress/components/SkillMasteryMap.test.tsx`
   - Export qua `src/features/progress/index.ts`
3. **Tích hợp vào `ProgressView` & `DemoShell`:**
   - Thêm props tùy chọn `childName`, `dailyCheckIns`, `completedSocialStoryIds` vào `ProgressView.tsx` và render `<SkillMasteryMap />`.
   - Truyền dữ liệu thật từ `DemoShell.tsx` vào `ProgressView`.
   - Viết integration test `src/features/demo-shell/components/SkillMasteryFlow.test.tsx`.
4. **Kiểm thử giao diện & Verify:**
   - Kiểm thử trực quan trên Mobile (`390×844`) & Desktop (`1280×800`).
   - Chạy `npm run verify` và ghi checkpoint tại `vault/04-Checkpoints/2026-12-10-ban-do-thanh-thao-5-ky-nang.md`.
