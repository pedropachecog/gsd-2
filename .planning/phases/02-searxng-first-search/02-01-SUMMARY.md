---
phase: 02-searxng-first-search
plan: 01
subsystem: search
tags: [searxng, search-provider, local-first, tavily, brave, ollama]

requires:
  - phase: 01-local-first-fork-baseline
    provides: local-first policy, cloud dependency inventory, upstream merge discipline
provides:
  - Local-first search provider resolution details
  - SearXNG-first auto provider precedence
  - Hosted provider fallback notices
  - SearXNG-first command and no-provider guidance
affects: [search, local-first, provider-resolution, phase-02]

tech-stack:
  added: []
  patterns:
    - Shared resolver detail object for provider, notice, and setup guidance
    - Temporary GSD_HOME isolation for command/tool tests that import provider modules

key-files:
  created:
    - .planning/phases/02-searxng-first-search/02-01-SUMMARY.md
  modified:
    - src/resources/extensions/search-the-web/provider.ts
    - src/resources/extensions/search-the-web/command-search-provider.ts
    - src/resources/extensions/search-the-web/tool-search.ts
    - src/tests/provider.test.ts
    - src/tests/search-provider-command.test.ts
    - src/tests/search-searxng.test.ts

key-decisions:
  - "Configured SEARXNG_BASE_URL wins in auto mode before Tavily, Brave, or Ollama Cloud."
  - "Explicit credentialed hosted providers still win, but missing selected hosted credentials fall back to SearXNG with a notice."
  - "Explicit SearXNG without SEARXNG_BASE_URL returns no provider with setup guidance and no hosted fallback."

patterns-established:
  - "resolveSearchProviderDetails(): command and tool messaging consume shared resolver notices instead of duplicating fallback logic."
  - "Search provider command tests set temporary GSD_HOME before dynamic imports so auth storage is isolated."

requirements-completed: [SRCH-01, SRCH-02, SRCH-04]

duration: 11min
completed: 2026-05-13
---

# Phase 02 Plan 01: Search Provider Resolution Summary

**SearXNG-first provider resolution with shared fallback notices and local-first `/search-provider` guidance**

## Performance

- **Duration:** 11 min
- **Started:** 2026-05-13T04:22:46Z
- **Completed:** 2026-05-13T04:33:34Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments

- Added `resolveSearchProviderDetails()` with provider, notice, and setup guidance while keeping `resolveSearchProvider()` compatible.
- Made `auto` prefer configured SearXNG before Tavily, Brave, or Ollama Cloud.
- Updated `/search-provider` and search tool setup text to present SearXNG first and label hosted providers as fallbacks.
- Added focused tests for provider precedence, command/status wording, explicit SearXNG setup guidance, and hosted-fallback boundaries.

## Task Commits

1. **Task 1 RED: Local-first provider resolution tests** - `0c4f2a9bb` (test)
2. **Task 1 GREEN: Local-first provider resolution** - `dc1ba4883` (feat)
3. **Task 2 RED: Search guidance tests** - `f57f231b0` (test)
4. **Task 2 GREEN: Search-provider command and tool guidance** - `cc9a2fa4e` (feat)

**Plan metadata:** included in the final plan summary/tracking commit.

## Files Created/Modified

- `src/resources/extensions/search-the-web/provider.ts` - Adds `SearchProviderResolution`, shared resolver details, SearXNG-first auto precedence, hosted fallback notices, and explicit SearXNG setup guidance.
- `src/resources/extensions/search-the-web/command-search-provider.ts` - Uses resolver details for effective-provider messaging and local-first command/completion/select text.
- `src/resources/extensions/search-the-web/tool-search.ts` - Uses resolver details for no-provider handling and explicit SearXNG setup guidance.
- `src/tests/provider.test.ts` - Covers SearXNG-first auto, explicit hosted compatibility, fallback notices, explicit SearXNG failure, and preferences.md override behavior.
- `src/tests/search-provider-command.test.ts` - Covers local-first command wording, hosted fallback labels, resolver notices, setup guidance, and isolated auth storage.
- `src/tests/search-searxng.test.ts` - Covers explicit stored SearXNG without `SEARXNG_BASE_URL` returning setup guidance without hosted fetches.

## Decisions Made

- Kept provider fallback logic centralized in `provider.ts` and exposed it through a small details helper for command/tool text.
- Kept hosted provider branches compatible when credentialed; only missing selected hosted credentials fall back to configured SearXNG with a notice.
- Kept Phase 6 onboarding/key-manager/web surfaces untouched.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Existing dirty worktree state remains extensive. The plan-level broad scope command `git diff --name-only -- src/resources/extensions/search-the-web src/tests docs/fork .planning/phases/02-searxng-first-search` still lists pre-existing unrelated dirty files under those broad directories after task commits. Task-owned source/test files are clean after commits, and the Phase 6 baseline diff passed unchanged.

## Verification

- PASS: `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts`
- PASS: secret-pattern scan across provider, command, tool, and focused test files.
- PASS: Phase 6 baseline diff for `src/wizard.ts`, `src/welcome-screen.ts`, `src/resources/extensions/gsd/key-manager.ts`, and `web`.
- PASS: Task-level acceptance criteria string/order checks.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## TDD Gate Compliance

- RED commit present for Task 1: `0c4f2a9bb`
- GREEN commit present for Task 1: `dc1ba4883`
- RED commit present for Task 2: `f57f231b0`
- GREEN commit present for Task 2: `cc9a2fa4e`

## Next Phase Readiness

Plan 02-02 can build on the shared resolver detail helper and local-first command/tool wording to verify SearXNG routing, freshness, domain behavior, and related fork docs.

## Self-Check: PASSED

- PASS: Key modified files exist on disk.
- PASS: Task commits for `02-01` are present in git history.
- PASS: Summary file exists and contains completed verification results.
- PASS: No `## Self-Check: FAILED` marker is present.

---
*Phase: 02-searxng-first-search*
*Completed: 2026-05-13*
