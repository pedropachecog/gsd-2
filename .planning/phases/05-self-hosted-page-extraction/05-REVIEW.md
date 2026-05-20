---
phase: 05-self-hosted-page-extraction
reviewed: 2026-05-18T23:38:37Z
depth: standard
files_reviewed: 13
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
  - src/resources/extensions/gsd/tests/key-manager.test.ts
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: clean
---

# Phase 05: Code Review Report

**Reviewed:** 2026-05-18T23:38:37Z
**Depth:** standard
**Files Reviewed:** 13
**Status:** clean

## Summary

Reran the standard Phase 05 code review after fixes for WR-01 and WR-02. Reviewed the Docker examples, fork documentation, key-management flows, page extraction provider selection, shared fetch_page implementation, SearXNG search_and_read integration, environment test helper, and focused tests.

All reviewed files meet quality standards. No issues found.

## Confirmations

- Explicit unavailable hosted-provider fallback cache entries remain distinct from normal direct/auto cache entries. `fetch_page` now includes the effective preference, resolved provider, base URL, and setup-guidance state in the cache key, so `provider: "jina-hosted"` without `JINA_API_KEY` does not reuse the normal auto/direct cache entry.
- Base URL display paths redact URL username/password in status, add, and rotate flows. Stored base URL status uses `maskDisplayUrl`, add/rotate notifications use `displayCredentialValue`, and env-based status displays only the env var name.
- No new SSRF regression was introduced. `fetchOnePage` and registered `fetch_page` reject private/internal URLs before provider dispatch, and SearXNG search_and_read uses the same guarded `fetchOnePage` path for result page extraction.
- No new hosted-call regression was introduced. Auto page extraction uses self-hosted Jina only when `JINA_BASE_URL` is set, otherwise direct extraction; hosted Jina and Ollama Cloud are used only for explicit provider selections with the required keys.
- No new secret-display regression was introduced in the reviewed surfaces. API keys remain masked, base URL userinfo is redacted, and documentation/examples use env var names or placeholders only.

## Verification

Focused tests passed:

```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts src/tests/llm-context-searxng.test.ts src/resources/extensions/gsd/tests/key-manager.test.ts
```

Result: 72 passed, 0 failed.

Note: an earlier `npm test -- ...` invocation expanded into the repo's broader test script and was stopped after unrelated tests had already started. The direct Node test command above is the relevant focused verification for this review scope.

---

_Reviewed: 2026-05-18T23:38:37Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
