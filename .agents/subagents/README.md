# Subagents Delegation Protocol

Mục tiêu: **Ủy thác việc cơ học cho subagent để giữ agent chính sạch ngữ cảnh.**

## Built-in Subagents (dùng qua `invoke_subagent`)

- **`research`**: Khảo sát codebase rộng, tìm call-sites, đọc tài liệu trong `vault/` khi cần nhiều bước tìm kiếm.
- **`browser`**: Kiểm thử giao diện trực tiếp trên Chrome DevTools (click, form, visual check, console errors).

## Custom Subagents (khai báo bằng `define_subagent` khi bắt đầu phiên làm việc)

| Tên                  | Vai trò                                    | Quyền công cụ            | Khi nào dùng                                               |
| :------------------- | :----------------------------------------- | :----------------------- | :--------------------------------------------------------- |
| `feature-scaffolder` | Tạo khung thư mục feature slice & test mẫu | `EnableWriteTools: true` | Khi khởi tạo nhanh boilerplate cho feature mới             |
| `test-runner`        | Chạy `npm run verify` và tóm tắt lỗi       | `EnableWriteTools: true` | Khi cần chạy test/lint/build tách biệt khỏi ngữ cảnh chính |
| `code-reviewer`      | Đọc diff và kiểm tra theo `AGENTS.md`      | Read-only (mặc định)     | Trong pha `/review` để phản biện độc lập                   |

## Nguyên tắc ủy thác

1. Agent chính chỉ giữ **Spec, Plan, Quyết định kiến trúc và Tóm tắt kết quả**.
2. Mọi thao tác đọc hàng loạt file, chạy log dài, hoặc kiểm thử UI lặp đi lặp lại đều đẩy sang subagent.
