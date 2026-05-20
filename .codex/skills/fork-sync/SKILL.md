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
9. Push the sync branch to `origin`.
10. Open a PR to the fork integration branch, normally `main`.
11. Merge the PR after it is mergeable and the required verification has passed or been reviewed.
12. Push any upstream release tag that matches the synced package version, for example `v3.0.0`, to `origin` if the fork does not already have it.
13. Fetch `origin`, switch this shared workspace to the updated integration branch, and verify local install inputs come from that branch.

## Completion Gate

A full sync is not complete when the local merge commit exists. It is not complete when only the sync branch is pushed. It is not complete while the PR is draft or open.

Before reporting done, verify all of these:

- `npm run fork:verify-remote-install -- upstream/main origin/main` passes.
- `gh pr view <number> --json state,mergedAt,mergeCommit` reports `state` as `MERGED`.
- `git fetch origin main --tags` succeeds.
- `git merge-base --is-ancestor upstream/main origin/main` exits `0`.
- `git rev-list --left-right --count origin/main...upstream/main` ends with `0`, meaning no upstream-only commits remain.
- `git show origin/main:package.json` reports the expected synced package version.
- If upstream has a matching release tag, `git ls-remote --tags origin vX.Y.Z` returns that tag.
- The shared checkout in `/d/Pedro/Repos/exper/gsd-2` is on `main`, at `origin/main`, and `npm pkg get version` reports the synced version.

## Rules

- Do not redesign the sync process from scratch.
- Do not assume the checkout is dirty. Check `git status`; report only real semantic changes.
- Preserve `.planning/**`, `docs/fork/**`, `AGENTS.md`, SearXNG, Neuledge, self-hosted page extraction, and local-first onboarding/provider UX unless a plan explicitly changes them.
- Use status-only mode when requested; do not merge in that mode.
- The fork integration branch is the install surface. For this fork, "update the fork" means `origin/main` must be updated through the PR path unless the user explicitly asks for PR-only or status-only.
- Do not leave the user on a stale feature branch after a completed sync. The Windows host and this agent share the same workspace, so the final local checkout state matters.
- Use `gh auth setup-git` before pushing if HTTPS Git credentials are unavailable in the shell.
