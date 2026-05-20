---
phase: 06-local-first-onboarding-and-provider-ux
plan: 01
subsystem: cli-onboarding
tags: [local-first, onboarding, provider-config, auth-storage, node-test]

requires:
  - phase: 02-searxng-first-search
    provides: SearXNG provider and `SEARXNG_BASE_URL` runtime behavior
  - phase: 04-neuledge-documentation-context
    provides: Neuledge Context runtime selection through `NEULEDGE_CONTEXT_BIN`
  - phase: 05-self-hosted-page-extraction
    provides: self-hosted Jina Reader behavior through `JINA_BASE_URL`
provides:
  - Shared local/cloud setup metadata for CLI and setup-command surfaces
  - Local-first CLI onboarding order for local models and local services
  - Focused local-first onboarding contract tests
affects: [phase-06, web-onboarding, key-manager, welcome-status]

tech-stack:
  added: []
  patterns: [data-only setup catalog, auth-storage-backed local service config, Node built-in test contracts]

key-files:
  created:
    - src/local-first-setup.ts
    - src/tests/onboarding-local-first.test.ts
  modified:
    - src/onboarding.ts
    - src/wizard.ts
    - src/resources/extensions/gsd/commands-config.ts
    - src/resources/extensions/gsd/commands-bootstrap.ts
    - src/resources/extensions/gsd/commands/catalog.ts
    - src/resources/extensions/gsd/commands/handlers/core.ts

key-decisions:
  - "Reuse existing AuthStorage for local service values while labeling them as Base URL or CLI path in setup surfaces."
  - "Configure local models through the existing custom-openai models.json path, using `ollama` as the allowed local placeholder key."
  - "Keep hosted provider IDs and explicit hosted search/provider flows compatible while placing local options first."

patterns-established:
  - "Local-first setup catalog: shared data-only metadata feeds CLI setup, env hydration, and tests."
  - "Shape-only validation: local base URLs are normalized, and Neuledge CLI paths are accepted without execution."

requirements-completed: [UX-01, UX-03, UX-05]

duration: 10min
completed: 2026-05-19
---

# Phase 06 Plan 01: Update CLI Onboarding And Setup Command Catalog Summary

**Local-first CLI setup catalog and onboarding flow for local models, SearXNG, Neuledge Context, and self-hosted Jina before cloud providers**

## Performance

- **Duration:** 10 min
- **Started:** 2026-05-19T17:37:06Z
- **Completed:** 2026-05-19T17:46:43Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- Added `src/local-first-setup.ts` as a data-only catalog for local service setup, cloud provider copy, examples, validation kinds, and URL normalization.
- Updated CLI onboarding to offer a local/OpenAI-compatible model path first, then local services, then explicit cloud-provider setup.
- Hydrated stored `SEARXNG_BASE_URL`, `NEULEDGE_CONTEXT_BIN`, and `JINA_BASE_URL` values from auth storage into `process.env`.
- Updated `/gsd config` and command help language so broad setup surfaces are not described as API-key-only.
- Added focused tests covering local service order, validation, env hydration, and `/gsd config` value labels.

## Task Commits

1. **Task 1: Create shared local-first setup metadata and hydrate local service values** - `ef60ee40d` (feat)
2. **Task 2: Reorder first-run CLI onboarding around local model and local services** - `808a2dbab` (feat)
3. **Task 3: Add focused tests for local-first CLI setup contracts** - `aadb75161` (test)

## Files Created/Modified

- `src/local-first-setup.ts` - Shared local/cloud setup metadata, URL normalization, and local service validation.
- `src/onboarding.ts` - Local model path, local service prompts, cloud boundary copy, and SearXNG-first web search setup ordering.
- `src/wizard.ts` - Runtime env hydration for Neuledge and self-hosted Jina values stored in auth storage.
- `src/resources/extensions/gsd/commands-config.ts` - `/gsd config` local services before cloud providers, with Base URL/CLI path/API key labels.
- `src/resources/extensions/gsd/commands-bootstrap.ts` - Broad command descriptions updated away from API-key-only wording.
- `src/resources/extensions/gsd/commands/catalog.ts` - Broad command descriptions updated away from API-key-only wording.
- `src/resources/extensions/gsd/commands/handlers/core.ts` - Help/setup text updated away from API-key-only wording.
- `src/tests/onboarding-local-first.test.ts` - Contract tests for local-first setup metadata, validation, env hydration, and command labels.

## Decisions Made

- Existing hosted provider flows were preserved instead of adding new runtime providers.
- Local model setup reuses the `custom-openai` auth/model configuration path from `models.json`.
- Local service validation remains shape-only and does not execute the Neuledge path or call local services.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Several target files had pre-existing CRLF/LF noise. Before committing, touched files were normalized so the task commits contain semantic changes rather than whole-file line-ending diffs.

## Known Stubs

None. Prompt placeholder strings in `src/onboarding.ts` are interactive input placeholders, not unwired implementation stubs.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/onboarding-local-first.test.ts src/resources/extensions/gsd/tests/key-manager.test.ts src/tests/provider.test.ts` - PASS, 73 tests.
- `rg -n "Local services|Cloud providers|Cloud providers send requests to third-party services\.|SEARXNG_BASE_URL|NEULEDGE_CONTEXT_BIN|JINA_BASE_URL" src/local-first-setup.ts src/onboarding.ts src/wizard.ts src/resources/extensions/gsd/commands-config.ts` - PASS.
- `! rg -n "Hosted optional|Local services stay on infrastructure you configure" src/local-first-setup.ts src/onboarding.ts src/resources/extensions/gsd/commands-config.ts` - PASS.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 06-02 can reuse `src/local-first-setup.ts` for web onboarding state and presentation. Plan 06-03 should continue aligning key-manager/welcome/status displays with the same local service labels and cloud boundary copy.

## Self-Check: PASSED

- Verified all created/modified files exist.
- Verified task commits `ef60ee40d`, `808a2dbab`, and `aadb75161` exist in git history.

---
*Phase: 06-local-first-onboarding-and-provider-ux*
*Completed: 2026-05-19*
