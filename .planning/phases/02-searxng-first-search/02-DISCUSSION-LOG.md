# Phase 2: SearXNG-First Search - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-12
**Phase:** 02-searxng-first-search
**Areas discussed:** Auto Provider Precedence, Explicit Provider Fallbacks, SearXNG Query Behavior, User-Facing Search Messaging, Verification Scope

---

## Auto Provider Precedence

| Option | Description | Selected |
|--------|-------------|----------|
| SearXNG first | Local wins whenever `SEARXNG_BASE_URL` is configured. | ✓ |
| Hosted first | Keep current Tavily/Brave/Ollama ordering unless user explicitly picks SearXNG. | |

**User's choice:** A for all.
**Notes:** `auto` should choose SearXNG first when configured.

| Option | Description | Selected |
|--------|-------------|----------|
| Fail with setup guidance | If configured SearXNG is malformed or unreachable, do not silently send the query to hosted providers. | ✓ |
| Hosted fallback | Fall back to a configured hosted provider automatically. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** A for all.
**Notes:** Later discussion clarified future prompts should not include vague "agent discretion" choices.

| Option | Description | Selected |
|--------|-------------|----------|
| Treat Ollama Cloud as hosted | SearXNG should beat Ollama Cloud in `auto`. | ✓ |
| Keep Ollama's current position | Ollama is branded as local-adjacent. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** A for all.

| Option | Description | Selected |
|--------|-------------|----------|
| Explicit preference wins | `preferences.md` can explicitly choose hosted providers. | ✓ |
| Only local preferences win | Explicit hosted provider choices do not override local-first auto. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** A for all.

---

## Explicit Provider Fallbacks

| Option | Description | Selected |
|--------|-------------|----------|
| Fail with Tavily setup guidance | Explicit hosted choice means use Tavily or explain why not. | |
| Fall back to SearXNG | Use configured SearXNG and mention Tavily is unavailable. | ✓ |
| Agent discretion | Let the agent choose. | |

**User's choice:** 1B.

| Option | Description | Selected |
|--------|-------------|----------|
| Fail with Brave setup guidance | Explicit Brave choice requires `BRAVE_API_KEY`. | |
| Fall back to SearXNG | Use configured SearXNG and mention Brave is unavailable. | ✓ |
| Agent discretion | Let the agent choose. | |

**User's choice:** 2B.

| Option | Description | Selected |
|--------|-------------|----------|
| Fail with Ollama Cloud setup guidance | Explicit Ollama choice requires `OLLAMA_API_KEY`. | |
| Fall back to SearXNG | Use configured SearXNG and mention Ollama Cloud is unavailable. | ✓ |
| Agent discretion | Let the agent choose. | |

**User's choice:** 3B.

| Option | Description | Selected |
|--------|-------------|----------|
| Fail with SearXNG setup guidance | Explicit `searxng` without `SEARXNG_BASE_URL` should not use hosted providers. | ✓ |
| Fall back to hosted providers | Use configured hosted providers if SearXNG is missing. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** 4A.

---

## SearXNG Query Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Keep `site:domain query` | SearXNG engines generally understand it and current tests use it. | ✓ |
| No domain filtering | Do not implement domain filtering unless SearXNG exposes a native JSON parameter. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** "idk you decide."
**Notes:** The agent selected the conservative existing-contract option, then the user objected to future "agent discretion" prompts.

| Option | Description | Selected |
|--------|-------------|----------|
| Map freshness to `time_range` | Treat unsupported engines as best-effort. | ✓ |
| Do not pass freshness | Avoid relying on variable SearXNG engine support. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** "idk you decide."

| Option | Description | Selected |
|--------|-------------|----------|
| Use `answers`/`infoboxes` only | Do not invent an AI summary. | ✓ |
| Omit summaries | Do not surface SearXNG summaries. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** "idk you decide."

| Option | Description | Selected |
|--------|-------------|----------|
| Keep shared result contract | Title, URL, snippet, date/age when present, and URL dedupe. | ✓ |
| Preserve raw fields | Include more raw SearXNG fields for debugging. | |
| Agent discretion | Let the agent choose. | |

**User's choice:** "idk you decide."

---

## User-Facing Search Messaging

| Option | Description | Selected |
|--------|-------------|----------|
| Local-first auto | Show SearXNG as preferred when configured, then hosted fallback availability. | ✓ |
| Neutral auto | Show all available providers equally, without local-first language. | |
| Minimal auto | Keep current wording and only change provider order. | |

**User's choice:** All recommended for area 4.
**Notes:** The prompt format was corrected here to show all alternatives and mark one option as Recommended.

| Option | Description | Selected |
|--------|-------------|----------|
| SearXNG first | Suggest `SEARXNG_BASE_URL`, then list hosted fallback keys. | ✓ |
| Equal list | List all provider env vars without priority. | |
| Hosted-compatible first | Keep hosted API-key guidance first, add SearXNG as another option. | |

**User's choice:** All recommended for area 4.

| Option | Description | Selected |
|--------|-------------|----------|
| Hosted fallbacks | Make privacy/cost boundary visible in command/status text. | ✓ |
| Search providers | Keep labels short and neutral. | |
| API-key providers | Emphasize configuration type, not hosted/local policy. | |

**User's choice:** All recommended for area 4.

| Option | Description | Selected |
|--------|-------------|----------|
| Search-specific only | Update provider resolution, `/search-provider`, search tool errors/status text, and related docs/tests. | ✓ |
| Search plus config/key-manager labels | Also update search-related config surfaces now. | |
| Broad setup pass | Update onboarding, key manager, welcome/status, and search messaging in this phase. | |

**User's choice:** All recommended for area 4.

---

## Verification Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Full precedence matrix | Cover `auto` with SearXNG plus hosted keys, hosted missing fallback to SearXNG, and explicit SearXNG missing failure. | ✓ |
| Minimal happy path | Only assert `auto` chooses SearXNG when configured. | |
| Runtime-only coverage | Rely on search tool tests instead of direct provider-resolution tests. | |

**User's choice:** "whatever is best."
**Notes:** Interpreted as accepting the Recommended option after all alternatives were shown.

| Option | Description | Selected |
|--------|-------------|----------|
| JSON endpoint contract | Cover `/search`, `format=json`, `q`, `time_range`, summaries, dedupe, and normalized results. | ✓ |
| Basic request only | Verify endpoint call only. | |
| No new routing tests | Existing test is enough. | |

**User's choice:** "whatever is best."

| Option | Description | Selected |
|--------|-------------|----------|
| Local-first wording and fallback labels | Cover command descriptions, effective provider notice, and no-provider guidance. | ✓ |
| Command behavior only | Verify values still set, but not exact wording. | |
| No messaging tests | Keep copy changes manual. | |

**User's choice:** "whatever is best."

| Option | Description | Selected |
|--------|-------------|----------|
| Inventory and merge-strategy notes | Update Phase 2 docs if behavior/files/tests change. | ✓ |
| Phase summary only | Leave central fork docs unchanged until implementation is complete. | |
| No docs updates | Tests are sufficient. | |

**User's choice:** "whatever is best."

---

## Discussion Format Correction

The user objected to vague "agent discretion" options and asked that future discussion prompts always present all alternatives with one clear recommendation. This was persisted in `AGENTS.md`.

## Deferred Ideas

- Broad onboarding/key-manager/welcome/status changes belong to Phase 6.
- Search-and-read composition belongs to Phase 3.
- Page extraction provider behavior belongs to Phase 5.
