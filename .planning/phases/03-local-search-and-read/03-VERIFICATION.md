---
phase: 03-local-search-and-read
verified: 2026-05-18T14:41:33Z
status: gaps_found
score: 19/20 must-haves verified
overrides_applied: 0
gaps:
  - truth: "Page extraction is shared with fetch_page."
    status: failed
    reason: "search_and_read calls fetchOnePage(result.url) directly, but the private/internal URL guard is only in the registered fetch_page tool path, not in fetchOnePage itself. This confirms 03-REVIEW CR-01."
    artifacts:
      - path: "src/resources/extensions/search-the-web/tool-llm-context.ts"
        issue: "executeSearxngLLMContext fetches SearXNG result URLs through fetchOnePage without checking isBlockedUrl."
      - path: "src/resources/extensions/search-the-web/tool-fetch-page.ts"
        issue: "isBlockedUrl is enforced in registerFetchPageTool before calling fetchOnePage, so direct helper callers bypass the guard."
    missing:
      - "Move private/internal URL blocking into fetchOnePage or apply isBlockedUrl before search_and_read calls fetchOnePage."
      - "Add a registered search_and_read test proving SearXNG results containing localhost/RFC1918/metadata URLs are not extracted."
---

# Phase 3: Local Search-And-Read Verification Report

**Phase Goal:** High-context web reading works without Brave LLM Context or other paid hosted context APIs.  
**Verified:** 2026-05-18T14:41:33Z  
**Status:** gaps_found  
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SearXNG-backed `search_and_read` is the local path. | VERIFIED | `tool-llm-context.ts:487-489` resolves details and policy; `tool-llm-context.ts:578-585` dispatches SearXNG; `llm-context-searxng.test.ts:244-348` proves SearXNG wins over hosted keys in auto mode. |
| 2 | Page extraction is shared with `fetch_page`. | FAILED | `tool-llm-context.ts:392-395` calls `fetchOnePage(result.url)` directly. `tool-fetch-page.ts:419-424` has the `isBlockedUrl` guard only in the registered `fetch_page` execution path, while `fetchOnePage` at `tool-fetch-page.ts:274-333` has no guard. |
| 3 | Content budgeting/ranking/caching remains compatible with existing output contracts. | VERIFIED | SearXNG ranking/slicing occurs at `tool-llm-context.ts:386-390`; `budgetContent` is called at `tool-llm-context.ts:416-420`; cache key includes provider at `tool-llm-context.ts:526`; focused tests pass. |
| 4 | Brave LLM Context is retained only as explicit hosted fallback. | VERIFIED | Auto hosted dispatch is blocked at `tool-llm-context.ts:131-136`; explicit Brave dispatch remains at `tool-llm-context.ts:594-705`; `llm-context-tavily.test.ts:500-565` verifies explicit Brave only. |
| 5 | `search_and_read` resolves providers through `resolveSearchProviderDetails()`, not a parallel resolver. | VERIFIED | Imported at `tool-llm-context.ts:33-42`, called once at `tool-llm-context.ts:487`. |
| 6 | Configured SearXNG is the only automatic search_and_read provider in auto mode. | VERIFIED | Policy blocks hosted auto providers at `tool-llm-context.ts:131-136`; test `llm-context-searxng.test.ts:244-348` asserts no Tavily, Brave, or Ollama URLs. |
| 7 | Auto mode with hosted keys but no SearXNG stops with local setup guidance and performs no hosted fetch. | VERIFIED | `llm-context-tavily.test.ts:404-445` sets hosted keys, no `SEARXNG_BASE_URL`, asserts local setup guidance and zero fetches. |
| 8 | Explicit credentialed Tavily, Brave, and Ollama Cloud remain available as hosted compatibility paths. | VERIFIED | Tavily and Brave registered-tool tests cover explicit credentialed dispatch; Ollama branch remains policy-allowed at `tool-llm-context.ts:170-172` and dispatched at `tool-llm-context.ts:586-590`. |
| 9 | Explicit hosted selections never cross-fallback to another hosted provider when the selected credential is missing. | VERIFIED | Policy blocks cross-hosted fallbacks at `tool-llm-context.ts:147-150`, `161-164`, and `175-178`; test `llm-context-tavily.test.ts:639-678` verifies Tavily does not fall back to Brave. |
| 10 | Explicit hosted selections with missing credentials can fall back to configured SearXNG with a visible notice. | VERIFIED | Policy allows SearXNG with notice at `tool-llm-context.ts:144-145`; test `llm-context-tavily.test.ts:567-637` asserts notice text and `details.providerNotice`. |
| 11 | No-provider and explicit SearXNG-missing-base errors recommend `SEARXNG_BASE_URL` before hosted fallback keys. | VERIFIED | Generic guidance at `tool-llm-context.ts:506-514`; explicit SearXNG pass-through at `tool-llm-context.ts:184-186`; tests at `llm-context-tavily.test.ts:371-402` and `llm-context-searxng.test.ts:202-242`. |
| 12 | Existing SearXNG composition, fetchOnePage sharing, budgeting, formatting, truncation, and provider-prefixed cache behavior remain intact. | VERIFIED_WITH_WARNING | The composition calls `fetchOnePage`, `budgetContent`, and `formatLLMContext`, but the security guard mismatch in truth 2 blocks full goal achievement. |
| 13 | Focused tests prove auto mode with configured SearXNG uses SearXNG and does not call hosted providers. | VERIFIED | `llm-context-searxng.test.ts:244-348`; focused test command passed 55/55. |
| 14 | Focused tests prove auto mode with hosted keys but no `SEARXNG_BASE_URL` returns local setup guidance and performs no fetch. | VERIFIED | `llm-context-tavily.test.ts:404-445`; focused test command passed. |
| 15 | Focused tests prove explicit credentialed hosted providers still work when SearXNG is configured. | VERIFIED | Tavily: `llm-context-tavily.test.ts:447-498`; Brave: `llm-context-tavily.test.ts:500-565`. |
| 16 | Focused tests prove explicit hosted providers with missing credentials fall back to SearXNG with exact resolver notice. | VERIFIED | `llm-context-tavily.test.ts:567-637`. |
| 17 | Focused tests prove explicit hosted providers with missing selected credentials do not cross-fallback when `SEARXNG_BASE_URL` is absent. | VERIFIED | `llm-context-tavily.test.ts:639-678`. |
| 18 | Focused tests prove explicit SearXNG without `SEARXNG_BASE_URL` returns setup guidance and does not call hosted providers. | VERIFIED | `llm-context-searxng.test.ts:202-242`. |
| 19 | Focused tests prove local search-and-read keeps maxUrls, ranking, budgeting, formatting, and provider details. | VERIFIED | SearXNG tests assert maxUrls/source counts/provider details; `budgetContent` tests cover ranking and formatting compatibility. Review WR-01 remains a hosted-path warning. |
| 20 | Tests isolate provider env vars and use mocked fetch only. | VERIFIED | `search-env-test-helpers.ts:1-51` isolates provider env; tests replace `globalThis.fetch` and fail on unexpected network calls. |

**Score:** 19/20 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | Details-aware local-first search_and_read provider selection and messaging | VERIFIED_WITH_BLOCKER | Exists and is substantive. Resolver/policy/dispatch are wired, but SearXNG page extraction bypasses `fetch_page`'s private URL guard. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Hosted/local dependency classification | VERIFIED_WITH_WARNING | Contains Brave LLM Context, search_and_read, and SearXNG rows. Review WR-02 notes the SearXNG row understates that shared page extraction may still use hosted Jina. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Phase 3 local search-and-read ownership | VERIFIED | Contains Local search-and-read composition row and required Phase 3 files/tests. |
| `src/tests/llm-context-searxng.test.ts` | SearXNG-backed registered-tool tests | VERIFIED | Exists, substantive, imports `registerLLMContextTool` and `withSearchEnv`, and asserts provider details/no hosted search calls. Missing private URL regression coverage. |
| `src/tests/llm-context-tavily.test.ts` | Hosted/no-provider boundary and budget tests | VERIFIED_WITH_WARNING | Exists and substantive. Covers explicit Tavily/Brave and no-provider guidance. Review WR-01 notes hosted Tavily/Ollama do not enforce `maxUrls`. |
| `src/tests/search-env-test-helpers.ts` | Shared search env isolation | VERIFIED | Clears/restores Tavily, Brave, Ollama, and SearXNG env vars. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `tool-llm-context.ts` | `provider.ts` | `resolveSearchProviderDetails()` | WIRED | `gsd-sdk verify.key-links` passed; import/call found. |
| `tool-llm-context.ts` | `tool-fetch-page.ts` | `fetchOnePage()` | PARTIAL | Helper is imported and used, but not all `fetch_page` behavior is shared because private URL blocking remains outside `fetchOnePage`. |
| `tool-llm-context.ts` | `format.ts` | `formatLLMContext()` | WIRED | Imported and used for cached and non-cached output formatting. |
| `llm-context-searxng.test.ts` | `tool-llm-context.ts` | registered `search_and_read` tool | WIRED | Test registers and executes the tool. |
| `llm-context-tavily.test.ts` | `tool-llm-context.ts` | `budgetContent` and registered hosted tests | WIRED | Test imports `budgetContent` and dynamically imports/registers the tool. |
| `llm-context-searxng.test.ts` | `search-env-test-helpers.ts` | `withSearchEnv` | WIRED | Imported and used. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `tool-llm-context.ts` | `resolution`, `policy`, `provider` | `resolveSearchProviderDetails()` plus local policy guard | Yes | FLOWING |
| `tool-llm-context.ts` | SearXNG `data.results` -> `ranked` -> `fetched` | SearXNG JSON fetch and `fetchOnePage(result.url)` | Yes, but unsafe URLs are not filtered | HOLLOW_GUARD |
| `tool-llm-context.ts` | `result.grounding`, `result.sources` | `budgetContent()` then `formatLLMContext()` | Yes | FLOWING |
| `llm-context-searxng.test.ts` | captured fetch URLs and result details | Mocked global fetch via registered tool execution | Yes | FLOWING |
| `llm-context-tavily.test.ts` | provider details/notices/errors | Mocked global fetch and isolated preferences/env | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Focused Phase 3/provider suite passes | `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/llm-context-tavily.test.ts src/tests/search-tavily.test.ts` | 55 tests, 55 pass | PASS |
| Secret scan over changed tests/docs | negative `rg` for common API key/webhook patterns | No matches | PASS |
| Private URL guard trace | `rg -n "isBlockedUrl|fetchOnePage\\(" src/resources/extensions/search-the-web` | Guard only in registered `fetch_page`, direct `fetchOnePage` caller in `search_and_read` has no guard | FAIL |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| READ-01 | 03-01, 03-02 | `search_and_read` can use SearXNG results plus page extraction without requiring Brave LLM Context. | PARTIAL | SearXNG composition works and tests pass, but CR-01 shows unsafe result URLs can be extracted because private URL blocking is bypassed. |
| READ-02 | 03-01, 03-02 | Brave LLM Context remains an explicit hosted fallback instead of the only high-context path. | SATISFIED | Auto hosted dispatch is blocked; explicit Brave test passes. |
| READ-03 | 03-01, 03-02 | Local search-and-read results are budgeted, ranked, formatted, and cached through the existing tool contract. | SATISFIED_WITH_WARNING | Local SearXNG path ranks/slices, uses `budgetContent`, formats output, and caches with provider prefix. Review WR-01 notes hosted Tavily/Ollama ignore `maxUrls`. |
| READ-04 | 03-01, 03-02 | Error messages recommend local setup paths before paid hosted API keys where applicable. | SATISFIED | No-provider, hosted-auto-without-SearXNG, and explicit SearXNG missing-base tests assert local-first guidance. |

No orphaned Phase 3 requirement IDs were found. Both plans claim READ-01 through READ-04, summaries claim the same IDs, and `.planning/REQUIREMENTS.md` maps all four to Phase 3.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---:|---|---|---|
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | 386-395 | Missing `isBlockedUrl` before page extraction | Blocker | SearXNG result URLs can target private/internal addresses before `fetchOnePage`. |
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | 306, 331-357 | Hosted Tavily/Ollama do not enforce `maxUrls` before budgeting | Warning | Review WR-01; hosted source count can exceed caller maxUrls. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | 42 | SearXNG row omits hosted extraction boundary | Warning | Review WR-02; docs understate that SearXNG discovery may still lead to hosted Jina extraction before Phase 5. |

Other grep hits were intentional empty fixtures, env cleanup, empty callbacks in tests, or documented placeholder-policy text.

### Human Verification Required

None. The relevant behavior is programmatically traceable through code and focused tests.

### Gaps Summary

Phase 3 achieved the provider-selection and test-coverage intent: SearXNG is the automatic `search_and_read` path, hosted providers are explicit, local-first guidance is present, and the focused suite passes. However, the required page-extraction sharing is incomplete. `search_and_read` shares the `fetchOnePage` helper but bypasses the registered `fetch_page` URL safety guard, so CR-01 remains a blocking gap for goal achievement.

Although Phase 5 is planned to broaden page extraction provider selection and SSRF verification, this is not deferred here because Phase 3's own success criteria require page extraction to be shared with `fetch_page`.

---

_Verified: 2026-05-18T14:41:33Z_  
_Verifier: Codex (gsd-verifier)_
