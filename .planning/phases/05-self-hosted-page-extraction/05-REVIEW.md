---
phase: 05-self-hosted-page-extraction
reviewed: 2026-05-18T23:31:09Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - docker/.env.example
  - docker/docker-compose.yml
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/LOCAL_FIRST_POLICY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - src/resources/extensions/gsd/commands-config.ts
  - src/resources/extensions/gsd/key-manager.ts
  - src/resources/extensions/search-the-web/page-extraction-provider.ts
  - src/resources/extensions/search-the-web/tool-fetch-page.ts
  - src/tests/fetch-page-provider.test.ts
  - src/tests/llm-context-searxng.test.ts
  - src/tests/search-env-test-helpers.ts
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
status: issues_found
---

# Phase 05: Code Review Report

**Reviewed:** 2026-05-18T23:31:09Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Reviewed the Phase 05 Docker/docs updates, key-management surfaces, page extraction provider selection, shared fetch_page implementation, and focused tests. The main local-first guarantees are present: SSRF/private URL checks run before provider dispatch, auto mode does not use hosted Jina or Ollama Cloud, JINA_BASE_URL and JINA_API_KEY are separated, and SearXNG search_and_read continues to use the shared fetchOnePage path without exposing hosted page provider selection.

Two warnings remain: the fetch_page cache can collapse explicit unavailable hosted-provider fallbacks into the same cache entry as normal direct extraction, and key-manager rendering exposes full configured base URLs even though base URLs can contain userinfo credentials.

## Warnings

### WR-01: Explicit Provider Fallbacks Share The Normal Direct Cache Key

**File:** `src/resources/extensions/search-the-web/tool-fetch-page.ts:473`
**Issue:** The cache key is derived from `providerResolution.primary` and optional `baseUrl`, so `provider=jina-hosted` without `JINA_API_KEY`, `provider=ollama-cloud` without `OLLAMA_API_KEY`, and normal `provider=auto` without `JINA_BASE_URL` all become the same `direct:${url}|sel:...` key. That means a prior auto/direct fetch can suppress explicit setup guidance for missing hosted credentials, or a prior explicit missing-hosted fetch can attach the hosted-provider warning to later normal direct/auto calls for the same URL.
**Fix:** Include the effective preference, and preferably the setup-guidance/fallback reason, in the cache key whenever provider resolution falls back to direct.

```ts
const providerCachePart = [
  providerResolution.preference,
  providerResolution.primary,
  providerResolution.baseUrl ?? "",
  providerResolution.setupGuidance ? "setup-guidance" : "",
].join(":");
const cacheKey = `${providerCachePart}:${url}|sel:${params.selector ?? ""}`;
```

### WR-02: Base URL Credentials Are Rendered Unmasked

**File:** `src/resources/extensions/gsd/key-manager.ts:176`
**Issue:** `JINA_BASE_URL`, `SEARXNG_BASE_URL`, and other `valueLabel === "Base URL"` credentials are displayed in full in key status, add, and rotation flows. Base URLs are not API keys, but URLs can legally include userinfo such as `https://user:password@example.test`; rendering them raw can leak credentials into the TUI transcript, logs, screenshots, or support output.
**Fix:** Sanitize base URLs before display by redacting URL username/password while keeping scheme, host, port, and path visible. Use the sanitizer in `getAllKeyStatuses`, `handleAddKey`, and `handleRotateKey`.

```ts
function maskDisplayUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.username || url.password) {
      url.username = url.username ? "***" : "";
      url.password = url.password ? "***" : "";
    }
    return url.toString();
  } catch {
    return value;
  }
}
```

## Verification

Targeted tests passed:

```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts src/tests/llm-context-searxng.test.ts
```

Result: 25 passed, 0 failed.

Note: an earlier `npm test -- --test-name-pattern ...` invocation expanded into the repo's broader test script and was manually stopped after many unrelated tests had already passed; the targeted command above is the relevant verification for this review scope.

---

_Reviewed: 2026-05-18T23:31:09Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
