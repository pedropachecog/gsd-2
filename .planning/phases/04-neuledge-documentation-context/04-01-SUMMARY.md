---
phase: 04-neuledge-documentation-context
plan: 01
subsystem: documentation-context
tags: [neuledge, context7, preferences, docs-backend, tdd]

requires:
  - phase: 02-searxng-first-search
    provides: local-first provider selection precedent
provides:
  - Neuledge CLI/API spike evidence for local-only docs lookup
  - Typed documentation backend resolver contract for neuledge/context7/auto
  - documentation_backend preference validation and preference-file resolution
  - Backend-neutral docs formatting helpers
affects: [04-neuledge-documentation-context, documentation-backends, onboarding]

tech-stack:
  added: []
  patterns: [local-first backend resolution, AuthStorage preference persistence, backend-neutral formatting]

key-files:
  created:
    - .planning/phases/04-neuledge-documentation-context/04-NEULEDGE-CLI-SPIKE.md
    - src/resources/extensions/context7/backend.ts
    - src/resources/extensions/context7/format.ts
    - src/tests/docs-backend-provider.test.ts
  modified:
    - src/resources/extensions/gsd/preferences-types.ts
    - src/resources/extensions/gsd/preferences-validation.ts
    - src/resources/extensions/gsd/preferences-models.ts

key-decisions:
  - "Neuledge automatic docs lookup is installed-package-only through context list/query; context browse/install remain outside automatic lookup."
  - "documentation_backend accepts only auto, neuledge, and context7, with configured Neuledge winning in auto mode."
  - "Explicit neuledge without NEULEDGE_CONTEXT_BIN returns setup guidance and does not fall back to hosted Context7."

patterns-established:
  - "DocumentationBackendAdapter normalizes resolve_library and get_library_docs results behind the existing tool names."
  - "Backend formatting uses documentation backend and library ID wording instead of Context7-only prompts."

requirements-completed: [DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05]

duration: 10min
completed: 2026-05-18
---

# Phase 04 Plan 01: Neuledge Documentation Backend Contract Summary

**Neuledge CLI evidence, typed docs-backend selection, and backend-neutral formatting for the existing resolve_library/get_library_docs workflow**

## Performance

- **Duration:** 10 min
- **Started:** 2026-05-18T17:09:09Z
- **Completed:** 2026-05-18T17:18:48Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- Recorded sanitized Neuledge `context` version/help evidence and locked the no-registry command boundary.
- Added `DocumentationBackend*` contracts, backend resolution, AuthStorage persistence, env override support, and `documentation_backend` preference validation.
- Added focused RED/GREEN tests for backend resolution and preference validation.
- Added backend-neutral `formatLibraryList` and `formatDocsText` helpers that preserve the current docs workflow wording.

## Task Commits

1. **Task 1: Record Neuledge CLI/API spike evidence** - `8f1730ee7` (docs)
2. **Task 2 RED: Add failing docs backend resolver tests** - `81c21a993` (test)
3. **Task 2 GREEN: Add documentation backend resolver** - `183f65023` (feat)
4. **Task 2 REFACTOR: Normalize documentation preference diffs** - `df680855f` (refactor)
5. **Task 3: Extract backend-neutral formatting helpers** - `b8c5e2529` (feat)

## Files Created/Modified

- `.planning/phases/04-neuledge-documentation-context/04-NEULEDGE-CLI-SPIKE.md` - Sanitized Neuledge CLI evidence and parser contract.
- `src/resources/extensions/context7/backend.ts` - Documentation backend types, resolver, env/AuthStorage preference helpers, and adapter contracts.
- `src/resources/extensions/context7/format.ts` - Shared backend-neutral library/docs formatting helpers.
- `src/resources/extensions/gsd/preferences-types.ts` - Adds `documentation_backend` to known preference keys and `GSDPreferences`.
- `src/resources/extensions/gsd/preferences-validation.ts` - Validates `documentation_backend` enum values.
- `src/resources/extensions/gsd/preferences-models.ts` - Resolves `documentation_backend` from effective preferences.
- `src/tests/docs-backend-provider.test.ts` - Focused tests for resolver behavior, validation, and persistence.

## Decisions Made

- Use `NEULEDGE_CONTEXT_BIN` as the local Neuledge configuration signal and avoid probing or spawning at resolver import time.
- Treat `DOCUMENTATION_BACKEND` as the environment override before preferences/auth storage.
- Keep Context7 selected for explicit `context7`; downstream runtime fallback to Neuledge belongs to later adapter execution work.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Restored LF line endings in touched preference files**
- **Found during:** Task 2 (documentation backend resolver)
- **Issue:** Initial manual edits introduced CRLF churn in existing preference files, making the commit noisy and adding trailing carriage returns.
- **Fix:** Normalized the touched preference files back to LF and re-ran typecheck plus focused tests.
- **Files modified:** `src/resources/extensions/gsd/preferences-types.ts`, `src/resources/extensions/gsd/preferences-validation.ts`, `src/resources/extensions/gsd/preferences-models.ts`
- **Verification:** `npm run typecheck:extensions`; focused docs-backend provider test.
- **Committed in:** `df680855f`

---

**Total deviations:** 1 auto-fixed (Rule 1).
**Impact on plan:** No behavior change; the fix kept the intended contract diff reviewable.

## Issues Encountered

- The repository worktree was already broadly dirty, including `.planning/STATE.md`; only plan-owned files were staged and committed.
- `git status` is slow/noisy in this checkout, so status checks were scoped to plan-owned paths.

## Known Stubs

None.

## Threat Flags

None.

## User Setup Required

None - no external service configuration required for this contract plan.

## Verification

- `npm run typecheck:extensions` - passed.
- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/docs-backend-provider.test.ts` - passed, 6 tests.
- `test -f .planning/phases/04-neuledge-documentation-context/04-NEULEDGE-CLI-SPIKE.md` - passed.
- `rg -n "documentation_backend|resolveDocumentationBackendDetails|NEULEDGE_CONTEXT_BIN" src/resources/extensions/context7/backend.ts src/resources/extensions/gsd/preferences-*.ts` - passed.
- Secret-pattern scan for `sk-`, `Bearer `, `CONTEXT7_API_KEY=`, and `NEULEDGE_CONTEXT_BIN=/Users/` across created/modified plan files - passed with no matches.

## Next Phase Readiness

Downstream plans can implement actual Context7/Neuledge adapters against `DocumentationBackendAdapter`, reuse the shared formatting helpers, and preserve the existing `resolve_library` and `get_library_docs` tool names.

## Self-Check: PASSED

- Created files exist on disk.
- Task commits exist in git history: `8f1730ee7`, `81c21a993`, `183f65023`, `df680855f`, `b8c5e2529`.
- No shared orchestrator artifacts were staged or modified by this executor beyond the pre-existing dirty `.planning/STATE.md`.

---
*Phase: 04-neuledge-documentation-context*
*Completed: 2026-05-18*
