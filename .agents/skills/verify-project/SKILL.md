---
name: verify-project
description: >-
  Use this skill to validate code quality, types, formatting, tests, and production build
  before completing any task in this repository.
---

# Verify Project Harness

Run the repository's verification pipeline to ensure zero regressions:

## Steps

1. Run the unified verification script:
   ```bash
   npm run verify
   ```
2. If any step fails:
   - **Typecheck**: Fix TypeScript errors reported by `tsc --noEmit`.
   - **Lint**: Run `npm run lint:fix` or resolve ESLint rules manually.
   - **Format**: Run `npm run format` to apply Prettier formatting.
   - **Test**: Inspect failing Vitest specs with `npm run test`.
   - **Build**: Resolve Vite bundling errors reported by `npm run build`.
3. Re-run `npm run verify` until all checks exit with code 0.
