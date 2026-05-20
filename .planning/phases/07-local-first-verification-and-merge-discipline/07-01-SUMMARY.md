---
phase: 07-local-first-verification-and-merge-discipline
plan: 01
subsystem: testing
tags: [local-first, verification, searxng, neuledge, jina, onboarding]

requires:
  - phase: 02-searxng-first-search
    provides: SearXNG-first search provider behavior
  - phase: 03-local-search-and-read
    provides: SearXNG-backed search_and_read behavior
  - phase: 04-neuledge-documentation-context
    provides: Neuledge/Context7 backend selection
  - phase: 05-self-hosted-page-extraction
    provides: self-hosted Jina and direct page extraction
  - phase: 06-local-first-onboarding-and-provider-ux
    provides: local-first setup and provider UX surfaces
provides:
  - Focused local-first verification command
  - Requirement-to-test matrix for TEST-01 through TEST-05
  - Existing assertion ownership map for local-first merge verification
affects: [phase-07, upstream-merge-verification, local-first-tests]

tech-stack:
  added: []
  patterns: [explicit Node test file list, mocked provider boundary verification, dirty-worktree explicit staging]

key-files:
  created:
    - .planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md
    - .planning/phases/07-local-first-verification-and-merge-discipline/deferred-items.md
    - .planning/phases/07-local-first-verification-and-merge-discipline/07-01-SUMMARY.md
  modified: []

key-decisions:
  - "Reuse the existing focused deterministic local-first tests instead of editing source tests in Plan 07-01."
  - "Record pre-existing source-test secret-shaped fixture matches as deferred cleanup because Plan 07-01 owns the matrix only."

patterns-established:
  - "Focused local-first verification command uses an explicit Node test file list."
  - "Requirement rows map TEST IDs to exact source test files and passing test names."

requirements-completed: [TEST-01, TEST-02, TEST-03, TEST-04, TEST-05]

duration: 8min
completed: 2026-05-19
---

# Phase 07 Plan 01: Focused Local-First Verification Matrix Summary

**Focused local-first merge verification now has one explicit Node test command and TEST-01 through TEST-05 mapped to passing deterministic tests.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-05-19T21:02:38Z
- **Completed:** 2026-05-19T21:09:54Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Created `07-LOCAL-FIRST-TEST-MATRIX.md` with the exact focused Node command and TEST-01 through TEST-05 requirement rows.
- Ran the focused command successfully: `231` passing tests, `0` failures, TAP duration `88420.543906ms`.
- Added existing assertion ownership for provider resolution, SearXNG search/read, Neuledge docs, Jina/direct extraction, URL blocking, and local-first setup UX.
- Logged an out-of-scope deferred cleanup for pre-existing source-test secret-shaped fixture strings.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create the local-first focused test matrix** - `39d91b2d0` (docs)
2. **Task 2: Run focused verification and identify any gap tests** - `9f47e2a98` (docs)

**Plan metadata:** pending final docs commit

## Files Created/Modified

- `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md` - Requirement matrix, focused command, boundary matrix, no-live-service rule, staging instructions, source audit, and passing test ownership.
- `.planning/phases/07-local-first-verification-and-merge-discipline/deferred-items.md` - Out-of-scope note for pre-existing source-test secret-shaped fixture cleanup.
- `.planning/phases/07-local-first-verification-and-merge-discipline/07-01-SUMMARY.md` - Plan execution summary.

## Decisions Made

- Reused existing focused deterministic tests instead of editing source tests because the focused command passed and all TEST rows were grep-verifiable.
- Kept fork-delta inventory work out of this matrix; Plan 07-02 remains responsible for `docs/fork/UPSTREAM_MERGE_STRATEGY.md`.
- Deferred broad source-test fixture cleanup because the matched strings pre-existed this plan and source tests were not plan-owned.

## Deviations from Plan

None - plan-owned implementation executed as written.

## Issues Encountered

The focused command passed. The broad negative secret-shaped grep from Task 2 matched pre-existing source-test fixture strings such as hosted-provider authorization assertions and dummy LLM key placeholders. Those files were already dirty and not owned by Plan 07-01, so no source tests were edited. The matrix and deferred-items planning files pass the same negative scan.

## Deferred Issues

- Pre-existing source-test secret-shaped placeholders should be cleaned up or the future scan should be narrowed to modified files. Details are recorded in `deferred-items.md`.

## Known Stubs

None. The stub-pattern scan only matched explanatory references to test placeholders in the matrix, summary, and deferred-items note.

## User Setup Required

None - no external service configuration required.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --experimental-test-isolation=process --test ...` - PASS, `231` passing tests.
- `rg` checks for TEST-01 through TEST-05 matrix rows - PASS.
- `rg` checks for D-01 through D-15 source-audit rows - PASS.
- Matrix/deferred secret-pattern scan - PASS.
- Source boundary assertion grep - PASS.

## Next Phase Readiness

Ready for Plan 07-02 to update `docs/fork/UPSTREAM_MERGE_STRATEGY.md` with authoritative fork-delta inventory and upstream merge verification checklist details.

## Self-Check: PASSED

- Created files exist: matrix, deferred items, and summary.
- Task commits exist: `39d91b2d0`, `9f47e2a98`.
- Plan docs pass negative secret-pattern scan.

---
*Phase: 07-local-first-verification-and-merge-discipline*
*Completed: 2026-05-19*
