---
phase: 06-local-first-onboarding-and-provider-ux
plan: 03
subsystem: provider-ux
tags: [local-first, key-manager, welcome, doctor, docs, node-test]

requires:
  - phase: 06-local-first-onboarding-and-provider-ux
    provides: Shared local/cloud setup catalog and web onboarding service groups from 06-01 and 06-02
provides:
  - Key-manager Local services and Cloud providers grouping with safe Base URL and CLI path display
  - Welcome and provider doctor/status local readiness before explicit cloud provider fallback visibility
  - Fork docs describing Phase 6 local-first setup, status, and merge-preservation behavior
affects: [phase-06, key-manager, provider-doctor, welcome-status, fork-docs]

tech-stack:
  added: []
  patterns: [resource-extension-local setup constants, shape-only local service validation, local-first status grouping]

key-files:
  created:
    - .planning/phases/06-local-first-onboarding-and-provider-ux/06-03-SUMMARY.md
  modified:
    - src/resources/extensions/gsd/key-manager.ts
    - src/resources/extensions/gsd/doctor-providers.ts
    - src/resources/extensions/gsd/commands-config.ts
    - src/welcome-screen.ts
    - src/resources/extensions/gsd/tests/key-manager.test.ts
    - src/resources/extensions/gsd/tests/doctor-providers.test.ts
    - src/tests/welcome-screen.test.ts
    - docs/fork/LOCAL_FIRST_POLICY.md
    - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
    - docs/fork/UPSTREAM_MERGE_STRATEGY.md

key-decisions:
  - "Resource-extension files mirror the small local service setup constants instead of importing `src/local-first-setup.ts`, because the resources build has `src/resources` as its TypeScript root."
  - "Local service values in key-manager and doctor/status output are treated as service config, Base URL, or CLI path, while hosted providers keep API-key or OAuth wording."
  - "Welcome badges show local readiness first and only show cloud badges when cloud provider environment values are explicitly configured."

patterns-established:
  - "Local services before Cloud providers across key-manager, welcome, provider doctor/status, and fork docs."
  - "Shape-only local service validation for key-manager tests, with no live SearXNG, Neuledge, or Jina calls."

requirements-completed: [UX-03, UX-04, UX-05]

duration: 22min
completed: 2026-05-19
---

# Phase 06 Plan 03: Provider UX Status And Docs Summary

**Key-manager, welcome, provider doctor, and fork docs now present local service config before explicit cloud provider fallbacks**

## Performance

- **Duration:** 22 min
- **Started:** 2026-05-19T18:12:44Z
- **Completed:** 2026-05-19T18:34:12Z
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments

- Split `/gsd keys` dashboard/status output into `Local services`, `Cloud providers`, and remote integrations, with Base URL and CLI path display rules distinct from API-key masking.
- Added local-first welcome badges for `SearXNG local`, `Neuledge local`, and `Jina self-hosted`, followed only by explicitly configured cloud badges.
- Updated provider doctor output so missing local services are non-blocking hints and configured local services report `local/self-hosted`.
- Updated fork docs with Phase 6 setup order, cloud boundary copy, service-config wording, and concrete merge-preservation files/tests.

## Task Commits

Each task was committed atomically:

1. **Task 1: Split key-manager output into local services and cloud providers** - `a1dd59892` (feat)
2. **Task 2: Show local readiness first in welcome and provider status surfaces** - `ec1d0d203` (feat)
3. **Task 3: Update fork docs and run final Phase 6 focused verification** - `d27d38998` (docs)

## Files Created/Modified

- `src/resources/extensions/gsd/key-manager.ts` - Local/cloud provider grouping, Base URL/CLI path display, destructive confirmation copy, and local shape-only validation.
- `src/resources/extensions/gsd/doctor-providers.ts` - Local services and Cloud providers report grouping with local/self-hosted and explicit cloud fallback source labels.
- `src/resources/extensions/gsd/commands-config.ts` - Resource-build-safe local service constants and validation mirror for `/gsd config`.
- `src/welcome-screen.ts` - Local readiness badges before explicit cloud provider badges.
- `src/resources/extensions/gsd/tests/key-manager.test.ts` - Coverage for local grouping, URL userinfo redaction, CLI path display, and local shape-only validation.
- `src/resources/extensions/gsd/tests/doctor-providers.test.ts` - Coverage for local non-blocking hints, configured local status, and cloud provider/fallback labels.
- `src/tests/welcome-screen.test.ts` - Coverage for local-only, cloud-only, and mixed local/cloud badge ordering.
- `docs/fork/LOCAL_FIRST_POLICY.md` - Phase 6 setup/status policy.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Phase 6 onboarding/provider UX notes.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Concrete Phase 6 files and focused tests.
- `.planning/phases/06-local-first-onboarding-and-provider-ux/06-03-SUMMARY.md` - This execution summary.

## Decisions Made

- Resource extension files do not import `src/local-first-setup.ts` directly because `tsconfig.resources.json` compiles only under `src/resources`; small mirrored constants keep the bundled extension build portable.
- Local service values are displayed and tested as service config values, not secrets, except Base URLs still redact URL userinfo.
- Hosted providers remain visible as Cloud providers or explicit cloud fallbacks only when configured/listed as optional provider choices.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Kept resource-extension builds self-contained**
- **Found during:** Task 2 (Show local readiness first in welcome and provider status surfaces)
- **Issue:** `npm run build -- --skip-web` failed because resource-extension files imported `src/local-first-setup.ts`, which is outside `tsconfig.resources.json` `rootDir`. A pre-existing `commands-config.ts` import hit the same blocker.
- **Fix:** Mirrored the small local-service label/config/validation constants inside resource-extension files and removed cross-root imports from key-manager, doctor-providers, and commands-config.
- **Files modified:** `src/resources/extensions/gsd/key-manager.ts`, `src/resources/extensions/gsd/doctor-providers.ts`, `src/resources/extensions/gsd/commands-config.ts`
- **Verification:** `npm run build -- --skip-web` passed; key-manager and doctor-provider tests passed.
- **Committed in:** `ec1d0d203`

---

**Total deviations:** 1 auto-fixed (Rule 3)
**Impact on plan:** Build correctness restored without changing provider runtime behavior or adding new architecture.

## Issues Encountered

- `npm run build -- --skip-web` still rebuilt stale web assets through the existing build script path. The build completed successfully both during Task 2 verification and final verification.
- Several touched source/test files had mixed CRLF during edits; they were normalized back to LF before committing to keep diffs reviewable.

## Known Stubs

None. Stub-pattern scan findings were normal test helper defaults, empty arrays used as accumulators, or documentation references to placeholder policy.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/resources/extensions/gsd/tests/key-manager.test.ts` - PASS, 51 tests.
- `npm run build -- --skip-web` - PASS. Existing build script rebuilt stale web standalone assets despite `--skip-web`.
- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/welcome-screen.test.ts src/resources/extensions/gsd/tests/doctor-providers.test.ts` - PASS, 34 tests.
- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/onboarding-local-first.test.ts src/tests/web-onboarding-contract.test.ts src/tests/web-onboarding-presentation.test.ts src/resources/extensions/gsd/tests/key-manager.test.ts src/resources/extensions/gsd/tests/doctor-providers.test.ts` - PASS, 94 tests.
- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/welcome-screen.test.ts` - PASS, 9 tests after build.
- `npm run test:secret-scan` - PASS, 17 tests.
- `rg -n "Local services|Cloud providers|SearXNG local|Neuledge local|Jina self-hosted|Cloud providers send requests to third-party services\\." src/resources/extensions/gsd/key-manager.ts src/resources/extensions/gsd/doctor-providers.ts src/welcome-screen.ts docs/fork/LOCAL_FIRST_POLICY.md docs/fork/CLOUD_DEPENDENCY_INVENTORY.md docs/fork/UPSTREAM_MERGE_STRATEGY.md` - PASS.
- `! rg -n "Hosted optional|Local services stay on infrastructure you configure" src/resources/extensions/gsd/key-manager.ts src/resources/extensions/gsd/doctor-providers.ts src/welcome-screen.ts docs/fork/LOCAL_FIRST_POLICY.md docs/fork/CLOUD_DEPENDENCY_INVENTORY.md docs/fork/UPSTREAM_MERGE_STRATEGY.md` - PASS.
- Docs acceptance greps and negative secret/token copy checks - PASS.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 6 now satisfies UX-01 through UX-05 across CLI onboarding/setup, web onboarding, key-manager, welcome/status, and fork docs. The milestone can move to verification or closeout with focused tests available for future upstream merge checks.

## Self-Check: PASSED

- Verified all created/modified files exist.
- Verified task commits `a1dd59892`, `ec1d0d203`, and `d27d38998` exist in git history.

---
*Phase: 06-local-first-onboarding-and-provider-ux*
*Completed: 2026-05-19*
