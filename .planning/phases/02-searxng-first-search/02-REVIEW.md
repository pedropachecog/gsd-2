---
phase: 02-searxng-first-search
reviewed: 2026-05-13T04:53:31Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - src/resources/extensions/search-the-web/command-search-provider.ts
  - src/resources/extensions/search-the-web/provider.ts
  - src/resources/extensions/search-the-web/tool-search.ts
  - src/tests/provider.test.ts
  - src/tests/search-provider-command.test.ts
  - src/tests/search-searxng.test.ts
  - src/tests/search-tavily.test.ts
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
status: issues_found
---

# Phase 02: Code Review Report

**Reviewed:** 2026-05-13T04:53:31Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Reviewed the Phase 02 search provider implementation, SearXNG routing/error behavior, fork documentation, and focused tests. The SearXNG-first auto path and configured-SearXNG failure handling are mostly aligned with the phase summaries, and the focused test command passed in the current shell.

Two issues remain: explicit hosted-provider selection can still fall through to a different hosted provider when the selected provider is not credentialed, and several provider tests are not fully isolated from ambient search environment/preferences.

Verification run during review:

```bash
node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts
```

Result: PASS, 56 tests.

## Warnings

### WR-01: Explicit Hosted Selection Can Fall Through To Another Hosted Provider

**File:** `src/resources/extensions/search-the-web/provider.ts:147`

**Issue:** When a user explicitly selects a hosted provider but that provider's credential is missing, the resolver falls back to configured SearXNG first, but if SearXNG is not configured it still silently falls through to other hosted providers (`provider.ts:147-148`, `provider.ts:161-162`, `provider.ts:175-176`). That contradicts the Phase 02 summaries and fork docs wording that hosted fallbacks remain available when explicitly selected and credentialed. It can send a search query to a different hosted provider than the user selected simply because another hosted key exists.

**Fix:** For explicit hosted preferences, return the selected hosted provider only when its credential exists; otherwise use configured SearXNG with a notice, or return setup guidance without trying other hosted providers.

```ts
if (pref === 'tavily') {
  if (hasTavily) return { preference: pref, provider: 'tavily' }
  if (hasSearxng) {
    return {
      preference: pref,
      provider: 'searxng',
      notice: 'Selected Tavily is unavailable because TAVILY_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
    }
  }
  return {
    preference: pref,
    provider: null,
    setupGuidance: 'Tavily is selected but TAVILY_API_KEY is not set. Set TAVILY_API_KEY, choose auto, or configure SEARXNG_BASE_URL.',
  }
}
```

Apply the same pattern for `brave` and `ollama`, and update/remove the test that currently asserts cross-hosted fallback when the preferred key is missing.

### WR-02: Provider Tests Still Depend On Ambient Search Env And Preferences

**File:** `src/tests/search-tavily.test.ts:188`

**Issue:** Several tests that assert auto provider resolution only set or clear a subset of provider environment variables. For example, `search-tavily.test.ts:188-197`, `search-tavily.test.ts:206-215`, and `search-tavily.test.ts:279-288` leave `SEARXNG_BASE_URL` and/or `OLLAMA_API_KEY` inherited from the developer/CI environment. With Phase 02's new precedence, an ambient `SEARXNG_BASE_URL` makes auto resolve to SearXNG instead of the expected Tavily/Brave/null. The same pattern appears in `src/tests/provider.test.ts:114`, where the test expects Tavily in auto mode while leaving `SEARXNG_BASE_URL` inherited. The focused command passes in a clean shell, but the tests are not portable for developers who actually have SearXNG configured.

**Fix:** Use a shared helper that snapshots and sets all search-related env vars for every provider-resolution test, and bypass auth/preferences when the test is specifically about auto env precedence.

```ts
function withSearchEnv(
  vars: Partial<Record<'TAVILY_API_KEY' | 'BRAVE_API_KEY' | 'OLLAMA_API_KEY' | 'SEARXNG_BASE_URL', string | undefined>>,
  fn: () => void,
): void {
  return withEnv({
    TAVILY_API_KEY: undefined,
    BRAVE_API_KEY: undefined,
    OLLAMA_API_KEY: undefined,
    SEARXNG_BASE_URL: undefined,
    ...vars,
  }, fn)
}

withSearchEnv({ TAVILY_API_KEY: 'tvly-test-key' }, () => {
  assert.equal(resolveSearchProvider('auto'), 'tavily')
})
```

For tests that intentionally exercise persisted preferences, also run under a temporary cwd with a temporary `.gsd/preferences.md`/`GSD_HOME` established before importing provider modules.

---

_Reviewed: 2026-05-13T04:53:31Z_
_Reviewer: Codex (gsd-code-reviewer)_
_Depth: standard_
