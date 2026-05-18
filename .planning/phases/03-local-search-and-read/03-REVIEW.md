---
phase: 03-local-search-and-read
reviewed: 2026-05-18T14:37:45Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - src/resources/extensions/search-the-web/tool-llm-context.ts
  - src/tests/llm-context-searxng.test.ts
  - src/tests/llm-context-tavily.test.ts
  - src/tests/search-env-test-helpers.ts
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
findings:
  critical: 1
  warning: 2
  info: 0
  total: 3
status: issues_found
---

# Phase 03: Code Review Report

**Reviewed:** 2026-05-18T14:37:45Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the local search-and-read implementation, its SearXNG/Tavily contract tests, shared environment test helper, and fork maintenance docs. The main runtime shape is consistent with the local-first goal, but the SearXNG composition path bypasses existing private/internal URL blocking before page extraction. I also found a tool-contract regression where hosted composition paths ignore `maxUrls`, plus a documentation privacy gap around hosted Jina extraction.

## Critical Issues

### CR-01: SearXNG Search-And-Read Bypasses Private URL Blocking

**File:** `src/resources/extensions/search-the-web/tool-llm-context.ts:395`
**Issue:** `executeSearxngLLMContext` fetches every ranked SearXNG result through `fetchOnePage(result.url, ...)` without applying the SSRF/private-address guard used by the public `fetch_page` tool. `fetchOnePage` itself does not call `isBlockedUrl`; the guard lives only in the registered tool execution path. A self-hosted or compromised SearXNG instance can return `http://localhost`, RFC1918, cloud metadata, or other internal URLs, causing `search_and_read` to attempt extraction. This can leak the target URL to hosted Jina and, if Jina fails, can trigger direct local fallback requests to internal services.
**Fix:**
```ts
import { normalizeQuery, extractDomain, isBlockedUrl } from "./url-utils.js";

// ...
const ranked = (data.results || [])
  .filter((result): result is SearxngResult => typeof result?.url === "string" && result.url.length > 0)
  .filter((result) => !isBlockedUrl(result.url))
  .filter((result) => (typeof result.score === "number" ? result.score : 1) >= scoreThreshold)
  .sort((a, b) => (typeof b.score === "number" ? b.score : 1) - (typeof a.score === "number" ? a.score : 1))
  .slice(0, Math.min(params.maxUrls, params.count));
```
Prefer also moving the guard into `fetchOnePage` so every current and future shared extraction caller gets the same protection.

## Warnings

### WR-01: Tavily And Ollama Ignore The `maxUrls` Tool Contract

**File:** `src/resources/extensions/search-the-web/tool-llm-context.ts:306`
**Issue:** The `search_and_read` schema documents `maxUrls` as the maximum number of source URLs to include, and Brave/SearXNG enforce it. The Tavily path passes the full `data.results` array to `budgetContent`, so it can return up to `count` sources regardless of `maxUrls`. The Ollama path has the same issue because `executeOllamaLLMContext` does not accept or apply `maxUrls`. This regresses caller control over source count and can unexpectedly expand returned context.
**Fix:** Apply `maxUrls` before budgeting for all hosted composition paths and pass the parameter into Ollama.
```ts
const cached = budgetContent(data.results.slice(0, params.maxUrls), params.maxTokens, scoreThreshold);

// Ollama params should include maxUrls, then:
const cached = budgetContent(tavilyLikeResults.slice(0, params.maxUrls), params.maxTokens, scoreThreshold);
```
Add assertions to the Tavily/Ollama tests that `details.sourceCount <= maxUrls`.

### WR-02: Inventory Understates Hosted Extraction In SearXNG Search-And-Read

**File:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:42`
**Issue:** The SearXNG row says search queries leave only to the configured SearXNG instance, but Phase 3 `search_and_read` composes those results with `fetchOnePage`, whose current default extraction path calls hosted Jina. That means result URLs and extraction requests can still leave the machine even when discovery is local/self-hosted. The separate Hosted Jina row documents `fetch_page`, but the SearXNG/search-and-read row should make this privacy boundary explicit until Phase 5 changes extraction selection.
**Fix:** Update the SearXNG and/or Brave LLM Context rows to state that SearXNG discovery is local/self-hosted, while page extraction currently follows the shared `fetch_page` provider path and may use hosted Jina unless later configured otherwise.

---

_Reviewed: 2026-05-18T14:37:45Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
