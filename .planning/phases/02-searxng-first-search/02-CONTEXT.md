# Phase 2: SearXNG-First Search - Context

**Gathered:** 2026-05-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2 makes configured SearXNG the preferred self-hosted web search path while preserving explicit Tavily, Brave, and Ollama Cloud compatibility. The phase owns search provider resolution, SearXNG search routing behavior, search-provider command/status language, focused tests, and related fork-doc updates. Broader onboarding, key-manager, welcome, and web setup changes belong to Phase 6.

</domain>

<decisions>
## Implementation Decisions

### Auto Provider Precedence
- **D-01:** In `auto` mode, `SEARXNG_BASE_URL` wins whenever it is configured, even when Tavily, Brave, or Ollama Cloud credentials are also present.
- **D-02:** If configured SearXNG is malformed or unreachable at search-call time, the tool should fail with SearXNG setup guidance rather than silently sending the query to a hosted provider.
- **D-03:** Ollama Cloud web search is treated as hosted for precedence purposes; configured SearXNG should beat Ollama Cloud in `auto`.
- **D-04:** Explicit `preferences.md` provider selection still wins over env-based auto behavior, including explicit hosted provider choices.

### Explicit Provider Fallbacks
- **D-05:** If the user explicitly selects `tavily` but `TAVILY_API_KEY` is missing and SearXNG is configured, fall back to SearXNG and tell the user Tavily is unavailable.
- **D-06:** If the user explicitly selects `brave` but `BRAVE_API_KEY` is missing and SearXNG is configured, fall back to SearXNG and tell the user Brave is unavailable.
- **D-07:** If the user explicitly selects `ollama` but `OLLAMA_API_KEY` is missing and SearXNG is configured, fall back to SearXNG and tell the user Ollama Cloud is unavailable.
- **D-08:** If the user explicitly selects `searxng` but `SEARXNG_BASE_URL` is missing, fail with SearXNG setup guidance. Do not fall back to hosted providers for an explicit SearXNG choice.

### SearXNG Query Behavior
- **D-09:** Keep SearXNG domain filtering as `site:domain query`, because current code and tests already use that contract and SearXNG engines commonly understand it.
- **D-10:** Map freshness values to SearXNG `time_range` and treat unsupported engine behavior as best-effort.
- **D-11:** For `summary: true`, use only SearXNG-provided `answers` or `infoboxes`; do not invent a separate AI summary in Phase 2.
- **D-12:** Preserve the shared normalized result contract: title, URL, content snippet, published date/age when present, and URL dedupe.

### User-Facing Search Messaging
- **D-13:** `/search-provider auto` should be described as local-first auto: SearXNG is preferred when `SEARXNG_BASE_URL` is configured, then hosted fallback availability is shown.
- **D-14:** When no search provider is configured, error guidance should suggest `SEARXNG_BASE_URL` first, then list hosted fallback keys.
- **D-15:** Tavily, Brave, and Ollama Cloud should be labeled as hosted fallbacks in command/status text where the privacy/cost boundary matters.
- **D-16:** Phase 2 messaging changes stay search-specific: provider resolution, `/search-provider`, search tool errors/status text, and related docs/tests. Broad onboarding/key-manager work is deferred to Phase 6.

### Verification Scope
- **D-17:** Provider-resolution tests should cover the full precedence matrix: `auto` with SearXNG plus hosted keys, explicit hosted fallback to SearXNG when hosted credentials are missing, and explicit SearXNG failure when its base URL is missing.
- **D-18:** SearXNG routing tests should cover the JSON endpoint contract: `/search`, `format=json`, `q`, `time_range`, summaries from `answers`/`infoboxes`, URL dedupe, and normalized results.
- **D-19:** Command/status messaging tests should cover local-first wording, hosted fallback labels, effective provider notice, and no-provider setup guidance.
- **D-20:** Fork docs should be updated when behavior, file ownership, or tests change: especially the Phase 2 rows in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and the SearXNG-first row in `docs/fork/UPSTREAM_MERGE_STRATEGY.md`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Active Planning Source
- `.planning/ROADMAP.md` — Phase 2 goal, success criteria, plan split, and dependency on Phase 1.
- `.planning/PROJECT.md` — Local-first fork identity, non-negotiables, constraints, and active search requirements.
- `.planning/REQUIREMENTS.md` — `SRCH-01` through `SRCH-04`, plus verification expectations that affect Phase 2 planning.
- `.planning/STATE.md` — Current phase position, dirty-worktree concerns, and staging discipline.
- `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md` — Prior decisions about local-first policy, hosted fallbacks, fork-delta rules, and dirty-worktree staging.

### Authoritative Fork Docs
- `docs/fork/LOCAL_FIRST_POLICY.md` — Local-first provider precedence, hosted fallback policy, privacy/security boundaries, and upstream portability rules.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` — Current Tavily, Brave, Ollama Cloud, and SearXNG classifications and Phase 2 source evidence.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` — Fork-delta inventory, SearXNG-first search row, required test discipline, and dirty-worktree checklist.

### Codebase Maps
- `.planning/codebase/INTEGRATIONS.md` — Search provider integration map and SearXNG file references.
- `.planning/codebase/STRUCTURE.md` — Source and test layout for search extension and root tests.
- `.planning/codebase/TESTING.md` — Practical test selection for search provider changes.
- `.planning/codebase/CONCERNS.md` — Dirty worktree, startup, provider/network, and documentation drift risks.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/resources/extensions/search-the-web/provider.ts` owns provider types, env reads, preference resolution, and current provider precedence.
- `src/resources/extensions/search-the-web/searxng.ts` owns SearXNG URL construction, freshness mapping, result normalization, and summary extraction.
- `src/resources/extensions/search-the-web/tool-search.ts` owns search tool execution, provider-specific dispatch, domain handling, cache keys, status details, and no-provider errors.
- `src/resources/extensions/search-the-web/command-search-provider.ts` owns `/search-provider` options, autocomplete descriptions, direct argument handling, and effective provider notices.
- Existing focused tests include `src/tests/provider.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-provider-command.test.ts`, and related search provider tests.

### Established Patterns
- Provider env vars are read at call time so hot-loaded credentials continue to work.
- Search provider preference can come from `preferences.md` before stored `auth.json` preference.
- Existing search paths share result formatting, cache behavior, dedupe, and structured details.
- Search provider changes should stay under root extension surfaces before touching vendored `packages/pi-*`.
- Tests should be focused and credential-safe; no real provider keys, tokens, or secret-like values should be committed.

### Integration Points
- Provider precedence and fallback behavior connects through `resolveSearchProvider()`.
- SearXNG routing connects through `buildSearxngSearchUrl()`, `mapFreshnessToSearxng()`, and `executeSearxngSearch()`.
- User-visible search setup guidance appears in search tool no-provider errors, command descriptions/options, command completion descriptions, and effective provider notifications.
- Fork documentation updates should stay targeted to the rows/notes that Phase 2 actually changes.

</code_context>

<specifics>
## Specific Ideas

- The discussion-format rule was persisted in `AGENTS.md`: future GSD discussion choices should present all meaningful alternatives and mark exactly one as **Recommended** with a short reason, without vague "agent discretion" or "you decide" options.
- The user accepted the recommended verification approach with "whatever is best", after alternatives and recommendations were presented.

</specifics>

<deferred>
## Deferred Ideas

- Broad onboarding, key-manager, welcome/status, and web setup language changes are deferred to Phase 6.
- Local search-and-read composition is deferred to Phase 3.
- Self-hosted page extraction and hosted Jina/Ollama fetch behavior are deferred to Phase 5.

</deferred>

---

*Phase: 02-searxng-first-search*
*Context gathered: 2026-05-12*
