# Phase 03: Local Search-And-Read - Research

**Researched:** 2026-05-13 [VERIFIED: current_date]
**Domain:** `search_and_read` provider selection, SearXNG-backed local composition, shared page extraction, content budgeting/formatting/caching, focused Node test coverage
**Confidence:** HIGH [VERIFIED: source audit of search extension, Phase 2 artifacts, fork docs, and focused tests]

<user_constraints>
## User Constraints (from CONTEXT.md)

Source for copied decisions: `.planning/phases/03-local-search-and-read/03-CONTEXT.md`.

### Hosted Fallback Boundaries

- **D-01:** `search_and_read` must not automatically fall back to hosted providers in `auto` mode. If `SEARXNG_BASE_URL` is configured, SearXNG is the local `search_and_read` path. If no local path is configured, `search_and_read` should stop with local setup guidance instead of silently sending the query to Brave, Tavily, or Ollama Cloud.
- **D-02:** Brave, Tavily, and Ollama Cloud remain available for `search_and_read` only when explicitly selected and credentialed. They are compatibility paths, not automatic local-first defaults.
- **D-03:** If a hosted provider is explicitly selected but its credential is missing, and SearXNG is configured, `search_and_read` should fall back to SearXNG with a clear notice. This matches Phase 2 `search-the-web` provider behavior.
- **D-04:** If `search_and_read` cannot run because no provider is available, user-facing guidance should recommend `SEARXNG_BASE_URL` first for local/self-hosted search-and-read, then mention hosted keys only as explicit fallback options.

### Explicit Boundaries

- Phase 03 owns `search_and_read` behavior, local SearXNG-backed composition, hosted fallback boundaries, local-first setup/error guidance, focused tests, and fork-delta docs for `READ-01` through `READ-04`.
- Broad page extraction provider selection, self-hosted Jina Reader, hosted Jina opt-in behavior, direct/local extraction selection, and private/internal URL blocking changes belong to Phase 5.
- Broad onboarding, key-manager, welcome, and web setup surfaces belong to Phase 6.

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| READ-01 | `search_and_read` can use SearXNG results plus page extraction without requiring Brave LLM Context. | The SearXNG path already exists in `executeSearxngLLMContext()`: it builds a SearXNG `/search?format=json` URL, ranks results, calls `fetchOnePage()` for top URLs, and converts pages into `TavilyResult`-compatible records. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:296] |
| READ-02 | Brave LLM Context remains an explicit hosted fallback instead of the only high-context path. | `tool-llm-context.ts` already has provider-specific branches for Tavily, SearXNG, Ollama, and Brave. The planning work is to use Phase 2 resolver details so hosted providers are explicit and credential-gated for this tool. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:469] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:116] |
| READ-03 | Local search-and-read results are budgeted, ranked, formatted, and cached through the existing tool contract. | `budgetContent()` sorts by score, filters by threshold, applies an 80 percent effective token budget, builds source metadata, and feeds the shared `formatLLMContext()` output and provider-prefixed cache key. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:129] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:428] |
| READ-04 | Error messages recommend local setup paths before paid hosted API keys where applicable. | Current `search_and_read` no-provider text still says `secure_env_collect` with hosted keys before/alongside SearXNG and does not use `setupGuidance` from `resolveSearchProviderDetails()`. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:411] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:414] |

</phase_requirements>

## Summary

Phase 03 should be a narrow patch in the existing search extension, not a new subsystem. The local composition path already exists: SearXNG discovers URLs, `fetchOnePage()` extracts content, `budgetContent()` ranks and budgets the page text, `formatLLMContext()` preserves output shape, and `contextCache` keeps provider-specific cache entries. The main gap is that `registerLLMContextTool()` currently imports and calls only `resolveSearchProvider()`, so it loses Phase 2 resolution details such as fallback notices and SearXNG-specific setup guidance. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:36] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:411] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:116]

Primary implementation recommendation: change `search_and_read` to call `resolveSearchProviderDetails()` once at execution time, preserve `resolution.provider` as the dispatch provider, surface `resolution.notice` in the returned text and/or details when explicit hosted selection falls back to SearXNG, and use `resolution.setupGuidance` or a local-first no-provider message when the provider is null. This keeps behavior aligned with Phase 2 without duplicating provider precedence logic. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:138] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:180]

The planner should keep the roadmap split:
- Plan 03-01: `search_and_read` provider-resolution/detail integration, local-first user-facing messages, details shape, and fork docs.
- Plan 03-02: focused tests for SearXNG local composition, explicit hosted fallback to SearXNG, explicit SearXNG missing-base guidance, no-provider guidance, and hosted compatibility boundaries.

## Project Constraints

- Keep dirty worktree changes intact and stage only Phase 03 paths when execution eventually commits. [VERIFIED: AGENTS.md] [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md:224]
- Preserve Node.js 22+ and npm baseline; use the repo's existing Node test runner with `--experimental-strip-types`. [VERIFIED: package.json] [VERIFIED: .planning/codebase/TESTING.md]
- Keep patches under root extension/test/docs surfaces when possible: `src/resources/extensions/search-the-web/*`, `src/tests/*`, and `docs/fork/*`. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md:56] [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md:204]
- Do not add dependencies. Existing modules already provide provider resolution, HTTP retry, SearXNG URL construction, page extraction, budgeting, formatting, and cache. [VERIFIED: src/resources/extensions/search-the-web/provider.ts] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts]
- Do not broaden into Phase 5 extraction-provider policy or Phase 6 onboarding/key-manager UI work. [VERIFIED: .planning/phases/03-local-search-and-read/03-CONTEXT.md]
- Do not log API key values, configured service URLs, bearer tokens, or secret-like fixtures. Use env var names and dummy placeholders only. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md:48]

## Architecture Responsibility Map

| Capability | Primary File | Current State | Planning Implication |
|------------|--------------|---------------|----------------------|
| Provider resolution | `src/resources/extensions/search-the-web/provider.ts` | `resolveSearchProviderDetails()` implements local-first `auto`, explicit hosted fallback to SearXNG with notice, and explicit SearXNG missing-base setup guidance. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:116] | Reuse this helper in `search_and_read`; do not create a parallel resolver. |
| Tool dispatch | `src/resources/extensions/search-the-web/tool-llm-context.ts` | `registerLLMContextTool()` calls `resolveSearchProvider()` and dispatches to Tavily, SearXNG, Ollama, or Brave. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:411] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:469] | Replace coarse provider-only resolution with details-aware resolution and message handling. |
| Local composition | `tool-llm-context.ts` + `tool-fetch-page.ts` | `executeSearxngLLMContext()` calls SearXNG, sorts/ranks candidates, fetches pages through `fetchOnePage()`, drops failed/short pages, then passes extracted content into `budgetContent()`. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:296] [VERIFIED: src/resources/extensions/search-the-web/tool-fetch-page.ts:256] | Preserve this path and add tests around failure/drop behavior only if the plan touches it. |
| Budgeting/formatting/cache | `tool-llm-context.ts` + `format.ts` | `budgetContent()` and `formatLLMContext()` define the output contract; cache key includes provider plus query/token/url/threshold/count. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:129] [VERIFIED: src/resources/extensions/search-the-web/format.ts:139] | Avoid changing output shape except for additive notice/setup text required by Phase 03. |
| Page extraction boundary | `tool-fetch-page.ts` | `registerFetchPageTool()` validates private/internal URLs before calling `fetchOnePage()`, while `fetchOnePage()` itself focuses on extraction fallback. [VERIFIED: src/resources/extensions/search-the-web/tool-fetch-page.ts:256] [VERIFIED: src/resources/extensions/search-the-web/tool-fetch-page.ts:371] | Treat SSRF/private URL blocking changes as Phase 5 unless explicitly required for a Phase 03 threat mitigation. |
| Fork docs | `docs/fork/*` | Policy and merge strategy already list local search-and-read as a Phase 3 fork delta. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md:37] [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md:207] | Update only rows touched by actual behavior/test ownership changes. |

## Current Behavior Findings

### Provider Detail Is Available But Not Used

`provider.ts` already exposes `SearchProviderResolution` with `preference`, `provider`, optional `notice`, and optional `setupGuidance`. `auto` prefers SearXNG when `SEARXNG_BASE_URL` is configured; explicit hosted providers return SearXNG plus a provider-specific notice if their credential is missing and SearXNG exists; explicit SearXNG without base URL returns null plus setup guidance. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:26] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:130] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:138] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:180]

`tool-llm-context.ts` imports only `resolveSearchProvider`, not `resolveSearchProviderDetails`, so:
- fallback notices are not visible to `search_and_read`;
- explicit SearXNG missing-base guidance is not used;
- no-provider guidance is hardcoded and not local-first enough for READ-04;
- `details` has no field for provider preference, notice, or setup guidance. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:30] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:411]

### Local Composition Already Shares The Page Reader

`executeSearxngLLMContext()` builds the SearXNG search URL with `buildSearxngSearchUrl(getSearxngBaseUrl(), { query })`, requests JSON, filters valid result URLs, applies threshold scoring, sorts descending, and slices to `Math.min(maxUrls, count)`. It fetches each selected result with `fetchOnePage(result.url, { signal })` and converts successful page reads into `TavilyResult` records where `raw_content` is page content. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:300] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:316]

This satisfies the core READ-01/READ-03 shape, but the plan should preserve:
- score filtering and descending ranking;
- `maxUrls` and `count` limiting;
- dropped pages when fetch returns short/empty content or throws;
- `published_date` mapping through `getSearxngPublishedDate()`;
- shared post-fetch cache/format/truncation/details behavior. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:310] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:340] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:608]

### Existing Comments And Tests Are Partly Stale

The file header still says `search_and_read` supports two backends, Tavily and Brave, even though the code now includes Tavily, SearXNG, Ollama, and Brave branches. [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:8]

`src/tests/llm-context-searxng.test.ts` already verifies SearXNG search plus page fetch via hosted Jina URL mocks, including `maxUrls` behavior and formatted output. [VERIFIED: src/tests/llm-context-searxng.test.ts:65]

`src/tests/llm-context-tavily.test.ts` has good `budgetContent()` tests, but its no-key error test mirrors stale text that omits SearXNG and Ollama details and does not execute the registered tool. [VERIFIED: src/tests/llm-context-tavily.test.ts:300]

Phase 2 added `withSearchEnv()` to isolate `TAVILY_API_KEY`, `BRAVE_API_KEY`, `OLLAMA_API_KEY`, and `SEARXNG_BASE_URL`; Phase 03 tests should use it where possible to avoid ambient env failures. [VERIFIED: src/tests/search-env-test-helpers.ts:1]

## Recommended Plan Tasks

### Plan 03-01: Runtime Behavior And Messaging

1. Update `tool-llm-context.ts` to import `resolveSearchProviderDetails` instead of or alongside `resolveSearchProvider`.
2. Resolve once near the start of `execute()`, store `const resolution = resolveSearchProviderDetails()`, and derive `const provider = resolution.provider`.
3. If `provider` is null:
   - if `resolution.setupGuidance` exists, return `search_and_read unavailable: ${resolution.setupGuidance}`;
   - otherwise return `search_and_read unavailable: No search-and-read provider is configured. Set SEARXNG_BASE_URL for local/self-hosted SearXNG first, or explicitly configure hosted fallback keys TAVILY_API_KEY, BRAVE_API_KEY, or OLLAMA_API_KEY.`
4. If `resolution.notice` exists, include it in a deterministic way that tests can assert, preferably as a leading `Notice: ...` line in returned text and an additive `notice` field in details.
5. Keep explicit credentialed Tavily, Brave, and Ollama behavior working; do not remove hosted branches.
6. Refresh stale comments/tool description only where they describe provider behavior.
7. Update `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and/or `docs/fork/UPSTREAM_MERGE_STRATEGY.md` if the behavior or test ownership rows become inaccurate.

### Plan 03-02: Focused Verification

Add or update tests that execute the registered `search_and_read` tool, not just private-function simulations:

- Auto mode with `SEARXNG_BASE_URL` and hosted keys calls SearXNG and not hosted endpoints.
- Explicit hosted provider with missing credential and configured SearXNG falls back to SearXNG and returns the exact notice from `resolveSearchProviderDetails()`.
- Explicit hosted provider with credential still calls that hosted endpoint even when SearXNG is configured.
- Explicit SearXNG without `SEARXNG_BASE_URL` returns setup guidance and makes no hosted fetch.
- No provider configured returns guidance that names `SEARXNG_BASE_URL` before hosted fallback keys.
- Existing SearXNG test still proves the `/search?format=json` request, top `maxUrls` page fetches, dropped extra result, provider details, source count, snippet count, and content output.
- Existing `budgetContent()` tests remain valid for ranking, threshold, raw content fallback, token budget, age mapping, and cache-key expectations.

Suggested focused command:

```bash
node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/llm-context-tavily.test.ts src/tests/search-tavily.test.ts
```

Add `src/tests/search-provider-command.test.ts` only if runtime changes also affect command/status behavior. Phase 03 should not need broad web/onboarding tests.

## Threat Model Inputs For PLAN.md

Each Phase 03 PLAN.md must include a `<threat_model>` block. The planner should cover at least:

| Threat | Risk | Required Mitigation In Plan |
|--------|------|-----------------------------|
| Information disclosure through hosted fallback | `search_and_read` queries could go to Tavily, Brave, or Ollama Cloud without explicit user intent. | Tests must prove `auto` with configured SearXNG uses SearXNG and no hosted endpoint; hosted providers remain explicit/credentialed only. |
| Secret leakage in notices, docs, or tests | API keys or configured base URLs could appear in output. | Notices must name env vars only, not values; tests must use dummy keys and no secret-like fixtures. |
| Local setup ambiguity | Users could be nudged toward paid APIs before local setup. | No-provider and explicit-SearXNG-missing guidance must mention `SEARXNG_BASE_URL` first. |
| Page-fetch trust boundary | SearXNG result URLs are fetched through `fetchOnePage()`; private/internal URL policy is currently enforced by `fetch_page` tool wrapper, not inside `fetchOnePage()`. | Phase 03 should document this boundary and avoid broad extraction-provider changes; Phase 5 owns private/internal URL blocking policy changes. If code touches URL filtering, tests must prove no regression. |
| Denial of service or flaky network tests | Live SearXNG/hosted endpoints would make tests nondeterministic. | Use mocked `globalThis.fetch`; no live credentials or live local services in required tests. |

## Risks And Pitfalls

- Do not call both `resolveSearchProviderDetails()` and `resolveSearchProvider()` independently; preferences/env can change and duplicate resolution can drift.
- If notices are prepended to returned content, cache hits must still behave deterministically. The cache key should continue using the effective provider and query parameters.
- Adding a `notice` field to `LLMContextDetails` is additive, but tests should still assert existing fields: `provider`, `sourceCount`, `snippetCount`, `estimatedTokens`, `cached`, `threshold`, and `maxTokens`.
- Avoid changing `fetchOnePage()` provider behavior in Phase 03. Phase 5 owns self-hosted Jina/hosted Jina/direct extraction selection.
- Avoid broad docs rewrites; update only rows whose current wording becomes inaccurate after Phase 03.
- Preserve lazy invocation: no new network work or heavy imports at extension registration/startup.

## Pattern Mapping Seeds

The pattern mapper and planner should inspect these files as direct analogs:

| New/Modified File | Closest Existing Pattern |
|-------------------|--------------------------|
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | `src/resources/extensions/search-the-web/tool-search.ts` resolver-detail handling and no-provider guidance. |
| `src/tests/llm-context-searxng.test.ts` | Existing registered-tool SearXNG composition test in the same file. |
| `src/tests/llm-context-tavily.test.ts` | Existing budget/cache/request tests; prefer registered-tool tests for provider boundary behavior. |
| `src/tests/provider.test.ts` | Existing Phase 2 provider resolution matrix; use as source of exact notices. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Brave LLM Context, SearXNG, Tavily, and Ollama rows. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Local search-and-read fork-delta row. |

## Validation Notes

No Nyquist validation architecture is required for this run because `workflow.nyquist_validation_enabled` is false in `init.plan-phase`.

## RESEARCH COMPLETE

