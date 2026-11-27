---
name: review
description: >-
  Code review workflow (/review). Use after /test passes to audit diffs against AGENTS.md
  boundaries, security, feature isolation, and no-placeholder rules.
---

# `/review` — Harness & Quality Review

Audit all changes against the project constitution (`AGENTS.md`).

## Checklist

1. **Spec alignment**: Every acceptance criterion in `vault/02-Specs/<feature>.md` is covered by tests and implementation.
2. **Feature isolation**: No deep imports into another feature's internal files; public API exported via `index.ts`.
3. **No-placeholder**: Zero `TODO`, `FIXME`, `console.log`, or `any` types introduced.
4. **Test quality**: Tests verify real behavior and edge cases without relaxed assertions.
5. Optionally delegate an independent diff audit to a `research` or custom `reviewer` subagent.
6. Proceed to `/ship` once clean.
