---
phase: 05-self-hosted-page-extraction
plan: 01
subsystem: search
tags: [page-extraction, jina, local-first, provider-resolution, tests]

requires:
  - phase: 03-local-search-and-read
    provides: Shared fetch_page and search_and_read page extraction path
provides:
  - Local-first page extraction provider resolution contract
  - Self-hosted Jina base URL normalization and Reader URL construction
  - Hosted-only Jina and explicit Ollama Cloud provider states
  - Test environment isolation for JINA_BASE_URL and JINA_API_KEY
affects: [05-self-hosted-page-extraction, search-the-web, fetch_page, search_and_read]

tech-stack:
  added: []
  patterns: [call-time env provider resolution, explicit hosted compatibility states, Node test runner contract tests]

key-files:
  created:
    - src/resources/extensions/search-the-web/page-extraction-provider.ts
    - src/tests/fetch-page-provider.test.ts
  modified:
    - src/tests/search-env-test-helpers.ts

key-decisions:
  - "Auto page extraction resolves to self-hosted Jina only when JINA_BASE_URL is configured; otherwise it resolves to direct local extraction."
  - "JINA_API_KEY is hosted-only and never triggers self-hosted or auto hosted routing."
  - "Hosted Jina and Ollama Cloud fetch are represented as explicit page extraction preferences only."

patterns-established:
  - "Page extraction provider selection is isolated in page-extraction-provider.ts and reads env at call time."
  - "Reader URLs are built as normalizedBase/targetUrl to match Jina Reader-compatible local services."

requirements-completed: [PAGE-01, PAGE-02, PAGE-03, PAGE-04, PAGE-05]

duration: 4min
completed: 2026-05-18
---

# Phase 05 Plan 01: Page Extraction Provider Contract Summary

**Local-first page extraction provider contract for self-hosted Jina, direct extraction, hosted Jina, and Ollama Cloud.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-05-18T22:59:37Z
- **Completed:** 2026-05-18T23:03:02Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Added `resolvePageExtractionProviderDetails()` with deterministic local-first routing: `auto` uses self-hosted Jina only from `JINA_BASE_URL`, otherwise direct.
- Added `getJinaBaseUrl()`, `getJinaApiKey()`, `normalizeJinaBaseUrl()`, and `buildJinaReaderUrl()`.
- Covered the provider matrix with direct tests for auto, hosted Jina, Ollama Cloud, direct mode, normalization, and Reader URL construction.
- Extended shared search env test isolation to clear and restore `JINA_BASE_URL` and `JINA_API_KEY`.

## Task Commits

1. **Task 1: Create page extraction provider contract** - `7fe74fe39` (test RED)
2. **Task 1: Create page extraction provider contract** - `b94686ef5` (feat GREEN)
3. **Task 2: Extend test environment isolation for page extraction variables** - `06d453dfa` (test)

## Files Created/Modified

- `src/resources/extensions/search-the-web/page-extraction-provider.ts` - Provider preference, env reads, hosted/local resolution, and Jina URL helpers.
- `src/tests/fetch-page-provider.test.ts` - Provider contract tests for local-first and explicit hosted extraction states.
- `src/tests/search-env-test-helpers.ts` - Shared env isolation now includes Jina page extraction variables.

## Decisions Made

- Kept provider selection independent from runtime dispatch; later plans can consume this contract without reinterpreting hosted/local precedence.
- Returned setup guidance for unavailable explicit hosted selections instead of falling back to other hosted paths.
- Included hosted Jina's base URL only in the explicit hosted resolution state.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required for this provider contract.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/fetch-page-provider.test.ts` - PASSED, 29 tests.
- `rg -n "PageExtractionProvider|JINA_BASE_URL|JINA_API_KEY|resolvePageExtractionProviderDetails" src/resources/extensions/search-the-web/page-extraction-provider.ts src/tests/search-env-test-helpers.ts src/tests/fetch-page-provider.test.ts` - PASSED.

## TDD Gate Compliance

- RED commit present: `7fe74fe39`
- GREEN commit present after RED: `b94686ef5`
- Refactor commit: not needed

## Next Phase Readiness

Plan 05-02 can import the provider contract into `tool-fetch-page.ts` and route runtime dispatch through the explicit provider/source labels without changing the selection rules.

## Self-Check: PASSED

- Found created/modified files on disk.
- Found task commits: `7fe74fe39`, `b94686ef5`, `06d453dfa`.

---
*Phase: 05-self-hosted-page-extraction*
*Completed: 2026-05-18*
