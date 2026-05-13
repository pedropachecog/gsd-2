# Phase 03: Local Search-And-Read - Context

**Gathered:** 2026-05-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 03 makes high-context web reading work without requiring Brave LLM Context or other paid hosted context APIs. The phase owns `search_and_read` behavior: local SearXNG-backed composition, provider fallback boundaries, local-first setup/error guidance, focused tests, and fork-delta documentation for `READ-01` through `READ-04`.

This phase does not own broad page extraction provider selection. Self-hosted Jina Reader, hosted Jina opt-in behavior, direct/local extraction selection, and shared extraction-provider policy belong to Phase 5. Broad onboarding, key-manager, welcome, and web setup surfaces belong to Phase 6.

</domain>

<decisions>
## Implementation Decisions

### Hosted Fallback Boundaries
- **D-01:** `search_and_read` must not automatically fall back to hosted providers in `auto` mode. If `SEARXNG_BASE_URL` is configured, SearXNG is the local `search_and_read` path. If no local path is configured, `search_and_read` should stop with local setup guidance instead of silently sending the query to Brave, Tavily, or Ollama Cloud.
- **D-02:** Brave, Tavily, and Ollama Cloud remain available for `search_and_read` only when explicitly selected and credentialed. They are compatibility paths, not automatic local-first defaults.
- **D-03:** If a hosted provider is explicitly selected but its credential is missing, and SearXNG is configured, `search_and_read` should fall back to SearXNG with a clear notice. This matches the Phase 2 `search-the-web` provider behavior for unavailable explicit hosted selections.
- **D-04:** If `search_and_read` cannot run because no provider is available, the user-facing guidance should recommend `SEARXNG_BASE_URL` first for local/self-hosted search-and-read, then mention hosted keys only as explicit fallback options.

### the agent's Discretion
- No additional user-discretion areas were locked in this discussion. Local composition mechanics, ranking/budgeting details, and verification plan details remain for research and planning, bounded by the roadmap, requirements, prior Phase 1/2 context, and the hosted fallback decisions above.

</decisions>

<specifics>
## Specific Ideas

- The user selected the strict local-first hosted fallback option for `search_and_read`: no automatic hosted fallback from `auto`.
- The user also selected Phase 2-compatible behavior for unavailable explicit hosted selections: fall back to configured SearXNG with a clear notice.
- Error and setup language should make the local/self-hosted path visible before paid hosted API keys.

</specifics>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Active Planning Source
- `.planning/ROADMAP.md` - Phase 03 goal, success criteria, plan split, and dependency on Phase 2.
- `.planning/PROJECT.md` - Local-first fork identity, active `search_and_read` target, constraints, and current milestone context.
- `.planning/REQUIREMENTS.md` - `READ-01` through `READ-04`, plus related `PAGE-*` and `TEST-*` boundaries.
- `.planning/STATE.md` - Current phase position, dirty-worktree concerns, and staging discipline.
- `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md` - Local-first policy, fork-delta rules, and dirty-worktree staging decisions.
- `.planning/phases/02-searxng-first-search/02-CONTEXT.md` - SearXNG precedence, explicit hosted fallback notices, search provider messaging, and Phase 6 deferrals.

### Authoritative Fork Docs
- `docs/fork/LOCAL_FIRST_POLICY.md` - Search-and-read policy: compose local search results with page extraction and local budgeting while keeping hosted context paths opt-in.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Brave LLM Context, Tavily, Ollama Cloud, SearXNG, and hosted Jina classifications and source evidence.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Local search-and-read fork-delta row, expected test coverage, and merge discipline.

### Codebase Maps
- `.planning/codebase/INTEGRATIONS.md` - Search extension integration map and current SearXNG wiring.
- `.planning/codebase/STRUCTURE.md` - Source and test layout for bundled extensions and root tests.
- `.planning/codebase/TESTING.md` - Practical test selection for search provider and `search_and_read` changes.
- `.planning/codebase/CONCERNS.md` - Dirty worktree, startup, provider/network, and documentation drift risks.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/resources/extensions/search-the-web/provider.ts` - Existing search provider resolution surface. Phase 03 should use it or a narrow extension of it instead of duplicating provider precedence logic.
- `src/resources/extensions/search-the-web/tool-llm-context.ts` - Owns `search_and_read`, including Tavily, Brave, Ollama, and SearXNG execution paths, cache keys, formatting, and no-provider guidance.
- `src/resources/extensions/search-the-web/tool-llm-context.ts` `executeSearxngLLMContext()` - Existing local composition path that searches SearXNG, fetches ranked URLs through `fetchOnePage()`, and feeds results through `budgetContent()`.
- `src/resources/extensions/search-the-web/tool-fetch-page.ts` `fetchOnePage()` - Shared page extraction entrypoint used by `search_and_read`; provider-selection policy changes should stay deferred to Phase 5.
- `src/resources/extensions/search-the-web/format.ts` and `budgetContent()` in `tool-llm-context.ts` - Existing output formatting and token budgeting surfaces that should keep the tool contract stable.

### Established Patterns
- Phase 2 established that configured SearXNG wins in `auto`, explicit hosted providers still work when credentialed, and missing explicit hosted credentials can fall back to SearXNG with a notice.
- Phase 2 also established that explicit SearXNG without `SEARXNG_BASE_URL` fails with SearXNG setup guidance and does not fall back to hosted providers.
- Search provider tests use mocked environment/auth state and dummy values. Phase 03 tests should not require live hosted credentials, live SearXNG, or secret-like values.
- Fork docs are updated when provider behavior, file ownership, or tests change.

### Integration Points
- `registerLLMContextTool()` in `src/resources/extensions/search-the-web/tool-llm-context.ts` is the main behavior entrypoint for Phase 03.
- The no-provider branch in `tool-llm-context.ts` currently needs local-first wording aligned with this context.
- Hosted fallback and notice behavior should align with `resolveSearchProviderDetails()` semantics from Phase 2 where possible.
- Focused tests should include `src/tests/llm-context-searxng.test.ts`, hosted fallback tests such as `src/tests/llm-context-tavily.test.ts`, and provider-resolution tests where behavior depends on shared resolution.

</code_context>

<deferred>
## Deferred Ideas

- Self-hosted Jina Reader base URL selection, hosted Jina opt-in behavior, Ollama Cloud fetch boundaries, direct/local extraction fallback, and private/internal URL blocking changes belong to Phase 5.
- CLI/web onboarding, key-manager, welcome, and setup/status surfaces for local/self-hosted search-and-read belong to Phase 6.

</deferred>

---

*Phase: 03-local-search-and-read*
*Context gathered: 2026-05-13*
