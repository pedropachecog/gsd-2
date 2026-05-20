# Phase 05: Self-Hosted Page Extraction - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-05-18
**Phase:** 05-self-hosted-page-extraction
**Areas discussed:** Extraction provider precedence, Configuration surface, Fallback behavior, Tool output and messaging, Verification emphasis

---

## Extraction Provider Precedence

| Option | Description | Selected |
|--------|-------------|----------|
| Self-hosted Jina if configured, otherwise direct local extraction | Matches local-first policy, avoids hosted calls by default, and keeps direct extraction available when no reader service exists. | yes |
| Self-hosted Jina if configured, otherwise hosted Jina when `JINA_API_KEY` exists, otherwise direct | Preserves today's hosted quality path more aggressively, but hosted Jina can receive URLs by default. | |
| Direct local extraction first, self-hosted Jina only when explicitly selected | Most private by default, but makes configured self-hosted reader less useful as the preferred extraction path. | |
| Other | User-provided rule. | |

**User's choice:** Self-hosted Jina if configured, otherwise direct local extraction.
**Notes:** User said they need help configuring Jina because they do not currently have it.

---

## Configuration Surface

| Option | Description | Selected |
|--------|-------------|----------|
| Add a separate `JINA_BASE_URL` for self-hosted reader, keep `JINA_API_KEY` for hosted Jina auth | Cleanly separates local/self-hosted base URLs from hosted API keys, and fits the Phase 6 key-manager/onboarding goal. | yes |
| Use `JINA_READER_BASE_URL` for self-hosted reader, keep `JINA_API_KEY` for hosted Jina auth | More explicit and less ambiguous, but a longer env name. | |
| Reuse `JINA_API_KEY`/existing Jina config only | Smallest surface, but it mixes hosted auth with self-hosted routing and makes local-first status harder to explain. | |
| Other | User-provided config shape. | |

**User's choice:** Add `JINA_BASE_URL`.
**Notes:** `JINA_API_KEY` remains hosted Jina authentication only.

---

## Fallback Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Fall back to direct local extraction, with a warning that self-hosted Jina failed | Keeps work local, avoids accidental hosted URL disclosure, and preserves useful output when direct extraction can handle the page. | yes |
| Fail immediately with setup guidance | Strictest signal that configured self-hosted Jina is broken, but less usable for one-off page failures. | |
| Fall back to hosted Jina only if `JINA_API_KEY` exists | Higher-quality fallback, but sends URLs to hosted Jina without a separate explicit hosted selection. | |
| Other | User-provided fallback rule. | |

**User's choice:** Fall back to direct local extraction with warning.
**Notes:** Hosted Jina should not be an automatic fallback from a failed self-hosted reader.

---

## Tool Output And Messaging

| Option | Description | Selected |
|--------|-------------|----------|
| Show source labels and warnings in tool details/rendering, keep main content clean | Agents get structured details and users see warnings when fallback happens, while extracted content stays readable. | yes |
| Put a visible notice at the top of returned text every time | Very explicit, but noisy for agent context and repeated page reads. | |
| Only show notices on errors or hosted provider use | Lower noise, but local/self-hosted routing is less auditable. | |
| Other | User-provided messaging level. | |

**User's choice:** Show source labels and warnings in details/rendering, keep main content clean.
**Notes:** Source details should make local/self-hosted/hosted/direct behavior auditable without polluting extracted page text.

---

## Verification Emphasis

| Option | Description | Selected |
|--------|-------------|----------|
| Full provider-selection matrix plus SSRF guard tests | Protects the risky behavior: no accidental hosted calls and no private/internal URL dispatch before provider selection. | yes |
| End-to-end shared behavior tests for `fetch_page` and `search_and_read` | Strongest confidence that both tools use the same extraction path, but may be broader/slower. | |
| Focused unit tests around the new extraction adapter only | Fastest and easiest to maintain, but may miss tool integration regressions. | |
| Other | User-provided verification priority. | |

**User's choice:** Full provider-selection matrix plus SSRF guard tests.
**Notes:** Shared `fetch_page` / `search_and_read` behavior still needs coverage, but the highest-priority guard is provider selection plus SSRF protection.

---

## the agent's Discretion

- Exact adapter type names, helper split, details field names, render wording, and setup-doc location are left to research and planning.

## Deferred Ideas

- Full onboarding/key-manager/web setup flows for self-hosted page reader belong to Phase 6.
