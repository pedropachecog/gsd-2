---
phase: 03-local-search-and-read
plan: 01
subsystem: search
tags: [searxng, search_and_read, provider-resolution, local-first, fork-docs]

requires:
  - phase: 02-searxng-first-search
    provides: SearXNG-first provider resolution details and explicit hosted fallback notices
provides:
  - Details-aware local-first search_and_read provider selection
  - Explicit hosted compatibility boundaries for Tavily, Brave, and Ollama Cloud
  - Updated fork dependency and merge ownership docs for local search-and-read
affects: [search-the-web, local-first-policy, upstream-merge-strategy]

tech-stack:
  added: []
  patterns:
    - Reuse resolveSearchProviderDetails() once per tool execution
    - Apply tool-specific policy guard before dispatch
    - Preserve existing SearXNG search plus fetchOnePage plus budgetContent plus formatLLMContext pipeline

key-files:
  created:
    - .planning/phases/03-local-search-and-read/03-01-SUMMARY.md
  modified:
    - src/resources/extensions/search-the-web/tool-llm-context.ts
    - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
    - docs/fork/UPSTREAM_MERGE_STRATEGY.md

key-decisions:
  - "search_and_read consumes resolveSearchProviderDetails() and then applies a local-first policy guard instead of adding a parallel provider resolver."
  - "Auto mode blocks hosted search_and_read dispatch when SearXNG is not configured, even if hosted keys are present."
  - "Explicit hosted selections remain available when credentialed; missing hosted credentials can fall back only to configured SearXNG with a visible notice."

patterns-established:
  - "Provider details pattern: resolve once, derive the effective dispatch provider, and carry preference/notice/setup guidance into returned details."
  - "Fork-doc ownership pattern: update inventory and merge strategy rows only where runtime behavior or required tests changed."

requirements-completed: [READ-01, READ-02, READ-03, READ-04]

duration: 4min
completed: 2026-05-18
---

# Phase 03 Plan 01: Local Search-And-Read Runtime Summary

**search_and_read now uses SearXNG-backed local composition automatically while keeping Tavily, Brave, and Ollama Cloud as explicit hosted compatibility paths**

## Performance

- **Duration:** 4 min
- **Started:** 2026-05-18T14:15:05Z
- **Completed:** 2026-05-18T14:19:14Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- Made `search_and_read` consume `resolveSearchProviderDetails()` and apply a local-first policy guard before provider dispatch.
- Preserved the existing SearXNG composition pipeline through `fetchOnePage()`, `budgetContent()`, and `formatLLMContext()`.
- Updated fork docs so Brave LLM Context is tracked as explicit hosted compatibility and SearXNG search-and-read composition has focused test ownership.

## Task Commits

1. **Task 1: Make search_and_read details-aware and local-first** - `c48158d0c` (feat)
2. **Task 2: Keep fork docs accurate for search_and_read ownership** - `846b6b798` (docs)

**Plan metadata:** committed separately after summary creation.

## Files Created/Modified

- `src/resources/extensions/search-the-web/tool-llm-context.ts` - Added details-aware provider resolution, a local-first search-and-read policy guard, setup guidance, and provider notice details.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Reclassified Brave LLM Context as explicit hosted compatibility for search-and-read and added SearXNG composition evidence.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Updated Phase 3 file ownership and required focused tests for local search-and-read composition.
- `.planning/phases/03-local-search-and-read/03-01-SUMMARY.md` - Captures execution results for this plan.

## Verification

- `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/llm-context-tavily.test.ts` - passed, 37 tests.
- Task 1 grep acceptance checks for resolver details, local-first guidance, notice fields, and SearXNG composition calls - passed.
- Task 2 fork-doc acceptance checks and secret-pattern scan - passed.

## Decisions Made

- Used `resolveSearchProviderDetails()` as the source of truth and kept policy narrowing local to `tool-llm-context.ts`.
- Kept hosted provider branches intact but made auto mode local-only for `search_and_read`.
- Limited docs edits to inventory and merge-strategy rows whose behavior/test ownership changed.

## Deviations from Plan

None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed.
**Impact on plan:** No scope changes.

## Known Stubs

None. Stub-pattern scan found only existing documentation words such as "placeholder" in inventory rules and "not available" in existing Brave plan-error text; no created or modified runtime stub blocks plan completion.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Threat Flags

None. The runtime change narrows hosted dispatch in auto mode and does not introduce a new endpoint, auth path, file access pattern, or schema boundary.

## Next Phase Readiness

Plan 03-02 can add focused registered-tool tests for local-first no-provider guidance, explicit hosted fallback to SearXNG notices, explicit hosted credentialed compatibility, and explicit SearXNG missing-base guidance.

## Self-Check: PASSED

- Found modified runtime and fork-doc files.
- Found summary artifact.
- Verified task commits `c48158d0c` and `846b6b798` exist in git history.

---
*Phase: 03-local-search-and-read*
*Completed: 2026-05-18*
