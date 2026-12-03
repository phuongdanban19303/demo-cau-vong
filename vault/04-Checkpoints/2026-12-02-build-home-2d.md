# Checkpoint: 2026-12-02 — Hoàn tất `/build`, `/test` & `/review` Trang chủ Hoạt hình 2D & Tối giản Chữ

- **Spec**: [home-page-lo-trinh-va-giao-dien-2d.md](../02-Specs/home-page-lo-trinh-va-giao-dien-2d.md) (`Implemented`)
- **User Stories**: [home-page-lo-trinh-va-giao-dien-2d.md](../06-User-Stories/home-page-lo-trinh-va-giao-dien-2d.md) (`Approved`)
- **Plan**: [plan-home-page-2d.md](../05-Plans/plan-home-page-2d.md) (`Implemented`)
- **Hiến pháp áp dụng**: [AGENTS.md](../../AGENTS.md) (Rule 1–5, bao gồm Rule 5 Home-First & 2D Minimal Text)

---

## 1. Đã triển khai theo TDD (Red → Green → Refactor)

1. **Tài nguyên minh họa hoạt hình 2D đồng bộ (`src/assets/`)**:
   - Sinh mới 5 tranh hoạt hình 2D pastel dịu mắt qua `image-generator`: `hero-rainbow-2d.jpg`, `journey-observe-2d.jpg`, `journey-video-2d.jpg`, `journey-schedule-2d.jpg`, `journey-progress-2d.jpg` và export qua `HOME_ILLUSTRATIONS` trong [illustrations.ts](../../src/assets/illustrations.ts).
2. **Feature slice `src/features/home/`**:
   - [homeRoadmap.types.ts](../../src/features/home/data/homeRoadmap.types.ts) & [homeRoadmap.data.ts](../../src/features/home/data/homeRoadmap.data.ts): định nghĩa 4 chặng lộ trình (`1. Hiểu con`, `2. Video học liệu`, `3. Lịch chơi 5p`, `4. Tiến bộ của bé`) và 4 video nổi bật cho cha mẹ (`sol-comm-1`, `sol-gi-2`, `sol-rep-1`, `sol-emo-2`).
   - [HomePage.tsx](../../src/features/home/components/HomePage.tsx) & [index.ts](../../src/features/home/index.ts): Hero 2D dịu mắt, nút chính `Bắt đầu lộ trình của bé` / `Tiếp tục lộ trình`, lối tắt `Vào Góc của con`, lưới 4 bước lộ trình 2D và khu xem trước video học liệu mở `LearningMaterialDetail` trong `Modal variant="sheet"` mà không ép onboarding trước.
   - [HomePage.test.tsx](../../src/features/home/components/HomePage.test.tsx): 3 test cases bao phủ AC-1, AC-2, AC-3, AC-4.
3. **Nối luồng `DemoShell` & `ParentMobileShell` (`src/features/demo-shell/`)**:
   - [familyState.types.ts](../../src/features/demo-shell/types/familyState.types.ts) & [familyStateStorage.ts](../../src/features/demo-shell/services/familyStateStorage.ts): mở rộng `ParentTab` thêm `'home'` và `normalizeParentTab` an toàn với `localStorage` cũ.
   - [ParentMobileShell.tsx](../../src/features/demo-shell/components/ParentMobileShell.tsx) & [ParentMobileShell.test.tsx](../../src/features/demo-shell/components/ParentMobileShell.test.tsx): thêm nút `Trang chủ` trên topbar (giữ nguyên 4 tab bottom-nav `Hôm nay`, `Học liệu`, `Lịch tập`, `Tiến bộ`).
   - [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx) & [App.test.tsx](../../src/App.test.tsx): hiển thị `HomePage` tại `activeMode === null` hoặc `parentTab === 'home'` (trừ lúc đang tái đánh giá), điều hướng 4 chặng lộ trình đúng theo trạng thái onboarding.
4. **Tinh gọn chữ & CSS 2D dịu giác quan**:
   - Rút gọn câu giới thiệu dài tại [SolutionsView.tsx](../../src/features/solutions/components/SolutionsView.tsx), [ParentTodayView.tsx](../../src/features/demo-shell/components/ParentTodayView.tsx), [RoadmapView.tsx](../../src/features/roadmap/components/RoadmapView.tsx) và [SchedulePreview.tsx](../../src/features/roadmap/components/SchedulePreview.tsx) mà vẫn giữ nguyên các nhãn nghiệp vụ được test kiểm chứng.
   - Bổ sung `.app-shell--home`, `.mobile-home-btn`, `.home-2d*`, `.home-hero-2d*`, `.home-journey-*`, `.home-video-*`, chuyển động nổi nhẹ `.cartoon-float` / `.cartoon-bob` / `.cartoon-card` và tắt hoàn toàn animation dưới `@media (prefers-reduced-motion: reduce)` trong [index.css](../../src/styles/index.css).

---

## 2. Kết quả `/review` & `/test`

- **Rà soát code hygiene**:
  - Quét `TODO|FIXME|console.log|: any|as any` trên `src/`: `0` vi phạm.
  - Kiểm tra deep-import `@/features/<slice>/...` trong `src/features/`: `0` vi phạm.
- **Verification**:
  - `npm run format` / `npm run format:check`: PASS.
  - `npm run typecheck`: PASS (`tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`).
  - `npm run lint`: PASS (`eslint .`).
  - `npm run build`: PASS (`2310` modules, build `dist/` hoàn tất).
  - `npx vitest run` (toàn repo): `31/36` file test PASS (`166/187` tests PASS), bao gồm 100% pass ở `HomePage.test.tsx` (3/3), `ParentMobileShell.test.tsx` (2/2), `App.test.tsx` (20/20), `SolutionsView.test.tsx` (6/6), `ProgressView.test.tsx` (9/9), `FamilySchedule.test.tsx` (3/3). Còn `5` file test cũ từ nền `27caea8` vốn đã lỗi trước khi triển khai do UI cũ (`RoleGate` / desktop tabs / ABC / grandparent) không còn trong MVP mobile `73f3216`: `JournalState.test.tsx`, `FamilyPrivacy.test.tsx`, `nowNextFlow.test.tsx`, `demoShowcaseIntegration.test.tsx`, `needRequests.test.tsx`.
  - **Kiểm tra trình duyệt trực tiếp**: chưa chạy mở trình duyệt tương tác trực tiếp trên dev server trong sandbox.
