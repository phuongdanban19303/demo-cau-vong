---
name: plan
description: >-
  Planning workflow (/plan). Use after a spec is approved to break work into atomic
  TDD steps, identify target files, and decide which mechanical tasks to delegate to subagents.
---

# `/plan` — Implementation Planning

Translate an approved spec into an actionable, verifiable execution plan.

## Steps

1. Read the approved spec in `vault/02-Specs/<feature-slug>.md`.
2. Delegate broad codebase exploration to the `research` subagent if needed to keep the main context clean.
3. Write the implementation plan to `vault/05-Plans/<plan-slug>.md` using `vault/05-Plans/_Template-Plan.md`:
   - List exact files to create/modify under `src/features/<feature>/`, `src/components/ui/`, or shared layers.
   - Define the **TDD sequence**: which `*.test.ts` / `*.test.tsx` files are written first, and what assertions prove each acceptance criterion.
   - Identify mechanical subtasks to delegate to subagents (e.g., `research`, `browser`, or custom `test-runner` / `scaffolder`).
4. Run `npm run verify`, record the `/plan` checkpoint in `vault/04-Checkpoints/`, and get user approval before moving to `/build`.
