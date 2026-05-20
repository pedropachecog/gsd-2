# Phase 02: SearXNG-First Search - Research

**Researched:** 2026-05-13 [VERIFIED: current_date]
**Domain:** Search provider resolution, SearXNG JSON search routing, CLI command/status language, focused Node test coverage [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]
**Confidence:** HIGH [VERIFIED: source audit + official docs + focused test run]

<user_constraints>
## User Constraints (from CONTEXT.md)

Source for all copied constraints in this section: `.planning/phases/02-searxng-first-search/02-CONTEXT.md` [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]

### Locked Decisions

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

### Claude's Discretion

None provided in `02-CONTEXT.md`. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]

### Deferred Ideas (OUT OF SCOPE)

- Broad onboarding, key-manager, welcome/status, and web setup language changes are deferred to Phase 6.
- Local search-and-read composition is deferred to Phase 3.
- Self-hosted page extraction and hosted Jina/Ollama fetch behavior are deferred to Phase 5.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SRCH-01 | SearXNG is documented and tested as the preferred self-hosted search provider when `SEARXNG_BASE_URL` is configured. [VERIFIED: .planning/REQUIREMENTS.md] | `resolveSearchProvider()` currently has SearXNG support but `auto` is hosted-first, so provider tests must be changed to make configured SearXNG the first auto branch. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:99-132] |
| SRCH-02 | Search provider auto-selection follows local-first policy without preventing explicit Tavily, Brave, or Ollama Cloud selection. [VERIFIED: .planning/REQUIREMENTS.md] | Explicit provider branches already exist for Tavily, Brave, Ollama, and SearXNG; the planned change is branch ordering and explicit-SearXNG failure semantics, not provider removal. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:135-165] |
| SRCH-03 | `search-the-web` routes SearXNG queries through the JSON endpoint with supported freshness and domain behavior. [VERIFIED: .planning/REQUIREMENTS.md] | `buildSearxngSearchUrl()` already builds `/search?q=...&format=json` and adds `time_range`; `tool-search.ts` already applies `site:domain` for SearXNG. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:38-55] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:425-433] |
| SRCH-04 | Search provider UI/commands describe SearXNG as the local-first option, not an afterthought. [VERIFIED: .planning/REQUIREMENTS.md] | `/search-provider` currently lists all providers and `auto`, but its descriptions and notify text do not state local-first SearXNG precedence or hosted fallback status. [VERIFIED: src/resources/extensions/search-the-web/command-search-provider.ts:51-104] |
</phase_requirements>

## Summary

The implementation should be a narrow, upstream-portable patch under `src/resources/extensions/search-the-web/*`, `src/tests/search-*.test.ts`, `src/tests/provider.test.ts`, and the two fork docs that already track this delta. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md] The existing fork already contains a SearXNG provider type, env reader, URL builder, result normalizer, search tool dispatch path, slash command option, and focused SearXNG test; Phase 02 should change precedence, fallback messaging, failure guidance, and coverage rather than add a new provider stack. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:23-41] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:34-97] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:266-295] [VERIFIED: src/tests/search-searxng.test.ts:62-137]

The highest-risk behavior is in `resolveSearchProvider()`: current `auto` chooses Tavily, Brave, Ollama, then SearXNG, which directly conflicts with Phase 02 decision D-01. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:127-132] The explicit `searxng` branch also currently falls back to hosted providers when `SEARXNG_BASE_URL` is missing, which conflicts with D-08. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:159-164] The planner should make resolver semantics the first plan's core task, then make SearXNG routing and test/doc verification the second plan's core task. [VERIFIED: .planning/ROADMAP.md]

**Primary recommendation:** Use the existing search extension modules and tests; change only resolver order, SearXNG-specific failure guidance, `/search-provider` wording/effective-provider notices, and fork docs, with no new npm dependency. [VERIFIED: package.json:93-139] [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md]

## Project Constraints (from AGENTS.md)

- Keep existing dirty worktree changes intact and stage only phase-owned paths. [VERIFIED: AGENTS.md] [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]
- Preserve Node.js 22+ and npm as the runtime baseline. [VERIFIED: package.json engines + packageManager via `npm pkg get engines packageManager --json`]
- Keep local changes small, additive, and portable to upstream GSD 2. [VERIFIED: AGENTS.md] [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]
- Preserve lazy-loading in loader and extension entrypoints; do not add eager heavy imports to search extension startup. [VERIFIED: AGENTS.md] [VERIFIED: src/resources/extensions/search-the-web/index.ts:1-63]
- Keep Windows, macOS, and Linux behavior covered where paths, shells, native modules, and symlinks are affected. [VERIFIED: AGENTS.md] [VERIFIED: .planning/codebase/CONCERNS.md]
- Avoid leaking API keys, tokens, local URLs with embedded secrets, or private content in logs, docs, tests, or commits. [VERIFIED: AGENTS.md] [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md]
- Use the GSD workflow discipline for file changes and do not make broad direct repo edits outside the phase scope. [VERIFIED: AGENTS.md]
- No project-local skills exist under `.claude/skills` or `.agents/skills`. [VERIFIED: `find .claude/skills .agents/skills -name SKILL.md` returned no files]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Provider resolution | CLI extension runtime | Env/auth/preference storage | `resolveSearchProvider()` reads env vars, `preferences.md`, and auth-stored preference at call time before provider dispatch. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:29-123] |
| SearXNG search execution | CLI extension runtime | Configured SearXNG HTTP service | `executeSearxngSearch()` builds a SearXNG URL, calls fetch, normalizes JSON results, dedupes URLs, and returns shared search details. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:266-295] |
| Hosted fallback execution | CLI extension runtime | Tavily, Brave, Ollama Cloud APIs | Tavily uses POST, Brave uses GET with `X-Subscription-Token`, and Ollama uses POST to `https://ollama.com/api/web_search`. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:213-260] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:315-346] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:550-567] |
| Search command/status language | CLI/TUI command layer | Provider resolver | `/search-provider` builds options, completions, persisted preference, and effective-provider notifications. [VERIFIED: src/resources/extensions/search-the-web/command-search-provider.ts:33-104] |
| Fork-delta documentation | Docs/planning layer | Tests | The fork docs already designate SearXNG-first search as a Phase 2 fork delta and require tests plus inventory updates. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md] |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js runtime and built-in test runner | v22.22.2 available; package requires `>=22.0.0` | Runs TypeScript-stripped tests and provides global `fetch` used by the search extension. | This is the repo's declared runtime baseline and current local runtime. [VERIFIED: `node --version`] [VERIFIED: package.json:93-139] |
| TypeScript | 5.9.3 installed; npm registry latest 6.0.3 as of 2026-04-16 | Source language for search extension and tests. | The repo already installs 5.9.3 through `package-lock.json`; Phase 02 does not need a compiler upgrade. [VERIFIED: `npm ls typescript --depth=0`] [VERIFIED: `npm view typescript version time.modified --json`] |
| `@sinclair/typebox` | 0.34.48 installed; npm registry latest 0.34.49 as of 2026-03-28 | Defines tool parameter schemas in `tool-search.ts`. | Existing search tool schema uses TypeBox; no new validation library is needed. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:16-18] [VERIFIED: `npm ls @sinclair/typebox --depth=0`] |
| Local search extension modules | repo-local | Provider resolution, command registration, HTTP retry, SearXNG URL/results, formatting, and cache. | Existing code already has the required extension boundary and local SearXNG adapter. [VERIFIED: src/resources/extensions/search-the-web/provider.ts] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `c8` | 11.0.0 installed and npm registry latest as of 2026-02-25 | Coverage runner for broader suites. | Not required for focused Phase 02 verification unless the planner adds coverage-gated tasks. [VERIFIED: `npm ls c8 --depth=0`] [VERIFIED: `npm view c8 version time.modified --json`] |
| `gsd-sdk` | available on PATH | Reads phase config and commits planning artifacts. | Use for GSD phase metadata/commit flow, not runtime implementation. [VERIFIED: `command -v gsd-sdk`] |
| Context7 CLI fallback `ctx7` | resolved via `npx --yes ctx7@latest` | Verified current SearXNG, Tavily, Brave, and Ollama docs when MCP tools were unavailable. | Use only for research/doc lookup; do not add as project dependency. [VERIFIED: `npx --yes ctx7@latest library searxng ...`] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Existing `provider.ts` resolver | New provider registry abstraction | Too broad for Phase 02 and would expand upstream-merge surface beyond the locked narrow patch. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md] |
| Existing `searxng.ts` helper | Third-party SearXNG client package | No package is needed because SearXNG exposes a simple HTTP API and current code already builds the required URL. [CITED: https://docs.searxng.org/dev/search_api.html] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:38-49] |
| Existing `fetchWithRetryTimed()` | Custom retry/error stack | The repo already has retry, timeout, rate-limit extraction, and error classification helpers. [VERIFIED: src/resources/extensions/search-the-web/http.ts:33-63] [VERIFIED: src/resources/extensions/search-the-web/http.ts:135-237] |
| Existing Node tests with mocked `fetch` | Live SearXNG/Tavily/Brave/Ollama tests | Focused tests should be credential-safe and deterministic; live provider tests are opt-in and not a Phase 02 gate. [VERIFIED: .planning/codebase/TESTING.md] [VERIFIED: src/tests/search-searxng.test.ts:44-60] |

**Installation:**

```bash
# No new packages for Phase 02.
node scripts/link-workspace-packages.cjs
```

**Version verification:** `node --version` returned `v22.22.2`; `npm --version` returned `10.9.7`; `npm view typescript version time.modified --json` returned `6.0.3` and `2026-04-16T23:38:28.092Z`; `npm view @sinclair/typebox version time.modified --json` returned `0.34.49` and `2026-03-28T04:09:13.799Z`; `npm view c8 version time.modified --json` returned `11.0.0` and `2026-02-25T04:03:45.404Z`. [VERIFIED: npm registry]

## Architecture Patterns

### System Architecture Diagram

```text
User/agent search request
  -> search-the-web tool execute()
    -> resolveSearchProvider()
      -> explicit preference?
        -> selected hosted provider with credential: Tavily/Brave/Ollama Cloud
        -> selected hosted provider missing credential + SearXNG configured: SearXNG with notice
        -> selected SearXNG missing base URL: fail with SearXNG guidance
      -> auto preference?
        -> SEARXNG_BASE_URL configured: SearXNG
        -> otherwise hosted fallbacks: Tavily -> Brave -> Ollama Cloud
    -> provider dispatch
      -> SearXNG: site:domain query rewrite -> /search?format=json&q=...&time_range=...
      -> hosted: existing provider-specific request shape
    -> shared post-fetch
      -> normalize result contract -> URL dedupe -> cache by provider -> format output/details
```

This data flow matches the existing extension split and the Phase 02 locked precedence/fallback decisions. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:99-168] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:397-647] [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]

### Recommended Project Structure

```text
src/resources/extensions/search-the-web/
  provider.ts                  # provider/env/preference resolution
  command-search-provider.ts   # /search-provider wording, completions, notify text
  tool-search.ts               # search execution, no-provider/SearXNG failure guidance
  searxng.ts                   # existing SearXNG URL, freshness, result, summary helpers
src/tests/
  provider.test.ts             # precedence and fallback matrix
  search-provider-command.test.ts # local-first command/completion/effective-provider notices
  search-searxng.test.ts       # JSON endpoint, freshness, domain, summary, dedupe behavior
  search-tavily.test.ts        # hosted compatibility regression coverage
docs/fork/
  CLOUD_DEPENDENCY_INVENTORY.md
  UPSTREAM_MERGE_STRATEGY.md
```

This structure is limited to current search extension, focused tests, and authoritative fork docs. [VERIFIED: .planning/codebase/STRUCTURE.md] [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]

### Pattern 1: Keep Provider Resolution Stable But Reorder Branches

**What:** Keep `resolveSearchProvider()` as the selection boundary, but change branch order to implement local-first `auto`, explicit hosted fallback-to-SearXNG when hosted credentials are missing, and explicit SearXNG failure when its base URL is missing. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:99-168]  
**When to use:** Use for SRCH-01 and SRCH-02 because every search path calls `resolveSearchProvider()`. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:400] [VERIFIED: src/resources/extensions/search-the-web/tool-llm-context.ts:411]  
**Example:**

```typescript
// Target shape for provider.ts. Source decisions: D-01 through D-08.
if (pref === "auto") {
  if (hasSearxng) return "searxng";
  if (hasTavily) return "tavily";
  if (hasBrave) return "brave";
  if (hasOllama) return "ollama";
  return null;
}

if (pref === "tavily") {
  if (hasTavily) return "tavily";
  if (hasSearxng) return "searxng";
  if (hasBrave) return "brave";
  if (hasOllama) return "ollama";
  return null;
}

if (pref === "searxng") {
  return hasSearxng ? "searxng" : null;
}
```

The planner should decide whether to add a small resolution-detail helper for user notices or infer notices in `command-search-provider.ts`; adding an exported helper requires updating the provider boundary test that currently expects exactly eight function exports. [VERIFIED: src/tests/provider.test.ts:295-324]

### Pattern 2: Reuse Existing SearXNG URL Builder And Result Normalizers

**What:** Continue routing SearXNG through `buildSearxngSearchUrl()`, `mapFreshnessToSearxng()`, `normalizeSearxngResult()`, and `getSearxngSummary()`. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:38-97]  
**When to use:** Use for SRCH-03; the needed work is coverage and setup guidance, not a new SearXNG client. [CITED: https://docs.searxng.org/dev/search_api.html]  
**Example:**

```typescript
const url = buildSearxngSearchUrl(getSearxngBaseUrl(), {
  query: effectiveQuery,
  timeRange: mapFreshnessToSearxng(freshness),
});
```

This matches SearXNG's documented `/search` API with `q`, `format=json`, and `time_range` parameters. [CITED: https://docs.searxng.org/dev/search_api.html]

### Pattern 3: Test With Mocked Fetch And Env Isolation

**What:** Keep focused provider tests deterministic by setting env vars and mocking `globalThis.fetch`, not calling live providers. [VERIFIED: src/tests/search-searxng.test.ts:44-60]  
**When to use:** Use for SRCH-01 through SRCH-04; live provider credentials are not required. [VERIFIED: .planning/codebase/TESTING.md]  
**Example:**

```typescript
process.env.SEARXNG_BASE_URL = "http://localhost:8086/";
const { captured, restore } = mockFetch(() => new Response(JSON.stringify({
  answers: ["A concise answer from SearXNG."],
  results: [{ url: "https://example.com/a", title: "A", content: "Snippet." }],
}), { status: 200, headers: { "Content-Type": "application/json" } }));
```

This pattern already verifies `/search`, `format=json`, `q`, `time_range`, provider detail, summary, and URL dedupe. [VERIFIED: src/tests/search-searxng.test.ts:62-137]

### Anti-Patterns to Avoid

- **Broad provider rewrite:** Do not replace the search extension architecture or edit vendored `packages/pi-*`; Phase 02 is scoped to root extension surfaces. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]
- **Silent hosted fallback after SearXNG failure:** If SearXNG is configured but malformed or unreachable, fail with setup guidance instead of sending the same query to hosted search. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]
- **Adding AI summaries for SearXNG:** Use SearXNG `answers` and `infoboxes` only; adding a separate AI summarizer is out of Phase 02 scope. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:73-97]
- **Assuming public SearXNG JSON is enabled:** SearXNG requires result formats to be enabled in settings, and an unset format can return 403. [CITED: https://docs.searxng.org/dev/search_api.html] [CITED: https://docs.searxng.org/admin/settings/settings_search.html]

## Current Files And Contracts

| Area | Current File/Function | Planning Notes |
|------|-----------------------|----------------|
| Env and provider type | `getTavilyApiKey()`, `getBraveApiKey()`, `getOllamaApiKey()`, `getSearxngBaseUrl()`, `SearchProvider` | Env vars are read at call time, and SearXNG is already a provider type. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:23-56] |
| Preference precedence | `resolveSearchProvider()` | `preferences.md` wins before auth storage when it has a non-auto non-native provider value. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:110-123] |
| Auto mode | `resolveSearchProvider()` | Current auto order is Tavily -> Brave -> Ollama -> SearXNG; Phase 02 must make it SearXNG -> Tavily -> Brave -> Ollama. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:127-132] |
| Explicit hosted mode | `resolveSearchProvider()` | Current hosted branches fall back among other providers; Phase 02 should put SearXNG immediately after the missing explicit hosted provider when SearXNG is configured. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:135-157] |
| Explicit SearXNG mode | `resolveSearchProvider()` | Current SearXNG branch falls back to hosted providers when base URL is missing; Phase 02 must return no provider/setup guidance instead. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:159-164] |
| SearXNG URL | `normalizeSearxngBaseUrl()`, `buildSearxngSearchUrl()` | Current URL builder trims trailing slashes and uses `/search`, `q`, `format=json`, and optional `time_range`. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:34-50] |
| Freshness | `mapFreshnessToSearxng()` | Current map supports Brave-style `pd`, `pw`, `pm`, `py` to `day`, `week`, `month`, `year`; official SearXNG docs list `day`, `month`, `year`, and Context7 docs also show `week` examples. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:27-55] [CITED: https://docs.searxng.org/dev/search_api.html] [VERIFIED: Context7 `/searxng/searxng`] |
| Domain filtering | `tool-search.ts` effective query | Current SearXNG and Brave path prepends `site:domain` unless query already contains `site:`. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:425-433] |
| Result contract | `normalizeSearxngResult()`, `formatSearchResults()` | Current normalized result has `title`, `url`, `description`, optional `age`; shared formatter renders those fields. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:57-70] [VERIFIED: src/resources/extensions/search-the-web/format.ts:8-15] |
| Dedupe/cache | `deduplicateResults()`, cache key | Current URL dedupe uses `toDedupeKey()`, and cache key includes provider. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:153-165] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:437-439] |
| Command language | `/search-provider` command | Current completions/status show provider availability but do not label auto as SearXNG-first or hosted providers as hosted fallbacks. [VERIFIED: src/resources/extensions/search-the-web/command-search-provider.ts:51-104] |
| Key/config catalog | `TOOL_KEYS` | SearXNG is represented as `SEARXNG_BASE_URL` with `inputLabel: "Base URL"`. [VERIFIED: src/resources/extensions/gsd/commands-config.ts:25-31] |
| Tests | `provider.test.ts`, `search-searxng.test.ts`, `search-provider-command.test.ts`, `search-tavily.test.ts` | Existing tests pass after repairing workspace package symlinks, but current expectations still encode hosted-first auto behavior in several tests. [VERIFIED: focused test command run 2026-05-13] [VERIFIED: src/tests/provider.test.ts:100-108] |

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SearXNG client library | A new package or generic search client | `URL`, `buildSearxngSearchUrl()`, and `fetchWithRetryTimed()` | SearXNG has a simple documented HTTP API, and current local helpers already cover the request path. [CITED: https://docs.searxng.org/dev/search_api.html] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:38-49] |
| Retry/timeouts/errors | New retry wrappers | `fetchWithRetryTimed()` and `classifyError()` | Existing helper handles retries, timeout merging, HTTP errors, and rate-limit headers. [VERIFIED: src/resources/extensions/search-the-web/http.ts:33-63] [VERIFIED: src/resources/extensions/search-the-web/http.ts:135-237] |
| Result formatting | New formatter for SearXNG | `normalizeSearxngResult()`, `deduplicateResults()`, `formatSearchResults()` | Shared formatting preserves output contract across providers. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:62-70] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:156-165] [VERIFIED: src/resources/extensions/search-the-web/format.ts:59-121] |
| Domain filtering abstraction | Provider-wide query DSL | Existing provider-specific domain behavior | Tavily has `include_domains`; SearXNG and Brave currently use `site:` query syntax. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:228-230] [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:425-433] [CITED: https://api-dashboard.search.brave.com/app/documentation/web-search/get-started] |
| Summaries | New LLM summarizer for SearXNG | `getSearxngSummary()` from `answers`/`infoboxes` | Phase 02 explicitly forbids inventing an AI summary path. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] |

**Key insight:** The hard part is not calling SearXNG; the hard part is preserving explicit hosted compatibility while making auto and error guidance local-first. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:127-165]

## Common Pitfalls

### Pitfall 1: Updating Auto Order But Not Explicit Missing-Credential Branches
**What goes wrong:** `auto` becomes SearXNG-first, but explicit `tavily`, `brave`, or `ollama` with missing credentials still picks another hosted provider before SearXNG. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:135-157]  
**Why it happens:** The resolver has separate branches for each explicit preference. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:127-165]  
**How to avoid:** Update and test each explicit branch with SearXNG configured and the selected hosted credential missing. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]  
**Warning signs:** Tests only cover `auto` and do not cover explicit hosted preferences with missing hosted keys plus `SEARXNG_BASE_URL`. [VERIFIED: src/tests/provider.test.ts:160-180]

### Pitfall 2: Explicit SearXNG Silently Falls Back Hosted
**What goes wrong:** User selects SearXNG, base URL is absent, and a hosted provider is used anyway. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:159-164]  
**Why it happens:** Current SearXNG branch checks hosted providers after `hasSearxng`. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:159-164]  
**How to avoid:** Make explicit `searxng` return `null` when `SEARXNG_BASE_URL` is missing and add command/tool guidance. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]  
**Warning signs:** `/search-provider searxng` notification says effective provider is Tavily/Brave/Ollama instead of setup guidance. [VERIFIED: src/resources/extensions/search-the-web/command-search-provider.ts:97-104]

### Pitfall 3: SearXNG JSON Disabled Or Base URL Malformed
**What goes wrong:** SearXNG returns 403 for `format=json`, or URL construction/fetch fails, and the tool emits generic guidance. [CITED: https://docs.searxng.org/dev/search_api.html] [CITED: https://docs.searxng.org/admin/settings/settings_search.html]  
**Why it happens:** SearXNG formats are instance configuration, and current catch handling is provider-generic. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:647-659]  
**How to avoid:** Add SearXNG-specific failure text in `tool-search.ts` when `provider === "searxng"`, naming `SEARXNG_BASE_URL` and JSON format setup without falling back hosted. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]  
**Warning signs:** Failed SearXNG search says only `Search failed: Network error...` or `Invalid URL` without local setup guidance. [VERIFIED: src/resources/extensions/search-the-web/http.ts:33-63]

### Pitfall 4: Test Environment Symlink Drift
**What goes wrong:** Focused tests fail with `ERR_MODULE_NOT_FOUND` for `@gsd/pi-coding-agent` before exercising search behavior. [VERIFIED: failed focused test run before `node scripts/link-workspace-packages.cjs`]  
**Why it happens:** `node_modules/@gsd/*` symlinks can point at stale Windows/host paths in this checkout. [VERIFIED: `readlink node_modules/@gsd/pi-coding-agent`]  
**How to avoid:** Run `node scripts/link-workspace-packages.cjs` before focused test commands when package resolution fails. [VERIFIED: scripts/link-workspace-packages.cjs]  
**Warning signs:** All provider tests fail immediately with package resolution errors. [VERIFIED: focused test command run 2026-05-13]

### Pitfall 5: Command Tests Can Touch Real Auth Storage
**What goes wrong:** Extending command tests without isolating `GSD_HOME` can write the default auth path because `command-search-provider.ts` calls `setSearchProviderPreference()` without an auth-path parameter. [VERIFIED: src/resources/extensions/search-the-web/command-search-provider.ts:97] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:20-21]  
**Why it happens:** `authFilePath` is computed at module load from `GSD_HOME` or the home directory. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:20-21]  
**How to avoid:** Set a temporary `GSD_HOME` before importing command/provider modules, or keep command assertions limited and restore state carefully. [VERIFIED: src/tests/provider.test.ts:53-58]  
**Warning signs:** Tests create a temporary auth file but the command handler never receives its path. [VERIFIED: src/tests/search-provider-command.test.ts:56-60] [VERIFIED: src/tests/search-provider-command.test.ts:130-156]

## Code Examples

Verified patterns from official and local sources:

### SearXNG JSON Endpoint

```typescript
const url = buildSearxngSearchUrl("http://localhost:8086/", {
  query: "site:example.com typescript release notes",
  timeRange: "week",
});
// Produces /search?q=...&format=json&time_range=week
```

Source: `buildSearxngSearchUrl()` plus SearXNG Search API docs. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:38-49] [CITED: https://docs.searxng.org/dev/search_api.html]

### Provider-Prefixed Cache Key

```typescript
const cacheKey = normalizeQuery(effectiveQuery) + `|f:${freshness || ""}|s:${wantSummary}|p:${provider}`;
```

Source: current `tool-search.ts`; keep this so SearXNG and hosted results do not collide. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:437-439] [VERIFIED: src/tests/search-tavily.test.ts:206-229]

### SearXNG Summary Extraction

```typescript
summaryText: params.wantSummary ? getSearxngSummary(data) : undefined
```

Source: current SearXNG search execution; preserve provider-provided answer/infobox-only behavior. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:281-289] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:73-97]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Hosted-first search auto-selection | Local-first auto when `SEARXNG_BASE_URL` is configured, with hosted providers explicit or fallback-only | Phase 02 target, locked 2026-05-12 | Resolver order must change, but hosted paths stay available. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] |
| Assuming SearXNG JSON always works | Treat JSON output as instance-configured and fail with setup guidance if unavailable | SearXNG docs current version 2026.5.10 | Tests should cover failure guidance, not live public instances. [CITED: https://docs.searxng.org/dev/search_api.html] [CITED: https://docs.searxng.org/admin/settings/settings_search.html] |
| Brave-style freshness as common internal representation | Convert provider-specific freshness at dispatch time | Existing code | SearXNG should receive `time_range`, Tavily should receive `time_range`, Brave should receive `freshness`. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:415-423] [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:52-55] [VERIFIED: src/resources/extensions/search-the-web/tavily.ts] |
| SearXNG as last auto fallback | SearXNG as first local path when configured | Phase 02 target | Provider tests must intentionally fail before implementation and pass after branch reorder. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:127-132] |

**Deprecated/outdated:**
- Provider comments saying the selector chooses only "Tavily vs Brave vs SearXNG" or "prefer Tavily, then Brave" are outdated relative to the current four-provider code and Phase 02 decisions. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:4-7] [VERIFIED: src/resources/extensions/search-the-web/provider.ts:87-95]
- Existing test names/comments that expect `auto` with hosted keys to resolve Tavily will be outdated after Phase 02. [VERIFIED: src/tests/provider.test.ts:100-108] [VERIFIED: src/tests/search-provider-command.test.ts:208-221]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|

All claims in this research were verified against local source, local command output, official docs, Context7 CLI output, or npm registry output; no `[ASSUMED]` claims are intentionally included. [VERIFIED: source audit 2026-05-13]

## Open Questions (RESOLVED)

1. **Should fallback reason become a new exported resolver API?**
   - What we know: `resolveSearchProvider()` returns only a provider or `null`, while D-05 through D-07 require telling the user when an explicit hosted choice falls back to SearXNG. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:99-168] [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md]
   - Resolution: Use a small exported helper, `resolveSearchProviderDetails()`, returning the effective provider plus optional `notice` and `setupGuidance`. Plan 02-01 requires this because both `/search-provider` notifications/status and `search-the-web` no-provider/setup guidance need the same D-05 through D-08 fallback and explicit-SearXNG failure text.
   - Decision: `resolveSearchProvider()` remains a compatibility wrapper returning `resolveSearchProviderDetails(overridePreference).provider`; implementation stays inside `provider.ts` to avoid duplicating resolver comparisons in command or tool code. [VERIFIED: .planning/phases/02-searxng-first-search/02-01-PLAN.md]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Focused tests and CLI runtime | yes | v22.22.2 | None needed; meets `>=22.0.0`. [VERIFIED: `node --version`] [VERIFIED: package.json] |
| npm | Scripts and npm registry verification | yes | 10.9.7 | None needed; package declares npm@10.9.3. [VERIFIED: `npm --version`] [VERIFIED: package.json] |
| `rg` | Source audit | yes | available on PATH | Use `grep` only if unavailable. [VERIFIED: `command -v rg`] |
| `gsd-sdk` | GSD phase metadata/commit | yes | available on PATH | Manual file write/commit if needed. [VERIFIED: `command -v gsd-sdk`] |
| Workspace package links | Focused tests importing `@gsd/*` | yes after repair | N/A | Run `node scripts/link-workspace-packages.cjs` if module resolution fails. [VERIFIED: scripts/link-workspace-packages.cjs] |
| SearXNG live service | Runtime use, not focused tests | not required for automated tests | N/A | Mock `fetch` in tests; runtime users configure `SEARXNG_BASE_URL`. [VERIFIED: src/tests/search-searxng.test.ts:44-60] |

**Missing dependencies with no fallback:** None for planning or focused automated tests after workspace links are repaired. [VERIFIED: focused test run 2026-05-13]

**Missing dependencies with fallback:** A live SearXNG service is not needed for automated tests because tests mock HTTP responses. [VERIFIED: src/tests/search-searxng.test.ts:44-60]

## Focused Verification Guidance

`workflow.nyquist_validation` is explicitly `false`, so the formal Validation Architecture section is omitted by GSD config. [VERIFIED: .planning/config.json]

Recommended focused command after each implementation task:

```bash
node scripts/link-workspace-packages.cjs
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts
```

This command passed 43/43 tests on 2026-05-13 after repairing workspace package symlinks; the same tests will need expectation updates for local-first behavior during Phase 02. [VERIFIED: focused test run 2026-05-13]

Recommended additions by requirement:

| Req ID | Expected Tests |
|--------|----------------|
| SRCH-01 | Add provider tests for `auto` with `SEARXNG_BASE_URL` plus Tavily, Brave, and Ollama credentials resolving `searxng`; update command auto effective-provider expectation. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] |
| SRCH-02 | Add explicit `tavily`/`brave`/`ollama` tests where selected hosted credential exists and SearXNG also exists, proving hosted wins; add selected hosted missing credential plus SearXNG tests, proving SearXNG fallback. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] |
| SRCH-03 | Extend `search-searxng.test.ts` for `day`, `week`, `month`, `year` freshness mapping, `infoboxes` summary fallback, malformed base URL guidance, and unreachable SearXNG no-hosted-fallback behavior. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:52-97] |
| SRCH-04 | Extend `search-provider-command.test.ts` for "local-first auto" wording, hosted fallback labels, effective provider notice when fallback occurs, and no-provider setup guidance listing `SEARXNG_BASE_URL` first. [VERIFIED: src/resources/extensions/search-the-web/command-search-provider.ts:51-104] |

Additional hygiene commands:

```bash
npm run test:secret-scan
rg -n "SearXNG|Tavily|Brave|Ollama|SEARXNG_BASE_URL|TAVILY_API_KEY|BRAVE_API_KEY|OLLAMA_API_KEY" docs/fork/CLOUD_DEPENDENCY_INVENTORY.md docs/fork/UPSTREAM_MERGE_STRATEGY.md
git status --short -- src/resources/extensions/search-the-web src/tests docs/fork .planning/phases/02-searxng-first-search
```

These commands align with the fork docs' dirty-worktree and secret-safety rules. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md] [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md]

## Security Domain

Security enforcement is enabled by default because `.planning/config.json` does not set `security_enforcement: false`. [VERIFIED: .planning/config.json]

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | no | Phase 02 does not add auth flows; it preserves env/API-key checks for hosted providers. [VERIFIED: src/resources/extensions/search-the-web/provider.ts:29-56] |
| V3 Session Management | no | Phase 02 does not change web sessions or browser cookies. [VERIFIED: phase scope in .planning/phases/02-searxng-first-search/02-CONTEXT.md] |
| V4 Access Control | limited | Do not expand provider selection beyond explicit user configuration and preferences. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md] |
| V5 Input Validation | yes | Validate/normalize base URL with `URL`, keep domain as `site:` query text for SearXNG, and never interpolate secrets into logs. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:34-49] [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md] |
| V6 Cryptography | no | Phase 02 does not implement cryptography; it must avoid exposing existing API keys in output. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md] |

OWASP ASVS is a standard for testing technical security controls, and OWASP's current ASVS index is based on ASVS 5.0.x; the table above uses the GSD template categories while applying the relevant input-validation and secret-handling controls for this stack. [CITED: https://owasp.org/www-project-application-security-verification-standard/] [CITED: https://cheatsheetseries.owasp.org/IndexASVS.html]

### Known Threat Patterns for Search Provider Work

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Secret leakage in docs/tests/logs | Information Disclosure | Use env var names and placeholder values only; run secret scan after doc/test edits. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md] |
| Silent hosted fallback despite local provider config | Information Disclosure | If SearXNG is configured but fails, return SearXNG setup guidance and do not send the query to hosted providers. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] |
| Malformed `SEARXNG_BASE_URL` | Denial of Service | Normalize base URL, catch URL/fetch failures, and return actionable SearXNG guidance. [VERIFIED: src/resources/extensions/search-the-web/searxng.ts:34-49] |
| Query/domain injection into provider-specific syntax | Tampering | Preserve current provider-specific domain behavior and test effective query for SearXNG/Brave. [VERIFIED: src/resources/extensions/search-the-web/tool-search.ts:425-433] |
| Public SearXNG instance disables JSON | Denial of Service | Document/emit setup guidance that JSON format must be enabled; keep tests mocked rather than relying on public instances. [CITED: https://docs.searxng.org/dev/search_api.html] [CITED: https://docs.searxng.org/admin/settings/settings_search.html] |

## Suggested Plan Split

| Roadmap Plan | Scope | Files | Verification |
|--------------|-------|-------|--------------|
| 02-01: Update provider resolution and search-provider command language | Implement D-01 through D-08 and D-13 through D-16: resolver order, explicit fallback semantics, explicit SearXNG missing-base behavior, no-provider guidance, command/completion/notification wording. [VERIFIED: .planning/ROADMAP.md] [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] | `provider.ts`, `command-search-provider.ts`, `tool-search.ts`, `provider.test.ts`, `search-provider-command.test.ts`. [VERIFIED: source audit] | Provider matrix tests and command wording tests. [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] |
| 02-02: Verify SearXNG search routing, freshness, domain behavior, and tests | Implement D-09 through D-12 and D-17 through D-20: endpoint, `format=json`, `q`, `time_range`, `site:` domain behavior, `answers`/`infoboxes`, dedupe, docs inventory updates. [VERIFIED: .planning/ROADMAP.md] [VERIFIED: .planning/phases/02-searxng-first-search/02-CONTEXT.md] | `searxng.ts`, `tool-search.ts`, `search-searxng.test.ts`, `search-tavily.test.ts`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md`. [VERIFIED: source audit] | SearXNG routing tests, hosted compatibility regression tests, fork-doc grep/secret checks. [VERIFIED: focused test run 2026-05-13] |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/02-searxng-first-search/02-CONTEXT.md` - locked Phase 02 decisions, verification scope, and deferred work. [VERIFIED: local file read]
- `.planning/REQUIREMENTS.md` - SRCH-01 through SRCH-04 requirement text. [VERIFIED: local file read]
- `.planning/ROADMAP.md` - Phase 02 goal, dependency, success criteria, and two-plan split. [VERIFIED: local file read]
- `docs/fork/LOCAL_FIRST_POLICY.md` - local-first provider policy and security boundaries. [VERIFIED: local file read]
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - current hosted/local search provider classifications. [VERIFIED: local file read]
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - fork-delta boundary, test discipline, and dirty-worktree rules. [VERIFIED: local file read]
- `src/resources/extensions/search-the-web/provider.ts` - provider/env/preference resolution. [VERIFIED: local source audit]
- `src/resources/extensions/search-the-web/searxng.ts` - SearXNG URL/results/freshness/summary helpers. [VERIFIED: local source audit]
- `src/resources/extensions/search-the-web/tool-search.ts` - `search-the-web` dispatch, domain handling, cache, error, render status. [VERIFIED: local source audit]
- `src/resources/extensions/search-the-web/command-search-provider.ts` - `/search-provider` command/completion/notification surface. [VERIFIED: local source audit]
- `src/tests/provider.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-tavily.test.ts` - current focused tests. [VERIFIED: local source audit]
- Context7 `/searxng/searxng` - SearXNG API docs lookup. [VERIFIED: `npx --yes ctx7@latest docs /searxng/searxng ...`]
- Context7 `/websites/tavily` - Tavily search docs lookup. [VERIFIED: `npx --yes ctx7@latest docs /websites/tavily ...`]
- Context7 `/websites/api-dashboard_search_brave_app` - Brave search docs lookup. [VERIFIED: `npx --yes ctx7@latest docs /websites/api-dashboard_search_brave_app ...`]
- Context7 `/llmstxt/ollama_llms_txt` - Ollama web search docs lookup. [VERIFIED: `npx --yes ctx7@latest docs /llmstxt/ollama_llms_txt ...`]

### Secondary (MEDIUM confidence)

- SearXNG official Search API documentation - `/search`, `q`, `format`, `time_range`, JSON format caveat. [CITED: https://docs.searxng.org/dev/search_api.html]
- SearXNG official search settings documentation - `formats` can include `json`. [CITED: https://docs.searxng.org/admin/settings/settings_search.html]
- Tavily official search endpoint docs - POST search, authorization, `time_range`, `include_answer`, `include_domains`. [CITED: https://docs.tavily.com/documentation/api-reference/endpoint/search]
- Brave official Search API docs - web search endpoint, `freshness`, `X-Subscription-Token`, search operators including `site:`. [CITED: https://api-dashboard.search.brave.com/app/documentation/web-search/get-started]
- Ollama official web search docs - `https://ollama.com/api/web_search`, `Authorization: Bearer`, result shape. [CITED: https://docs.ollama.com/capabilities/web-search]
- OWASP ASVS project and ASVS index - security-control context. [CITED: https://owasp.org/www-project-application-security-verification-standard/] [CITED: https://cheatsheetseries.owasp.org/IndexASVS.html]

### Tertiary (LOW confidence)

- None. [VERIFIED: source review]

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Existing repo stack, local versions, and npm registry versions were verified; no new dependency is recommended. [VERIFIED: npm registry] [VERIFIED: package.json]
- Architecture: HIGH - Local source files and tests directly expose provider resolution, SearXNG execution, command language, and docs boundaries. [VERIFIED: local source audit]
- Pitfalls: HIGH - Pitfalls are tied to current code branches, official SearXNG docs, and a focused test run. [VERIFIED: local source audit] [CITED: https://docs.searxng.org/dev/search_api.html]
- Security: MEDIUM - Threat patterns are specific to provider work and official/local policy, but no formal security test suite was run beyond source/test/doc review. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md]

**Research date:** 2026-05-13 [VERIFIED: current_date]
**Valid until:** 2026-06-12 for repo-local architecture; re-check official provider docs before changing hosted API request shapes. [VERIFIED: official docs were current/read on 2026-05-13]
