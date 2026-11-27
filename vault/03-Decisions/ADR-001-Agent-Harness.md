# ADR-001: Agent Harness 5 Thành Phần

- **Trạng thái**: Accepted
- **Ngày**: 2026-11-27

## Bối cảnh

Model LLM đơn lẻ không tự đảm bảo chất lượng xuyên suốt dự án. Cần một **Agent Harness** quanh Antigravity để kiểm soát chất lượng, ngữ cảnh và trí nhớ dài hạn.

## Quyết định

Áp dụng kiến trúc 5 thành phần:

1. **Rules (`AGENTS.md`)**: Spec-first, TDD, No-placeholder, Checkpoint.
2. **Context (`vault/` + `src/`)**: Obsidian vault lưu tri thức và mã nguồn feature-based.
3. **Skills (`.agents/skills/`)**: 6 quy trình chuẩn `/spec`, `/plan`, `/build`, `/test`, `/review`, `/ship`.
4. **Memory (Supermemory MCP)**: Lưu và truy xuất ngữ cảnh xuyên phiên.
5. **Subagents**: Ủy thác tác vụ cơ học cho `research`, `browser`, và custom subagents để giữ agent chính sạch ngữ cảnh.

## Hệ quả

- Mọi tính năng mới đều có dấu vết rõ ràng từ Spec → Plan → Test → Code → Checkpoint.
- Dễ đo lường và tinh chỉnh từng mắt xích (skill, rule, hoặc subagent) khi phát sinh lỗi lặp lại.
