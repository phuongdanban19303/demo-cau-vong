# Checkpoint: 2026-12-02 — Sửa lỗi nhảy chữ / lặp ký tự khi gõ dấu tiếng Việt (IME)

## 1. Đã hoàn thành

- Tạo đặc tả [sua-loi-go-tieng-viet-ime.md](../02-Specs/sua-loi-go-tieng-viet-ime.md).
- Sửa [useFamilyState.ts](../../src/features/demo-shell/hooks/useFamilyState.ts): cập nhật `displayState` đồng bộ ngay khi gọi `setState` và dùng `mutationSeqRef` để các callback lưu bất đồng bộ trước đó không ghi đè lên ký tự mới hơn.
- Tạo [ImeInput.tsx](../../src/components/ui/ImeInput.tsx) (export qua [index.ts](../../src/components/ui/index.ts)) giữ trạng thái nháp cục bộ trong quá trình `compositionstart` → `compositionend`, áp dụng cho ô **Tên gọi của con** và **Người đồng hành chính** trong [AssessmentFlow.tsx](../../src/features/assessment/components/AssessmentFlow.tsx) và modal Cài đặt ở [DemoShell.tsx](../../src/features/demo-shell/components/DemoShell.tsx).
- Bổ sung test TDD tái hiện lỗi trong [assessmentFlow.test.tsx](../../src/features/assessment/assessmentFlow.test.tsx) và [App.test.tsx](../../src/App.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- `npx prettier --check` trên toàn bộ tệp đã tạo/sửa: PASS (`exit 0`)
- `npx vitest run` (5 file liên quan: `familyStateStorage.test.ts`, `ParentMobileShell.test.tsx`, `assessmentFlow.test.tsx`, `rewards.test.tsx`, `App.test.tsx`): **5/5 file PASS (48/48 tests)**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)
