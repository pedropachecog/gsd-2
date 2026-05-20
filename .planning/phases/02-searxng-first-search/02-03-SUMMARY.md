---
phase: 02-searxng-first-search
plan: 03
subsystem: testing
tags: [search-provider, searxng, env-isolation, local-first]

requires:
  - phase: 02-searxng-first-search
    provides: provider resolution, SearXNG routing, focused test matrix, and Phase 2 verification gap report
provides:
  - Shared search provider environment isolation for focused tests
  - Ambient-safe provider, command, and Tavily resolver tests
  - Clean and ambient focused search suite verification
affects: [search, local-first, provider-resolution, phase-02-verification]

tech-stack:
  added: []
  patterns:
    - Shared test helper that snapshots, clears, applies, and restores all search provider env keys
    - Focused auto-provider tests name whether SearXNG is configured or explicitly unset

key-files:
  created:
    - src/tests/search-env-test-helpers.ts
    - .planning/phases/02-searxng-first-search/02-03-SUMMARY.md
  modified:
    - src/tests/provider.test.ts
    - src/tests/search-provider-command.test.ts
    - src/tests/search-tavily.test.ts

key-decisions:
  - "Provider-resolution and command tests use one helper that clears TAVILY_API_KEY, BRAVE_API_KEY, OLLAMA_API_KEY, and SEARXNG_BASE_URL before applying test-specific values."
  - "Auto-provider expectations now explicitly distinguish no-SearXNG and SearXNG-configured cases."
  - "Gap closure stayed test-only; runtime search provider files and fork docs were not modified."

patterns-established:
  - "withSearchEnv(): ambient-safe search tests reset the full provider env surface before assertions."
  - "Local-first search tests model configured SearXNG as an explicit fixture instead of inheriting developer shell state."

requirements-completed: [SRCH-01, SRCH-02, SRCH-03, SRCH-04]

duration: 15min
completed: 2026-05-13
---

# Phase 02 Plan 03: Search Test Env Isolation Summary

**Ambient-safe search provider tests using shared full-env isolation for SearXNG-first local setups**

## Performance

- **Duration:** 15 min
- **Started:** 2026-05-13T10:51:30Z
- **Completed:** 2026-05-13T11:06:22Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- Added `withSearchEnv()` to snapshot, clear, apply, and restore all four search provider environment variables.
- Migrated provider-resolution tests from a local partial-env helper to the shared full-env helper.
- Migrated `/search-provider` command tests so the direct `auto` Tavily case explicitly runs with no SearXNG configured.
- Migrated Tavily provider-resolution tests to call `resolveSearchProvider("auto")` under explicit no-SearXNG fixtures while preserving explicit hosted Tavily behavior with SearXNG configured.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add shared search env isolation and migrate provider tests** - `c92fab255` (test)
2. **Task 2: Migrate command and Tavily tests, then prove clean and ambient suites** - `9c788cc17` (test)

**Plan metadata:** included in the final plan summary/tracking commit.

## Files Created/Modified

- `src/tests/search-env-test-helpers.ts` - Shared `SEARCH_ENV_KEYS`, `SearchEnvKey`, `SearchEnvVars`, and `withSearchEnv()` helper.
- `src/tests/provider.test.ts` - Uses `withSearchEnv()` and names no-SearXNG versus SearXNG-configured auto expectations.
- `src/tests/search-provider-command.test.ts` - Uses `withSearchEnv()` and makes the direct `auto` Tavily command test independent of ambient `SEARXNG_BASE_URL`.
- `src/tests/search-tavily.test.ts` - Uses `withSearchEnv()` for provider-resolution and explicit Tavily compatibility cases.

## Decisions Made

- Used one shared helper instead of keeping per-file env helpers so future focused search tests clear the full provider env surface by default.
- Kept WR-01 out of scope because it changes runtime explicit-hosted fallback behavior; this gap closure only addressed WR-02 and the verification blocker.
- Kept dummy values and loopback URLs only; no live provider keys or private URLs were introduced.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Verification

- PASS: `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts`
- PASS: `SEARXNG_BASE_URL=http://localhost:8086 node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts`
- PASS: `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts` (56 tests)
- PASS: `SEARXNG_BASE_URL=http://localhost:8086 node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-tavily.test.ts` (50 tests)
- PASS: Non-owned runtime/docs diff matched `${TMPDIR:-/tmp}/gsd-02-03-non-owned-baseline.txt`.
- PASS: Secret-pattern scan across the shared helper and focused provider/command/Tavily tests.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 2 verification can be re-run against the clean and ambient local-first focused search suites. The remaining WR-01 runtime fallback warning is still intentionally advisory and out of scope for this test-only gap closure.

## Self-Check: PASSED

- PASS: Key created and modified files exist on disk.
- PASS: Task commits for `02-03` are present in git history.
- PASS: Clean and ambient focused search suites pass.
- PASS: No runtime search-provider files or fork docs changed during this gap plan.
- PASS: No `## Self-Check: FAILED` marker is present.

---
*Phase: 02-searxng-first-search*
*Completed: 2026-05-13*
