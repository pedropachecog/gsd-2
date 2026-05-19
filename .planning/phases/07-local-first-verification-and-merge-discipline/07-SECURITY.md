---
phase: 07
slug: local-first-verification-and-merge-discipline
status: blocked
threats_open: 1
asvs_level: 1
created: 2026-05-19
---

# Phase 07 - Security

Per-phase security contract: threat register, accepted risks, and audit trail for Phase 07 local-first verification and merge discipline.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Test process to external network | Focused tests must not make live hosted or local-service calls by default. | Search terms, URLs, docs queries, and page content remain inside mocked tests unless an explicit live-provider escalation is run. |
| Provider resolver to hosted service | Auto/local-first provider decisions must not silently send search, docs, URL, or page data to hosted services. | Provider requests and auth headers for Tavily, Brave, Context7, hosted Jina, and Ollama Cloud. |
| SearXNG result URL to page extraction | Untrusted URLs returned by search must be blocked if private/internal before provider dispatch. | URL targets returned by SearXNG and fetch-page provider inputs. |
| Docs/tests to git history | Docs and tests must not include real secrets, secret-shaped placeholders, or local credentials. | Example credentials, auth headers, environment variable values, and documentation snippets. |
| Dirty worktree to git index | Existing unrelated modified files must not be staged with Phase 07 work. | Git index contents and phase-owned documentation/test artifacts. |
| Fork docs to cloud inventory | Phase 07 must not silently create competing or stale provider inventories. | Fork-delta rows, cloud dependency classifications, ownership notes, and merge instructions. |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-07-01-01 | Information Disclosure | Focused provider tests | mitigate | Boundary mocks use `assert.fail()` on unexpected hosted endpoints in local-first auto paths; Plan 07-01 records a passing focused mocked command with `231` tests and `0` failures. Evidence: `src/tests/llm-context-searxng.test.ts`, `src/tests/fetch-page-provider.test.ts`, `07-LOCAL-FIRST-TEST-MATRIX.md`. | closed |
| T-07-01-02 | Information Disclosure | Docs/test fixtures | mitigate | Planned broad negative grep for common secret-shaped key, authorization-header, token-query, password-query, and webhook-host patterns still matches pre-existing focused test fixtures. Evidence includes `src/tests/fetch-page-provider.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, and `deferred-items.md`. | open |
| T-07-01-03 | Tampering | Dirty git index | mitigate | Scoped status and explicit staging are documented in `07-LOCAL-FIRST-TEST-MATRIX.md` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md`; unrelated dirty source-test files are not part of this security report. | closed |
| T-07-01-04 | Information Disclosure | Private/internal URL extraction | mitigate | Tests assert blocked URLs produce zero provider dispatch before self-hosted Jina, hosted Jina, Ollama Cloud, or direct extraction. Evidence: `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts`. | closed |
| T-07-01-05 | Denial of Service | Verification command scope | accept | The focused command is intentionally broader than one file but remains deterministic and mocked; full build, coverage, and live-provider checks are documented as escalation rather than default verification. | closed |
| T-07-02-01 | Information Disclosure | Merge verification docs | mitigate | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` documents the mocked focused command as default and marks live-provider commands as credentialed escalation only. | closed |
| T-07-02-02 | Information Disclosure | Fork docs content | mitigate | Fork docs instruct maintainers not to include credential examples; negative secret-shaped grep passed for `docs/fork/UPSTREAM_MERGE_STRATEGY.md`, `07-LOCAL-FIRST-TEST-MATRIX.md`, and `deferred-items.md`. | closed |
| T-07-02-03 | Tampering | Fork-delta inventory | mitigate | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` remains the authoritative fork-delta inventory; `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` remains the classification inventory and has no diff. | closed |
| T-07-02-04 | Tampering | Dirty git index | mitigate | Merge documentation requires `git status --short`, explicit path staging, and `git diff --cached --name-only` before commit. | closed |
| T-07-02-05 | Information Disclosure | Private/internal URL fallback | mitigate | Merge matrix points to focused tests proving blocked private/internal URLs do not reach hosted, self-hosted, Ollama Cloud, or direct extraction providers. | closed |

*Status: open - closed*
*Disposition: mitigate (implementation required) - accept (documented risk) - transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-07-01 | T-07-01-05 | Phase 07 deliberately uses one focused local-first merge suite instead of one-file checks or broad default live/build/coverage runs. The focused command is deterministic, mocked, and documented as the default; broader and live-provider checks are escalation only. | GSD security audit | 2026-05-19 |

---

## Open Threats

| Threat ID | Required Remediation | Blocking Reason |
|-----------|----------------------|-----------------|
| T-07-01-02 | Replace the secret-shaped fixtures in the focused test surface with non-secret-shaped placeholders, or narrow the Phase 07 negative scan to modified files and document why the broader pre-existing fixtures are outside this phase's mitigation. | The Phase 07 threat model required a negative grep across modified tests and matrix, but the focused test surface still contains authorization-header and API-key-shaped fixture strings. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-05-19 | 10 | 9 | 1 | gsd-security-auditor and Codex |

## Security Audit 2026-05-19

| Metric | Count |
|--------|-------|
| Threats found | 10 |
| Closed | 9 |
| Open | 1 |

## Verification Evidence

- `gsd-security-auditor` returned `## OPEN_THREATS` with 9 closed threats and 1 open threat.
- Local grep confirmed hosted-boundary `assert.fail()` checks and private/internal URL zero-dispatch tests exist in focused test files.
- Local negative grep passed for Phase 07 docs and matrix: `docs/fork/UPSTREAM_MERGE_STRATEGY.md`, `07-LOCAL-FIRST-TEST-MATRIX.md`, and `deferred-items.md`.
- Local broad negative grep over the focused test surface still matched pre-existing secret-shaped fixtures, keeping T-07-01-02 open.
- `git diff -- docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` is empty.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [ ] `threats_open: 0` confirmed
- [ ] `status: verified` set in frontmatter

**Approval:** blocked 2026-05-19
