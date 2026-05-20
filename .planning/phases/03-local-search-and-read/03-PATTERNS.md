# Phase 03: Local Search-And-Read - Patterns

**Mapped:** 2026-05-13
**Source:** `.planning/phases/03-local-search-and-read/03-CONTEXT.md`, `.planning/phases/03-local-search-and-read/03-RESEARCH.md`

## Pattern Summary

Phase 03 should reuse the existing search extension boundaries. The main implementation pattern is: keep provider selection in `provider.ts`, call the details-aware resolver from `tool-llm-context.ts`, dispatch through the existing provider branches, and verify behavior with registered-tool tests that mock `globalThis.fetch`.

## File Pattern Map

| Target file | Role | Closest analog | Pattern to preserve |
|-------------|------|----------------|---------------------|
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | Runtime behavior for `search_and_read` provider selection, local-first messaging, hosted fallback notices, and returned details. | `src/resources/extensions/search-the-web/tool-search.ts` using `resolveSearchProviderDetails()` and provider-specific dispatch. | Resolve provider once, use the effective provider for cache and dispatch, return deterministic setup guidance, keep existing output contract additive-only. |
| `src/resources/extensions/search-the-web/provider.ts` | Source of provider precedence and exact notices. | Existing Phase 2 resolver matrix in `provider.ts` and `src/tests/provider.test.ts`. | Do not duplicate fallback logic in `tool-llm-context.ts`; consume `SearchProviderResolution` fields. |
| `src/tests/llm-context-searxng.test.ts` | Registered-tool SearXNG composition coverage. | Existing test `search_and_read uses SearXNG search results and fetches only the top maxUrls pages via the shared page reader`. | Mock SearXNG `/search` plus page-reader fetches; assert `format=json`, `q`, `provider`, source/snippet counts, and no extra hosted fetches. |
| `src/tests/llm-context-tavily.test.ts` | Budgeting, cache key, hosted compatibility, no-provider guidance. | Existing `budgetContent()` tests and `search-tavily.test.ts` registered-tool patterns. | Keep budget tests; replace stale mirrored no-key string tests with registered-tool assertions where possible. |
| `src/tests/search-tavily.test.ts` | Explicit hosted provider compatibility through registered search tool. | Test `explicit Tavily with TAVILY_API_KEY and SEARXNG_BASE_URL still uses hosted Tavily`. | Mirror this style for explicit hosted `search_and_read`: configured SearXNG must not override credentialed explicit hosted choices. |
| `src/tests/search-env-test-helpers.ts` | Env isolation for search provider tests. | Phase 2 tests use `withSearchEnv()`. | Use helper for `TAVILY_API_KEY`, `BRAVE_API_KEY`, `OLLAMA_API_KEY`, and `SEARXNG_BASE_URL`; avoid ambient env dependence. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Hosted/local classification and privacy/cost/runtime notes. | Rows for Brave LLM Context, Tavily, Ollama Cloud, and SearXNG. | Update only if behavior text or source evidence becomes inaccurate; use env var names only. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Fork-delta inventory. | Row `Local search-and-read composition`. | Keep required tests and files aligned with actual Phase 03 changes. |

## Data Flow Pattern

```text
search_and_read execute()
  -> resolveSearchProviderDetails()
     -> provider null: local-first setup guidance
     -> provider searxng: SearXNG JSON search -> fetchOnePage() per ranked URL
     -> provider tavily/ollama: hosted search content path when explicitly selected and credentialed
     -> provider brave: Brave LLM Context path when explicitly selected and credentialed
  -> budgetContent() for local/Tavily/Ollama-compatible result records
  -> formatLLMContext()
  -> truncateHead() / temp file handling
  -> details with provider, counts, tokens, threshold, maxTokens, and additive notice if present
```

## Concrete Symbols To Reuse

- `resolveSearchProviderDetails()` from `src/resources/extensions/search-the-web/provider.ts`
- `SearchProviderResolution` fields: `preference`, `provider`, `notice`, `setupGuidance`
- `executeSearxngLLMContext()` in `tool-llm-context.ts`
- `fetchOnePage()` from `src/resources/extensions/search-the-web/tool-fetch-page.ts`
- `budgetContent()` in `tool-llm-context.ts`
- `formatLLMContext()` from `src/resources/extensions/search-the-web/format.ts`
- `withSearchEnv()` from `src/tests/search-env-test-helpers.ts`

## Acceptance Patterns For Plans

- Runtime plan acceptance should be grep-verifiable against exact imports, exact local-first message text, exact `Notice: ` prefix if used, and exact `details.notice` field if added.
- Test plan acceptance should run the focused Node command and include assertions that no hosted URLs are called in local-first/no-provider paths.
- Docs acceptance should use targeted `rg` checks for `search_and_read`, `SearXNG`, `Brave LLM Context`, and env var names only.

## Non-Patterns

- Do not add a new provider registry or new dependency.
- Do not move page extraction provider selection into Phase 03.
- Do not broaden into onboarding, key-manager, welcome, or web UI surfaces.
- Do not put configured base URL values, API keys, or bearer tokens into docs/tests/output.

## PATTERN MAPPING COMPLETE

