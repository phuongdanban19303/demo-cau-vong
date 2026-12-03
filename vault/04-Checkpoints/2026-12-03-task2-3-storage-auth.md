# Checkpoint: 2026-12-03 — Tasks 2 & 3: Workspace Schema 5, Coordinator Lock & Demo Auth

## 1. Đã hoàn thành

- **Workspace & Coordinator (`src/services/familyWorkspace.ts`, `src/services/familyWriteCoordinator.ts`)**:
  - Tách 3 khóa độc lập `app-cau-vong-family-v5:guest`, `app-cau-vong-family-v5:demo-parent-a`, `app-cau-vong-family-v5:demo-parent-b` cùng khóa backup riêng.
  - Lock ghi chung `app-cau-vong-family-write-v5` qua `withFamilyWriteTransaction` (không lồng lock; chạy journal recovery trước mọi transaction).
- **Schema 5 & Migration (`src/features/demo-shell/services/familyStateStorage.ts`, `hooks/useFamilyState.ts`)**:
  - Nâng cấp `FamilyState` lên `schemaVersion: 5` với `parentJourney`, `savedMaterialIds`, `materialFeedback`, `materialLastOpenedAt`.
  - Migrate v3/v4 chỉ sang `guest` với backup nguyên vẹn; legacy có tasks/logs/pending/paused được đánh dấu `legacyActivated: true`, còn quick-entry `completed: true` về khám phá.
  - Reset guest ghi record schema 5 trống để không làm sống lại dữ liệu legacy; chuyển reward redemption sang pure helper `applyRewardRedemptionToState` qua `commitState`.
  - `useFamilyState` hỗ trợ `mode: 'persistent' | 'sandbox'` (sandbox chỉ ở bộ nhớ), snapshot scope khi enqueue, không revert IME và đồng bộ đa tab qua coordinator.
- **Demo Auth & Safe Transfer (`src/features/auth/`, `src/features/demo-shell/services/workspaceTransfer.ts`)**:
  - Session demo `app-cau-vong-demo-session-v1`, giao diện `DemoAccountView` chọn Demo A/B, xử lý va chạm bản nháp (không trộn hồ sơ, có backup và xác nhận 2 bước khi thay hồ sơ cũ).
  - Giao dịch chuyển dùng journal `prepared` / `committed` phục hồi rollback/redo idempotent khi có lỗi ghi ở bất kỳ pha nào.

## 2. Kết quả kiểm chứng (`npm.cmd run verify`)

- `typecheck`: PASS
- `lint`: PASS
- `format:check`: PASS
- `test`: PASS — 46/46 files, 208/208 tests (bao gồm `familyWorkspace.test.ts`, `familyWriteCoordinator.test.ts`, `familyStateStorage.test.ts`, `useFamilyState.test.tsx`, `demoSession.test.ts`, `DemoAccountView.test.tsx`, `workspaceTransfer.test.ts`)
- `build`: PASS (`vite build`)
