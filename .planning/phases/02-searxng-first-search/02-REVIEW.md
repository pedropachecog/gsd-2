---
phase: 02-searxng-first-search
reviewed: 2026-05-13T11:12:57Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - src/resources/extensions/search-the-web/command-search-provider.ts
  - src/resources/extensions/search-the-web/provider.ts
  - src/resources/extensions/search-the-web/tool-search.ts
  - src/tests/provider.test.ts
  - src/tests/search-env-test-helpers.ts
  - src/tests/search-provider-command.test.ts
  - src/tests/search-searxng.test.ts
  - src/tests/search-tavily.test.ts
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
status: issues_found
---

# Phase 02: Code Review Report

**Reviewed:** 2026-05-13T11:12:57Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

Reviewed the listed fork documentation, search provider command/resolution code, search tool implementation, and focused tests at standard depth. No critical security issues were found. The main risks are correctness issues in provider preference precedence and provider-specific domain filtering/caching.

## Warnings

### WR-01: `search_provider: auto` In Preferences Does Not Override Stored Preference

**File:** `src/resources/extensions/search-the-web/provider.ts:98`

**Issue:** The resolver comment says `preferences.md` takes priority over `auth.json`, but `resolveEffectivePreference()` only returns a markdown preference when it is neither `auto` nor `native`. If a user sets `search_provider: auto` in `.gsd/preferences.md` to restore local-first auto behavior, a stale `/search-provider` value stored in auth still wins.

**Fix:** Treat `auto` from validated preferences as an explicit preference; keep only `native` as the value ignored by this tool-specific resolver.

```ts
const mdPref = resolveSearchProviderFromPreferences()
if (mdPref && mdPref !== 'native') {
  return mdPref
}
```

Add a regression test where auth stores `brave`, `.gsd/preferences.md` sets `search_provider: auto`, and `SEARXNG_BASE_URL` makes `resolveSearchProvider()` return `searxng`.

### WR-02: Tavily Domain Searches Share One Cache Entry Across Domains

**File:** `src/resources/extensions/search-the-web/tool-search.ts:449`

**Issue:** The cache key includes `effectiveQuery`, freshness, summary, and provider, but not `params.domain`. That works for Brave and SearXNG because the domain is folded into `effectiveQuery`; Tavily sends the domain separately via `include_domains`, so searches for the same query against different domains collide and can return cached results from the wrong domain. The duplicate-search guard uses the same key, so it can also treat distinct domain searches as repeated identical searches.

**Fix:** Normalize the domain and include it in the cache key for every provider.

```ts
const domainKey = params.domain?.trim().toLowerCase() ?? ""
const cacheKey =
  normalizeQuery(effectiveQuery) +
  `|d:${domainKey}|f:${freshness || ""}|s:${wantSummary}|p:${provider}`
```

Update the Tavily cache tests to execute the registered tool with two different `domain` values and assert two fetches / distinct cached results.

### WR-03: Ollama Search Ignores The Domain Filter

**File:** `src/resources/extensions/search-the-web/tool-search.ts:439`

**Issue:** The tool advertises domain filtering, and `renderCall()` displays `site:${args.domain}`, but the implementation only applies domain filtering for Brave/SearXNG or Tavily. When the effective provider is Ollama, `executeOllamaSearch()` receives `params.query` unchanged, so a caller-supplied `domain` has no effect.

**Fix:** Apply the same `site:` query transformation for Ollama, or add an Ollama-specific request field if the API supports one, then pass `effectiveQuery` to `executeOllamaSearch()`.

```ts
if ((provider === "brave" || provider === "searxng" || provider === "ollama") && params.domain) {
  if (!effectiveQuery.toLowerCase().includes("site:")) {
    effectiveQuery = `site:${params.domain} ${effectiveQuery}`
  }
}

// ...
{ query: effectiveQuery, count: 10 }
```

Add an Ollama test that passes `domain` and asserts the mocked request body contains the restricted query.

## Info

### IN-01: Tavily Tests Replicate Implementation Instead Of Exercising It

**File:** `src/tests/search-tavily.test.ts:127`

**Issue:** Several Tavily tests construct request bodies or hardcoded messages directly in the test rather than invoking the registered `search-the-web` tool path. Those tests can pass while the real implementation regresses; for example, the current suite does not catch the Tavily domain cache collision above.

**Fix:** Prefer the existing mock-PI pattern used by the explicit Tavily test: register the tool, set the provider/env state, execute the tool, and assert the captured fetch request and returned details.

---

_Reviewed: 2026-05-13T11:12:57Z_
_Reviewer: Codex (gsd-code-reviewer)_
_Depth: standard_
