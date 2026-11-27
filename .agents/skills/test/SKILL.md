---
name: test
description: >-
  Verification workflow (/test). Use after building or editing code to run the full
  verification harness (typecheck, lint, format, unit tests, and production build).
---

# `/test` — Verification Harness

Ensure all automated quality gates pass before review or shipping.

## Steps

1. Run the unified verification command:
   ```bash
   npm run verify
   ```
2. If any gate fails (`typecheck`, `lint`, `format:check`, `test`, or `build`), fix all reported issues and re-run `npm run verify`.
3. For UI/interactive flows, delegate live browser verification to the `browser` subagent if a dev server is running.
4. Proceed to `/review`.
