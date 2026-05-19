---
phase: 06-local-first-onboarding-and-provider-ux
plan: 02
subsystem: web-onboarding
tags: [local-first, onboarding, web-api, react, node-test]

requires:
  - phase: 06-local-first-onboarding-and-provider-ux
    provides: Shared local/cloud setup catalog from 06-01
provides:
  - Web onboarding serviceGroups for Local services and Cloud providers
  - Server-validated save_service_config onboarding API action
  - Browser store action and Services step presentation for local service setup
  - Focused contract, presentation, and integration coverage
affects: [phase-06, web-onboarding, onboarding-api, provider-ux]

tech-stack:
  added: []
  patterns: [server-owned onboarding service metadata, auth-storage-backed local service saves, source-level UI copy contracts]

key-files:
  created: []
  modified:
    - src/web/onboarding-service.ts
    - web/app/api/onboarding/route.ts
    - web/lib/gsd-workspace-store.tsx
    - web/components/gsd/onboarding-gate.tsx
    - web/components/gsd/onboarding/step-optional.tsx
    - src/tests/web-onboarding-contract.test.ts
    - src/tests/web-onboarding-presentation.test.ts
    - src/tests/integration/web-mode-onboarding.test.ts

key-decisions:
  - "Web onboarding local service saves use a dedicated save_service_config action instead of the hosted API-key path."
  - "Local model setup is exposed as optional local service metadata and writes through the existing custom-openai models.json path."
  - "Packaged web onboarding tests clear ambient provider auth variables so locked-state assertions are deterministic."

patterns-established:
  - "Onboarding optional.serviceGroups preserves legacy optional.sections while adding local/cloud provider rows."
  - "Services step renders server-provided local service rows first and keeps Continue independent of local service configuration."

requirements-completed: [UX-02, UX-05]

duration: 18min
completed: 2026-05-19
---

# Phase 06 Plan 02: Update Web Onboarding State And Presentation Summary

**Web onboarding Services step now configures local model, SearXNG, Neuledge Context, and self-hosted Jina before cloud providers while preserving hosted auth flows**

## Performance

- **Duration:** 18 min
- **Started:** 2026-05-19T17:50:28Z
- **Completed:** 2026-05-19T18:08:37Z
- **Tasks:** 4
- **Files modified:** 8

## Accomplishments

- Added `optional.serviceGroups` with Local services first, Cloud providers second, approved labels, examples, and cloud boundary copy.
- Added server-side `saveServiceConfig()` validation and persistence for `local-model`, `searxng`, `neuledge`, and `jina-base-url`.
- Wired `save_service_config` through the web API and browser store without changing existing `save_api_key`, OAuth, logout, or bridge-refresh behavior.
- Reworked the optional onboarding step into `Services`, including local rows, `Save service`, exact empty/error copy, and non-blocking Continue.
- Expanded contract, presentation, and integration tests without requiring live SearXNG, Neuledge, Jina, Docker, or hosted APIs.

## Task Commits

1. **Task 1: Extend web onboarding state with local service and cloud provider groups** - `7625bac2b` (feat)
2. **Task 2: Wire local service saves through the web API route and workspace store** - `39eff9675` (feat)
3. **Task 3: Render the Services step with local services before cloud providers** - `be8ae1630` (feat)
4. **Task 4: Add web onboarding contract, presentation, and integration coverage** - `3c4f56399` (test)

## Files Created/Modified

- `src/web/onboarding-service.ts` - Web onboarding service metadata, local/cloud service groups, local service validation, auth storage writes, env hydration, and local model models.json writes.
- `web/app/api/onboarding/route.ts` - `save_service_config` POST action dispatch with 422 validation failures and 200 local-service saves.
- `web/lib/gsd-workspace-store.tsx` - Client service group types, `saveServiceConfig()` action, service save status text, and onboarding state merge support.
- `web/components/gsd/onboarding-gate.tsx` - Renamed Extras step label to Services and passed service groups/save action to the step.
- `web/components/gsd/onboarding/step-optional.tsx` - Local services before cloud providers, exact UI copy, examples, save rows, badges, and non-blocking Continue.
- `src/tests/web-onboarding-contract.test.ts` - API state and `save_service_config` contract coverage.
- `src/tests/web-onboarding-presentation.test.ts` - Services copy, save state, and non-blocking source contract coverage.
- `src/tests/integration/web-mode-onboarding.test.ts` - Local service save coverage and auth-env isolation for packaged web onboarding.

## Decisions Made

- Local service values are saved with existing auth storage because Phase 06 already established that as the smallest portable path.
- `save_service_config` returns 422 for server validation failures and does not use bridge-refresh pending status because local services do not unlock required hosted/provider auth.
- The Services component keeps source-level fallback examples so UI copy contracts remain testable even though server state owns the primary metadata.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Isolated packaged web onboarding integration test from ambient auth env**
- **Found during:** Task 4 (Add web onboarding contract, presentation, and integration coverage)
- **Issue:** The packaged web onboarding test expected a locked first-run state, but inherited developer auth environment variables could make onboarding start unlocked.
- **Fix:** Added explicit provider-auth env overrides and `getEnvApiKey: noEnvApiKey` in locked-state integration harnesses; increased packaged boot fetch timeout to match the existing slow runtime launch path.
- **Files modified:** `src/tests/integration/web-mode-onboarding.test.ts`
- **Verification:** `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/integration/web-mode-onboarding.test.ts` passed.
- **Committed in:** `3c4f56399`

---

**Total deviations:** 1 auto-fixed (Rule 3)
**Impact on plan:** Verification is more deterministic; no product scope changed.

## Issues Encountered

- The checkout had pre-existing CRLF/LF noise in target test files. Touched plan-owned files were normalized to semantic diffs before committing.

## Known Stubs

None. Placeholder strings found by scan are input placeholders or existing optional fields, not unwired UI data.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/web-onboarding-contract.test.ts src/tests/web-onboarding-presentation.test.ts src/tests/integration/web-mode-onboarding.test.ts` - PASS, 17 tests.
- `rg -n "serviceGroups|Local services|Cloud providers|save_service_config|Save service|SEARXNG_BASE_URL|NEULEDGE_CONTEXT_BIN|JINA_BASE_URL" src/web/onboarding-service.ts web/app/api/onboarding/route.ts web/lib/gsd-workspace-store.tsx web/components/gsd/onboarding-gate.tsx web/components/gsd/onboarding/step-optional.tsx` - PASS.
- `! rg -n "Hosted optional|Local services stay on infrastructure you configure" src/web/onboarding-service.ts web/components/gsd/onboarding/step-optional.tsx` - PASS.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 06-03 can reuse the same local/cloud labels, service IDs, value labels, and auth-storage-backed local service values for welcome, key-manager, and status surfaces.

## Self-Check: PASSED

- Verified all created/modified files exist.
- Verified task commits `7625bac2b`, `39eff9675`, `be8ae1630`, and `3c4f56399` exist in git history.

---
*Phase: 06-local-first-onboarding-and-provider-ux*
*Completed: 2026-05-19*
