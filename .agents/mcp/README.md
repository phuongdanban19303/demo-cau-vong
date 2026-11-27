# Memory & Context MCP Setup

Antigravity đọc cấu hình MCP toàn cục tại:

- Windows: `%USERPROFILE%\.gemini\config\mcp_config.json` (tức `~/.gemini/config/mcp_config.json`)

## Cách kích hoạt Supermemory & Obsidian MCP

1. Sao chép các server trong [mcp_config.example.json](./mcp_config.example.json) vào `~/.gemini/config/mcp_config.json`.
2. Khởi động lại hoặc kiểm tra kết nối trong Antigravity tại **Additional Options (...) > MCP Servers**.
3. Với `supermemory`, xác thực tài khoản khi được nhắc để bật nhớ xuyên phiên.
4. Với `obsidian`, đường dẫn trỏ thẳng vào thư mục `vault/` của dự án (hoặc trỏ tới Obsidian vault chính của bạn).
