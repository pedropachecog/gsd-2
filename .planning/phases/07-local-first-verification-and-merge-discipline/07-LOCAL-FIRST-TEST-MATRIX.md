# Phase 07 Local-First Focused Test Matrix

This matrix is the focused verification record for Plan 07-01. It organizes the existing deterministic local-first tests so a maintainer can run one command after an upstream merge without live Docker, live local services, hosted API credentials, or a broad end-to-end suite.

## Focused Command

```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs \
  --experimental-strip-types \
  --experimental-test-isolation=process \
  --test \
  src/tests/provider.test.ts \
  src/tests/search-provider-command.test.ts \
  src/tests/search-searxng.test.ts \
  src/tests/search-tavily.test.ts \
  src/tests/llm-context-searxng.test.ts \
  src/tests/llm-context-tavily.test.ts \
  src/tests/docs-backend-provider.test.ts \
  src/tests/docs-neuledge.test.ts \
  src/tests/docs-context7-compat.test.ts \
  src/tests/fetch-page-provider.test.ts \
  src/tests/url-utils.test.ts \
  src/tests/onboarding-local-first.test.ts \
  src/tests/web-onboarding-contract.test.ts \
  src/tests/integration/web-onboarding-presentation.test.ts \
  src/tests/integration/web-mode-onboarding.test.ts \
  src/resources/extensions/gsd/tests/key-manager.test.ts \
  src/resources/extensions/gsd/tests/doctor-providers.test.ts \
  src/tests/welcome-screen.test.ts
```

Result: passed on 2026-05-19 in Plan 07-01 Task 2 with `231` passing tests, `0` failures, `0` skipped, and TAP duration `88420.543906ms`.

## Requirement Matrix

| Requirement | Behavior | Exact test files | Required local-first / hosted-fallback assertion | Decisions |
|-------------|----------|------------------|--------------------------------------------------|-----------|
| TEST-01 | Local-first provider resolution and explicit hosted-provider overrides. | `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-tavily.test.ts` | `auto` prefers SearXNG when `SEARXNG_BASE_URL` is configured with hosted keys; explicit hosted providers win when credentialed; explicit SearXNG without `SEARXNG_BASE_URL` returns setup guidance and no hosted fallback. | D-01, D-02, D-04, D-05, D-07 |
| TEST-02 | SearXNG search and SearXNG-backed `search_and_read` behavior. | `src/tests/search-searxng.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/llm-context-tavily.test.ts` | SearXNG uses `/search?format=json`, maps freshness/domain behavior, and `search_and_read` composes SearXNG results through shared page extraction while failing if hosted search providers are fetched in local-first auto mode. | D-01, D-02, D-03, D-04, D-05, D-07 |
| TEST-03 | Neuledge/Context7 backend selection boundaries. | `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, `src/tests/docs-context7-compat.test.ts` | Configured Neuledge wins in docs `auto`; explicit or auto Neuledge without setup returns local setup guidance and does not use hosted Context7; explicit Context7 compatibility remains covered. | D-01, D-02, D-03, D-04, D-05, D-07 |
| TEST-04 | Self-hosted Jina, hosted Jina, direct extraction, Ollama Cloud, and private/internal URL boundaries. | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts` | Page extraction `auto` uses self-hosted Jina when `JINA_BASE_URL` exists and direct local extraction otherwise; hosted Jina and Ollama Cloud are explicit only; private/internal URLs fail before any provider dispatch. | D-01, D-02, D-03, D-04, D-05, D-07 |
| TEST-05 | Onboarding, key-manager, doctor/status, and welcome local-service setup contracts. | `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/tests/integration/web-onboarding-presentation.test.ts`, `src/tests/integration/web-mode-onboarding.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, `src/tests/welcome-screen.test.ts` | Local services appear before Cloud providers; SearXNG and Jina values are Base URL config, Neuledge is CLI path config, local-model setup unlocks required onboarding, and cloud fallback visibility states that Cloud providers send requests to third-party services. | D-01, D-02, D-03, D-04, D-05, D-06 |

### Existing Assertion Ownership

| Requirement | Exact passing test names proving the row |
|-------------|------------------------------------------|
| TEST-01 | `auto prefers SearXNG when SearXNG configured with hosted keys`; `explicit hosted providers win when credentialed and SearXNG is configured`; `preferences.md explicit hosted provider remains selected over env-based auto when credentialed and SearXNG is configured`; `explicit SearXNG without SEARXNG_BASE_URL returns setup guidance and no hosted fallback`; `notify message shows explicit SearXNG setup guidance and effective none`; `explicit Tavily with TAVILY_API_KEY and SEARXNG_BASE_URL still uses hosted Tavily` |
| TEST-02 | `search-the-web uses SearXNG /search JSON endpoint, maps results, and ignores number_of_results=0`; `SearXNG freshness maps day week month year to time_range`; `malformed SEARXNG_BASE_URL fails with SearXNG setup guidance and no hosted fallback`; `unreachable SearXNG fails with SearXNG setup guidance and no hosted fallback`; `search_and_read uses SearXNG search results and fetches only the top maxUrls pages via the shared page reader`; `search_and_read auto uses SearXNG before hosted providers when SEARXNG_BASE_URL is configured` |
| TEST-03 | `auto prefers Neuledge when NEULEDGE_CONTEXT_BIN is configured`; `explicit Neuledge without NEULEDGE_CONTEXT_BIN returns setup guidance and no hosted fallback`; `auto without NEULEDGE_CONTEXT_BIN returns setup guidance and no hosted fallback`; `explicit Context7 selects hosted documentation backend compatibility`; `resolve_library and get_library_docs keep documentation tool parameter names`; `Neuledge adapter uses argument arrays for context list and context query`; `Neuledge adapter source preserves lazy local command boundary` |
| TEST-04 | `auto uses self-hosted Jina when JINA_BASE_URL is configured`; `auto uses direct extraction without JINA_BASE_URL even when hosted keys exist`; `registered fetch_page auto uses self-hosted Jina from JINA_BASE_URL and keeps content clean`; `registered fetch_page auto uses direct extraction without JINA_BASE_URL even when hosted keys exist`; `explicit hosted Jina uses r.jina.ai and hosted authorization only`; `explicit Ollama Cloud uses web_fetch only when selected`; `blocked private URLs fail before any provider dispatch`; `registered fetch_page blocks private URLs before any provider dispatch`; `search_and_read skips private SearXNG result URLs before self-hosted or hosted page providers` |
| TEST-05 | `local service setup catalog keeps local-first order and copy`; `local service validation normalizes base URLs and accepts CLI paths`; `loadStoredEnvKeys hydrates local service values from auth storage`; `/gsd config TOOL_KEYS put local services first and use value-specific labels`; `boot and onboarding routes expose locked required state plus explicitly skippable optional setup when auth is missing`; `save_service_config for local-model satisfies required onboarding through custom-openai`; `save_service_config persists local services, updates env, and keeps required auth lock unchanged`; `PROVIDER_REGISTRY groups local services and cloud providers without legacy hosted labels`; `getAllKeyStatuses displays local CLI paths as paths and not masked API keys`; `formatKeyDashboard renders Local services before Cloud providers`; `testProviderKey shape-validates local service values without live calls`; `renders local readiness badges first for local-only services`; `renders cloud badges only when cloud providers are configured`; `renders local readiness before cloud availability when both are configured` |

## Hosted Fallback Boundary Matrix

| Surface | Local/self-hosted auto proof | Explicit hosted compatibility proof | No silent hosted fallback proof |
|---------|------------------------------|-------------------------------------|--------------------------------|
| Search provider resolution | `src/tests/provider.test.ts` proves `auto` prefers SearXNG when configured with hosted keys. | `src/tests/provider.test.ts` proves explicit Tavily, Brave, and Ollama win when credentialed and SearXNG is configured. | `src/tests/provider.test.ts` proves explicit SearXNG without `SEARXNG_BASE_URL` returns setup guidance and no hosted fallback. |
| SearXNG search | `src/tests/search-searxng.test.ts` proves `/search` JSON endpoint, freshness mapping, summaries, and domain behavior. | `src/tests/search-tavily.test.ts` keeps hosted Tavily compatibility isolated to explicit hosted/search-provider paths. | `src/tests/search-searxng.test.ts` proves malformed, unreachable, or explicitly missing SearXNG setup does not fetch hosted provider URLs. |
| Search and read | `src/tests/llm-context-searxng.test.ts` proves SearXNG-backed `search_and_read` uses shared extraction and does not fetch hosted search providers in auto mode. | `src/tests/llm-context-tavily.test.ts` keeps hosted Tavily/read compatibility covered as a hosted path. | `src/tests/llm-context-searxng.test.ts` proves explicit SearXNG missing setup returns guidance without fetches and private SearXNG result URLs are skipped before extraction. |
| Documentation context | `src/tests/docs-backend-provider.test.ts` proves `auto` prefers Neuledge when `NEULEDGE_CONTEXT_BIN` is configured. | `src/tests/docs-context7-compat.test.ts` proves the hosted Context7-compatible tool surface remains available. | `src/tests/docs-backend-provider.test.ts` proves auto without Neuledge setup returns guidance that does not use hosted Context7. |
| Page extraction | `src/tests/fetch-page-provider.test.ts` proves `auto` uses self-hosted Jina when `JINA_BASE_URL` exists and direct extraction when it does not. | `src/tests/fetch-page-provider.test.ts` proves explicit hosted Jina and explicit Ollama Cloud fetch are available only when selected. | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, and `src/tests/url-utils.test.ts` prove blocked private/internal URLs do not reach self-hosted, hosted, Ollama, or direct providers. |
| Setup and status UX | `src/tests/onboarding-local-first.test.ts` and `src/tests/web-onboarding-contract.test.ts` prove Local services are first. | `src/tests/web-onboarding-contract.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, and status/welcome tests preserve explicit cloud provider visibility. | `src/resources/extensions/gsd/tests/key-manager.test.ts` and doctor/status tests prove Base URL and CLI path values are service config, not API keys or live hosted checks. |

## No Live Service Requirement

The focused command must not require live Docker, live SearXNG, live Neuledge, live Jina, hosted search APIs, hosted docs APIs, hosted LLM credentials, or hosted page extraction credentials. This follows D-03 and keeps Phase 07 verification deterministic, mocked, and safe for local merge work.

The command uses dummy placeholders only where fixtures need example values: `tvly-test-key`, `BSA-test-key`, `http://127.0.0.1:3000`, `http://localhost:8086`, and `/usr/local/bin/neuledge`.

## Semantic Change Staging

Do not assume this repository is dirty during fork work. Check `git status` first, preserve any real semantic local changes, and stage only explicit owned paths. Plan 07-01 owns only this matrix and its generated plan metadata:

- `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md`
- `.planning/phases/07-local-first-verification-and-merge-discipline/07-01-SUMMARY.md`
- `.planning/STATE.md`, `.planning/ROADMAP.md`, and `.planning/REQUIREMENTS.md` only through the execute-plan metadata update step

Before every commit, inspect scoped status and stage explicit paths only:

```bash
git status --short -- .planning/phases/07-local-first-verification-and-merge-discipline src/tests src/resources/extensions/gsd/tests
git add .planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md
```

Do not stage source tests in this plan unless a later targeted gap plan explicitly owns those files. Per D-08, this file is not a second fork-delta inventory; the authoritative fork-delta inventory remains `docs/fork/UPSTREAM_MERGE_STRATEGY.md` and is updated by Plan 07-02.

## Source Audit

| Item | Status | Evidence | Plan/task coverage |
|------|--------|----------|--------------------|
| GOAL | COVERED | This matrix maps local-first verification to exact deterministic tests and one focused command. | Plan 07-01 Task 1 and Task 2 |
| TEST-01 | COVERED | `src/tests/provider.test.ts` includes `auto prefers SearXNG when SearXNG configured with hosted keys`, `explicit hosted providers win when credentialed and SearXNG is configured`, and `explicit SearXNG without SEARXNG_BASE_URL returns setup guidance and no hosted fallback`. | Plan 07-01 Task 1 and Task 2 |
| TEST-02 | COVERED | `src/tests/search-searxng.test.ts` covers the SearXNG JSON endpoint and setup failures; `src/tests/llm-context-searxng.test.ts` covers `search_and_read` SearXNG composition and hosted-provider fail-closed assertions. | Plan 07-01 Task 1 and Task 2 |
| TEST-03 | COVERED | `src/tests/docs-backend-provider.test.ts` covers Neuledge auto precedence, no hosted Context7 fallback in auto, explicit Neuledge setup guidance, and explicit Context7 compatibility. | Plan 07-01 Task 1 and Task 2 |
| TEST-04 | COVERED | `src/tests/fetch-page-provider.test.ts` covers self-hosted Jina, direct extraction, explicit hosted Jina, explicit Ollama Cloud, and blocked private URLs before provider dispatch. | Plan 07-01 Task 1 and Task 2 |
| TEST-05 | COVERED | `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, and `src/tests/welcome-screen.test.ts` cover Local services ordering, Base URL/CLI path labels, cloud boundary copy, local-model unlock, and status/welcome local readiness. | Plan 07-01 Task 1 and Task 2 |
| Research findings | COVERED | `07-RESEARCH.md` identified the explicit Node test command, deterministic mocked boundary-test pattern, and no-new-framework recommendation. | Plan 07-01 Task 1 and Task 2 |
| D-01 | COVERED | Focused command uses explicit provider-specific unit/contract tests before broad suites. | Plan 07-01 Task 1 and Task 2 |
| D-02 | COVERED | Requirement rows cover SearXNG search, SearXNG `search_and_read`, Neuledge/Context7, page extraction, and local-first onboarding/provider UX. | Plan 07-01 Task 1 and Task 2 |
| D-03 | COVERED | No Live Service Requirement states no live Docker, SearXNG, Neuledge, Jina, hosted search, hosted docs, hosted LLM, or hosted page extraction credentials. | Plan 07-01 Task 1 and Task 2 |
| D-04 | COVERED | Existing tests are reused; this plan records evidence instead of editing source tests unless a precise gap appears. | Plan 07-01 Task 1 and Task 2 |
| D-05 | COVERED | Hosted Fallback Boundary Matrix proves local/self-hosted auto precedence and explicit hosted compatibility. | Plan 07-01 Task 1 and Task 2 |
| D-06 | COVERED | TEST-05 maps privacy/cost copy such as `Cloud providers send requests to third-party services` to onboarding, key-manager, doctor/status, and welcome tests. | Plan 07-01 Task 1 and Task 2 |
| D-07 | COVERED | Provider, docs, search/read, and page extraction rows all identify no-silent-hosted-fallback tests for missing local setup or private/internal URLs. | Plan 07-01 Task 1 and Task 2 |
| D-08 | COVERED | Dirty Worktree Staging states that this file is not a competing fork-delta inventory and that `docs/fork/UPSTREAM_MERGE_STRATEGY.md` remains authoritative. | Plan 07-01 Task 1; Plan 07-02 owns inventory update |
| D-09 | COVERED | Fork-delta row expansion is explicitly deferred to the authoritative inventory in `docs/fork/UPSTREAM_MERGE_STRATEGY.md`. | Plan 07-02 |
| D-10 | COVERED | Compact verification matrix, if needed for fork deltas, belongs in `docs/fork/UPSTREAM_MERGE_STRATEGY.md`. | Plan 07-02 |
| D-11 | COVERED | This plan does not change hosted/local classifications; stale classification would be recorded for `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` follow-up only if verification finds drift. | Plan 07-01 Task 2; Plan 07-02 if needed |
| D-12 | COVERED | Feature-by-feature merge checklist is not duplicated here; it is reserved for `docs/fork/UPSTREAM_MERGE_STRATEGY.md`. | Plan 07-02 |
| D-13 | COVERED | This matrix establishes the fast default focused command; broader escalation checks remain Plan 07-02 documentation work. | Plan 07-01 Task 1 and Task 2; Plan 07-02 |
| D-14 | COVERED | Focused Command preserves the exact verified command and every listed test file. | Plan 07-01 Task 1 and Task 2 |
| D-15 | COVERED | Dirty Worktree Staging includes scoped status inspection and explicit-path staging only. | Plan 07-01 Task 1 and Task 2 |
