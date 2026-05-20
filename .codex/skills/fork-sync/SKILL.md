---
name: fork-sync
description: Use when the user asks to update this fork, sync upstream, catch up with upstream/main, bring in upstream changes, keep the repo up to date, check how far behind the fork is, or run fork sync/preflight/status. This routes plain-English requests to the saved fork maintenance framework instead of ad hoc merge planning.
---

# Fork Sync

## Meaning

Plain English such as "update the fork", "sync upstream", "catch us up", "bring in upstream/main", or "keep the repo up to date" means: use the saved fork maintenance framework.

Status-only language such as "check fork sync status", "how far behind are we", "what would change", or "preflight only" means: run preflight and impact reporting only.

## Required Context

Read these before acting:

- `docs/fork/FORK_MAINTENANCE.md`
- `docs/fork/FORK_DELTA_MANIFEST.json`
- `AGENTS.md`

## Default Full Sync

Unless the user explicitly asks for status-only or no merge:

1. Start through the required GSD workflow for repo edits.
2. Run `npm run fork:preflight -- upstream/main`.
3. Run `npm run fork:impact -- upstream/main`.
4. Create a sync worktree with `npm run fork:start-worktree -- sync/upstream-YYYYMMDD upstream/main`.
5. Merge `upstream/main` inside that worktree.
6. Preserve every delta in `docs/fork/FORK_DELTA_MANIFEST.json`.
7. Run `npm run fork:verify-local-first`.
8. Commit the verified sync result.

## Rules

- Do not redesign the sync process from scratch.
- Do not assume the checkout is dirty. Check `git status`; report only real semantic changes.
- Preserve `.planning/**`, `docs/fork/**`, `AGENTS.md`, SearXNG, Neuledge, self-hosted page extraction, and local-first onboarding/provider UX unless a plan explicitly changes them.
- Use status-only mode when requested; do not merge in that mode.
