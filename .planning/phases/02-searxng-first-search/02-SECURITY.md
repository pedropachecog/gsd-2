---
phase: 02
slug: searxng-first-search
status: verified
threats_open: 0
asvs_level: 1
created: 2026-05-13
verified: 2026-05-13
---

# Phase 02 - Security

Per-phase security contract for the SearXNG-first search work: threat register, accepted risks, and audit trail.

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Environment to resolver | `SEARXNG_BASE_URL`, `TAVILY_API_KEY`, `BRAVE_API_KEY`, and `OLLAMA_API_KEY` influence provider selection. | Provider configuration and credential presence only. |
| Preferences to resolver | `preferences.md` and auth-stored provider preference can override env-based auto behavior. | User provider preference. |
| Resolver to command/tool output | Provider notices and setup guidance are shown to the user. | Provider labels, env var names, setup guidance. |
| User query to configured SearXNG service | Search query, optional domain, and freshness are sent to the configured SearXNG base URL. | User search text and filter metadata. |
| Configured SearXNG failure to fallback behavior | Malformed or unreachable local/self-hosted provider must not silently send the same query to hosted providers. | Query routing decision and classified error details. |
| Test fixtures to repository | Mocked provider requests, env vars, and dummy URLs are committed as deterministic tests. | Dummy keys, loopback URLs, fixture data. |
| Fork docs to future upstream merge work | Documentation guides future maintainers on which files and tests preserve the local-first search delta. | Maintenance guidance and file ownership. |
| Ambient shell to test process | Developer or CI env may already set search provider env vars. | Ambient env vars for focused tests. |
| Dirty worktree to gap closure commit | The repository contains extensive unrelated changes that must not be staged or altered by the gap plan. | Git diff scope and commit scope. |

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-02-01-01 | Information Disclosure | `provider.ts`, command notifications, `tool-search.ts` errors | mitigate | Return env var names and provider labels only; avoid API key values and configured `SEARXNG_BASE_URL` values in notices, details, docs, and tests. Evidence: `provider.ts:144`, `provider.ts:158`, `provider.ts:172`, `provider.ts:185`; secret-pattern scan passed. | closed |
| T-02-01-02 | Information Disclosure | Provider fallback behavior | mitigate | Auto provider resolution selects configured SearXNG before hosted providers. Evidence: `provider.ts:130-134`; `provider.test.ts:228-245`. | closed |
| T-02-01-03 | Information Disclosure | Explicit hosted fallback to SearXNG | mitigate | Missing hosted credentials produce explicit notices when SearXNG is used. Evidence: `provider.ts:144`, `provider.ts:158`, `provider.ts:172`; `provider.test.ts:127-179`. | closed |
| T-02-01-04 | Tampering | Preference resolution | mitigate | Explicit credentialed hosted selections are preserved and covered by tests with SearXNG configured. Evidence: `provider.ts:98-108`; `provider.test.ts:203-222`. | closed |
| T-02-01-05 | Denial of Service | Explicit SearXNG without base URL | mitigate | Explicit SearXNG without `SEARXNG_BASE_URL` returns no provider with setup guidance and no hosted fallback. Evidence: `provider.ts:180-186`; `tool-search.ts:403-409`; `search-searxng.test.ts:354-390`. | closed |
| T-02-01-06 | Information Disclosure | Test fixtures | mitigate | Tests use mocked env/auth state, dummy values, and no live provider services. Evidence: `provider.test.ts:44`, `provider.test.ts:113`, `search-searxng.test.ts:267`; secret-pattern scan passed. | closed |
| T-02-01-07 | Elevation of Privilege | SSRF/private network concerns | accept | Phase 02 only selects a user-configured search provider and does not add arbitrary URL fetching beyond configured SearXNG search; configured/unreachable SearXNG runtime failure guidance is handled in 02-02. | closed |
| T-02-02-01 | Information Disclosure | `tool-search.ts` SearXNG failure output | mitigate | Failure guidance mentions `SEARXNG_BASE_URL` by env var name only and avoids configured URL values, API keys, bearer tokens, or secret-bearing URLs. Evidence: `tool-search.ts:662-670`. | closed |
| T-02-02-02 | Information Disclosure | Configured SearXNG failure path | mitigate | Malformed/unreachable SearXNG paths do not call hosted provider URLs when SearXNG is selected or preferred. Evidence: `search-searxng.test.ts:267-347`. | closed |
| T-02-02-03 | Tampering | SearXNG query construction | mitigate | Tests assert `site:domain query`, `/search`, `format=json`, `q`, and mapped `time_range`; no AI summarizer or provider-specific result shape was added. Evidence: `searxng.ts:38-49`; `search-searxng.test.ts:147-148`, `search-searxng.test.ts:162-205`. | closed |
| T-02-02-04 | Denial of Service | Public/private SearXNG JSON support | mitigate | Failure guidance tells users to confirm reachability and JSON support for `/search?format=json`; tests mock responses and avoid public instances. Evidence: `tool-search.ts:662`; `search-searxng.test.ts:298`, `search-searxng.test.ts:340`. | closed |
| T-02-02-05 | Information Disclosure | Test fixtures and docs | mitigate | Docs/tests use loopback dummy URLs and dummy env strings only; token/webhook negative grep passed. Evidence: `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:37-42`; secret-pattern scan passed. | closed |
| T-02-02-06 | Spoofing | Hosted compatibility regression | mitigate | Explicit Tavily compatibility test proves credentialed hosted selection still calls Tavily. Evidence: `search-tavily.test.ts:203-233`. | closed |
| T-02-02-07 | Elevation of Privilege | SSRF/private network concerns | accept | Phase 02 uses a user-configured `SEARXNG_BASE_URL` search endpoint; private/internal URL blocking for page extraction remains out of scope for Phase 5. | closed |
| T-02-03-01 | Information Disclosure | `src/tests/search-env-test-helpers.ts` and focused tests | mitigate | Tests use only env var names, dummy API-key strings, and loopback SearXNG URLs; negative secret-pattern grep passed. Evidence: `search-env-test-helpers.ts:1-51`; `02-03-SUMMARY.md:102`. | closed |
| T-02-03-02 | Tampering | Provider-resolution tests | mitigate | Shared helper clears all four provider env vars before applying per-test overrides. Evidence: `search-env-test-helpers.ts:17-28`; `provider.test.ts:44`; `search-provider-command.test.ts:191`. | closed |
| T-02-03-03 | Repudiation | Dirty worktree staging | mitigate | Gap plan captured and compared non-owned runtime/docs diff, and verification confirmed only focused test files changed. Evidence: `02-03-SUMMARY.md:101`; `02-VERIFICATION.md:96`. | closed |
| T-02-03-04 | Denial of Service | Focused test suite reliability | mitigate | Ambient `SEARXNG_BASE_URL=http://localhost:8086` provider/command/Tavily suite is a required passing verification gate. Evidence: `02-03-SUMMARY.md:98-100`; `02-VERIFICATION.md:93`. | closed |
| T-02-03-05 | Information Disclosure | Runtime provider fallback behavior | accept | WR-01 is advisory and not required for the test gap; Phase 02-03 intentionally did not alter runtime hosted fallback behavior. Evidence: `02-03-SUMMARY.md:84`; `02-VERIFICATION.md:113`. | closed |

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-02-01 | T-02-01-07 | Phase 02 provider resolution uses a user-configured SearXNG base URL and does not introduce arbitrary URL fetching; broader private/internal URL blocking is outside this provider-selection scope. | Phase 02 plan threat model | 2026-05-13 |
| AR-02-02 | T-02-02-07 | SearXNG routing targets the configured search endpoint only; page extraction SSRF/private-network controls remain assigned to Phase 5. | Phase 02 plan threat model | 2026-05-13 |
| AR-02-03 | T-02-03-05 | WR-01 changes runtime fallback semantics and was explicitly advisory for the test-only gap closure; it remains separate from the Phase 02 security gate. | Phase 02 plan threat model | 2026-05-13 |

## Security Audit 2026-05-13

| Metric | Count |
|--------|-------|
| Threats found | 19 |
| Closed | 19 |
| Open | 0 |

## Unregistered Flags

None. The plan summaries do not contain `## Threat Flags` sections.

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-05-13 | 19 | 19 | 0 | Codex secure-phase workflow |

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-05-13
