---
status: planned
created: 2026-05-20
quick_id: 260520-fl0
slug: make-future-upstream-fork-sync-request-t
---

# Quick Task: Future Fork Sync Request Triggers

## Objective

Make future fork sync requests unambiguous so plain-English requests route to the saved upstream maintenance framework.

## Owned Paths

- `AGENTS.md`
- `.codex/skills/fork-sync/SKILL.md`
- `.planning/PROJECT.md`
- `.planning/STATE.md`
- `docs/fork/FORK_MAINTENANCE.md`
- `docs/fork/LOCAL_FIRST_POLICY.md`
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md`
- `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md`
- `.planning/quick/260520-fl0-make-future-upstream-fork-sync-request-t/*`

## Plan

1. Add a startup-visible trigger contract to `AGENTS.md`.
2. Add the same plain-English trigger rules to the maintenance framework.
3. Add a repo-local skill so future sessions can trigger the fork sync workflow from plain English.
4. Remove stale "checkout is intentionally dirty" assumptions from durable current docs.
5. Validate the edited Markdown and git status.
