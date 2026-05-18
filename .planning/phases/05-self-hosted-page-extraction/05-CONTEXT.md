# Phase 05: Self-Hosted Page Extraction - Context

**Gathered:** 2026-05-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Page extraction can run through a configured self-hosted Jina Reader service or direct local extraction without defaulting to hosted Jina or Ollama Cloud fetch. This phase covers the shared extraction behavior used by `fetch_page` and SearXNG-backed `search_and_read`, including provider selection, fallback behavior, source visibility, setup guidance, and SSRF/private URL protections. Broader onboarding and key-manager UX belongs to Phase 6.

</domain>

<decisions>
## Implementation Decisions

### Extraction Provider Precedence
- **D-01:** In `auto` mode, page extraction should use self-hosted Jina when `JINA_BASE_URL` is configured.
- **D-02:** If `JINA_BASE_URL` is not configured, `auto` mode should use direct local extraction. It must not default to hosted Jina or Ollama Cloud fetch.
- **D-03:** Hosted Jina and Ollama Cloud fetch remain explicit hosted compatibility paths only.
- **D-04:** The user does not currently have Jina configured. This phase should provide clear setup guidance for self-hosted Jina, while larger onboarding surfaces remain Phase 6.

### Configuration Surface
- **D-05:** Add `JINA_BASE_URL` as the self-hosted Jina Reader base URL.
- **D-06:** Keep `JINA_API_KEY` as hosted Jina authentication only. Do not reuse it to imply self-hosted routing.
- **D-07:** Configuration and messaging should clearly distinguish base URLs for local/self-hosted services from API keys for hosted services.

### Fallback Behavior
- **D-08:** If `JINA_BASE_URL` is configured but self-hosted Jina fails for a page, fall back to direct local extraction with a warning that self-hosted Jina failed.
- **D-09:** Do not automatically fall back from failed self-hosted Jina to hosted Jina, even when `JINA_API_KEY` exists.
- **D-10:** Private/internal URL blocking must run before any extraction provider dispatch, including self-hosted Jina, hosted Jina, Ollama Cloud fetch, and direct extraction.

### Tool Output And Messaging
- **D-11:** Keep returned extracted page content clean; do not prepend routine provider notices to the content body.
- **D-12:** Expose source labels and fallback warnings through structured details and rendering. Planning should use source labels such as self-hosted Jina, hosted Jina, direct, and Ollama Cloud fetch or equivalent stable names.
- **D-13:** Hosted/privacy boundary messaging should appear when hosted extraction is explicitly used, unavailable, or avoided due to local-first policy.

### Verification Emphasis
- **D-14:** Highest-priority regression coverage is the full page extraction provider-selection matrix plus SSRF/private URL guard tests.
- **D-15:** Tests must prove that `fetch_page` and SearXNG-backed `search_and_read` share the same extraction provider selection behavior.
- **D-16:** Tests must prove hosted Jina and Ollama Cloud fetch are opt-in and are not reached from `auto` local-first paths.

### the agent's Discretion
- Exact adapter type names, helper file split, details field names, render wording, and setup-doc location are left to research and planning, bounded by the decisions above.
- Exact self-hosted Jina setup instructions can be chosen during research, but they should be practical for a maintainer who does not already have Jina configured.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Active Planning Source
- `.planning/ROADMAP.md` - Phase 05 goal, success criteria, planned slices, and dependency on Phase 03.
- `.planning/PROJECT.md` - Local-first fork identity, active page extraction target, constraints, and current milestone context.
- `.planning/REQUIREMENTS.md` - `PAGE-01` through `PAGE-05`, plus related `READ-*`, `UX-*`, and `TEST-*` boundaries.
- `.planning/STATE.md` - Current phase position, dirty-worktree concerns, and staging discipline.
- `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md` - Local-first policy, fork-delta rules, and dirty-worktree staging decisions.
- `.planning/phases/02-searxng-first-search/02-CONTEXT.md` - Provider precedence and explicit hosted fallback precedent.
- `.planning/phases/03-local-search-and-read/03-CONTEXT.md` - Shared page extraction, local search-and-read, and SSRF guard precedent.
- `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md` - Local backend selection pattern and hosted fallback messaging precedent.

### Authoritative Fork Docs
- `docs/fork/LOCAL_FIRST_POLICY.md` - Page extraction policy: prefer self-hosted reader or direct local extraction; hosted Jina and Ollama Cloud fetch remain opt-in; private/internal URL blocking must run before provider dispatch.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Hosted Jina Reader and Ollama Cloud fetch rows that must be updated when selection behavior changes.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Self-hosted page extraction fork-delta row, adapter guidance, expected tests, and merge discipline.

### Codebase Maps
- `.planning/codebase/INTEGRATIONS.md` - Search extension integration map and current `fetch_page` / `search_and_read` surfaces.
- `.planning/codebase/STRUCTURE.md` - Source and test layout for bundled extensions and root tests.
- `.planning/codebase/TESTING.md` - Practical test selection for search provider and page extraction changes.
- `.planning/codebase/CONCERNS.md` - Dirty worktree, startup, provider/network, and documentation drift risks.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/resources/extensions/search-the-web/tool-fetch-page.ts` - Owns `fetch_page`, current hosted Jina call, direct fallback, Ollama fetch fallback, cache, truncation, details, and rendering.
- `src/resources/extensions/search-the-web/tool-llm-context.ts` - SearXNG-backed `search_and_read` already calls shared `fetchOnePage`, so the extraction provider contract can be centralized there or in a helper it uses.
- `src/resources/extensions/search-the-web/provider.ts` - Existing provider-resolution precedent for local-first search behavior and explicit hosted fallback notices.
- `src/resources/extensions/search-the-web/url-utils.ts` - Existing SSRF/private URL guard via `isBlockedUrl`.
- `src/resources/extensions/search-the-web/http.ts` and `cache.ts` - Existing HTTP and cache helpers for provider calls and TTL caching.

### Established Patterns
- Search provider behavior uses environment/config reads at call time and returns structured resolution details plus optional notices.
- Phase 2 and Phase 4 local-first work used narrow provider/backend adapters instead of broad rewrites.
- Tool outputs already use structured `details` and `renderResult` metadata for provider/source visibility.
- Tests mock `globalThis.fetch` and env vars to verify provider routing without live network calls.

### Integration Points
- `fetch_page` should route all single-page extraction through the new provider-selection contract.
- SearXNG-backed `search_and_read` should continue to use the same shared extraction path as `fetch_page`.
- Fork docs must be updated when hosted Jina/Ollama Cloud behavior, privacy risk, source files, or required tests change.

</code_context>

<specifics>
## Specific Ideas

- User selected strict local-first `auto` behavior: self-hosted Jina if configured, otherwise direct local extraction.
- User explicitly needs help configuring Jina because they do not currently have Jina configured.
- User selected `JINA_BASE_URL` for self-hosted Jina and kept `JINA_API_KEY` for hosted Jina auth only.
- User selected direct local fallback, not hosted fallback, when configured self-hosted Jina fails.
- User prefers source visibility in details/rendering, not noisy notices inside extracted page content.

</specifics>

<deferred>
## Deferred Ideas

- Full onboarding/key-manager/web setup flows for self-hosted page reader belong to Phase 6. Phase 5 should provide enough setup guidance for implementation and docs, but not broaden into the full UX phase.

</deferred>

---

*Phase: 05-self-hosted-page-extraction*
*Context gathered: 2026-05-18*
