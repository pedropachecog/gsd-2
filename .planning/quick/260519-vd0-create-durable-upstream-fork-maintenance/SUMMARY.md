---
status: complete
completed: 2026-05-19
quick_id: 260519-vd0
slug: create-durable-upstream-fork-maintenance
---

# Summary: Durable Upstream Fork Maintenance

Created a recurring upstream maintenance framework for the local-first fork.

## Completed

- Added `.gitattributes` to enforce LF line endings and prevent broad CRLF churn.
- Set local git config to `core.autocrlf=false` and `core.eol=lf`.
- Normalized the current line-ending/index noise; only README line-ending normalization remained as a real staged content delta.
- Added `docs/fork/FORK_MAINTENANCE.md` as the durable operating model.
- Added `docs/fork/FORK_DELTA_MANIFEST.json` as the machine-readable fork delta manifest.
- Added fork sync scripts:
  - `scripts/fork-sync/preflight.sh`
  - `scripts/fork-sync/impact-report.mjs`
  - `scripts/fork-sync/start-worktree.sh`
  - `scripts/fork-sync/verify-local-first.sh`
- Added npm command aliases:
  - `npm run fork:preflight`
  - `npm run fork:impact`
  - `npm run fork:start-worktree`
  - `npm run fork:verify-local-first`
- Updated `docs/fork/UPSTREAM_MERGE_STRATEGY.md` to point at the new framework and local automation.

## Five Checks

1. Existing fork strategy and dependency inventory were checked against `docs/fork/UPSTREAM_MERGE_STRATEGY.md` and `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`.
2. Upstream identity was checked with `git fetch upstream --prune`, `git ls-remote`, and `git rev-parse upstream/main`.
3. Divergence was checked with `git merge-base` and `git rev-list --count` in both directions.
4. Fork-owned file overlap was checked with `scripts/fork-sync/impact-report.mjs`.
5. Verification surface was checked with `scripts/fork-sync/verify-local-first.sh --dry-run`.

## Validation

- `node -e` JSON parse check passed for `package.json` and `docs/fork/FORK_DELTA_MANIFEST.json`.
- `bash -n` passed for all shell scripts.
- `node --check` passed for `scripts/fork-sync/impact-report.mjs`.
- `npm run fork:impact -- upstream/main` produced an impact report.
- `npm run fork:verify-local-first -- --dry-run` printed the focused local-first test command.
- `npm run fork:verify-local-first` passed: 231 tests, 0 failures.
- `bash scripts/fork-sync/preflight.sh upstream/main` passed whitespace checks and produced the current impact report.
- `git diff --check` and `git diff --cached --check` passed.

## Current Upstream Snapshot

- `upstream/main`: `a4a5167b5b13fd9f8a9c93246859963a7b121b50`
- `v3.0.0`: `a1f28659974a334a4d6a1f20403f06751c1e2585`
- Merge base: `64c092620aa627dafbc3a2b643e83f4fcd1387af`
- Upstream commits ahead of base: 4633
- Fork commits ahead of upstream: 185
- Direct changed-file overlap reported by impact script: 43
