# Checkpoint — Task 7: 4-Week Plan Preview, Fingerprint Validation & Activation

- **Date**: 2026-12-03
- **Scope**:
  - `src/features/demo-shell/services/parentPlan.ts` & `parentPlan.test.ts`:
    - `computePlanSourceFingerprint`: hashes concerns, priority goals, capabilities, confirmed slots/clock windows, external assessment, and child identity.
    - `createParentPlanDraft`: generates Monday-anchored 4-week schedule (`duration: '1m'`), anchor-prefixed IDs, confirmed `timeWindow` synced per slot, filters past weekdays and today's ended/short (`< 5` min) window, attaches `Phụ huynh cung cấp` note from external summary.
    - `applyParentPlanDraft`: verifies readiness, rejects stale `sourceFingerprint`, rejects empty edited task lists, commits the exact parent-edited schedule on initial activation, and uses `applySchedulePreviewPreservingHistory` on re-assessment updates so completed/past tasks and stars remain intact.
  - `src/features/roadmap/components/SchedulePreview.tsx` & `schedulePreview.test.tsx`: 4-week preview filters (`Tất cả` / `Tuần 1..4`), external summary display, stale draft refresh alert, empty-schedule guard, guest-to-demo login continuation.
  - `src/features/demo-shell/components/DemoShell.tsx` & `ParentPlanActivation.test.tsx`: synchronous return to 4-week preview after guest demo sign-in without auto-activating, exact edited task preservation, double-click idempotency, storage error isolation (`!committed.ok`).
- **Verification**: All Task 7 unit/integration tests and full legacy migration suites passed alongside `typecheck`, `lint`, and `format:check`.
