# Phase 05 Verification: Self-Hosted Page Extraction

**Verified:** 2026-05-18
**Scope:** Mocked provider matrix, SearXNG-backed `search_and_read` sharing, SSRF boundaries, and source traceability for PAGE-01 through PAGE-05.

## Command Evidence

| Command | Result | Evidence |
|---------|--------|----------|
| `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts` | PASS | 18 mocked tests passed. Covers provider resolution, registered `fetch_page`, helper-level `providerPreference`, self-hosted Jina, hosted Jina, Ollama Cloud, direct extraction, fallback, and SSRF blocked cases. |
| `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/llm-context-searxng.test.ts` | PASS | 7 mocked tests passed. Covers SearXNG search composition, self-hosted Jina result-page extraction, direct extraction with hosted keys present, hosted provider negative assertions, and blocked SearXNG result URLs. |
| `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/provider.test.ts src/tests/url-utils.test.ts` | PASS | Combined suite passed: 59 tests, 1 suite, 0 failures. |
| `rg -n "JINA_BASE_URL\|self-hosted-jina\|hosted-jina\|ollama-cloud\|SSRF blocked" src/tests/fetch-page-provider.test.ts src/tests/llm-context-searxng.test.ts` | PASS | Test artifacts include all provider labels, `JINA_BASE_URL`, and SSRF evidence. |
| `rg -n "## Source Audit\|PAGE-01\|PAGE-05\|D-01\|D-16\|DNS-rebinding" .planning/phases/05-self-hosted-page-extraction/05-VERIFICATION.md` | PASS | This file contains the required traceability anchors and residual DNS-rebinding note. |

All tests are mocked. No Docker daemon, live Jina Reader service, hosted Jina request, hosted Ollama Cloud request, Tavily call, or Brave call is required.

## Provider Matrix Evidence

| Matrix Item | Status | Artifact |
|-------------|--------|----------|
| Auto mode with `JINA_BASE_URL=http://127.0.0.1:3000` calls `http://127.0.0.1:3000/https://example.com/...`, returns source `self-hosted-jina`, and sends no hosted Authorization header. | COVERED | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts` |
| Auto mode with no `JINA_BASE_URL` uses direct extraction even when dummy `JINA_API_KEY` and `OLLAMA_API_KEY` are set. | COVERED | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts` |
| Self-hosted Jina failure falls back to direct extraction with `providerWarning` details and never calls hosted Jina or Ollama Cloud. | COVERED | `src/tests/fetch-page-provider.test.ts` |
| Explicit `provider: "jina-hosted"` and helper `{ providerPreference: "jina-hosted" }` use `https://r.jina.ai/...` and hosted Authorization only on that branch. | COVERED | `src/tests/fetch-page-provider.test.ts` |
| Explicit `provider: "ollama-cloud"` and helper `{ providerPreference: "ollama-cloud" }` use `https://ollama.com/api/web_fetch` only when selected. | COVERED | `src/tests/fetch-page-provider.test.ts` |
| Blocked URLs such as `http://localhost/admin`, `http://10.0.0.5/admin`, and `http://169.254.169.254/latest/meta-data` return SSRF blocked behavior before provider dispatch. | COVERED | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts` |
| Extracted content stays clean; provider notices and Jina failure notices stay in details/rendering rather than being prepended to page content. | COVERED | `src/tests/fetch-page-provider.test.ts` |
| Registered `fetch_page` and SearXNG-backed `search_and_read` share extraction behavior through `fetchOnePage(result.url, { signal })`. | COVERED | `src/resources/extensions/search-the-web/tool-llm-context.ts`, `src/tests/llm-context-searxng.test.ts` |

## Source Audit

### GOAL

| Source | Status | Coverage |
|--------|--------|----------|
| GOAL: Phase 5 roadmap goal says page extraction can run through self-hosted services or direct local extraction without defaulting to hosted Jina. | COVERED | Runtime from 05-02 plus `src/tests/fetch-page-provider.test.ts` and `src/tests/llm-context-searxng.test.ts`; roadmap Phase 5 remains the governing goal. |

### REQ

| Requirement | Status | Coverage |
|-------------|--------|----------|
| REQ PAGE-01: Self-hosted Jina Reader is supported through a configurable base URL. | COVERED | `JINA_BASE_URL` tests in `src/tests/fetch-page-provider.test.ts` and SearXNG self-hosted test in `src/tests/llm-context-searxng.test.ts`. |
| REQ PAGE-02: Hosted Jina Reader is opt-in and clearly identified as hosted. | COVERED | Explicit `jina-hosted` registered and helper tests; hosted negative assertions in auto-mode tests. |
| REQ PAGE-03: Direct/local extraction remains available when no reader service is configured. | COVERED | Direct auto tests with hosted keys present in both plan-owned test files. |
| REQ PAGE-04: Page extraction provider selection is shared by `fetch_page` and `search_and_read`. | COVERED | `search_and_read` tests observe the same self-hosted Jina URL construction and direct fallback path through `fetchOnePage`. |
| REQ PAGE-05: Private/internal URL blocking remains enforced before extraction providers are called. | COVERED | Registered `fetch_page` blocked URL matrix, SearXNG blocked-result tests, and `url-utils` guard tests. |

### RESEARCH

| Source Finding | Status | Coverage |
|----------------|--------|----------|
| RESEARCH: Official OSS Jina Reader container is the recommended self-hosted Reader-compatible service boundary. | COVERED | `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, and 05-02 setup surfaces document `JINA_BASE_URL` examples without making tests depend on Docker. |
| RESEARCH: ReaderLM is model-only and not a drop-in replacement for URL fetching, rendering, PDF/Office handling, or `r.jina.ai`-compatible routing. | COVERED | Phase 05 implementation uses a base URL adapter to a Reader-compatible service or direct extraction; no ReaderLM runtime path was added. |
| RESEARCH: Current SSRF guard is hostname/private-literal based and does not resolve public hostnames to private IPs. | COVERED | Security Notes documents DNS-rebinding as accepted residual risk. |

### CONTEXT

| Decision | Status | Coverage |
|----------|--------|----------|
| CONTEXT D-01: Auto mode uses self-hosted Jina when `JINA_BASE_URL` is configured. | COVERED | Self-hosted auto tests in both plan-owned test files. |
| CONTEXT D-02: Auto mode uses direct extraction when `JINA_BASE_URL` is unset. | COVERED | Direct auto tests with hosted keys present. |
| CONTEXT D-03: Hosted Jina and Ollama Cloud remain explicit compatibility paths only. | COVERED | Explicit provider tests plus negative hosted assertions in auto mode. |
| CONTEXT D-04: Provide clear setup guidance while leaving larger onboarding to Phase 6. | COVERED | 05-02 docs/setup surfaces and this verification artifact; Phase 6 onboarding/web UX is not listed as missing here. |
| CONTEXT D-05: Add `JINA_BASE_URL` as the self-hosted Jina Reader base URL. | COVERED | Runtime and tests reference `JINA_BASE_URL`; fork docs inventory the setting. |
| CONTEXT D-06: Keep `JINA_API_KEY` hosted-only. | COVERED | Tests prove `JINA_API_KEY` does not trigger hosted routing in auto mode and Authorization is absent from self-hosted Jina requests. |
| CONTEXT D-07: Distinguish local/self-hosted service base URLs from hosted API keys. | COVERED | `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, setup surfaces from 05-02, and test env separation. |
| CONTEXT D-08: Self-hosted Jina failure falls back to direct extraction with warning. | COVERED | Helper and registered fallback tests assert direct source and `providerWarning`. |
| CONTEXT D-09: Self-hosted Jina failure does not fall back to hosted Jina. | COVERED | Fallback tests fail if `https://r.jina.ai/` or `https://ollama.com/api/web_fetch` is called. |
| CONTEXT D-10: Private/internal URL blocking runs before every extraction provider. | COVERED | Registered and SearXNG blocked URL tests assert captured fetch arrays stay empty for blocked targets. |
| CONTEXT D-11: Returned page content stays clean. | COVERED | Registered `fetch_page` self-hosted test rejects provider notice prefixes in returned content. |
| CONTEXT D-12: Source labels and warnings are exposed through structured details/rendering. | COVERED | Tests assert `source` labels and fallback warning details. |
| CONTEXT D-13: Hosted/privacy boundary messaging appears for explicit hosted use or local-first avoidance. | COVERED | Provider resolution tests and fork docs identify hosted Jina/Ollama Cloud as explicit hosted paths. |
| CONTEXT D-14: Regression coverage prioritizes provider matrix and SSRF guard tests. | COVERED | 18 `fetch_page` tests plus `url-utils` guard suite. |
| CONTEXT D-15: Tests prove `fetch_page` and SearXNG-backed `search_and_read` share provider selection behavior. | COVERED | SearXNG tests observe self-hosted Jina Reader URL construction and direct extraction through shared `fetchOnePage`. |
| CONTEXT D-16: Tests prove hosted Jina and Ollama Cloud are opt-in and not reached from local-first auto paths. | COVERED | Negative fetch assertions in both test files. |

## Security Notes

- SSRF/private-literal blocking is tested before provider dispatch for registered `fetch_page` and SearXNG-backed `search_and_read`; blocked targets produce no page-provider fetches.
- Hosted boundary bypass is tested with negative fetch assertions for `https://r.jina.ai/`, `https://ollama.com/api/web_fetch`, Tavily, and Brave in local-first auto paths.
- Secret leakage is checked by using dummy key strings only and by token-pattern scans over changed tests/docs before summary closeout.
- Local Jina exposure is documented as a loopback or trusted-network host setup. The Reader service can fetch public URLs reachable from its own network boundary.
- Proxy, cookie, and arbitrary header forwarding were not added. Self-hosted Jina tests inspect headers and allow only Reader format/cache/selector headers; hosted Authorization is limited to explicit hosted Jina.
- DNS-rebinding remains a residual risk because the current guard blocks hostnames and private literals but does not resolve public hostnames to IPs before dispatch.

## Residual Scope

Phase 6 onboarding and web UX remain intentionally deferred. That work is not missing from Phase 5 verification because this phase closes runtime provider behavior, mocked test coverage, fork documentation evidence, and security traceability.
