---
phase: 06-local-first-onboarding-and-provider-ux
verified: 2026-05-19T19:59:48Z
status: passed
score: 19/19 must-haves verified
overrides_applied: 0
re_verification:
  previous_status: partial
  previous_score: 18/19
  remediations_closed:
    - "Web onboarding local-model config now satisfies required provider onboarding through custom-openai."
  open_items: []
  regressions: []
---

# Phase 6: Local-First Onboarding And Provider UX Verification Report

**Phase Goal:** Setup flows explain and configure local/self-hosted options before paid hosted providers.
**Verified:** 2026-05-19T19:59:48Z
**Status:** passed
**Re-verification:** Yes - after gap closure

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | CLI onboarding presents local model setup before browser/API-key hosted provider setup. | VERIFIED | `src/onboarding.ts` lists `local-model` before browser/API-key options and routes it through `runCustomOpenAIFlow()` with local defaults. |
| 2 | CLI onboarding and `/gsd config` present Local services before Cloud providers. | VERIFIED | `src/onboarding.ts` runs local services before cloud setup; `src/resources/extensions/gsd/commands-config.ts` groups Local services before Cloud providers. |
| 3 | SearXNG/Jina are Base URL values and Neuledge is a CLI path. | VERIFIED | `src/local-first-setup.ts`, `src/onboarding.ts`, `commands-config.ts`, and key-manager metadata use `Base URL`/`CLI path` labels and validation. |
| 4 | Cloud providers use exact boundary copy. | VERIFIED | Exact copy appears in `src/local-first-setup.ts`, `src/web/onboarding-service.ts`, `src/onboarding.ts`, and fork docs. |
| 5 | Hosted provider IDs, env vars, OAuth/API-key flows, and command names remain compatible. | VERIFIED | Required provider catalog preserves hosted IDs; focused tests cover hosted env/API-key/OAuth behavior. |
| 6 | Web onboarding exposes local model, SearXNG, Neuledge Context, and self-hosted Jina during onboarding. | VERIFIED | `src/web/onboarding-service.ts` exposes `local-model`, `searxng`, `neuledge`, and `jina-base-url` in Local services. |
| 7 | Web onboarding keeps local services encouraged but non-blocking. | VERIFIED | `step-optional.tsx` keeps Continue enabled; contract tests assert SearXNG/Neuledge/Jina saves keep required setup locked unless a model/hosted provider is configured. |
| 8 | Web local services appear before Cloud providers with approved copy, labels, examples, and badges. | VERIFIED | `buildServiceGroups()` returns Local services first, Cloud providers second; presentation tests assert exact copy and non-blocking controls. |
| 9 | Local service saves validate service IDs and values on the server. | VERIFIED | `saveServiceConfig()` rejects unknown IDs and validates values before auth/env persistence. |
| 10 | Existing hosted provider API-key and OAuth web flows remain reachable and compatible. | VERIFIED | `web/app/api/onboarding/route.ts` keeps `save_api_key`/OAuth paths separate from `save_service_config`; contract tests cover hosted auth. |
| 11 | Key-manager dashboards and prompts distinguish Local services from Cloud providers. | VERIFIED | `key-manager.ts` groups Local services, Cloud providers, and Remote integrations; tests verify ordering and no legacy hosted labels. |
| 12 | Base URLs and CLI paths are never displayed as API keys. | VERIFIED | `displayCredentialValue()` uses URL redaction for Base URL and raw path display for CLI path; API keys still use `maskKey()`. |
| 13 | Welcome/status surfaces show local readiness badges first. | VERIFIED | `welcome-screen.ts` pushes `LOCAL_SERVICE_CONFIGS` readiness labels before cloud badges; tests verify local-only and mixed ordering. |
| 14 | Cloud badges appear only when cloud providers are explicitly configured. | VERIFIED | `welcome-screen.ts` adds cloud badges only from configured cloud env vars; tests cover cloud-only and mixed cases. |
| 15 | Fork docs describe Phase 6 behavior and hosted compatibility. | VERIFIED | Fork policy, cloud inventory, and merge strategy document local-first setup order, boundary copy, and hosted compatibility. |
| 16 | Saving web onboarding local-model config satisfies required provider onboarding through custom-openai. | VERIFIED | `saveLocalModelConfig()` writes `custom-openai`; `buildProviderState()` counts it as configured; contract test passes. |
| 17 | After saving local-model, onboarding reports `locked=false` and `required.satisfiedBy.providerId=custom-openai`. | VERIFIED | `web-onboarding-contract.test.ts` asserts `required.satisfiedBy` is `{ providerId: "custom-openai", source: "auth_file" }`, `locked=false`, and `lockReason=null`. |
| 18 | SearXNG, Neuledge Context, and self-hosted Jina service saves remain non-blocking optional local services. | VERIFIED | Contract tests assert those saves update env/auth and keep `required.satisfied=false` with `lockReason="required_setup"`. |
| 19 | Existing hosted provider required onboarding behavior remains unchanged. | VERIFIED | Contract tests assert env-backed `github-copilot`, saved `openai`, validation failure, logout, and bridge-refresh behavior still work. |

**Score:** 19/19 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/local-first-setup.ts` | Shared local/cloud setup metadata and validation | VERIFIED | Exists, substantive, data-only; SDK artifact check passed. |
| `src/onboarding.ts` | CLI local-first onboarding | VERIFIED | Local model and local services precede hosted/cloud setup. |
| `src/wizard.ts` | Stored env hydration | VERIFIED | Hydrates SearXNG, Neuledge, Jina base URL, and custom OpenAI env values. |
| `src/resources/extensions/gsd/commands-config.ts` | `/gsd config` grouping and labels | VERIFIED | Local services before Cloud providers with value-specific prompts. |
| `src/web/onboarding-service.ts` | Web onboarding state, service saves, and required provider satisfaction | VERIFIED | `custom-openai` is in required provider state; local service groups remain optional. |
| `web/app/api/onboarding/route.ts` | `save_service_config` route dispatch | VERIFIED | Dispatches local service saves while preserving hosted auth actions. |
| `web/lib/gsd-workspace-store.tsx` | Browser save action | VERIFIED | Posts `save_service_config` and syncs returned onboarding state. |
| `web/components/gsd/onboarding/step-optional.tsx` | Services UI | VERIFIED | Renders Local services before Cloud providers and keeps Continue enabled. |
| `src/resources/extensions/gsd/key-manager.ts` | Provider grouping/display rules | VERIFIED | Distinct Base URL, CLI path, and API-key display behavior. |
| `src/resources/extensions/gsd/doctor-providers.ts` | Provider status grouping | VERIFIED | Local services are non-blocking hints or local/self-hosted ready states. |
| `src/welcome-screen.ts` | Startup readiness badges | VERIFIED | SDK pattern check missed dynamic label use; manual trace and tests verify local readiness labels first. |
| `docs/fork/*.md` | Phase 6 policy and merge docs | VERIFIED | Local-first setup order, boundary copy, and hosted compatibility documented. |
| `src/tests/web-onboarding-contract.test.ts` | Local-model unlock and hosted regression contracts | VERIFIED | Focused tests pass and cover prior gap. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `src/local-first-setup.ts` | `src/onboarding.ts` | Shared labels/examples/validation | WIRED | SDK key-link check passed. |
| `src/local-first-setup.ts` | `commands-config.ts` | Adapted local/cloud setup catalog | WIRED | SDK key-link check passed. |
| `src/wizard.ts` | Provider runtime | Env hydration | WIRED | Local service values flow into runtime env vars. |
| `src/local-first-setup.ts` | `src/web/onboarding-service.ts` | Server metadata and validation | WIRED | Web service imports shared config and validation. |
| `src/web/onboarding-service.ts` | `step-optional.tsx` | `optional.serviceGroups` | WIRED | Server state feeds UI group rendering. |
| `step-optional.tsx` | `web/app/api/onboarding/route.ts` | Store `save_service_config` action | WIRED | UI -> store -> API -> service path verified. |
| `key-manager.ts` | `doctor-providers.ts` | `PROVIDER_REGISTRY` | WIRED | Doctor/status derives provider metadata from key-manager registry. |
| `src/web/onboarding-service.ts` | `src/tests/web-onboarding-contract.test.ts` | Local-model contract | WIRED | SDK key-link check passed. |
| `src/web/onboarding-service.ts` | `required.satisfiedBy` | Provider evaluation | WIRED | `buildState()` selects configured `custom-openai` after local-model save. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `src/onboarding.ts` | local service readiness | `LOCAL_SERVICE_CONFIGS`, `AuthStorage`, `process.env` | Yes | FLOWING |
| `src/web/onboarding-service.ts` | `required.satisfiedBy` | `saveLocalModelConfig()` -> AuthStorage/models.json -> `buildProviderState()` | Yes | FLOWING |
| `src/web/onboarding-service.ts` | `optional.serviceGroups` | Shared local catalog plus auth/env state | Yes | FLOWING |
| `step-optional.tsx` | `serviceGroups` | Workspace store state from onboarding API | Yes | FLOWING |
| `key-manager.ts` | key/service statuses | `PROVIDER_REGISTRY`, AuthStorage, env vars | Yes | FLOWING |
| `doctor-providers.ts` | provider checks | provider registry, auth/env/model checks | Yes | FLOWING |
| `welcome-screen.ts` | readiness badges | env vars hydrated by wizard | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Focused Phase 6 regression suite | `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/web-onboarding-contract.test.ts src/tests/web-onboarding-presentation.test.ts src/tests/integration/web-mode-onboarding.test.ts src/tests/onboarding-local-first.test.ts src/tests/welcome-screen.test.ts src/resources/extensions/gsd/tests/doctor-providers.test.ts src/resources/extensions/gsd/tests/key-manager.test.ts` | 108 tests passed | PASS |
| Secret scan | `npm run test:secret-scan` | 17 tests passed | PASS |
| Schema drift | `gsd-sdk query verify.schema-drift "06"` | `drift_detected=false`, `blocking=false` | PASS |
| SDK artifact checks | `gsd-sdk query verify.artifacts` for plans 06-01..06-04 | 13/14 direct checks pass; `welcome-screen.ts` false negative due dynamic label import, manually verified | PASS_WITH_NOTE |
| SDK key-link checks | `gsd-sdk query verify.key-links` for plans 06-01..06-04 | 11/11 verified | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| UX-01 | 06-01 | CLI onboarding presents local/self-hosted setup paths before paid API-key paths. | SATISFIED | Local model and local service setup precede browser/API-key/cloud setup. |
| UX-02 | 06-02, 06-04 | Web onboarding exposes local model, SearXNG, Neuledge Context, and self-hosted page reader configuration. | SATISFIED | Web exposes all four local rows; local-model now unlocks required onboarding through `custom-openai`. |
| UX-03 | 06-01, 06-03 | Key manager and setup commands distinguish API keys from local service base URLs. | SATISFIED | `/gsd config` and key-manager use Base URL/CLI path/service config labels and display rules. |
| UX-04 | 06-03 | Welcome/status surfaces show configured local services without implying paid APIs are required. | SATISFIED | Welcome badges and doctor/status output show local readiness and non-blocking local hints. |
| UX-05 | 06-01, 06-02, 06-03, 06-04 | Existing hosted provider flows continue to work when explicitly configured. | SATISFIED | Hosted provider IDs and API-key/OAuth flows remain; focused tests cover hosted auth, env source, logout, and bridge refresh. |

No orphaned Phase 6 requirements found in `.planning/REQUIREMENTS.md`; UX-01 through UX-05 are all claimed by phase plans and verified above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---:|---|---|---|
| `src/welcome-screen.ts` | n/a | SDK artifact false-negative for literal `SearXNG local` | Info | Label is supplied dynamically from `LOCAL_SERVICE_CONFIGS`; manual trace and tests verify behavior. |
| phase-owned tests | various | Secret-shaped placeholder strings in older key-manager/integration tests | Info | `npm run test:secret-scan` passes; 06-04 contract tests use harmless local placeholders. |

### Human Verification Required

None. The phase goal is satisfied by statically traceable state/wiring plus focused CLI/web contract and presentation tests.

### Gaps Summary

No blocking gaps remain. The prior gap is closed: web onboarding local-model setup now saves through the existing `custom-openai` path, appears in required provider state, and unlocks onboarding without requiring a hosted provider. SearXNG, Neuledge Context, and self-hosted Jina remain visible, configurable, and non-blocking, while hosted provider compatibility is preserved.

---

_Verified: 2026-05-19T19:59:48Z_
_Verifier: Claude (gsd-verifier)_
