# Checkpoint: 2026-12-02 — Tối ưu UI trang Kho Giải pháp & Học liệu

## 1. Đã hoàn thành

- Tạo đặc tả [toi-uu-ui-hoc-lieu.md](../02-Specs/toi-uu-ui-hoc-lieu.md).
- Tối ưu [SolutionsView.tsx](../../src/features/solutions/components/SolutionsView.tsx) & [index.css](../../src/styles/index.css):
  - Thu gọn phần đầu trang thành tiêu đề gọn kèm badge `Đã xem X/Y` không xuống dòng (`.solutions-viewed-badge`) và thanh ngữ cảnh Bước 1 1–2 dòng (`.solutions-context-bar`), bỏ danh sách 5 badge tĩnh lặp lại.
  - Đổi thanh lọc nhóm sang dải cuộn ngang 1 hàng trên mobile (`.solutions-filter-bar`, kèm số lượng từng nhóm).
  - Thiết kế lại thẻ học liệu dạng gọn (`.solution-card`): thumbnail vuông `3.6rem` cạnh tiêu đề, thông số trên 1 dòng, tóm tắt 2 dòng, nút hành động gọn.
  - Giới hạn hiển thị ban đầu tối đa 5 thẻ khi có > 5 học liệu (`Xem thêm N học liệu` / `Thu gọn bớt`).
- Bổ sung test TDD trong [SolutionsView.test.tsx](../../src/features/solutions/components/SolutionsView.test.tsx).

## 2. Kết quả Verification

- `npm run typecheck`: PASS (`exit 0`)
- `npm run lint`: PASS (`exit 0`)
- Prettier (`SolutionsView.tsx`, `SolutionsView.test.tsx`, `index.css`, `toi-uu-ui-hoc-lieu.md`): PASS (`exit 0`)
- `npx vitest run src/features/solutions/components/SolutionsView.test.tsx src/App.test.tsx`: **2/2 file PASS (24/24 tests)**
- `npm run build` (`tsc -b && vite build`): PASS (`exit 0`)
