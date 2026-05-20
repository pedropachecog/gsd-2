---
phase: 04-neuledge-documentation-context
plan: 02
subsystem: documentation-context
tags: [neuledge, context7, docs-backend, local-first, cli-adapter]

requires:
  - phase: 04-neuledge-documentation-context
    provides: documentation backend contracts and formatting helpers from 04-01
provides:
  - Hosted Context7 adapter behind the existing documentation backend contract
  - Lazy Neuledge CLI adapter using NEULEDGE_CONTEXT_BIN and installed package list/query only
  - Backend-dispatched resolve_library and get_library_docs tools with backend-aware caches and notices
affects: [04-neuledge-documentation-context, documentation-backends, local-first-docs]

tech-stack:
  added: []
  patterns: [adapter-backed docs tools, argument-array child process execution, backend-aware in-session caching]

key-files:
  created:
    - src/resources/extensions/context7/context7-backend.ts
    - src/resources/extensions/context7/neuledge-backend.ts
  modified:
    - src/resources/extensions/context7/index.ts

key-decisions:
  - "Keep resolve_library and get_library_docs stable while adding optional backend diagnostics metadata."
  - "Use NEULEDGE_CONTEXT_BIN only; Neuledge execution uses spawn argument arrays and never invokes shell strings or npx."
  - "Explicit Context7 may fall back to configured Neuledge only with the required notice; explicit Neuledge never falls back to hosted Context7."

patterns-established:
  - "Documentation adapters return normalized library/docs results while index.ts owns stable tool registration and rendering."
  - "Docs cache keys are scoped by serving backend so hosted and local results cannot collide."

requirements-completed: [DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05]

duration: 9min
completed: 2026-05-18
---

# Phase 04 Plan 02: Neuledge Documentation Adapter Summary

**Local Neuledge and hosted Context7 adapters behind stable resolve_library/get_library_docs tools**

## Performance

- **Duration:** 9 min
- **Started:** 2026-05-18T17:21:35Z
- **Completed:** 2026-05-18T17:30:52Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- Extracted hosted Context7 API calls into `context7-backend.ts`, preserving API key headers, user agent, response normalization, sanitized errors, and truncation.
- Added `neuledge-backend.ts` as a lazy local CLI adapter that uses `NEULEDGE_CONTEXT_BIN`, `spawn` argument arrays, `context list`, and `context query`.
- Routed `resolve_library` and `get_library_docs` through backend selection at execution time with backend/preference/notice details and backend-scoped cache keys.

## Task Commits

1. **Task 1: Extract hosted Context7 adapter** - `7a9d85182` (feat)
2. **Task 2: Implement lazy Neuledge adapter** - `34e9c462a` (feat)
3. **Task 3: Wire adapter dispatch into existing tools** - `17fb2e9fe` (feat)

## Files Created/Modified

- `src/resources/extensions/context7/context7-backend.ts` - Hosted Context7 adapter using `https://context7.com/api/v2`, `CONTEXT7_API_KEY`, sanitized errors, and truncation guards.
- `src/resources/extensions/context7/neuledge-backend.ts` - Local Neuledge adapter using `NEULEDGE_CONTEXT_BIN`, `spawn`, `context list`, `context query`, token clamps, and output bounds.
- `src/resources/extensions/context7/index.ts` - Stable tool registration and backend dispatch for `resolve_library` and `get_library_docs`.

## Decisions Made

- Added an optional `backend` parameter for diagnostics and execution override; existing parameter names and semantics remain intact.
- Kept Neuledge installed-package-only. The adapter does not call registry browse/install paths or hosted Context7.
- Narrowed the Context7 startup warning so users with configured Neuledge are not prompted to configure hosted Context7.

## Deviations from Plan

None - plan executed as written.

## Issues Encountered

- The worktree had a pre-existing line-ending-only dirty change in `src/resources/extensions/context7/package.json`. It was accidentally included in the Task 3 commit during staging recovery, then removed by amending the commit while leaving the worktree dirty state intact.

## Known Stubs

None.

## Threat Flags

None. New network and child-process surfaces were the planned Context7 and Neuledge adapter boundaries covered by the plan threat model.

## User Setup Required

Set `NEULEDGE_CONTEXT_BIN` to a local Neuledge `context` CLI path to use the local backend. Without it, explicit Neuledge returns setup guidance and does not call hosted Context7.

## Verification

- `npm run typecheck:extensions` - passed.
- `rg -n 'name: "resolve_library"|name: "get_library_docs"' src/resources/extensions/context7/index.ts` - passed.
- `rg -n 'context browse|context install|npx|shell: true' src/resources/extensions/context7/neuledge-backend.ts && exit 1 || true` - passed with no forbidden matches.
- Secret-pattern scan for `CONTEXT7_API_KEY=`, concrete bearer tokens, `sk-`, and literal local `NEULEDGE_CONTEXT_BIN=/...` values - passed with no matches.
- Adapter acceptance searches for Context7 API constants, Neuledge command boundaries, backend details, cache routing, and the required fallback notice - passed.

## Next Phase Readiness

Plan 04-03 can update fork documentation and onboarding/status surfaces against the implemented adapter behavior. Shared `.planning/STATE.md` and `.planning/ROADMAP.md` were intentionally not updated because the orchestrator owns shared tracking writes after wave completion.

## Self-Check: PASSED

- Created and modified files exist on disk.
- Task commits exist in git history: `7a9d85182`, `34e9c462a`, `17fb2e9fe`.
- Shared tracking files were not updated by this executor; existing dirty `.planning/STATE.md` and `.planning/ROADMAP.md` remain unstaged.

---
*Phase: 04-neuledge-documentation-context*
*Completed: 2026-05-18*
