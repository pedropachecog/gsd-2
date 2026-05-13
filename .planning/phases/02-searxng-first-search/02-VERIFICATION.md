---
phase: 02-searxng-first-search
verified: 2026-05-13T04:58:12Z
status: gaps_found
score: 11/12 must-haves verified
overrides_applied: 0
gaps:
  - truth: "SearXNG behavior remains covered by focused tests."
    status: partial
    reason: "Focused tests pass in the current clean environment, but fail when SEARXNG_BASE_URL is already configured, which is the local-first target environment."
    artifacts:
      - path: "src/tests/provider.test.ts"
        issue: "Several auto-provider tests do not clear inherited SEARXNG_BASE_URL before expecting Tavily, Brave, or null."
      - path: "src/tests/search-provider-command.test.ts"
        issue: "The direct auto command test expects Tavily while leaving inherited SEARXNG_BASE_URL available."
      - path: "src/tests/search-tavily.test.ts"
        issue: "Provider-resolution tests do not clear inherited SEARXNG_BASE_URL before expecting Tavily, Brave, or null."
    missing:
      - "Add a shared search-env isolation helper that resets TAVILY_API_KEY, BRAVE_API_KEY, OLLAMA_API_KEY, and SEARXNG_BASE_URL for each provider-resolution/command test."
      - "Update stale auto-provider expectations to explicitly model either no SearXNG configured or SearXNG configured."
---

# Phase 2: SearXNG-First Search Verification Report

**Phase Goal:** Web search prefers the configured self-hosted provider without removing hosted provider compatibility.
**Verified:** 2026-05-13T04:58:12Z
**Status:** gaps_found
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `SEARXNG_BASE_URL` is treated as the preferred local search path in auto mode. | VERIFIED | `provider.ts:130-135` checks `hasSearxng` before Tavily/Brave/Ollama; `provider.test.ts:264-283` covers all keys configured. |
| 2 | Explicit Tavily, Brave, or Ollama Cloud selection still works when credentialed. | VERIFIED | `provider.ts:138-178` returns selected credentialed hosted providers; `provider.test.ts:140-161` and `search-tavily.test.ts:224-277` verify hosted Tavily with SearXNG configured. |
| 3 | Search command/status text reflects local-first search. | VERIFIED | `command-search-provider.ts:53-68` contains local-first description, auto completion, and hosted/local labels; command tests cover notices and setup guidance. |
| 4 | SearXNG behavior remains covered by focused tests. | FAILED | Clean focused suite passed 56/56, but `SEARXNG_BASE_URL=http://localhost:8086 ... provider/search-provider-command/search-tavily` failed 9 tests due ambient env leakage. |
| 5 | Explicit hosted choices fall back to SearXNG with notice when selected credential is missing and SearXNG is configured. | VERIFIED | `provider.ts:138-178` returns provider-specific notices; `provider.test.ts:163-215` asserts all three hosted notices. |
| 6 | Explicit SearXNG without `SEARXNG_BASE_URL` fails with SearXNG setup guidance and no hosted fallback. | VERIFIED | `provider.ts:180-186`, `tool-search.ts:403-409`, `search-provider-command.test.ts:399-414`, and `search-searxng.test.ts:354-395`. |
| 7 | `search-the-web` calls SearXNG `/search` with `format=json`, `q`, and mapped `time_range`. | VERIFIED | `searxng.ts:38-49`, `tool-search.ts:267-280`, and `search-searxng.test.ts:83-160`. |
| 8 | SearXNG domain filtering remains `site:domain query`. | VERIFIED | `tool-search.ts:438-442` prefixes SearXNG queries with `site:`; test asserts `site:example.com typescript release notes`. |
| 9 | SearXNG summaries use only provider-supplied `answers` or `infoboxes`. | VERIFIED | `searxng.ts:73-97`; `search-searxng.test.ts:213-265` verifies infobox fallback. |
| 10 | SearXNG results keep normalized result contract and URL dedupe. | VERIFIED | `normalizeSearxngResult()` returns title/url/description/age; `tool-search.ts:282-295` dedupes; test asserts two unique URLs. |
| 11 | Malformed or unreachable configured SearXNG fails with setup guidance and no hosted fallback. | VERIFIED | `tool-search.ts:659-674`; `search-searxng.test.ts:267-352` asserts no Tavily/Brave/Ollama URLs. |
| 12 | Fork docs identify SearXNG as local-first and hosted providers as fallbacks. | VERIFIED | Required strings found in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:37-42` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md:43`. |

**Score:** 11/12 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/resources/extensions/search-the-web/provider.ts` | Resolver details and local-first precedence | VERIFIED | Exists, substantive, exports `SearchProviderResolution` and `resolveSearchProviderDetails`; wired to command and tool. |
| `src/resources/extensions/search-the-web/command-search-provider.ts` | Local-first command/status wording | VERIFIED | Uses `resolveSearchProviderDetails()` and includes local/self-hosted and hosted fallback labels. |
| `src/resources/extensions/search-the-web/tool-search.ts` | Resolver-aware provider dispatch and SearXNG failure guidance | VERIFIED | Uses resolver details, SearXNG helpers, no-provider guidance, and SearXNG-specific catch behavior. |
| `src/resources/extensions/search-the-web/searxng.ts` | SearXNG URL/freshness/result/summary helpers | VERIFIED | Exports `buildSearxngSearchUrl`, `mapFreshnessToSearxng`, `normalizeSearxngResult`, and `getSearxngSummary`. |
| `src/tests/provider.test.ts` | Provider precedence and fallback matrix | PARTIAL | Contains required coverage, but several tests leak inherited `SEARXNG_BASE_URL`. |
| `src/tests/search-provider-command.test.ts` | Command/status messaging coverage | PARTIAL | Contains required messaging tests, but the auto test leaks inherited `SEARXNG_BASE_URL`. |
| `src/tests/search-searxng.test.ts` | SearXNG routing/failure tests | VERIFIED | Mocked fetch tests cover endpoint, freshness, summaries, dedupe, and no-hosted-fallback failures. |
| `src/tests/search-tavily.test.ts` | Hosted Tavily compatibility regression | PARTIAL | Explicit Tavily regression is valid, but provider-resolution tests leak inherited `SEARXNG_BASE_URL`. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Phase 2 inventory rows | VERIFIED | Contains local-first auto, explicit hosted fallback, and configured-failure statements. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Phase 2 fork-delta ownership | VERIFIED | Lists Phase 2 search files and focused test matrix. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `tool-search.ts` | `provider.ts` | `resolveSearchProviderDetails()` | WIRED | Imported at `tool-search.ts:23-30`, called at `tool-search.ts:401`. |
| `command-search-provider.ts` | `provider.ts` | `resolveSearchProviderDetails()` | WIRED | Imported at `command-search-provider.ts:13-22`, called at `command-search-provider.ts:98`. |
| `provider.test.ts` | `provider.ts` | direct resolver imports | WIRED | Tests import and assert `resolveSearchProviderDetails()` behavior. |
| `tool-search.ts` | `searxng.ts` | SearXNG helper imports | WIRED | Imports helper functions at `tool-search.ts:32-38`, uses them in `executeSearxngSearch()`. |
| `search-searxng.test.ts` | `tool-search.ts` | registered mocked `search-the-web` tool | WIRED | Test registers the tool and executes mocked SearXNG paths. |
| `CLOUD_DEPENDENCY_INVENTORY.md` | `UPSTREAM_MERGE_STRATEGY.md` | Phase 2 fork-delta docs | WIRED | Both docs contain the Phase 2 SearXNG-first policy and file/test ownership. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `provider.ts` | `provider`, `notice`, `setupGuidance` | Env reads plus preferences/auth resolution | Yes | FLOWING |
| `command-search-provider.ts` | `resolution` | `resolveSearchProviderDetails()` after setting preference | Yes | FLOWING |
| `tool-search.ts` | `provider`, `searchResult`, `details.results` | Resolver plus provider fetch helpers | Yes | FLOWING |
| `searxng.ts` | URL/result/summary values | SearXNG response data passed from `tool-search.ts` | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Focused Phase 2 tests pass in current environment | `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts` | 56 tests, 56 pass | PASS |
| Focused tests tolerate configured local-first env | `SEARXNG_BASE_URL=http://localhost:8086 node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-tavily.test.ts` | 50 tests, 41 pass, 9 fail | FAIL |
| Fork docs contain required Phase 2 strings | `rg` across `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Required lines found | PASS |
| Secret patterns absent from changed search tests/docs | negative `rg` for common token/webhook patterns | No matches | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SRCH-01 | 02-01, 02-02 | SearXNG documented and tested as preferred self-hosted search when `SEARXNG_BASE_URL` is configured. | PARTIAL | Runtime and docs pass, but provider/command/Tavily focused tests fail when `SEARXNG_BASE_URL` is ambient. |
| SRCH-02 | 02-01, 02-02 | Auto-selection follows local-first policy without preventing explicit Tavily, Brave, or Ollama Cloud selection. | SATISFIED | Auto prefers SearXNG; explicit credentialed hosted providers still work. Review WR-01 is a residual edge risk for uncredentialed explicit hosted selections without SearXNG. |
| SRCH-03 | 02-02 | `search-the-web` routes SearXNG queries through JSON endpoint with supported freshness and domain behavior. | SATISFIED | SearXNG helper and tool dispatch verified; mocked tests pass for `/search`, `format=json`, `q`, `site:`, and `time_range`. |
| SRCH-04 | 02-01, 02-02 | Search provider UI/commands describe SearXNG as the local-first option. | SATISFIED | Command description/completion/select labels and docs use local-first SearXNG wording. |

No orphaned Phase 2 requirement IDs were found; `SRCH-01` through `SRCH-04` are claimed by the plans and mapped in `REQUIREMENTS.md`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/tests/provider.test.ts` | 80, 94, 114, 309, 320 | Partial env setup | Blocker | Tests expecting Tavily/Brave/null do not clear inherited `SEARXNG_BASE_URL`, so they fail in a normal configured SearXNG environment. |
| `src/tests/search-provider-command.test.ts` | 225 | Partial env setup | Blocker | Auto command test expects Tavily but leaves inherited `SEARXNG_BASE_URL`, so local-first resolution correctly returns SearXNG and the test fails. |
| `src/tests/search-tavily.test.ts` | 188, 206, 279 | Partial env setup | Blocker | Provider-resolution tests do not isolate all search env vars. |
| `src/resources/extensions/search-the-web/provider.ts` | 147, 161, 175 | Cross-hosted fallback after missing selected hosted credential | Warning | Review WR-01: explicit uncredentialed hosted selection can fall through to another hosted provider when SearXNG is not configured. This is advisory for the phase goal because credentialed explicit hosted selection and SearXNG fallback behavior are verified. |

### Human Verification Required

None for this phase gate. The external-service path is covered with mocked fetch tests; live SearXNG smoke testing would be optional operational validation, not required to verify this phase's code contract.

### Gaps Summary

Runtime provider selection, SearXNG routing, command wording, docs, and hosted Tavily compatibility are implemented and wired. The blocking gap is test reliability: Phase 2's focused tests are not isolated from `SEARXNG_BASE_URL`, so they fail in the exact local-first environment this phase is meant to support. Fixing the shared test env setup should close the gap without changing runtime search behavior.

---

_Verified: 2026-05-13T04:58:12Z_
_Verifier: Claude (gsd-verifier)_
