# Checkpoint: 2026-12-02 — Hoàn tất User Stories, `/spec` & `/plan` (Luồng Demo Kén ăn cho Phụ huynh Lần đầu)

## 1. Đã hoàn thành

- Cập nhật Hiến pháp [AGENTS.md](../../AGENTS.md) và [00-Index.md](../00-Index.md) bổ sung quy chuẩn tách riêng User Stories tại `vault/06-User-Stories/` (`_Template-User-Story.md`).
- Duyệt User Stories [feeding-demo-flow.md](../06-User-Stories/feeding-demo-flow.md) (`US-01` → `US-08`) và Đặc tả [feeding-demo-flow.md](../02-Specs/feeding-demo-flow.md) (`AC-1` → `AC-7`).
- Khảo sát codebase hiện tại qua subagent `research` và lập kế hoạch triển khai TDD chi tiết tại [plan-feeding-demo-flow.md](../05-Plans/plan-feeding-demo-flow.md).

## 2. Kết quả Verification (`npm run verify`)

- Format Prettier các file tài liệu (`AGENTS.md`, `00-Index.md`, `06-User-Stories/*`, `02-Specs/feeding-demo-flow.md`, `05-Plans/plan-feeding-demo-flow.md`): PASS.
- `npm run verify`: FAIL tại bước `typecheck` (`tsc -p tsconfig.app.json --noEmit`) do conflict markers sẵn có từ commit merge `6c1cd13` trong `src/features/demo-shell/components/DemoShell.tsx` (chưa đụng vào `src/` trong pha `/plan`).

## 3. Trạng thái chuyển pha

- **Đang chờ người dùng duyệt Plan** (và xác nhận cách xử lý conflict nền ở Bước 0 — gỡ `auth` về bản `27caea8` hay gộp chung) trước khi tiến hành `/build` (TDD).
