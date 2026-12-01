# Plan: <Tên kế hoạch>

- **Trạng thái**: Draft (Chờ duyệt trước khi `/build`) | Implemented
- **Ngày lập**: YYYY-MM-DD
- **Spec liên quan**: [ten-spec.md](../02-Specs/ten-spec.md)
- **Tuân thủ**: `AGENTS.md` (TDD Red → Green → Refactor, Feature Isolation, No-Placeholder, Checkpoint)

---

## 1. Mục tiêu thay đổi

Mô tả ngắn gọn phạm vi kỹ thuật cần triển khai từ Spec đã duyệt.

## 2. Danh sách File dự kiến thay đổi

| File               | Mục đích |
| :----------------- | :------- |
| `src/features/...` | ...      |

## 3. Thứ tự TDD (Red → Green → Refactor)

1. **Pha Red**: Viết/cập nhật test `*.test.ts(x)` và chạy `npm run test` xác nhận fail đúng chỗ.
2. **Pha Green**: Viết code tối thiểu để pass tests.
3. **Pha Refactor & `/test`**: Chạy `npm run format && npm run verify`.

## 4. Phân công Subagent (nếu cần)

- `research` / `browser` / custom subagent.
