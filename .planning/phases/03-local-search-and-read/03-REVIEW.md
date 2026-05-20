---
phase: 03-local-search-and-read
reviewed: 2026-05-18T15:09:03Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - src/resources/extensions/search-the-web/tool-fetch-page.ts
  - src/resources/extensions/search-the-web/tool-llm-context.ts
  - src/tests/llm-context-searxng.test.ts
  - src/tests/llm-context-tavily.test.ts
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
status: issues_found
---

# Phase 03: Code Review Report

**Reviewed:** 2026-05-18T15:09:03Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the fork docs, shared page extraction, `search_and_read` provider composition, and the focused SearXNG/Tavily tests. The SearXNG local-first policy and private/internal URL blocking are covered in the reviewed implementation and tests. One tool-contract issue remains: client-budgeted hosted paths do not enforce the `maxUrls` limit.

## Warnings

### WR-01: Tavily And Ollama Ignore The `maxUrls` Tool Contract

**File:** `src/resources/extensions/search-the-web/tool-llm-context.ts:306`
**Issue:** The `search_and_read` schema documents `maxUrls` as the maximum number of source URLs to include, and the Brave/SearXNG paths enforce that limit. The Tavily path passes all returned `data.results` into `budgetContent`, so it can include up to `count` sources regardless of `maxUrls`. The Ollama path has the same issue because `executeOllamaLLMContext` does not accept or apply `maxUrls` before budgeting. This makes caller source-count control inconsistent across providers and can unexpectedly expand returned context.
**Fix:**
```ts
const cached = budgetContent(
  data.results.slice(0, params.maxUrls),
  params.maxTokens,
  scoreThreshold,
);

// Include maxUrls in executeOllamaLLMContext params, then:
const cached = budgetContent(
  tavilyLikeResults.slice(0, params.maxUrls),
  params.maxTokens,
  scoreThreshold,
);
```
Add focused assertions in `src/tests/llm-context-tavily.test.ts` for Tavily and Ollama execution paths that `details.sourceCount <= maxUrls`.

---

_Reviewed: 2026-05-18T15:09:03Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
