---
phase: 02-searxng-first-search
verified: 2026-05-13T11:19:51Z
status: passed
score: 16/16 must-haves verified
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 11/12
  gaps_closed:
    - "SearXNG behavior remains covered by focused tests."
  gaps_remaining: []
  regressions: []
---

# Phase 2: SearXNG-First Search Verification Report

**Phase Goal:** Web search prefers the configured self-hosted provider without removing hosted provider compatibility.
**Verified:** 2026-05-13T11:19:51Z
**Status:** passed
**Re-verification:** Yes - after gap closure plan 02-03

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `SEARXNG_BASE_URL` is treated as the preferred local search path in auto mode. | ✓ VERIFIED | `provider.ts:130-135` resolves auto as `searxng -> tavily -> brave -> ollama`; `provider.test.ts:228-245` asserts SearXNG wins when hosted keys are also set. |
| 2 | Explicit Tavily, Brave, or Ollama Cloud selection still works when credentialed. | ✓ VERIFIED | `provider.ts:138-177` keeps credentialed explicit hosted selections; `provider.test.ts:104-124` and `search-tavily.test.ts:203-233` verify hosted Tavily with SearXNG configured. |
| 3 | Explicit hosted choices fall back to SearXNG with notice when their selected credential is missing and SearXNG is configured. | ✓ VERIFIED | `provider.ts:140-173` returns provider-specific notices; `provider.test.ts:127-179` asserts Tavily, Brave, and Ollama notices. |
| 4 | Explicit SearXNG without `SEARXNG_BASE_URL` fails with SearXNG setup guidance and no hosted fallback. | ✓ VERIFIED | `provider.ts:180-186`, `tool-search.ts:403-409`, `provider.test.ts:181-200`, `search-provider-command.test.ts:364-378`, and `search-searxng.test.ts:354-390`. |
| 5 | Search command/status text reflects local-first search and hosted fallback labels. | ✓ VERIFIED | `command-search-provider.ts:33-39`, `command-search-provider.ts:53-67`, and `command-search-provider.ts:97-108`; command tests cover direct auto, completions, notices, and setup guidance. |
| 6 | SearXNG searches use `/search` with `format=json`, `q`, and mapped `time_range` parameters. | ✓ VERIFIED | `searxng.ts:38-49`, `tool-search.ts:541-545`, and `search-searxng.test.ts:83-148`. |
| 7 | SearXNG domain filtering remains `site:domain query`. | ✓ VERIFIED | `tool-search.ts:438-442` prefixes SearXNG queries; `search-searxng.test.ts:131-148` asserts `site:example.com typescript release notes`. |
| 8 | SearXNG summaries use only provider-supplied `answers` or `infoboxes`. | ✓ VERIFIED | `searxng.ts:73-97`; `search-searxng.test.ts:213-260` verifies infobox fallback. |
| 9 | SearXNG results keep the shared normalized result contract and URL dedupe. | ✓ VERIFIED | `searxng.ts:62-70` normalizes title/url/description/age; `search-searxng.test.ts:150-155` verifies deduped normalized results. |
| 10 | Malformed or unreachable configured SearXNG fails with setup guidance and does not silently call hosted search. | ✓ VERIFIED | `tool-search.ts:659-670`; `search-searxng.test.ts:267-347` verifies malformed and unreachable paths do not call hosted provider URLs. |
| 11 | Fork docs identify SearXNG as local-first and hosted providers as fallbacks. | ✓ VERIFIED | Required Phase 2 rows are present in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:37-42` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md:43`. |
| 12 | The focused Phase 2 search suite passes in a clean shell. | ✓ VERIFIED | Required clean command passed: 56 tests, 56 pass. |
| 13 | The provider/command/Tavily focused suite passes with ambient `SEARXNG_BASE_URL`. | ✓ VERIFIED | Required ambient command passed: 50 tests, 50 pass with `SEARXNG_BASE_URL=http://localhost:8086`. |
| 14 | Provider-resolution and command tests reset all search env vars through a shared helper before assertions. | ✓ VERIFIED | `search-env-test-helpers.ts:1-51` snapshots, clears, applies, and restores `TAVILY_API_KEY`, `BRAVE_API_KEY`, `OLLAMA_API_KEY`, and `SEARXNG_BASE_URL`; all three closure-target test files import `withSearchEnv`. |
| 15 | Auto-provider expectations explicitly distinguish no-SearXNG and SearXNG-configured cases. | ✓ VERIFIED | `provider.test.ts:38-80` covers no-SearXNG hosted auto; `provider.test.ts:228-245` covers SearXNG-configured auto; `search-provider-command.test.ts:186-199` covers no-SearXNG command auto. |
| 16 | Gap closure changes stayed test-only and did not broaden runtime provider behavior. | ✓ VERIFIED | `git show --name-only c92fab255 9c788cc17` lists only `src/tests/provider.test.ts`, `src/tests/search-env-test-helpers.ts`, `src/tests/search-provider-command.test.ts`, and `src/tests/search-tavily.test.ts`. |

**Score:** 16/16 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/resources/extensions/search-the-web/provider.ts` | Local-first provider resolution and fallback detail | ✓ VERIFIED | Exports `SearchProviderResolution` and `resolveSearchProviderDetails()`; auto branch prefers SearXNG first. |
| `src/resources/extensions/search-the-web/command-search-provider.ts` | Local-first command/status wording | ✓ VERIFIED | Uses resolver details for effective provider, notices, setup guidance, completions, and select labels. |
| `src/resources/extensions/search-the-web/tool-search.ts` | Resolver-aware dispatch and SearXNG failure guidance | ✓ VERIFIED | Calls `resolveSearchProviderDetails()`, dispatches SearXNG through helper functions, and returns SearXNG-specific failure guidance. |
| `src/resources/extensions/search-the-web/searxng.ts` | SearXNG URL, freshness, result, and summary helpers | ✓ VERIFIED | Exports URL builder, freshness mapper, result normalizer, and answer/infobox summary extractor. |
| `src/tests/search-env-test-helpers.ts` | Shared provider test env isolation | ✓ VERIFIED | `withSearchEnv()` clears and restores all four provider env vars for sync and async callbacks. |
| `src/tests/provider.test.ts` | Provider precedence and fallback matrix | ✓ VERIFIED | Uses `withSearchEnv()` and explicit no-SearXNG/SearXNG-configured fixtures. One stale SDK string check failed only because the test name was intentionally renamed; the behavior is present and passing. |
| `src/tests/search-provider-command.test.ts` | Command/status messaging coverage | ✓ VERIFIED | Uses `withSearchEnv()` and covers local-first wording, hosted labels, notices, and explicit SearXNG setup guidance. |
| `src/tests/search-searxng.test.ts` | SearXNG routing/failure tests | ✓ VERIFIED | Mocked tool tests cover endpoint, freshness, summaries, dedupe, setup guidance, and no hosted fallback. |
| `src/tests/search-tavily.test.ts` | Hosted Tavily compatibility regression | ✓ VERIFIED | Uses `withSearchEnv()` and verifies explicit Tavily still posts to `https://api.tavily.com/search` with SearXNG configured. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Phase 2 inventory rows | ✓ VERIFIED | Rows mark SearXNG local-first and hosted providers as optional explicit fallbacks. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Phase 2 fork-delta ownership | ✓ VERIFIED | SearXNG-first row lists provider/tool/helper files and all four focused test files. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `tool-search.ts` | `provider.ts` | `resolveSearchProviderDetails()` | ✓ WIRED | Imported at `tool-search.ts:23-30`, called at `tool-search.ts:401`. |
| `command-search-provider.ts` | `provider.ts` | `resolveSearchProviderDetails()` | ✓ WIRED | Imported at `command-search-provider.ts:13-22`, called at `command-search-provider.ts:98`. |
| `provider.test.ts` | `provider.ts` | direct resolver imports | ✓ WIRED | Tests import and assert `resolveSearchProvider()` and `resolveSearchProviderDetails()` behavior. |
| `tool-search.ts` | `searxng.ts` | SearXNG helper imports | ✓ WIRED | Imports helper functions at `tool-search.ts:32-38`, uses them in `executeSearxngSearch()`. |
| `search-searxng.test.ts` | `tool-search.ts` | registered mocked `search-the-web` tool | ✓ WIRED | Test registers the tool and executes mocked SearXNG paths. |
| `provider.test.ts` | `search-env-test-helpers.ts` | `withSearchEnv` import | ✓ WIRED | Imported at `provider.test.ts:15`, used across provider env fixtures. |
| `search-provider-command.test.ts` | `search-env-test-helpers.ts` | `withSearchEnv` import | ✓ WIRED | Imported at `search-provider-command.test.ts:17`, used across command env fixtures. |
| `search-tavily.test.ts` | `search-env-test-helpers.ts` | `withSearchEnv` import | ✓ WIRED | Imported at `search-tavily.test.ts:22`, used in provider-resolution and explicit Tavily tests. |
| `CLOUD_DEPENDENCY_INVENTORY.md` | `UPSTREAM_MERGE_STRATEGY.md` | Phase 2 fork-delta docs | ✓ WIRED | Both docs contain the Phase 2 local-first search provider policy and preservation matrix. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `provider.ts` | `provider`, `notice`, `setupGuidance` | Call-time reads from provider env vars plus preferences/auth resolution | Yes | ✓ FLOWING |
| `command-search-provider.ts` | `resolution` | `resolveSearchProviderDetails()` after setting chosen preference | Yes | ✓ FLOWING |
| `tool-search.ts` | `provider`, `effectiveQuery`, `searchResult`, `details.results` | Resolver plus provider-specific fetch helpers | Yes | ✓ FLOWING |
| `searxng.ts` | URL/result/summary values | SearXNG response data passed by `tool-search.ts` | Yes | ✓ FLOWING |
| `search-env-test-helpers.ts` | provider env vars | Snapshot of `process.env` restored in `finally` / `Promise.finally` | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Clean focused Phase 2 suite passes | `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-searxng.test.ts src/tests/search-tavily.test.ts` | 56 tests, 56 pass | ✓ PASS |
| Ambient SearXNG focused subset passes | `SEARXNG_BASE_URL=http://localhost:8086 node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/search-provider-command.test.ts src/tests/search-tavily.test.ts` | 50 tests, 50 pass | ✓ PASS |
| Documented task commits exist | `gsd-sdk query verify.commits ...` | All 10 documented commits valid | ✓ PASS |
| Secret-pattern scan | Negative `rg` for common API keys/webhooks across Phase 2 search files/tests/docs | No matches | ✓ PASS |
| Gap closure scope | `git show --name-only c92fab255 9c788cc17` | Only focused test files and the test helper changed | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SRCH-01 | 02-01, 02-02, 02-03 | SearXNG is documented and tested as the preferred self-hosted search provider when `SEARXNG_BASE_URL` is configured. | ✓ SATISFIED | Resolver prefers SearXNG in auto mode; docs state local-first policy; clean and ambient focused suites pass. |
| SRCH-02 | 02-01, 02-02, 02-03 | Search provider auto-selection follows local-first policy without preventing explicit Tavily, Brave, or Ollama Cloud selection. | ✓ SATISFIED | Auto branch prefers SearXNG; explicit credentialed hosted providers still resolve and Tavily tool path remains covered. |
| SRCH-03 | 02-02, 02-03 | `search-the-web` routes SearXNG queries through the JSON endpoint with supported freshness and domain behavior. | ✓ SATISFIED | SearXNG mocked tests verify `/search`, `format=json`, `q`, `time_range`, `site:`, summaries, dedupe, and failure behavior. |
| SRCH-04 | 02-01, 02-02, 02-03 | Search provider UI/commands describe SearXNG as the local-first option, not an afterthought. | ✓ SATISFIED | Command description, completions, select labels, notices, and docs all use local-first SearXNG / hosted fallback wording. |

No orphaned Phase 2 requirement IDs were found. Plans claim `SRCH-01` through `SRCH-04`, and `.planning/REQUIREMENTS.md` maps all four to Phase 2.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/resources/extensions/search-the-web/provider.ts` | 98-100 | WR-01 residual review warning: `preferences.md` value `auto` does not override stored auth preference | Warning | Non-blocking for this phase gate. Normal auto behavior, `/search-provider auto`, and explicit hosted compatibility are verified; this is a preference-reset edge case for separate planning if desired. |
| `src/resources/extensions/search-the-web/tool-search.ts` | 449 | WR-02 residual review warning: Tavily cache key does not include `params.domain` | Warning | Non-blocking for SearXNG-first goal. It affects Tavily domain-cache precision, not local-first provider preference or hosted provider availability. |
| `src/resources/extensions/search-the-web/tool-search.ts` | 439, 550-552 | WR-03 residual review warning: Ollama search does not apply domain filter | Warning | Non-blocking for Phase 2's SearXNG routing and hosted selection compatibility; should be handled separately if Ollama domain filtering is in scope. |
| `src/tests/search-tavily.test.ts` | 127 | IN-01 residual review info: some Tavily tests replicate request construction | Info | Not a blocker. The explicit hosted Tavily compatibility path is covered through the registered tool at `search-tavily.test.ts:203-233`. |

Automated anti-pattern scans found no blocker stubs. Matches such as empty fixture defaults, intentional `undefined` env overrides, and documented placeholder text in fork docs are not user-visible stubs for this phase goal.

### Human Verification Required

None. The phase contract is search provider resolution, command text, mocked provider routing, docs, and focused tests; all are verifiable programmatically without a live SearXNG instance.

### Gaps Summary

The prior blocking gap is closed. The clean focused Phase 2 suite and the ambient `SEARXNG_BASE_URL=http://localhost:8086` subset both pass, and the new shared helper prevents inherited provider env vars from changing provider-resolution expectations. Runtime provider behavior and fork docs remain intact, and the remaining code review findings are residual warnings rather than blockers for the Phase 2 goal.

---

_Verified: 2026-05-13T11:19:51Z_
_Verifier: Codex (gsd-verifier)_
