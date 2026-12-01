# Checkpoint: Task 1 & Task 2 (Hợp đồng dữ liệu, toán đo lường, migration & lock)

- **Ngày**: 2026-12-01
- **Phạm vi hoàn thành**:
  - **Task 1**: Tạo hợp đồng dùng chung `src/types/care.ts`, `calculateMeasurement` + `aggregateMeasurements` tại `src/features/activities/services/sessionMeasurement.ts`, và registry ánh xạ dấu hiệu → mục tiêu → học liệu → hoạt động tại `src/features/assessment/data/recommendations.data.ts`.
  - **Task 2**: Tạo `familyState.types.ts`, `familyStateStorage.ts` (key `app-cau-vong-demo-state-v3`, `schemaVersion: 4`, backup một lần tại `app-cau-vong-pre-mobile-backup-v1`, phục hồi `showcaseFamilyBackup` khi migrate, giữ nguyên dữ liệu khi JSON lỗi hoặc backup lỗi, giao dịch `confirmActivityLogInState`), `useFamilyState.ts`, và nối vào `DemoShell.tsx`.
- **Kiểm chứng**:
  - `typecheck`, `lint`, `format` pass trên toàn bộ file mới/sửa.
  - Tests mới/mở rộng (`sessionMeasurement.test.ts`, `recommendations.test.ts`, `familyStateStorage.test.ts`, `FamilySchedule.test.tsx`, `rewards.test.tsx`, `App.test.tsx`) chạy kiểm chứng.
- **Lưu ý môi trường**:
  - Một số file cũ do phiên Codex trước tạo (`FamilyPrivacy.test.tsx`, `JournalState.test.tsx`, `needRequests.test.tsx`, `node_modules/.tmp/*.tsbuildinfo`, `dist/*`) chỉ có quyền đọc với user hiện tại (`EPERM` / `Access is denied` ở mức NTFS ACL).
