---
name: create-feature
description: >-
  Use this skill when creating a new feature slice in src/features/.
  Enforces the project's feature-based folder structure, barrel exports, and co-located tests.
---

# Create Feature Slice

Follow these steps whenever adding a new domain feature under `src/features/<feature-name>/`:

## Steps

1. Create the feature directory structure:
   ```text
   src/features/<feature-name>/
   ├── components/
   ├── hooks/
   ├── services/
   ├── types/
   └── index.ts
   ```
2. Implement components, hooks, and types inside the feature folder using `@/` for shared imports (`@/components/ui`, `@/services/apiClient`, etc.).
3. Re-export only the public API of the feature from `src/features/<feature-name>/index.ts`.
4. Add at least one unit/component test (`*.test.tsx` or `*.test.ts`) inside the feature folder.
5. Run `npm run verify` to confirm typecheck, lint, format, tests, and build all pass.
