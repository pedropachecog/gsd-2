---
phase: 03-local-search-and-read
plan: 03
subsystem: security
tags: [searxng, search_and_read, fetch_page, ssrf, local-first]

requires:
  - phase: 03-local-search-and-read
    provides: SearXNG-backed search_and_read composition and provider-boundary tests
provides:
  - Centralized private/internal URL blocking in fetchOnePage
  - Registered search_and_read regression coverage for blocked SearXNG result URLs
  - Evidence that public SearXNG result extraction still works after blocked results are skipped
affects: [search-the-web, local-first-policy, page-extraction]

tech-stack:
  added: []
  patterns:
    - Keep SSRF/private URL enforcement in the shared page extraction helper
    - Fail mocked search_and_read tests closed on unexpected hosted or internal URL fetches

key-files:
  created:
    - .planning/phases/03-local-search-and-read/03-03-SUMMARY.md
  modified:
    - src/resources/extensions/search-the-web/tool-fetch-page.ts
    - src/tests/llm-context-searxng.test.ts

key-decisions:
  - "Private/internal URL blocking belongs in fetchOnePage so every helper caller shares the same guard."
  - "The existing registered fetch_page SSRF response branch stays in place to preserve user-facing details.error behavior."
  - "The SearXNG regression test executes the registered search_and_read tool and fails if blocked result URLs reach Jina or direct fetch."

patterns-established:
  - "Shared extraction helpers enforce safety boundaries before provider dispatch."
  - "SearXNG result URL tests include localhost, RFC1918, and metadata URLs plus one public extraction control."

requirements-completed: [READ-01, READ-02, READ-03, READ-04]

duration: 18min
completed: 2026-05-18
---

# Phase 03 Plan 03: Search-And-Read SSRF Gap Closure Summary

**SearXNG-backed search_and_read now skips private/internal result URLs before any page extraction provider can receive them**

## Performance

- **Duration:** 18 min
- **Started:** 2026-05-18T14:48:00Z
- **Completed:** 2026-05-18T15:06:13Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Added the existing `isBlockedUrl(url)` guard to `fetchOnePage()` before Jina, Ollama, or direct fallback extraction can run.
- Preserved the registered `fetch_page` blocked URL response, including `details.error === "SSRF blocked"`.
- Added a registered `search_and_read` SearXNG regression test proving localhost, RFC1918, and metadata result URLs are skipped while a public result is still extracted.

## Task Commits

1. **Task 1: Centralize private URL blocking in fetchOnePage** - `73450d31b` (fix)
2. **Task 2: Add registered search_and_read SSRF regression test** - `7c0be8cfa` (test)

## Files Created/Modified

- `src/resources/extensions/search-the-web/tool-fetch-page.ts` - Added the shared private/internal URL guard inside `fetchOnePage()`.
- `src/tests/llm-context-searxng.test.ts` - Added registered-tool regression coverage for blocked SearXNG result URLs.
- `.planning/phases/03-local-search-and-read/03-03-SUMMARY.md` - Captures gap-closure execution results.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/url-utils.test.ts` - passed, 11 tests.
- `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/llm-context-searxng.test.ts` - passed, 4 tests.
- `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/llm-context-tavily.test.ts src/tests/search-tavily.test.ts src/tests/url-utils.test.ts` - passed, 67 tests.
- Guard placement check confirmed the first `fetchOnePage()` `isBlockedUrl(url)` guard appears before `fetchViaJina(url, options)`.
- Secret-pattern scan over modified source and test files - passed.

## Decisions Made

- Reused `isBlockedUrl()` instead of adding a second parser or duplicate private-address list.
- Let `fetchOnePage()` throw the same blocked URL message while keeping the registered `fetch_page` wrapper response unchanged.
- Kept the fix scoped to the verification blocker; hosted provider selection, ranking, budgeting, caching, and setup guidance were not changed.

## Deviations from Plan

None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed.
**Impact on plan:** No scope changes.

## Issues Encountered

- Initial patch display showed line-ending churn in `tool-fetch-page.ts`; normalized the file back to its existing LF style before committing. No runtime behavior changed.

## User Setup Required

None - no external service configuration required.

## Threat Flags

Mitigated CR-01 / T-03-03-01. SearXNG result URLs are still untrusted input, but blocked targets now fail inside the shared helper before hosted Jina, Ollama web_fetch, or direct fallback can receive the URL.

## Next Phase Readiness

Phase 03 can be re-verified against the failed truth "Page extraction is shared with fetch_page." Later Phase 05 extraction-provider policy work can build on the centralized helper guard.

## Self-Check: PASSED

- Found modified source and test files.
- Found summary artifact.
- Verified task commits `73450d31b` and `7c0be8cfa` exist in git history.
- Focused Phase 03/provider suite passed after both task commits.

---
*Phase: 03-local-search-and-read*
*Completed: 2026-05-18*
