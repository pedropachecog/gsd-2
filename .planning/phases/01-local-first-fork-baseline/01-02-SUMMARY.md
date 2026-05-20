---
phase: 01-local-first-fork-baseline
plan: 02
subsystem: documentation
tags: [local-first, upstream-merge, fork-delta, archive, planning]

requires:
  - phase: 01-local-first-fork-baseline
    provides: Local-first fork policy and cloud dependency inventory from plan 01-01
provides:
  - Upstream merge strategy with local-first checklist and fork-delta inventory
  - Invalid generated-roadmap archive audit outside active planning paths
  - Targeted Phase 1 roadmap and state links to authoritative fork docs
affects: [phase-02-search, phase-03-search-and-read, phase-04-docs-context, phase-05-page-extraction, phase-06-onboarding, phase-07-verification]

tech-stack:
  added: []
  patterns:
    - Merge checklist documentation
    - Fork-delta inventory table
    - Archive quarantine outside .planning
    - Active planning links without duplicated inventory/archive content

key-files:
  created:
    - docs/fork/UPSTREAM_MERGE_STRATEGY.md
    - docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md
  modified:
    - .planning/ROADMAP.md
    - .planning/STATE.md

key-decisions:
  - "Use docs/fork/UPSTREAM_MERGE_STRATEGY.md as the authoritative local-first merge discipline and fork-delta inventory."
  - "Keep the invalid generated-roadmap audit outside .planning so active GSD scans use only current local-first planning."
  - "Limit active roadmap/state updates to concise links and current execution status instead of duplicating archive or inventory content."

patterns-established:
  - "Future local-first code phases must answer the merge checklist before completion."
  - "Fork deltas should identify upstream touchpoints, isolation rationale, required tests, and owner phase."
  - "Invalid planning history belongs under docs/fork/archive, not active .planning scan paths."

requirements-completed: [FORK-01, FORK-02, FORK-03]

duration: 5min
completed: 2026-05-12
---

# Phase 01 Plan 02: Upstream Merge Strategy And Invalid Roadmap Archive Summary

**Local-first merge discipline with fork-delta ownership and a quarantined audit of the invalid generated roadmap**

## Performance

- **Duration:** 5 min
- **Started:** 2026-05-12T22:09:07Z
- **Completed:** 2026-05-12T22:14:18Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Created `docs/fork/UPSTREAM_MERGE_STRATEGY.md` with the required local-first checklist, fork-delta inventory, vendored package boundary, dirty-worktree discipline, per-phase update rule, merge verification commands, and deferred automation boundary.
- Created `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` with git-history evidence from commit `21cbb2643`, old roadmap and requirement references, a current-roadmap comparison table, and an active planning pollution check.
- Updated `.planning/ROADMAP.md` and `.planning/STATE.md` with targeted Phase 1 authoritative-doc links and current baseline-doc execution state without copying inventory rows or archive content.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write upstream merge strategy and fork-delta inventory** - `bc8b883ea` (docs)
2. **Task 2: Write invalid generated-roadmap archive audit** - `e8f090849` (docs)
3. **Task 3: Add targeted roadmap and state links** - `93dab4f5f` (docs)

## Files Created/Modified

- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Upstream merge strategy, local-first checklist, fork-delta inventory, and dirty-worktree rules.
- `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` - Quarantined audit for the invalid generated May 2026 roadmap.
- `.planning/ROADMAP.md` - Exact Phase 1 plan filename links plus one authoritative-docs line.
- `.planning/STATE.md` - Phase 1 baseline docs focus, pending todo, and merge-strategy decision note.

## Decisions Made

- Formal automated merge-gate enforcement remains deferred; Phase 1 establishes checklist and documentation discipline only.
- No invalid old `.planning/phases` artifacts were moved because the filesystem and commit `21cbb2643` checks found none.
- Active `.planning` files link to authoritative fork docs and do not duplicate full inventory rows or archived invalid roadmap content.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None. Stub scan matched the word "placeholder" in `docs/fork/UPSTREAM_MERGE_STRATEGY.md` where the document explains that later phases should replace a generic test command pattern with exact focused tests. This is intentional documentation, not an unwired stub.

## Auth Gates

None.

## Threat Flags

None. This plan added documentation and targeted planning links only. It did not introduce new runtime endpoints, auth paths, file access patterns, or schema changes.

## Issues Encountered

- The worktree contains extensive unrelated dirty files. Only plan-owned paths were staged and committed.
- `.planning/STATE.md` was already dirty at execution start, but it is owned by this plan and was updated only for the requested Phase 1 baseline docs state text.

## Verification

- Task 1 acceptance check passed for merge strategy headings, required checklist labels, fork-delta inventory header and rows, central inventory link, deferred automation wording, and negative token/webhook patterns.
- Task 2 acceptance check passed for archive heading, old phase names, old requirement IDs, absence note for commit `21cbb2643`, comparison table header, active planning reference, and negative token/webhook patterns.
- Task 3 acceptance check passed for exact Phase 1 plan filename links, authoritative-docs line, Phase 1 baseline docs state text, merge strategy link, and absence of copied inventory table headers.
- Plan-level verification passed across new docs and owned planning files.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 2 can use the merge checklist and fork-delta inventory when updating SearXNG-first search behavior. Later phases should update `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` or this strategy document whenever provider boundaries, upstream touchpoints, or required tests change.

## Self-Check: PASSED

- Found all created/modified plan files.
- Found task commits `bc8b883ea`, `e8f090849`, and `93dab4f5f`.
- Plan-level verification passed after summary creation.

---
*Phase: 01-local-first-fork-baseline*
*Completed: 2026-05-12*
