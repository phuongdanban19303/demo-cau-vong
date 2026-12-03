# Plan: Header Cùng Con

- **Ngày lập**: 2026-12-03
- **Spec**: [Header Cùng Con](../02-Specs/header-cung-con.md)

1. Cập nhật test luồng phụ huynh để kiểm tra tên mới và nút hồ sơ, rồi chạy test xác nhận thất bại trước khi sửa giao diện.
2. Cập nhật `ParentMobileShell.tsx` và các quy tắc header trong `src/styles/index.css`.
3. Chạy `npm run verify`. Dùng subagent `browser` kiểm tra hai trạng thái hồ sơ trên điện thoại và desktop.
