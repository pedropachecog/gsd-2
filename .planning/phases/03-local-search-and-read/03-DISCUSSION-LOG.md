# Phase 03: Local Search-And-Read - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-05-13T13:26:19Z
**Phase:** 03-local-search-and-read
**Areas discussed:** Hosted fallback boundaries

---

## Hosted Fallback Boundaries

### Question 1: Hosted behavior in auto mode

| Option | Description | Selected |
|--------|-------------|----------|
| Explicit hosted only, no automatic hosted fallback | If `SEARXNG_BASE_URL` is configured, use SearXNG in `auto`; if no local path is configured, return local setup guidance. Brave/Tavily/Ollama Cloud only run when explicitly selected and credentialed. Recommended because it best matches the local-first privacy boundary. | Yes |
| Current search-provider fallback matrix | Reuse Phase 2 provider behavior: `auto` can fall through to hosted providers when SearXNG is absent, while configured SearXNG still wins. Preserves more compatibility but can send `search_and_read` queries to hosted services by default. | |
| Brave-compatible fallback only | Keep Brave LLM Context as the hosted compatibility path for `search_and_read`, but do not use Tavily/Ollama Cloud for high-context read composition unless explicitly selected. | |

**User's choice:** Explicit hosted only, no automatic hosted fallback.
**Notes:** `search_and_read` should stop with local setup guidance instead of silently using hosted providers from `auto`.

### Question 2: Missing explicit hosted credential with SearXNG configured

| Option | Description | Selected |
|--------|-------------|----------|
| Fall back to SearXNG with a clear notice | Matches Phase 2 search behavior: explicit hosted intent is unavailable, so use the configured local provider and tell the user what happened. Recommended for consistency with Phase 2. | Yes |
| Fail and ask for the hosted credential | Treat explicit hosted selection strictly; if `BRAVE_API_KEY`, `TAVILY_API_KEY`, or `OLLAMA_API_KEY` is missing, do not use SearXNG. | |
| Fail for Brave only, fallback for Tavily/Ollama | Keep Brave LLM Context strict because it is the distinct hosted context API, but allow local fallback for hosted providers that use local budgeting. | |

**User's choice:** Fall back to SearXNG with a clear notice.
**Notes:** This keeps Phase 03 aligned with Phase 2 provider fallback behavior.

### Question 3: No-provider setup wording

| Option | Description | Selected |
|--------|-------------|----------|
| Local setup first, hosted explicitly second | Say to set `SEARXNG_BASE_URL` for local/self-hosted `search_and_read`, then mention hosted keys only as explicit fallback options. Recommended because it makes the local-first path visible. | Yes |
| Neutral provider list | List `TAVILY_API_KEY`, `BRAVE_API_KEY`, `OLLAMA_API_KEY`, and `SEARXNG_BASE_URL` without prioritizing local setup. | |
| Strict local-only wording | Mention only `SEARXNG_BASE_URL`; leave hosted setup guidance to `/search-provider` or provider-specific errors. | |

**User's choice:** Local setup first, hosted explicitly second.
**Notes:** Error guidance should prioritize `SEARXNG_BASE_URL`, then mention hosted keys as explicit fallback options.

---

## the agent's Discretion

No additional agent-discretion decisions were explicitly selected.

## Deferred Ideas

- Local composition mechanics, ranking/budgeting details, and verification plan details were not discussed in this session. They remain bounded by roadmap requirements and prior context.
- Phase 5 owns page extraction provider selection.
- Phase 6 owns broad onboarding and setup surfaces.
