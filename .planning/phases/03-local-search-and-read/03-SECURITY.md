---
phase: 03
slug: local-search-and-read
status: verified
threats_open: 0
asvs_level: 1
created: 2026-05-18
---

# Phase 03 - Security

Per-phase security contract for Phase 03 local search-and-read work. This audit verifies the threat registers from plans 03-01, 03-02, and 03-03, plus the summary threat flags from executed artifacts.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Resolver inputs to provider dispatch | Env vars and persisted preferences determine whether `search_and_read` uses SearXNG, Tavily, Brave, Ollama Cloud, or no provider. | Provider preference and configured presence of env vars |
| User query to provider | Queries and selected result URLs may leave the local machine when hosted providers are explicitly selected. | Search query text and source URLs |
| SearXNG result URLs to page extraction | SearXNG result URLs are untrusted input passed to shared page extraction. | Result URLs from configured SearXNG |
| `fetchOnePage()` to extraction providers | URLs may be sent to hosted Jina, Ollama web fetch, or direct local fetch if not blocked first. | Public page URLs and fetched content |
| Tool output to user/logs | Notices, setup guidance, and details are visible to users and must not leak configured URLs or key values. | Provider labels, env var names, setup guidance, result metadata |
| Test env to provider resolver | Tests set and clear provider env vars and preferences to model local-first and explicit hosted states. | Dummy env values and temporary preferences |
| Mocked fetch to tool behavior | Tests intercept provider requests and fail closed on unexpected hosted or internal URL calls. | Mocked URLs, dummy response bodies, captured requests |
| Test fixtures to repository | Dummy credentials, loopback URLs, and example page URLs are committed. | Non-secret test fixtures |
| Fork docs to future merge work | Docs guide future upstream ports and must stay accurate without exposing secrets. | Env var names, file paths, provider classifications |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-03-01-01 | Information Disclosure | `search_and_read` auto provider resolution | mitigate | `tool-llm-context.ts` resolves provider details once through `resolveSearchProviderDetails()` and applies `resolveLLMContextProviderPolicy()` so hosted providers are blocked in auto search-and-read unless explicitly selected. Evidence: `tool-llm-context.ts:128`, `tool-llm-context.ts:487`, `tool-llm-context.ts:488`; focused tests passed. | closed |
| T-03-01-02 | Information Disclosure | Hosted fallback notices and details | mitigate | Returned notices/details use provider labels and env var names only. Evidence: local-first setup strings and `providerNotice` fields in `tool-llm-context.ts:135`, `tool-llm-context.ts:507`, `tool-llm-context.ts:554`, `tool-llm-context.ts:738`; secret-pattern scan passed. | closed |
| T-03-01-03 | Information Disclosure | Explicit hosted compatibility paths | mitigate | Explicit Tavily and Brave paths remain available only when selected and credentialed, with no automatic hosted dispatch in auto mode. Evidence: `llm-context-tavily.test.ts:447`, `llm-context-tavily.test.ts:500`; focused tests passed. | closed |
| T-03-01-04 | Tampering | Duplicate provider-selection logic | mitigate | `search_and_read` reuses the shared resolver and derives the tool-specific effective provider from resolver output instead of adding another precedence source. Evidence: `tool-llm-context.ts:39`, `tool-llm-context.ts:487`, `tool-llm-context.ts:488`. | closed |
| T-03-01-05 | Denial of Service | No-provider or explicit SearXNG missing-base paths | mitigate | Null-provider paths return local setup guidance immediately and do not attempt unrelated provider calls. Evidence: `tool-llm-context.ts:507`; `llm-context-tavily.test.ts:404`; `llm-context-searxng.test.ts:321`. | closed |
| T-03-01-06 | Information Disclosure | Documentation updates | mitigate | Fork docs use env var names and source paths only, and classify hosted/local behavior without credential examples. Evidence: `CLOUD_DEPENDENCY_INVENTORY.md` and `UPSTREAM_MERGE_STRATEGY.md` grep checks passed; secret-pattern scan passed. | closed |
| T-03-01-07 | Elevation of Privilege | Page-fetch trust boundary | accept | Accepted in plan 03-01 because broader extraction-provider policy is owned by Phase 5. The concrete Phase 03 private/internal URL gap was later mitigated by T-03-03-01 through a shared `fetchOnePage()` guard. | closed |
| T-03-02-01 | Information Disclosure | Auto provider tests | mitigate | Registered-tool tests fail if hosted URLs are fetched in local-first auto paths and assert SearXNG wins when configured. Evidence: `llm-context-searxng.test.ts:363`, `llm-context-searxng.test.ts:373`, `llm-context-searxng.test.ts:459`. | closed |
| T-03-02-02 | Information Disclosure | Explicit hosted tests | mitigate | Hosted URLs are asserted only for explicit credentialed hosted selections. Evidence: `llm-context-tavily.test.ts:447`, `llm-context-tavily.test.ts:457`, `llm-context-tavily.test.ts:500`, `llm-context-tavily.test.ts:510`. | closed |
| T-03-02-03 | Information Disclosure | Test fixtures | mitigate | Tests use dummy credentials, loopback URLs, and example domains only; secret-pattern scan over modified tests passed. | closed |
| T-03-02-04 | Tampering | Provider preference state | mitigate | Preference-sensitive tests use isolated preference storage through existing test helpers and temporary state patterns. Evidence: explicit-provider registered tests pass deterministically in `llm-context-tavily.test.ts`. | closed |
| T-03-02-05 | Denial of Service | Live network dependencies | mitigate | Tests mock `globalThis.fetch` and fail closed on unexpected live or hosted calls in local-first paths. Evidence: focused suite passed with no live network dependencies. | closed |
| T-03-02-06 | Repudiation | Coverage claims | mitigate | Tests assert exact user-facing strings, provider details, source counts, and captured URLs rather than only checking for successful execution. Evidence: `llm-context-searxng.test.ts:298`, `llm-context-searxng.test.ts:299`, `llm-context-tavily.test.ts:437`, `llm-context-tavily.test.ts:629`. | closed |
| T-03-02-07 | Elevation of Privilege | Page-fetch trust boundary | accept | Accepted in plan 03-02 because that test plan preserved `fetchOnePage()` behavior and deferred extraction-provider policy. The Phase 03 SSRF/private URL subset was later mitigated by T-03-03-01 through T-03-03-03. | closed |
| T-03-03-01 | Information Disclosure | `fetchOnePage()` | mitigate | `fetchOnePage()` rejects private/internal URLs via `isBlockedUrl(url)` before Jina, Ollama, or direct fallback extraction. Evidence: `tool-fetch-page.ts:274`, `tool-fetch-page.ts:278`, `tool-fetch-page.ts:289`, `tool-fetch-page.ts:302`, `tool-fetch-page.ts:323`; guard-placement check passed. | closed |
| T-03-03-02 | Tampering | SearXNG result list | mitigate | Registered `search_and_read` test feeds malicious SearXNG results for localhost, RFC1918, and metadata URLs and asserts only the public result is extracted. Evidence: `llm-context-searxng.test.ts:202`, `llm-context-searxng.test.ts:213`, `llm-context-searxng.test.ts:299`, `llm-context-searxng.test.ts:303`. | closed |
| T-03-03-03 | Elevation of Privilege | Direct fallback network access | mitigate | The central helper guard blocks private/internal URLs before direct fallback can run, protecting helper callers even when hosted extraction is unavailable. Evidence: `tool-fetch-page.ts:278`, `tool-fetch-page.ts:323`; guard-placement check passed. | closed |
| T-03-03-04 | Information Disclosure | Test fixtures | mitigate | SSRF regression tests use loopback, private, metadata, and `example.com` URLs only; secret-pattern scan over modified source/test files passed. | closed |
| T-03-03-05 | Denial of Service | Network tests | mitigate | Mocked fetch handlers fail if blocked URLs or unexpected hosted provider URLs are requested. Evidence: `llm-context-searxng.test.ts:213`; focused suite passed. | closed |
| T-03-03-06 | Repudiation | Gap closure evidence | mitigate | Regression coverage asserts exact blocked URL examples, exact allowed public Jina URL, provider details, and source count. Evidence: `llm-context-searxng.test.ts:202`, `llm-context-searxng.test.ts:298`, `llm-context-searxng.test.ts:299`, `llm-context-searxng.test.ts:303`; focused suite passed. | closed |

---

## Summary Threat Flags

| Source | Flag | Disposition |
|--------|------|-------------|
| `03-01-SUMMARY.md` | None | No additional threat flags surfaced during runtime/provider policy implementation. |
| `03-02-SUMMARY.md` | None | Test-only plan introduced deterministic mocked tests and no new runtime boundary. |
| `03-03-SUMMARY.md` | Mitigated CR-01 / T-03-03-01 | Private/internal SearXNG result URLs now fail inside `fetchOnePage()` before hosted Jina, Ollama web fetch, or direct fallback can receive the URL. |

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-03-01 | T-03-01-07 | Plan 03-01 intentionally preserved page extraction policy because Phase 5 owns broader extraction-provider policy. Phase 03-03 later mitigated the concrete private/internal URL gap by adding the shared `fetchOnePage()` guard. | GSD security audit | 2026-05-18 |
| AR-03-02 | T-03-02-07 | Plan 03-02 intentionally verified existing `fetchOnePage()` usage without changing extraction-provider policy. Phase 03-03 later added registered regression coverage for blocked SearXNG result URLs. | GSD security audit | 2026-05-18 |

---

## Verification Evidence

| Check | Result |
|-------|--------|
| `node scripts/link-workspace-packages.cjs && node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/llm-context-tavily.test.ts src/tests/search-tavily.test.ts src/tests/url-utils.test.ts` | passed, 67 tests, 0 failures |
| `node -e "...fetchOnePage guard must appear before fetchViaJina..."` | passed, `fetchOnePage` guard appears before `fetchViaJina(url, options)` |
| Secret-pattern scan over modified runtime, test, and fork-doc files | passed, no matches |

---

## Security Audit 2026-05-18

| Metric | Count |
|--------|-------|
| Threats found | 20 |
| Closed | 20 |
| Open | 0 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-05-18 | 20 | 20 | 0 | Codex / gsd-secure-phase |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-05-18
