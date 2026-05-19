---
status: planned
created: 2026-05-19
quick_id: 260519-vd0
slug: create-durable-upstream-fork-maintenance
---

# Quick Task: Durable Upstream Fork Maintenance

## Objective

Create persistent repo artifacts for recurring upstream maintenance so future syncs use a repeatable framework instead of ad-hoc merge reasoning.

## Checks Required

1. Verify existing fork strategy and dependency inventory.
2. Verify upstream identity, tag identity, merge base, and divergence.
3. Verify local/upstream overlap against fork-owned files.
4. Verify required local-first test files still exist.
5. Verify workspace hygiene and line-ending behavior.

## Owned Paths

- `.gitattributes`
- `docs/fork/FORK_MAINTENANCE.md`
- `docs/fork/FORK_DELTA_MANIFEST.json`
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md`
- `scripts/fork-sync/impact-report.mjs`
- `scripts/fork-sync/preflight.sh`
- `scripts/fork-sync/start-worktree.sh`
- `scripts/fork-sync/verify-local-first.sh`
- `package.json`
- `.planning/quick/260519-vd0-create-durable-upstream-fork-maintenance/*`

## Execution Plan

1. Normalize line-ending policy and local git config.
2. Add a machine-readable fork delta manifest.
3. Add sync preflight, impact report, worktree creation, and local-first verification scripts.
4. Add a durable maintenance doc describing cadence, checks, preservation rules, and verification escalation.
5. Link the existing merge strategy to the new framework.
6. Run dry checks for manifest parsing and script behavior.
