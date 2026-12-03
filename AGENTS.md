# Project Constitution & Agent Harness (`AGENTS.md`)

> **Agent Harness = Model + Context + Skills + Memory + Boundaries**
> Lợi thế không nằm ở model mà nằm ở bộ khung harness quanh Antigravity. Mọi agent hoạt động trong repo này **bắt buộc** tuân thủ 5 trụ cột dưới đây.

---

## 1. Rules (Hiến pháp dự án)

1. **Story & Spec-First**: Viết User Story tại `vault/06-User-Stories/<feature>.md` (theo `_Template-User-Story.md`), sau đó viết đặc tả tại `vault/02-Specs/<feature>.md` trước khi viết code tính năng. Mọi thay đổi kiến trúc lớn phải ghi lại ADR trong `vault/03-Decisions/`.
2. **TDD (Test-Driven Development)**: Viết test (`*.test.ts` / `*.test.tsx`) thất bại trước (Red), viết code tối thiểu để pass (Green), rồi refactor (Refactor).
3. **No-Placeholder**: Tuyệt đối không để lại `TODO`, `FIXME`, `console.log`, mock/stub rỗng, hoặc `any` trong code hoàn thiện.
4. **Checkpoint**: Sau mỗi bước lớn (`/spec`, `/plan`, `/build`, `/test`), bắt buộc chạy `npm run verify` và ghi checkpoint vào `vault/04-Checkpoints/` trước khi chuyển pha.
5. **Quy chuẩn Trải nghiệm & Giao diện Hoạt hình 2D (Home-First & Low Cognitive Load)**:
   - **Trang chủ dẫn luồng (Home-First Landing)**: Điểm mở đầu ứng dụng là **Trang chủ (`Home`)** giới thiệu trực quan các tính năng theo **Lộ trình đồng hành** và **Video/Học liệu tham khảo cho cha mẹ** trước khi yêu cầu nhập liệu, kèm lối vào nhanh _Góc của con_ và _Bắt đầu lộ trình_.
   - **Phong cách Hoạt hình 2D dễ thương, dịu giác quan**: Sử dụng tranh/nhân vật/biểu tượng hoạt hình 2D (`svg` phẳng hoặc ảnh 2D đồng bộ tại `src/assets/illustrations/` & `src/assets/cards/`, ưu tiên sinh ảnh đồng nhất qua `image-generator` khi cần), màu pastel dịu mắt, chuyển động mượt nhẹ (luôn hỗ trợ `prefers-reduced-motion`, tuyệt đối không nhấp nháy gắt gây quá tải giác quan).
   - **Tối giản chữ (Minimal Text)**: Hạn chế tối đa đoạn văn dài, câu mô tả thừa hoặc chữ lặp gây rối mắt; mỗi thẻ ưu tiên **1 hình minh họa 2D + 1 tiêu đề ngắn (`<= 7` từ) + 1 nhãn/mô tả súc tích (`<= 12` từ)**, phần hướng dẫn chi tiết đưa vào modal/bottom-sheet mở khi người dùng chạm xem.

---

## 2. Context (Obsidian Vault + Mã nguồn)

- **Obsidian Vault (`vault/`)**: Nguồn sự thật về nghiệp vụ, đặc tả, quyết định kiến trúc (ADR) và nhật ký checkpoint.
  - `vault/00-Index.md` — Bản đồ tri thức (MOC)
  - `vault/01-Architecture/` — Tài liệu kiến trúc hệ thống
  - `vault/02-Specs/` — Đặc tả tính năng (Spec-first)
  - `vault/03-Decisions/` — Architecture Decision Records (ADR)
  - `vault/04-Checkpoints/` — Nhật ký checkpoint theo phiên
  - `vault/05-Plans/` — Kế hoạch triển khai chi tiết (`/plan`) trước khi `/build`
  - `vault/06-User-Stories/` — User Stories tách riêng theo vai trò & luồng nghiệp vụ (`_Template-User-Story.md`)
- **Mã nguồn (`src/`)**: React 19 + TypeScript (strict) + Vite theo kiến trúc **feature-based**:
  - `src/app/` — App providers, router
  - `src/features/<feature>/` — Feature slices độc lập (`components/`, `hooks/`, `services/`, `types/`, `index.ts`)
  - `src/components/ui/` — Shared UI primitives
  - `src/hooks/`, `src/services/`, `src/types/`, `src/utils/`, `src/styles/`
- **Quy tắc import**: Luôn dùng alias `@/` cho `src/`; không deep-import vào nội bộ feature khác (chỉ import qua `index.ts`).

---

## 3. Skills (Quy trình tái dùng)

Các quy trình chuẩn nằm trong `.agents/skills/` (theo chuẩn Antigravity progressive disclosure):

- **`spec`** (`/spec`): Thu thập yêu cầu, viết User Story tại `vault/06-User-Stories/` và đặc tả tại `vault/02-Specs/`.
- **`plan`** (`/plan`): Phân rã spec thành các bước nhỏ, xác định file, test case, subagent cần dùng và lưu tại `vault/05-Plans/`.
- **`build`** (`/build`): Triển khai code theo TDD và kiến trúc feature-based.
- **`test`** (`/test`): Chạy `npm run verify` (`typecheck` + `lint` + `format:check` + `test` + `build`).
- **`review`** (`/review`): Rà soát code theo hiến pháp dự án (no-placeholder, type safety, feature isolation).
- **`ship`** (`/ship`): Hoàn tất checkpoint, lưu ký ức vào Supermemory, chuẩn bị commit/PR.

---

## 4. Memory (Supermemory qua MCP)

- Sử dụng **Supermemory MCP** (cấu hình mẫu tại `.agents/mcp/mcp_config.example.json`) để lưu và truy xuất ngữ cảnh xuyên phiên:
  - **Đầu phiên**: Truy vấn Supermemory về quyết định kiến trúc, bug đã gặp, hoặc trạng thái phiên trước.
  - **Cuối phiên / Checkpoint**: Lưu tóm tắt quyết định, thay đổi chính và việc còn dở vào Supermemory.

---

## 5. Subagents (Ủy thác việc cơ học)

Giữ ngữ cảnh của agent chính sạch sẽ bằng cách ủy thác các tác vụ cơ học/độc lập cho subagent (xem `.agents/subagents/README.md`):

- **`research`**: Khảo sát codebase rộng, đọc nhiều file log/tài liệu, tổng hợp context từ `vault/`.
- **`browser`**: Kiểm thử giao diện trực tiếp trên trình duyệt (DevTools, UI flows).
- **Custom Subagents (`define_subagent`)**: Có thể định nghĩa `test-runner`, `code-reviewer`, hoặc `feature-scaffolder` cho các tác vụ lặp lại.

---

## Verification Harness

```bash
npm run verify
```

Bao gồm: `npm run typecheck` && `npm run lint` && `npm run format:check` && `npm run test` && `npm run build`.
