---
phase: 06-local-first-onboarding-and-provider-ux
verified: 2026-05-19T18:47:36Z
status: gaps_found
score: 18/19 must-haves verified
overrides_applied: 0
gaps:
  - truth: "Web onboarding exposes local model, SearXNG, Neuledge Context, and self-hosted Jina configuration during onboarding."
    status: partial
    reason: "Web onboarding exposes and saves the local model service, but the saved custom-openai/local model config is not included in the required provider state, so onboarding remains locked until a hosted/cloud provider is configured."
    artifacts:
      - path: "src/web/onboarding-service.ts"
        issue: "saveServiceConfig('local-model') writes custom-openai auth/models.json, but REQUIRED_PROVIDER_CATALOG excludes custom-openai and buildProviderState() only evaluates that catalog."
      - path: "src/tests/web-onboarding-contract.test.ts"
        issue: "No contract test asserts that saving local-model unlocks onboarding; existing tests only prove other local services keep required auth locked."
    missing:
      - "Include the local/OpenAI-compatible custom-openai path in required onboarding satisfaction, or otherwise make saved local-model setup unlock web onboarding."
      - "Add a web onboarding contract test asserting save_service_config local-model sets required.satisfiedBy.providerId to custom-openai and locked=false."
---

# Phase 6: Local-First Onboarding And Provider UX Verification Report

**Phase Goal:** Setup flows explain and configure local/self-hosted options before paid hosted providers.
**Verified:** 2026-05-19T18:47:36Z
**Status:** gaps_found
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | CLI onboarding presents local model and local service setup first. | VERIFIED | `src/onboarding.ts:330-331` lists local/OpenAI-compatible model before browser/API-key choices; `src/onboarding.ts:223` runs local services before hosted search/tool setup. |
| 2 | Web onboarding exposes SearXNG, Neuledge, and self-hosted page reader. | VERIFIED | `src/web/onboarding-service.ts:786-798` builds Local services before Cloud providers; `web/components/gsd/onboarding/step-optional.tsx:220-257` renders those groups. |
| 3 | Key manager distinguishes base URLs from API keys. | VERIFIED | `src/resources/extensions/gsd/key-manager.ts:143-157` displays Base URL, CLI path, and API key values differently; dashboard groups Local services before Cloud providers. |
| 4 | Hosted flows still work when selected. | VERIFIED | Hosted provider IDs remain in `src/local-first-setup.ts:47-63` and `src/web/onboarding-service.ts:190-202`; focused tests passed for hosted validation/logout paths. |
| 5 | CLI and `/gsd config` present Local services before Cloud providers. | VERIFIED | `src/resources/extensions/gsd/commands-config.ts:79-91` constructs local entries before cloud entries; `src/resources/extensions/gsd/commands-config.ts:126-128` prints the grouped status in that order. |
| 6 | SearXNG/Jina are Base URL values and Neuledge is a CLI path. | VERIFIED | `src/local-first-setup.ts:17-45`, `src/onboarding.ts:509-533`, and `src/resources/extensions/gsd/key-manager.ts:48-50` use the required labels and validation classes. |
| 7 | Cloud boundary copy is exact where cloud providers are presented. | VERIFIED | Exact copy appears in `src/local-first-setup.ts:3`, `src/onboarding.ts:38`, `src/web/onboarding-service.ts:188`, and docs. |
| 8 | Web onboarding exposes a local model setup surface before cloud providers. | FAILED | `src/web/onboarding-service.ts:802-814` exposes local-model, and `src/web/onboarding-service.ts:849-881` saves it, but `src/web/onboarding-service.ts:190-202` excludes `custom-openai` from required providers; `buildState()` only unlocks from `buildProviderState()` at `src/web/onboarding-service.ts:915-929`. |
| 9 | Web local services are encouraged but non-blocking. | VERIFIED | `web/components/gsd/onboarding/step-optional.tsx:233-237` renders the empty state; `web/components/gsd/onboarding/step-optional.tsx:276-281` keeps Continue enabled. |
| 10 | Local service saves validate IDs and values on the server. | VERIFIED | `src/web/onboarding-service.ts:540-563` rejects unknown services and validates service values server-side before persisting/env hydration. |
| 11 | Existing hosted API-key and OAuth web flows remain reachable. | VERIFIED | `web/app/api/onboarding/route.ts:81-109` keeps `save_api_key` and OAuth dispatch separate from `save_service_config`; focused tests passed. |
| 12 | Key-manager dashboards and prompts distinguish Local services from Cloud providers. | VERIFIED | `src/resources/extensions/gsd/key-manager.ts:45-50`, `src/resources/extensions/gsd/key-manager.ts:241-270`, and dashboard tests cover grouping and labels. |
| 13 | Base URLs and CLI paths are never displayed as API keys. | VERIFIED | `src/resources/extensions/gsd/key-manager.ts:143-145` uses URL redaction/path display instead of `maskKey()` for local service values. |
| 14 | Welcome/status surfaces show local readiness badges first. | VERIFIED | `src/welcome-screen.ts:67-81` appends `LOCAL_SERVICE_CONFIGS` readiness labels before cloud badges; tests assert ordering. |
| 15 | Cloud badges appear only when cloud providers are explicitly configured. | VERIFIED | `src/welcome-screen.ts:72-81` only adds cloud labels when the corresponding env var is set. |
| 16 | Fork docs describe Phase 6 behavior and hosted compatibility. | VERIFIED | `docs/fork/LOCAL_FIRST_POLICY.md:60-64`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:76-83`, and `docs/fork/UPSTREAM_MERGE_STRATEGY.md:47` document order, service-config wording, and hosted compatibility. |
| 17 | Stored local service values hydrate into runtime env vars. | VERIFIED | `src/wizard.ts:10-25` maps SearXNG, Neuledge, Jina, and custom OpenAI-compatible auth values to env vars; tests passed. |
| 18 | No legacy `Hosted optional` copy remains in phase-owned surfaces. | VERIFIED | Negative scan found no `Hosted optional` or deprecated local-services copy in phase-owned code/docs. |
| 19 | Review advisory warnings are assessed. | VERIFIED | WR-01 is promoted to a blocking gap because it prevents the web local model path from satisfying onboarding. WR-02 is recorded as a warning because it can misreport a later valid key after an empty placeholder but does not directly block provider execution. |

**Score:** 18/19 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/local-first-setup.ts` | Shared local/cloud setup catalog and validation | VERIFIED | Exists, substantive, data-only; exports labels, configs, normalization, validation. |
| `src/onboarding.ts` | CLI local-first onboarding | VERIFIED | Local model option precedes browser/API-key; local services precede cloud setup. |
| `src/wizard.ts` | Stored env hydration | VERIFIED | Hydrates `SEARXNG_BASE_URL`, `NEULEDGE_CONTEXT_BIN`, `JINA_BASE_URL`, and `CUSTOM_OPENAI_API_KEY`. |
| `src/resources/extensions/gsd/commands-config.ts` | `/gsd config` local/cloud grouping | VERIFIED | Local services before Cloud providers with value-specific labels. |
| `src/web/onboarding-service.ts` | Web onboarding state and saves | PARTIAL | Service groups and saves exist; local-model save is not wired into required onboarding satisfaction. |
| `web/app/api/onboarding/route.ts` | `save_service_config` route dispatch | VERIFIED | Dispatches local service saves and preserves hosted `save_api_key`. |
| `web/lib/gsd-workspace-store.tsx` | Browser store save action | VERIFIED | Posts `save_service_config` and uses service-config status copy. |
| `web/components/gsd/onboarding/step-optional.tsx` | Services UI | VERIFIED | Renders Local services then Cloud providers, Save service rows, empty/error copy, and enabled Continue. |
| `src/resources/extensions/gsd/key-manager.ts` | Key manager local/cloud grouping | VERIFIED | Distinct value labels and display/masking rules. |
| `src/resources/extensions/gsd/doctor-providers.ts` | Provider status local/cloud grouping | VERIFIED | Local services are non-blocking hints or local/self-hosted ready states. |
| `src/welcome-screen.ts` | Startup readiness badges | VERIFIED | SDK pattern check missed dynamic label use, but manual trace and tests verify local readiness labels first. |
| `docs/fork/*.md` | Fork policy/inventory/merge docs | VERIFIED | Phase 6 order, boundary copy, and hosted compatibility documented. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `src/local-first-setup.ts` | `src/onboarding.ts` | Shared labels/configs/validation | WIRED | SDK key-link check passed. |
| `src/local-first-setup.ts` | `src/resources/extensions/gsd/commands-config.ts` | Mirrored/adapted setup catalog | WIRED | SDK key-link check passed; resource-build-safe constants are mirrored. |
| `src/wizard.ts` | Provider runtime | Env hydration | WIRED | `loadStoredEnvKeys()` maps local service auth values into runtime env. |
| `src/local-first-setup.ts` | `src/web/onboarding-service.ts` | Server metadata and validation | WIRED | Imports shared configs and validation. |
| `src/web/onboarding-service.ts` | `step-optional.tsx` | `optional.serviceGroups` | WIRED | Server state feeds UI group rendering. |
| `step-optional.tsx` | `web/app/api/onboarding/route.ts` | Store `save_service_config` action | WIRED | UI calls store action; route dispatches to service. |
| `key-manager.ts` | `doctor-providers.ts` | `PROVIDER_REGISTRY` | WIRED | Doctor/status derives provider metadata from key manager registry. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `src/onboarding.ts` | local service readiness | `LOCAL_SERVICE_CONFIGS` + `AuthStorage` + `process.env` | Yes | FLOWING |
| `src/web/onboarding-service.ts` | `optional.serviceGroups` | Shared catalog + auth storage/env/model config | Partial | HOLLOW for local-model required unlock; service row state is real, required-state wiring is missing. |
| `step-optional.tsx` | `serviceGroups` | Workspace store server state | Yes | FLOWING |
| `key-manager.ts` | key statuses | `PROVIDER_REGISTRY`, `AuthStorage`, env vars | Yes | FLOWING; WR-02 warning for empty-placeholder ordering edge case. |
| `doctor-providers.ts` | provider checks | registry + auth/env/model checks | Yes | FLOWING |
| `welcome-screen.ts` | readiness badges | env vars hydrated by wizard | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Focused Phase 6 tests pass | `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/onboarding-local-first.test.ts src/tests/web-onboarding-contract.test.ts src/tests/web-onboarding-presentation.test.ts src/resources/extensions/gsd/tests/key-manager.test.ts src/resources/extensions/gsd/tests/doctor-providers.test.ts src/tests/welcome-screen.test.ts` | 103 passing, 0 failing | PASS |
| SDK artifact checks | `gsd-sdk query verify.artifacts` for plans 06-01..06-03 | 11/12 direct checks pass; `welcome-screen.ts` false negative due dynamic label import, manually verified | PASS_WITH_NOTE |
| SDK key-link checks | `gsd-sdk query verify.key-links` for plans 06-01..06-03 | 9/9 verified | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| UX-01 | 06-01 | CLI onboarding presents local/self-hosted setup paths before paid API-key paths. | SATISFIED | CLI local model and local service steps precede cloud/API-key setup. |
| UX-02 | 06-02 | Web onboarding exposes local model, SearXNG, Neuledge Context, and self-hosted page reader configuration. | PARTIAL | Exposed and saveable, but local-model save cannot satisfy/unlock web onboarding. |
| UX-03 | 06-01, 06-03 | Key manager and setup commands distinguish API keys from local service base URLs. | SATISFIED | Value labels, display functions, dashboard grouping, and tests verify distinction. |
| UX-04 | 06-03 | Welcome/status surfaces show configured local services without implying paid APIs are required. | SATISFIED | Welcome and doctor/status surfaces show local/self-hosted readiness first and missing locals as non-blocking hints. |
| UX-05 | 06-01, 06-02, 06-03 | Existing hosted provider flows continue to work when explicitly configured. | SATISFIED_WITH_WARNING | Hosted IDs, API-key/OAuth route dispatch, and tests remain; WR-02 status-report edge case should be fixed but does not block provider execution. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---:|---|---|---|
| `src/web/onboarding-service.ts` | 190 | Required provider catalog excludes `custom-openai` while local-model save writes that provider. | Blocker | Web local model setup is exposed but cannot unlock onboarding. |
| `src/resources/extensions/gsd/key-manager.ts` | 246 | First empty credential causes provider to report unconfigured even if later credentials are valid. | Warning | Can misreport configured hosted providers after an empty skipped placeholder; advisory review warning WR-02. |
| `src/onboarding.ts` and web store/UI files | various | `placeholder` and `return null` grep matches | Info | Interactive placeholders and normal nullable UI parsing paths, not stubs. |

### Human Verification Required

None for this verification result. The blocking issue is statically traceable and supported by existing contract-test behavior.

### Gaps Summary

Phase 6 achieved most local-first presentation and provider-management goals across CLI onboarding, `/gsd config`, web service rows, key-manager, welcome/status, and fork docs. The remaining blocker is web onboarding's local model path: it is visible and can save `custom-openai` configuration, but web onboarding required-state logic does not count that saved local model as satisfying required setup. That means web users still need a hosted/cloud provider to proceed, which contradicts the local-first onboarding goal.

---

_Verified: 2026-05-19T18:47:36Z_
_Verifier: Claude (gsd-verifier)_
