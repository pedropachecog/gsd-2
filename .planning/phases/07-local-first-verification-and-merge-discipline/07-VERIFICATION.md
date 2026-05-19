---
phase: 07-local-first-verification-and-merge-discipline
verified: 2026-05-19T21:36:01Z
status: passed
score: 9/9 must-haves verified
overrides_applied: 0
---

# Phase 7: Local-First Verification And Merge Discipline Verification Report

**Phase Goal:** Local-first behavior can be verified quickly after upstream merges.
**Verified:** 2026-05-19T21:36:01Z
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Focused tests cover each local-first provider path. | VERIFIED | Focused command passed against current codebase: `231` tests, `231` pass, `0` fail, duration `114309.146993ms`. Matrix rows map TEST-01 through TEST-05 to provider, SearXNG, Neuledge, page extraction, and onboarding/status tests. |
| 2 | Hosted fallback tests prove opt-in behavior. | VERIFIED | `src/tests/provider.test.ts`, `src/tests/llm-context-tavily.test.ts`, `src/tests/docs-context7-compat.test.ts`, and `src/tests/fetch-page-provider.test.ts` cover explicit Tavily/Brave/Context7/hosted Jina/Ollama Cloud paths; local-first auto tests assert hosted URLs are not fetched. |
| 3 | Fork-delta inventory maps files and tests to each local-first feature. | VERIFIED | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` contains the fork-delta inventory rows for SearXNG, search-and-read, Neuledge docs, page extraction, onboarding/provider UX, and fork baseline docs, with files, touchpoints, required tests, owner phases, and merge notes. |
| 4 | Upstream merge verification commands are documented. | VERIFIED | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` documents `git status --short`, docs sanity greps, the exact focused Node command, `git diff --cached --name-only`, and escalation commands from `package.json`. |
| 5 | Maintainer can run one focused local-first verification command after an upstream merge. | VERIFIED | `07-LOCAL-FIRST-TEST-MATRIX.md` and `UPSTREAM_MERGE_STRATEGY.md` both include the exact focused command; verifier ran it successfully. |
| 6 | Focused tests prove local/self-hosted auto paths win when configured. | VERIFIED | Passing tests include `auto prefers SearXNG when SearXNG configured with hosted keys`, `auto prefers Neuledge when NEULEDGE_CONTEXT_BIN is configured`, `auto uses self-hosted Jina when JINA_BASE_URL is configured`, and local services ordering/status tests. |
| 7 | Focused tests prove hosted providers are reached only through explicit hosted choices or compatibility fallback rules. | VERIFIED | Passing tests include explicit hosted provider selection, explicit Context7 compatibility, explicit hosted Jina, explicit Ollama Cloud, and no-cross-hosted-fallback assertions. |
| 8 | Focused tests prove private/internal URLs are blocked before hosted or self-hosted page extraction dispatch. | VERIFIED | Passing tests include `blocked private URLs fail before any provider dispatch`, `registered fetch_page blocks private URLs before any provider dispatch`, and `search_and_read skips private SearXNG result URLs before self-hosted or hosted page providers`. |
| 9 | Local service setup values are treated as Base URL or CLI path config, not API keys. | VERIFIED | Passing tests cover SearXNG/Jina `Base URL`, Neuledge `CLI path`, local service shape validation without live calls, and dashboard/status grouping of Local services before Cloud providers. |

**Score:** 9/9 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md` | Requirement-to-test matrix and focused command evidence | VERIFIED | Exists, substantive, contains required sections, TEST-01 through TEST-05 rows, D-01 through D-15 source audit, no-live-service rule, and passing command result. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Authoritative fork-delta inventory and merge checklist | VERIFIED | Exists, substantive, includes fork-delta inventory, feature verification matrix, focused command, escalation checks, live-provider escalation language, and dirty-worktree staging discipline. |
| `src/tests/provider.test.ts` | Provider resolution and hosted override coverage | VERIFIED | Passing focused command includes local-first SearXNG auto precedence, explicit hosted choices, and explicit SearXNG missing-setup no-hosted-fallback tests. |
| `src/tests/llm-context-searxng.test.ts` | SearXNG-backed search_and_read and blocked URL coverage | VERIFIED | Passing focused command includes SearXNG search/read composition, hosted-provider fail-closed checks, and private result URL skipping. |
| `src/tests/docs-backend-provider.test.ts` | Neuledge/Context7 boundary coverage | VERIFIED | Passing focused command includes Neuledge auto precedence and no hosted Context7 fallback when local setup is missing. |
| `src/tests/fetch-page-provider.test.ts` | Self-hosted Jina, hosted Jina, direct, Ollama Cloud, and private URL coverage | VERIFIED | Passing focused command includes self-hosted Jina, direct extraction, explicit hosted Jina, explicit Ollama Cloud, and blocked private URL dispatch prevention. |
| `src/tests/onboarding-local-first.test.ts` | Local service Base URL and CLI path setup contract coverage | VERIFIED | `gsd-sdk` literal probe missed `Local services` in this file, but the file substantively verifies local-first order, Base URL labels, CLI path labels, and cloud boundary copy. The exact `Local services` label is covered by paired TEST-05 files. |
| `src/tests/web-onboarding-contract.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, `src/tests/welcome-screen.test.ts` | TEST-05 label/status coverage | VERIFIED | Passing focused command covers Local services labels, Cloud providers boundary copy, local-model unlock, key/status grouping, and local readiness before cloud availability. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `07-LOCAL-FIRST-TEST-MATRIX.md` | `src/tests/provider.test.ts` | TEST-01 matrix row | WIRED | Manual grep found TEST-01 row and source-audit references to `provider.test.ts`; focused command includes and passes the test file. |
| `07-LOCAL-FIRST-TEST-MATRIX.md` | `src/tests/llm-context-searxng.test.ts` | TEST-02 and TEST-04 rows | WIRED | Manual grep found both matrix/source-audit references; focused command includes and passes the test file. |
| `07-LOCAL-FIRST-TEST-MATRIX.md` | `src/tests/docs-backend-provider.test.ts` | TEST-03 row | WIRED | Manual grep found matrix/source-audit references; focused command includes and passes the test file. |
| `07-LOCAL-FIRST-TEST-MATRIX.md` | `src/tests/web-onboarding-contract.test.ts` | TEST-05 row | WIRED | Manual grep found TEST-05 row; focused command includes and passes web onboarding contract tests. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | `07-LOCAL-FIRST-TEST-MATRIX.md` | focused command and test file list | WIRED | Merge strategy references the matrix path and repeats the exact focused command. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | local-first focused tests | fork-delta inventory and feature matrix | WIRED | Merge strategy maps each feature to exact required test files and run-when-touched rows. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Phase matrix and merge strategy docs | N/A | Static operational documentation | N/A | Not applicable - no dynamic rendering artifact. |
| Focused tests | Assertions under Node test runner | Real source modules imported by tests | Yes | FLOWING - focused command executed current test files against current source imports. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Focused local-first verification command passes | `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --experimental-test-isolation=process --test ...` | `231` tests, `231` pass, `0` fail, duration `114309.146993ms` | PASS |
| Required matrix/doc greps pass | `rg` checks for TEST rows, required sections, focused command, feature matrix, escalation checks, and staging language | All required patterns found | PASS |
| Docs and matrix contain no secret-shaped values | negative `rg` over `UPSTREAM_MERGE_STRATEGY.md`, matrix, and `deferred-items.md` | No matches | PASS |
| Broad regression gate | `timeout 300 npm test` | Context reports timeout after 5 minutes while streamed TAP was still passing | INCONCLUSIVE - not a Phase 7 blocker because focused merge verification is the must-have gate. |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TEST-01 | 07-01, 07-02 | Focused tests cover local-first provider resolution and explicit hosted-provider overrides. | SATISFIED | Matrix TEST-01 row, `provider.test.ts` passing assertions, merge strategy Search provider row. |
| TEST-02 | 07-01, 07-02 | Focused tests cover SearXNG search and SearXNG-backed search-and-read behavior. | SATISFIED | Matrix TEST-02 row, `search-searxng.test.ts` and `llm-context-searxng.test.ts` passing assertions, merge strategy Search and read row. |
| TEST-03 | 07-01, 07-02 | Focused tests cover Neuledge/Context7 backend selection boundaries. | SATISFIED | Matrix TEST-03 row, `docs-backend-provider.test.ts`, `docs-neuledge.test.ts`, and `docs-context7-compat.test.ts` passing assertions. |
| TEST-04 | 07-01, 07-02 | Focused tests cover self-hosted Jina/hosted Jina/direct page extraction selection. | SATISFIED | Matrix TEST-04 row, `fetch-page-provider.test.ts`, `llm-context-searxng.test.ts`, and `url-utils.test.ts` passing assertions. |
| TEST-05 | 07-01, 07-02 | Onboarding/key-manager tests cover local service base URLs and hosted fallbacks. | SATISFIED | Matrix TEST-05 row and passing onboarding, web onboarding, key-manager, doctor, and welcome tests. |

No orphaned Phase 7 requirements were found in `.planning/REQUIREMENTS.md`; TEST-01 through TEST-05 are all mapped to Phase 7.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | 180 | Stale deferred automation wording from advisory review WR-01 | Warning | Non-blocking. The focused command and checklist are authoritative and present, but wording should be cleaned up in a docs follow-up. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | 135 | Single-file `git add` example from advisory review WR-02 | Warning | Non-blocking. The document repeatedly says to stage explicit phase-owned paths, but the example is narrower than a real merge recipe. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | 4 | Old document date from advisory review IN-01 | Info | Non-functional metadata drift. |
| `.planning/phases/07-local-first-verification-and-merge-discipline/deferred-items.md` | 5 | Source-test secret-shaped fixtures deferred | Info | Non-blocking for Phase 7. The focused command passes and the plan-owned docs/matrix have no secret-shaped values. |

### Human Verification Required

None.

### Gaps Summary

No blocking gaps found. The advisory review issues are documentation quality warnings, not failures of the Phase 7 goal: maintainers have a focused deterministic verification command, local-first and hosted fallback behavior is covered by passing tests, the fork-delta inventory maps features to files/tests, and upstream merge verification commands are documented.

---

_Verified: 2026-05-19T21:36:01Z_
_Verifier: Claude (gsd-verifier)_
