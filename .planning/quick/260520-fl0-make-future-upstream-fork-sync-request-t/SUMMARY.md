---
status: complete
completed: 2026-05-20
quick_id: 260520-fl0
slug: make-future-upstream-fork-sync-request-t
---

# Summary: Future Fork Sync Request Triggers

Made the future instruction explicit: plain-English requests like "update the fork" and "sync upstream" mean to use the saved fork maintenance framework.

## Completed

- Added `AGENTS.md` trigger rules that future sessions should see at startup.
- Added `.codex/skills/fork-sync/SKILL.md` as a repo-local trigger and workflow skill.
- Added matching trigger rules to `docs/fork/FORK_MAINTENANCE.md`.
- Replaced stale "intentionally dirty checkout" wording in `.planning/PROJECT.md`.
- Replaced stale dirty-checkout reminders in `.planning/STATE.md`.
- Updated current fork docs that still implied the checkout is dirty by default.

## Validation

- Markdown edits are documentation-only.
- `git diff --check` passed.
- Search for current stale dirty-checkout trigger phrases now only finds the explicit "do not infer dirty state" warning and archived historical notes.
- `git status --short --branch` was checked after edits.
