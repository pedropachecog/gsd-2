---
phase: 05-self-hosted-page-extraction
verified: 2026-05-18T23:42:04Z
status: human_needed
score: 10/10 must-haves verified
overrides_applied: 0
human_verification:
  - test: "Live self-hosted Jina Reader smoke test"
    expected: "With JINA_BASE_URL pointed at a running Reader-compatible service, fetch_page on a public URL returns source self-hosted-jina and does not call hosted Jina or Ollama Cloud."
    why_human: "The phase intentionally uses mocked tests and does not start Docker or an external Reader service; external service integration needs an operator-run smoke test."
---

# Phase 5: Self-Hosted Page Extraction Verification Report

**Phase Goal:** Page extraction can run through self-hosted services or direct local extraction without defaulting to hosted Jina.
**Verified:** 2026-05-18T23:42:04Z
**Status:** human_needed
**Re-verification:** No - previous verification existed, but had no structured frontmatter or gaps section.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Self-hosted Jina Reader base URL is configurable. | VERIFIED | `page-extraction-provider.ts` reads and normalizes `JINA_BASE_URL` at call time and builds Reader URLs as `base/target` (lines 25-39, 50-65). |
| 2 | Hosted Jina is opt-in and clearly hosted. | VERIFIED | Auto mode never uses `JINA_API_KEY`; hosted Jina is selected only by `jina-hosted` and returns `hosted: true` plus hosted notice (lines 58-72, 83-99). Tests assert hosted endpoints are not called in auto mode. |
| 3 | Direct local extraction remains available when no reader service is configured. | VERIFIED | Auto without `JINA_BASE_URL` resolves to `direct`; `fetchOnePage` dispatches direct fallback for direct resolution (provider lines 68-72; fetch lines 341-350). |
| 4 | SSRF/private URL protections remain before provider dispatch. | VERIFIED | `fetchOnePage` checks `isBlockedUrl(url)` before resolving providers; registered `fetch_page` also blocks before cache/provider resolution (lines 293-307, 459-468). |
| 5 | Provider selection is shared by `fetch_page` and SearXNG-backed `search_and_read`. | VERIFIED | Registered `fetch_page` passes `providerPreference`; SearXNG `search_and_read` calls the same `fetchOnePage(result.url, { signal })` path (fetch lines 520-526; llm-context line 395). |
| 6 | Self-hosted Jina failure falls back to direct extraction with structured warning and no hosted call. | VERIFIED | Self-hosted branch catches failures, sets `providerWarning`, then calls direct fallback only (lines 309-327). Tests assert no `r.jina.ai` or Ollama call after failure. |
| 7 | Hosted Jina and Ollama Cloud remain explicit compatibility paths. | VERIFIED | `fetch_page` provider enum exposes `auto`, `direct`, `jina-hosted`, and `ollama-cloud`, defaulting to `auto` (lines 426-435). Tests cover registered and helper-level explicit hosted branches. |
| 8 | Provider/source labels and warnings are structured, while page content stays clean. | VERIFIED | `FetchPageResult` and details carry `source`, `jinaError`, and `providerWarning`; tests reject notice prefixes in returned content. |
| 9 | Setup/key surfaces distinguish self-hosted base URL from hosted Jina API key. | VERIFIED | `commands-config.ts` and `key-manager.ts` define `JINA_BASE_URL` as `Jina Reader (self-hosted)` / `Base URL`, and `JINA_API_KEY` as hosted optional; key-manager redacts URL userinfo. |
| 10 | Focused mocked tests prove the provider matrix without live Docker/Jina/hosted calls. | VERIFIED | Reran Node test command: 106 tests passed. Tests include self-hosted, direct, hosted explicit, fallback, SSRF, SearXNG sharing, provider, URL guard, and key-manager coverage. |

**Score:** 10/10 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/resources/extensions/search-the-web/page-extraction-provider.ts` | Provider selection contract, env reads, URL builder | VERIFIED | Exists, substantive, exported helpers consumed by `tool-fetch-page.ts`; SDK artifact check passed. |
| `src/resources/extensions/search-the-web/tool-fetch-page.ts` | Shared extraction dispatch and registered `fetch_page` provider param | VERIFIED | Exists, substantive, imports provider helper, blocks before dispatch, routes all providers, and stores provider-aware cache keys. |
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | SearXNG-backed `search_and_read` uses shared extraction | VERIFIED | SearXNG result pages flow through `fetchOnePage(result.url, { signal })`; no duplicated page-provider selection. |
| `src/tests/fetch-page-provider.test.ts` | Provider matrix tests | VERIFIED | Covers provider helper, registered `fetch_page`, explicit hosted paths, fallback, SSRF, and clean content. |
| `src/tests/llm-context-searxng.test.ts` | SearXNG shared extraction tests | VERIFIED | Covers self-hosted Jina, direct fallback with hosted keys present, hosted negative assertions, and blocked result URLs. |
| `src/resources/extensions/gsd/key-manager.ts` | Key registry separates base URLs from hosted API keys | VERIFIED | `jina-base-url` uses `JINA_BASE_URL` and `valueLabel: "Base URL"`; stored base URL userinfo redacted. |
| `src/resources/extensions/gsd/tests/key-manager.test.ts` | Base URL display regression coverage | VERIFIED | Covers URL userinfo redaction and stored base URL status display. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `page-extraction-provider.ts` | `tool-fetch-page.ts` | Imports `resolvePageExtractionProviderDetails`, `buildJinaReaderUrl`, provider types | VERIFIED | SDK key-link check passed; import and dispatch confirmed. |
| registered `fetch_page` params | `fetchOnePage` | `provider` TypeBox enum, default `auto`, passed as `providerPreference` | VERIFIED | Manual check because SDK treated non-file `from` as missing; lines 426-435 and 520-526 confirm wiring. |
| `tool-llm-context.ts` | `tool-fetch-page.ts` | `fetchOnePage(result.url, { signal })` | VERIFIED | Manual check because SDK regex was escaped incorrectly; line 395 confirms SearXNG sharing. |
| tests | runtime implementation | `registerFetchPageTool`, `fetchOnePage`, SearXNG mocked fetches | VERIFIED | SDK 05-03 key-link checks passed. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `fetchOnePage` | `resolution.primary`, `resolution.baseUrl` | `resolvePageExtractionProviderDetails()` reads `process.env` at call time | Yes | FLOWING |
| `fetchOnePage` | `pageContent`, `source`, `providerWarning` | `fetchViaJina`, `fetchDirectFallback`, or `fetchViaOllama` | Yes, from provider response or direct fetch | FLOWING |
| registered `fetch_page` | `params.provider`, `details.source`, `content` | TypeBox params -> `fetchOnePage` -> formatted result/details | Yes | FLOWING |
| SearXNG `search_and_read` | `result.url`, `page.content` | SearXNG JSON results -> shared `fetchOnePage` -> `budgetContent` | Yes | FLOWING |
| key manager | provider status description | `PROVIDER_REGISTRY`, auth storage/env values | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Focused Phase 05 behavior and regressions | `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts src/resources/extensions/gsd/tests/key-manager.test.ts src/tests/llm-context-searxng.test.ts src/tests/provider.test.ts src/tests/url-utils.test.ts` | 106 passed, 0 failed | PASS |
| Schema drift | `gsd-sdk query verify.schema-drift "05"` | `drift_detected: false`, `blocking: false` | PASS |
| Artifact frontmatter paths | `gsd-sdk query verify.artifacts` for all three plans | 11/11 artifacts passed | PASS |
| Key links | `gsd-sdk query verify.key-links` plus manual grep for SDK false negatives | All links verified after manual checks | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PAGE-01 | 05-01, 05-02, 05-03 | Self-hosted Jina Reader is supported through a configurable base URL. | SATISFIED | `JINA_BASE_URL` provider resolution, Reader URL builder, runtime dispatch, docs, and self-hosted tests. |
| PAGE-02 | 05-01, 05-02, 05-03 | Hosted Jina Reader is opt-in and clearly identified as hosted. | SATISFIED | Explicit `jina-hosted` path, hosted notice/source, Authorization only in hosted branch, negative auto tests. |
| PAGE-03 | 05-01, 05-02, 05-03 | Direct/local extraction remains available when no reader service is configured. | SATISFIED | Auto resolves to `direct` without `JINA_BASE_URL`, even with hosted keys present; tests cover `fetch_page` and SearXNG. |
| PAGE-04 | 05-01, 05-02, 05-03 | Page extraction provider selection is shared by `fetch_page` and `search_and_read`. | SATISFIED | Both routes use `fetchOnePage`; tests observe identical self-hosted/direct behavior. |
| PAGE-05 | 05-01, 05-02, 05-03 | Private/internal URL blocking remains enforced before extraction providers are called. | SATISFIED | `isBlockedUrl` precedes dispatch; tests assert captured fetch arrays stay empty for blocked URLs. |

No orphaned Phase 5 requirements were found in `.planning/REQUIREMENTS.md`; PAGE-01 through PAGE-05 are all declared in every Phase 05 plan frontmatter and mapped to Phase 5 in the traceability table.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `tool-llm-context.ts` | 397, 411 | `return null` for skipped/failed page extraction in `Promise.all` map | Info | Intentional result filtering; followed by `fetched.filter(...)`, not a stub. |
| `src/tests/*` | multiple | Empty callback callbacks `() => {}` and empty initial capture arrays | Info | Test harness callbacks and collection initializers; not user-facing stubs. |
| docs | multiple | "placeholder" policy wording | Info | Documentation explicitly instructs placeholder-only examples to avoid secrets. |

No blocker or warning anti-patterns found.

### Human Verification Required

### 1. Live self-hosted Jina Reader smoke test

**Test:** Run a Reader-compatible self-hosted Jina service outside this agent container, set `JINA_BASE_URL` to its base URL, and call `fetch_page` for a public page.
**Expected:** The result details show `source: self-hosted-jina`, content is extracted, self-hosted request has no hosted Authorization header, and no hosted Jina/Ollama endpoint is called.
**Why human:** External service integration was intentionally not started by this verification; the phase relies on mocked provider-boundary tests.

### Gaps Summary

No automated goal-achievement gaps were found. All roadmap success criteria, plan must-haves, artifacts, key links, data flow, requirement IDs, and focused tests are verified. Status is `human_needed` only because external self-hosted Reader integration requires an operator-run smoke test under the verifier rules.

---

_Verified: 2026-05-18T23:42:04Z_
_Verifier: Claude (gsd-verifier)_
