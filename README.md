# App Cau Vong Demo — Front-End & Agent Harness

Dự án **ReactJS + TypeScript + Vite** (feature-based) được lắp sẵn **Agent Harness 5 thành phần** quanh Antigravity:

> **Agent Harness = Model + Context + Skills + Memory + Boundaries**

## 5 Thành phần của Harness

1. **Rules (`AGENTS.md`)** — Hiến pháp dự án: **Spec-first**, **TDD**, **No-placeholder**, **Checkpoint**.
2. **Context (`vault/` + `src/`)** — Obsidian vault tại `vault/` (MOC, Specs, ADRs, Checkpoints) + mã nguồn feature-based tại `src/`.
3. **Skills (`.agents/skills/`)** — 6 quy trình tái dùng chuẩn: `/spec`, `/plan`, `/build`, `/test`, `/review`, `/ship` (cùng `create-feature`, `verify-project`).
4. **Memory (`.agents/mcp/`)** — Mẫu cấu hình **Supermemory MCP** & **Obsidian MCP** để nhớ xuyên phiên.
5. **Subagents (`.agents/subagents/`)** — Giao thức ủy thác việc cơ học (`research`, `browser`, `test-runner`, `code-reviewer`) giữ agent chính sạch ngữ cảnh.

## Bắt đầu nhanh

```bash
npm install
npm run verify
npm run dev
```

## Cấu trúc thư mục

```text
├── .agents/
│   ├── mcp/                  # Cấu hình mẫu Supermemory & Obsidian MCP
│   ├── skills/               # /spec, /plan, /build, /test, /review, /ship
│   └── subagents/            # Quy chuẩn ủy thác subagent
├── .vscode/                  # Cấu hình IDE (ESLint, Prettier, TS SDK)
├── vault/                    # Obsidian Vault (Context & Knowledge Base)
│   ├── 00-Index.md
│   ├── 01-Architecture/
│   ├── 02-Specs/
│   ├── 03-Decisions/
│   ├── 04-Checkpoints/
│   └── 05-Plans/
├── src/                      # Mã nguồn ReactJS + TypeScript
├── AGENTS.md                 # Hiến pháp dự án
└── package.json
```
