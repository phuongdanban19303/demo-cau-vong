---
name: ship
description: >-
  Release and checkpoint workflow (/ship). Use after /review passes to record a checkpoint
  in vault/04-Checkpoints/, persist key learnings to Supermemory MCP, and prepare final delivery.
---

# `/ship` — Checkpoint & Memory Sync

Close the loop by persisting context and memory for future sessions.

## Steps

1. Confirm `npm run verify` passed after the final edit.
2. Create a checkpoint note in `vault/04-Checkpoints/YYYY-MM-DD-<slug>.md` using [Template Checkpoint](../../../vault/04-Checkpoints/_Template-Checkpoint.md).
3. Update the spec status in `vault/02-Specs/<feature>.md` to `Implemented`.
4. Save key architectural decisions, pitfalls solved, and current state to **Supermemory MCP** (if connected).
5. Summarize exact changed files and verified command results for the user.
