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
3. List exact files to create/modify under `src/features/<feature>/`, `src/components/ui/`, or shared layers.
4. Define the **TDD sequence**: which `*.test.ts` / `*.test.tsx` files are written first, and what assertions prove each acceptance criterion.
5. Identify mechanical subtasks to delegate to subagents (e.g., `research`, `browser`, or custom `test-runner` / `scaffolder`).
6. Update `update_steps` with the finalized plan and proceed to `/build`.
