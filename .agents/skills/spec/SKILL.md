---
name: spec
description: >-
  Spec-first workflow (/spec). Use before implementing any new feature or change
  to clarify requirements, define acceptance criteria, and write a spec in vault/02-Specs/.
---

# `/spec` — Spec-First Workflow

Never write feature code before an approved specification exists.

## Steps

1. Query **Supermemory MCP** (if connected) and check `vault/00-Index.md` for existing context or related ADRs.
2. Clarify any ambiguous requirements, edge cases, or UI/UX expectations with the user.
3. Create `vault/02-Specs/<feature-slug>.md` using [Template Spec](../../../vault/02-Specs/_Template-Spec.md).
4. Define clear **Acceptance Criteria (Given / When / Then)** that directly map to TDD test cases.
5. Present the spec summary to the user for approval before moving to `/plan`.
