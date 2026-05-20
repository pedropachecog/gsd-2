---
phase: 02-searxng-first-search
plan: 02
subsystem: search
tags: [searxng, search-provider, local-first, tavily, hosted-fallbacks]

requires:
  - phase: 02-searxng-first-search
    provides: local-first provider resolution and command guidance from 02-01
provides:
  - SearXNG routing, freshness, summary, dedupe, and configured-failure coverage
  - SearXNG-specific setup guidance for malformed or unreachable configured instances
  - Hosted Tavily compatibility regression coverage with SearXNG also configured
  - Updated fork inventory and upstream merge test ownership for Phase 2 search
affects: [search, local-first, provider-resolution, fork-docs, phase-03]

tech-stack:
  added: []
  patterns:
    - Mocked fetch tests for provider routing and no-hosted-fallback assertions
    - SearXNG failure content uses env var names only while details keep classified errors

key-files:
  created:
    - .planning/phases/02-searxng-first-search/02-02-SUMMARY.md
  modified:
    - src/resources/extensions/search-the-web/tool-search.ts
    - src/tests/search-searxng.test.ts
    - src/tests/search-tavily.test.ts
    - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
    - docs/fork/UPSTREAM_MERGE_STRATEGY.md

key-decisions:
  - "Configured SearXNG failures return SearXNG setup guidance instead of falling back to hosted search."
  - "Explicit credentialed Tavily remains a hosted fallback even when SEARXNG_BASE_URL is configured."
  - "Fork docs now treat provider resolution, command wording, SearXNG routing, and hosted fallback tests as the Phase 2 preservation matrix."

patterns-established:
  - "SearXNG failure guidance names SEARXNG_BASE_URL but avoids configured URL values and secret-bearing details."
  - "Hosted fallback compatibility tests use temporary preferences.md and mocked fetch instead of live provider calls."

requirements-completed: [SRCH-01, SRCH-02, SRCH-03, SRCH-04]

duration: 8min
completed: 2026-05-13
---

# Phase 02 Plan 02: SearXNG Search Routing Summary

**SearXNG JSON routing, configured-failure guidance, hosted Tavily compatibility, and fork-delta docs for local-first search**

## Performance

- **Duration:** 8 min
- **Started:** 2026-05-13T04:38:00Z
- **Completed:** 2026-05-13T04:46:25Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- Added deterministic mocked tests for SearXNG `/search?format=json`, `site:` domain queries, `time_range` mapping, answer/infobox summaries, normalized results, and URL dedupe.
- Added SearXNG-specific failure guidance for malformed or unreachable configured instances, with no silent hosted provider fallback.
- Added an explicit Tavily regression proving hosted Tavily still wins when selected and credentialed, even with `SEARXNG_BASE_URL` configured.
- Updated fork docs so Phase 2 search rows and upstream merge strategy preserve provider, command, routing, helper, and focused test ownership.

## Task Commits

1. **Task 1 RED: SearXNG routing and failure tests** - `9031a0e31` (test)
2. **Task 1 GREEN: SearXNG failure guidance** - `de1954241` (feat)
3. **Task 2 RED: Hosted Tavily compatibility test** - `cf76aa1e3` (test)
4. **Task 2 GREEN: Fork search fallback docs** - `832dd3033` (docs)

**Plan metadata:** included in the final plan summary/tracking commit.

## Files Created/Modified

- `src/resources/extensions/search-the-web/tool-search.ts` - Returns SearXNG-specific setup guidance for configured SearXNG failures while preserving classified error details.
- `src/tests/search-searxng.test.ts` - Covers SearXNG JSON endpoint parameters, freshness mapping, infobox summary fallback, dedupe/normalization, and no-hosted-fallback failure paths.
- `src/tests/search-tavily.test.ts` - Covers explicit Tavily through the tool path when both `TAVILY_API_KEY` and `SEARXNG_BASE_URL` are configured, and aligns no-provider guidance text.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Updates Phase 2 hosted search and SearXNG rows with local-first auto, explicit hosted fallback, and configured-failure behavior.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Updates the SearXNG-first fork-delta row with Phase 2 files, focused tests, and preservation notes.

## Decisions Made

- Kept `searxng.ts` helper exports unchanged because existing helpers already satisfied the endpoint, freshness, summary, result, and dedupe contracts under expanded tests.
- Kept hosted provider compatibility documented as explicit fallback behavior instead of weakening the SearXNG-first auto policy.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The first draft of the Task 2 async test helper restored `cwd` before the tool read temporary `.gsd/preferences.md`, causing the new Tavily test to select SearXNG. Fixed the helper before committing the RED test.
- The required scoped status command still lists extensive unrelated dirty files under broad `src/resources/extensions/search-the-web` and `src/tests` directories. Plan-owned files are clean after task commits.

## Verification

- PASS: `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts`
- PASS: documentation grep for Phase 2 SearXNG auto mode, hosted fallback, configured-failure guidance, search provider files, focused test files, and upstream merge strategy sentence.
- PASS: secret-pattern scan across `tool-search.ts`, `searxng.ts`, focused SearXNG/Tavily tests, and fork docs.
- PASS: Task-level acceptance criteria string and helper-export checks.
- PASS: Required scoped status command run; only pre-existing unrelated dirty files appeared.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## TDD Gate Compliance

- RED commit present for Task 1: `9031a0e31`
- GREEN commit present for Task 1: `de1954241`
- RED commit present for Task 2: `cf76aa1e3`
- GREEN commit present for Task 2: `832dd3033`

## Next Phase Readiness

Phase 3 can depend on SearXNG-first provider resolution, SearXNG routing/failure guarantees, and the hosted fallback compatibility matrix when building local search-and-read composition.

## Self-Check: PASSED

- PASS: Summary and key modified files exist on disk.
- PASS: Task commits for `02-02` are present in git history.
- PASS: Verification results are recorded above.
- PASS: No `## Self-Check: FAILED` marker is present.

---
*Phase: 02-searxng-first-search*
*Completed: 2026-05-13*
