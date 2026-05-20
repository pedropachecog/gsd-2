---
phase: 03-local-search-and-read
verified: 2026-05-18T15:12:26Z
status: passed
score: 23/23 must-haves verified
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 19/20
  gaps_closed:
    - "Page extraction is shared with fetch_page."
  gaps_remaining: []
  regressions: []
---

# Phase 3: Local Search-And-Read Verification Report

**Phase Goal:** High-context web reading works without Brave LLM Context or other paid hosted context APIs.
**Verified:** 2026-05-18T15:12:26Z
**Status:** passed
**Re-verification:** Yes - after gap closure in plan 03-03

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SearXNG-backed `search_and_read` is the local path. | VERIFIED | `tool-llm-context.ts:487-489` resolves details and policy; `tool-llm-context.ts:578-585` dispatches SearXNG; `llm-context-searxng.test.ts` proves configured SearXNG wins over hosted keys. |
| 2 | Page extraction is shared with `fetch_page`. | VERIFIED | `tool-llm-context.ts:395` calls `fetchOnePage(result.url, { signal })`; `tool-fetch-page.ts:278-280` now enforces `isBlockedUrl(url)` inside the helper before extraction providers. |
| 3 | Content budgeting/ranking/caching remains compatible with existing output contracts. | VERIFIED | SearXNG ranking/slicing at `tool-llm-context.ts:386-390`, `budgetContent()` at `tool-llm-context.ts:416-420`, provider-prefixed cache key at `tool-llm-context.ts:526`, formatting at `tool-llm-context.ts:712-714`. |
| 4 | Brave LLM Context is retained only as explicit hosted fallback. | VERIFIED | Auto hosted dispatch is blocked at `tool-llm-context.ts:131-136`; explicit Brave dispatch remains at `tool-llm-context.ts:598-612` and is covered by registered-tool tests. |
| 5 | `search_and_read` resolves providers through `resolveSearchProviderDetails()`, not a parallel resolver. | VERIFIED | Import at `tool-llm-context.ts:39`; execution call at `tool-llm-context.ts:487`. |
| 6 | Configured SearXNG is the only automatic search_and_read provider in auto mode. | VERIFIED | Policy blocks hosted auto providers at `tool-llm-context.ts:131-136`; SearXNG-before-hosted test asserts no Tavily, Brave, or Ollama URL fetches. |
| 7 | Auto mode with hosted keys but no `SEARXNG_BASE_URL` stops with local setup guidance and performs no hosted fetch. | VERIFIED | `llm-context-tavily.test.ts:404-437` mocks fetch to fail and asserts local setup guidance. |
| 8 | Explicit credentialed Tavily, Brave, and Ollama Cloud remain available as hosted compatibility paths. | VERIFIED | Tavily and Brave registered-tool tests pass; Ollama branch remains policy-allowed at `tool-llm-context.ts:170-172` and dispatched at `tool-llm-context.ts:586-590`. |
| 9 | Explicit hosted selections never cross-fallback to another hosted provider when the selected credential is missing. | VERIFIED | Policy blocks cross-hosted fallback at `tool-llm-context.ts:147-150`, `161-164`, and `175-178`; `llm-context-tavily.test.ts:639-672` verifies Tavily does not fall back to Brave/Ollama. |
| 10 | Explicit hosted selections with missing credentials can fall back to configured SearXNG with a visible notice. | VERIFIED | Policy allows SearXNG with notice at `tool-llm-context.ts:144-145`; `llm-context-tavily.test.ts:567-631` verifies notice text and `details.providerNotice`. |
| 11 | No-provider and explicit SearXNG-missing-base errors recommend `SEARXNG_BASE_URL` before hosted fallback keys. | VERIFIED | Generic guidance at `tool-llm-context.ts:506-514`; explicit SearXNG guidance is covered by `llm-context-searxng.test.ts:321-349`. |
| 12 | Existing SearXNG composition, fetchOnePage sharing, budgeting, formatting, truncation, and provider-prefixed cache behavior remain intact. | VERIFIED | The SearXNG path still composes `fetchOnePage()`, `budgetContent()`, `formatLLMContext()`, truncation, and provider cache keys; focused suite passed. |
| 13 | Focused tests prove auto mode with configured SearXNG uses SearXNG and does not call hosted providers. | VERIFIED | `llm-context-searxng.test.ts:363-461`; focused suite passed. |
| 14 | Focused tests prove auto mode with hosted keys but no `SEARXNG_BASE_URL` returns local setup guidance and performs no fetch. | VERIFIED | `llm-context-tavily.test.ts:404-437`; focused suite passed. |
| 15 | Focused tests prove explicit credentialed hosted providers still work when SearXNG is configured. | VERIFIED | Tavily at `llm-context-tavily.test.ts:447-492`; Brave at `llm-context-tavily.test.ts:500-559`. |
| 16 | Focused tests prove explicit hosted providers with missing credentials fall back to SearXNG with exact resolver notice. | VERIFIED | `llm-context-tavily.test.ts:567-631`. |
| 17 | Focused tests prove explicit hosted providers with missing selected credentials do not cross-fallback when `SEARXNG_BASE_URL` is absent. | VERIFIED | `llm-context-tavily.test.ts:639-672`. |
| 18 | Focused tests prove explicit SearXNG without `SEARXNG_BASE_URL` returns setup guidance and does not call hosted providers. | VERIFIED | `llm-context-searxng.test.ts:321-349`. |
| 19 | Focused tests prove local search-and-read keeps maxUrls, ranking, budgeting, formatting, and provider details. | VERIFIED | `llm-context-searxng.test.ts` asserts source counts, snippet counts, provider details, and filtered output; `llm-context-tavily.test.ts` covers `budgetContent()`. |
| 20 | Tests isolate provider env vars and use mocked fetch only. | VERIFIED | `search-env-test-helpers.ts` isolates provider env; registered-tool tests replace `globalThis.fetch` and fail on unexpected calls. |
| 21 | SearXNG-backed search_and_read does not extract localhost, RFC1918, link-local metadata, or other blocked result URLs. | VERIFIED | `llm-context-searxng.test.ts:202-312` feeds blocked SearXNG results and asserts only `https://example.com/public-safe-page` is fetched through Jina. |
| 22 | `fetchOnePage` enforces the same private/internal URL guard used by the registered `fetch_page` tool. | VERIFIED | `tool-fetch-page.ts:278-280` guard is inside `fetchOnePage`; registered `fetch_page` branch remains at `tool-fetch-page.ts:423-428`. Guard placement check passed. |
| 23 | Existing provider-selection, local-first guidance, ranking, budgeting, caching, and explicit hosted fallback behavior remains stable after the gap closure. | VERIFIED | Full focused Phase 3/provider suite passed: 67 tests, 0 failures. |

**Score:** 23/23 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | Details-aware local-first search_and_read provider selection and SearXNG composition | VERIFIED | Substantive, wired to provider resolver, `fetchOnePage`, `budgetContent`, `formatLLMContext`, cache, and hosted fallback branches. |
| `src/resources/extensions/search-the-web/tool-fetch-page.ts` | Shared page extraction helper with centralized private/internal URL blocking | VERIFIED | `fetchOnePage()` guard exists before `fetchViaJina`, `fetchViaOllama`, and direct fallback; registered `fetch_page` SSRF response preserved. |
| `src/tests/llm-context-searxng.test.ts` | SearXNG-backed registered-tool tests, including blocked result URL regression | VERIFIED | Uses registered `search_and_read`, mocked fetch, env isolation, and asserts blocked URLs are never extracted. |
| `src/tests/llm-context-tavily.test.ts` | Hosted/no-provider boundary and budgeting tests | VERIFIED | Covers no-provider guidance, hosted-key auto blocking, explicit Tavily/Brave, fallback notice, no cross-hosted fallback, and `budgetContent`. |
| `src/tests/search-env-test-helpers.ts` | Shared search provider env isolation | VERIFIED | Clears/restores Tavily, Brave, Ollama, and SearXNG env vars. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Hosted/local dependency classification | VERIFIED | Classifies Brave LLM Context as explicit hosted compatibility and SearXNG composition as local replacement. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Phase 3 local search-and-read ownership | VERIFIED | Lists local search-and-read composition files and required focused tests. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `tool-llm-context.ts` | `provider.ts` | `resolveSearchProviderDetails()` | WIRED | SDK key-link check passed for plan 03-01. |
| `tool-llm-context.ts` | `tool-fetch-page.ts` | `fetchOnePage(result.url, { signal })` | WIRED | Manual check confirms call at `tool-llm-context.ts:395`; `fetchOnePage` now owns the blocked URL guard. |
| `tool-fetch-page.ts` | `url-utils.ts` | `isBlockedUrl(url)` | WIRED | Guard at `tool-fetch-page.ts:278-280`; URL utility tests cover localhost, RFC1918, link-local metadata, and invalid URLs. |
| `tool-llm-context.ts` | `format.ts` | `formatLLMContext()` | WIRED | SDK key-link check passed; non-cached output uses formatter at `tool-llm-context.ts:712-714`. |
| `llm-context-searxng.test.ts` | `tool-llm-context.ts` | registered `search_and_read` tool | WIRED | Test imports/registers `registerLLMContextTool` and executes the registered tool. |
| `llm-context-tavily.test.ts` | `tool-llm-context.ts` | `budgetContent` and registered hosted tests | WIRED | SDK key-link check passed for plan 03-02. |
| `llm-context-searxng.test.ts` | `search-env-test-helpers.ts` | `withSearchEnv` | WIRED | SDK key-link check passed for plan 03-02. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `tool-llm-context.ts` | `resolution`, `policy`, `provider` | `resolveSearchProviderDetails()` plus local policy guard | Yes | FLOWING |
| `tool-llm-context.ts` | SearXNG `data.results` -> `ranked` -> `fetched` | SearXNG JSON fetch and `fetchOnePage(result.url)` | Yes; blocked URLs now fail inside `fetchOnePage` before extraction providers | FLOWING |
| `tool-fetch-page.ts` | `url` guard decision | `isBlockedUrl(url)` from `url-utils.ts` | Yes; tests cover blocked and allowed URLs | FLOWING |
| `tool-llm-context.ts` | `result.grounding`, `result.sources` | `budgetContent()` then `formatLLMContext()` | Yes | FLOWING |
| `llm-context-searxng.test.ts` | captured fetch URLs and result details | Mocked global fetch via registered tool execution | Yes | FLOWING |
| `llm-context-tavily.test.ts` | provider details/notices/errors | Mocked global fetch and isolated preferences/env | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Focused Phase 3/provider suite passes | `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/llm-context-tavily.test.ts src/tests/search-tavily.test.ts src/tests/url-utils.test.ts` | 67 tests, 67 pass | PASS |
| `fetchOnePage` guard is before extraction providers | `node -e "... guard > fn && jina > guard ..."` | Guard index after function start and before `fetchViaJina` | PASS |
| Secret scan over changed source/tests/docs | negative `rg` for common API key/webhook patterns | No matches | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| READ-01 | 03-01, 03-02, 03-03 | `search_and_read` can use SearXNG results plus page extraction without requiring Brave LLM Context. | SATISFIED | SearXNG path dispatches locally, fetches public result pages through `fetchOnePage`, and now skips localhost/RFC1918/link-local metadata results before extraction. |
| READ-02 | 03-01, 03-02, 03-03 | Brave LLM Context remains an explicit hosted fallback instead of the only high-context path. | SATISFIED | Auto hosted dispatch is blocked; explicit Brave registered-tool test passes when Brave is selected and credentialed. |
| READ-03 | 03-01, 03-02, 03-03 | Local search-and-read results are budgeted, ranked, formatted, and cached through the existing tool contract. | SATISFIED | Ranking/slicing, `budgetContent`, `formatLLMContext`, provider-prefixed cache keys, and result details are present and covered by focused tests. |
| READ-04 | 03-01, 03-02, 03-03 | Error messages recommend local setup paths before paid hosted API keys where applicable. | SATISFIED | No-provider, hosted-auto-without-SearXNG, and explicit SearXNG missing-base tests assert local-first guidance. |

No orphaned Phase 3 requirement IDs were found. Plans 03-01, 03-02, and 03-03 all claim READ-01 through READ-04; `.planning/REQUIREMENTS.md` maps all four IDs to Phase 3.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---:|---|---|---|
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | 397, 411 | `return null` in SearXNG fetch map | Info | Intentional per-result drop path for short/failed page extraction; not a stub. |
| `src/tests/llm-context-searxng.test.ts` / `src/tests/llm-context-tavily.test.ts` | multiple | empty update callbacks and empty env fixtures | Info | Test harness patterns; not user-visible implementation stubs. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | 94 | "placeholder pattern" text | Info | Existing documentation wording for future test-command replacement; not a Phase 3 runtime gap. |

No blocker or warning anti-patterns were found in Phase 3 source/test/doc files.

### Human Verification Required

None. The relevant behavior is programmatically traceable through source, mocked registered-tool tests, guard-placement checks, and focused test execution.

### Gaps Summary

The previous blocking gap is closed. `search_and_read` still calls the shared `fetchOnePage()` helper, and the private/internal URL guard now lives inside that helper before any Jina, Ollama, or direct extraction provider can receive the URL. The registered regression test proves malicious SearXNG results for localhost, RFC1918, and metadata targets are skipped while a public result is extracted and returned.

Phase 3 goal achievement is verified: high-context web reading works through local SearXNG-backed composition without making Brave LLM Context or other paid hosted context APIs the automatic path, while explicit hosted compatibility remains available.

---

_Verified: 2026-05-18T15:12:26Z_
_Verifier: Codex (gsd-verifier)_
