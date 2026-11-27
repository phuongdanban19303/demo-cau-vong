---
name: build
description: >-
  TDD build workflow (/build). Use when implementing a planned feature slice
  following Red-Green-Refactor, strict TypeScript, feature isolation, and no-placeholder rules.
---

# `/build` — TDD Implementation

Implement the planned feature slice strictly following `AGENTS.md` rules.

## Steps

1. **Red**: Write co-located tests (`*.test.tsx` / `*.test.ts`) for the feature's acceptance criteria and run `npm run test` to confirm they fail for the expected reason.
2. **Green**: Implement the minimal clean code in `src/features/<feature>/` (using `@/` imports and exposing public API only via `index.ts`) until tests pass.
3. **Refactor**: Clean up duplication, verify strict TypeScript types (no `any`), and ensure **zero placeholders** (no `TODO`, `FIXME`, `console.log`, or stub functions).
4. Proceed to `/test` for full verification.
