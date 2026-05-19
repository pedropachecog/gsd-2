---
phase: 07-local-first-verification-and-merge-discipline
plan: 02
subsystem: documentation
tags: [local-first, upstream-merge, fork-delta, verification, searxng, neuledge, jina]

requires:
  - phase: 07-local-first-verification-and-merge-discipline
    provides: Focused local-first test matrix from Plan 07-01
  - phase: 02-searxng-first-search
    provides: SearXNG-first search provider behavior
  - phase: 03-local-search-and-read
    provides: SearXNG-backed search_and_read behavior
  - phase: 04-neuledge-documentation-context
    provides: Neuledge/Context7 backend boundaries
  - phase: 05-self-hosted-page-extraction
    provides: self-hosted Jina, direct extraction, and URL guard behavior
  - phase: 06-local-first-onboarding-and-provider-ux
    provides: local-first setup and provider UX surfaces
provides:
  - Authoritative fork-delta inventory with owned files, upstream touchpoints, focused tests, owner phases, and merge notes
  - Exact default local-first focused merge verification command
  - Feature verification matrix and escalation checks by touched surface
  - Dirty-worktree staging and documentation security boundaries
affects: [phase-07, upstream-merge-discipline, local-first-verification, fork-docs]

tech-stack:
  added: []
  patterns: [authoritative fork-delta table, explicit Node test file list, escalation checks by touched surface, explicit path staging]

key-files:
  created:
    - .planning/phases/07-local-first-verification-and-merge-discipline/07-02-SUMMARY.md
  modified:
    - docs/fork/UPSTREAM_MERGE_STRATEGY.md

key-decisions:
  - "Keep docs/fork/UPSTREAM_MERGE_STRATEGY.md as the single authoritative fork-delta inventory."
  - "Keep docs/fork/CLOUD_DEPENDENCY_INVENTORY.md unmodified because no stale classification or ownership drift was found."
  - "Use the Plan 07-01 focused Node command as the default post-merge local-first check; live-provider commands remain credentialed escalation only."
  - "Preserve dirty-worktree discipline by staging only explicit phase-owned paths and checking git diff --cached --name-only before commits."

patterns-established:
  - "Fork-delta rows map behavior to owned files, upstream touchpoints, required tests, owner phase, and merge notes."
  - "Post-merge checks start with git status and docs sanity greps before the focused local-first command."

requirements-completed: [TEST-01, TEST-02, TEST-03, TEST-04, TEST-05]

duration: 5min
completed: 2026-05-19
---

# Phase 07 Plan 02: Fork-Delta Inventory And Merge Checklist Summary

**Authoritative local-first fork-delta inventory now maps every protected feature to exact files, focused tests, and post-merge verification commands.**

## Performance

- **Duration:** 5 min
- **Started:** 2026-05-19T21:14:39Z
- **Completed:** 2026-05-19T21:20:00Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- Expanded `docs/fork/UPSTREAM_MERGE_STRATEGY.md` fork-delta rows for SearXNG search, local search-and-read, Neuledge docs, self-hosted page extraction, local-first onboarding/provider UX, and fork baseline docs.
- Replaced the placeholder search test pattern with the exact focused Node command from `07-LOCAL-FIRST-TEST-MATRIX.md`.
- Added a feature verification matrix, escalation checks from `package.json`, live-provider escalation language, and explicit dirty-worktree staging instructions.
- Added security and inventory boundaries documenting no-live default checks, private/internal URL fallback coverage, and `CLOUD_DEPENDENCY_INVENTORY.md` as classification-only for this plan.

## Task Commits

Each task was committed atomically:

1. **Task 1: Update fork-delta inventory rows with file and test ownership** - `672b5ff43` (docs)
2. **Task 2: Replace placeholder merge checks with exact focused and escalation commands** - `6df45d745` (docs)
3. **Task 3: Verify docs security and inventory ownership boundaries** - `7456b7c36` (docs)

**Plan metadata:** pending final docs commit

## Files Created/Modified

- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Authoritative fork-delta inventory, focused command, feature matrix, escalation checks, security boundaries, and explicit staging discipline.
- `.planning/phases/07-local-first-verification-and-merge-discipline/07-02-SUMMARY.md` - Plan execution summary.

## Decisions Made

- Kept `docs/fork/UPSTREAM_MERGE_STRATEGY.md` as the only authoritative fork-delta inventory.
- Left `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` unmodified because review found no stale classification, provider behavior, risk, runtime, or ownership row.
- Cited Plan 07-01's focused command result instead of rerunning it; the same phase already recorded `231` passing tests and `0` failures.
- Listed `npm run test:live` and `npm run test:live-regression` as credentialed live-provider escalation only, not default post-merge checks.

## Deviations from Plan

None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed.
**Impact on plan:** No scope changes.

## Issues Encountered

None. The worktree remains intentionally dirty outside plan-owned paths, and only explicit plan-owned files were staged.

## Known Stubs

None. Stub-pattern scan only matched summary references to the removed placeholder merge-check command, not an active stub.

## Threat Flags

None. The plan changed documentation only and introduced no new network endpoint, auth path, file access pattern, schema change, or runtime trust boundary.

## User Setup Required

None - no external service configuration required.

## Verification

- `rg -n "SearXNG-first search provider policy|Local search-and-read composition|Neuledge docs context backend|Self-hosted page extraction|Local-first onboarding and provider UX|Fork baseline documentation|src/tests/provider\\.test\\.ts|src/tests/llm-context-searxng\\.test\\.ts|src/tests/docs-backend-provider\\.test\\.ts|src/tests/fetch-page-provider\\.test\\.ts|src/tests/web-onboarding-contract\\.test\\.ts|custom-openai" docs/fork/UPSTREAM_MERGE_STRATEGY.md` - PASS.
- Task 1 acceptance greps for runtime rows and required focused tests - PASS.
- `rg -n "## Feature Verification Matrix|## Escalation Checks|node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs|git status --short|git diff --cached --name-only|npm run test:unit|npm run test$|npm run typecheck:extensions|npm run build|npm run test:secret-scan|npm run secret-scan|test:live-regression" docs/fork/UPSTREAM_MERGE_STRATEGY.md` - PASS.
- Negative placeholder command check for `npm test -- --test-name-pattern search`, `placeholder pattern`, and `placeholder command` - PASS.
- Task 2 acceptance greps for feature-specific file references and dirty-worktree staging language - PASS.
- Negative secret-shaped docs grep over `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - PASS.
- `rg -n "docs/fork/CLOUD_DEPENDENCY_INVENTORY\\.md.*classification|classification.*docs/fork/CLOUD_DEPENDENCY_INVENTORY\\.md" docs/fork/UPSTREAM_MERGE_STRATEGY.md` - PASS.
- `git diff -- docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - PASS, empty.
- Key-link checks for `07-LOCAL-FIRST-TEST-MATRIX.md`, `src/tests/provider.test.ts`, `src/tests/docs-backend-provider.test.ts`, and `src/tests/fetch-page-provider.test.ts` - PASS.
- Focused local-first command from Plan 07-01 cited: PASS, `231` passing tests, `0` failures, TAP duration `88420.543906ms`.

## Next Phase Readiness

Phase 07 is complete. Maintainers now have one authoritative merge strategy document linking local-first features to owned files, focused tests, fast default checks, escalation commands, and explicit dirty-worktree staging rules.

## Self-Check: PASSED

- Created files exist: `docs/fork/UPSTREAM_MERGE_STRATEGY.md` and `.planning/phases/07-local-first-verification-and-merge-discipline/07-02-SUMMARY.md`.
- Task commits exist in git history: `672b5ff43`, `6df45d745`, and `7456b7c36`.
- Stub scan found no active stubs; only summary references to the removed placeholder command.
- Scoped status before metadata updates showed only the new summary file untracked.

---
*Phase: 07-local-first-verification-and-merge-discipline*
*Completed: 2026-05-19*
