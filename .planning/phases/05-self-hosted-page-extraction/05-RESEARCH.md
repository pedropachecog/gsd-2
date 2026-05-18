# Phase 05: Self-Hosted Page Extraction - Research

**Researched:** 2026-05-18
**Domain:** Search extension page extraction provider selection, self-hosted Jina Reader, direct local extraction, SSRF guard preservation
**Confidence:** HIGH for codebase integration and official Jina Reader facts; MEDIUM for host deployment recommendations because the user's host/container environment is outside this repo.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** In `auto` mode, page extraction should use self-hosted Jina when `JINA_BASE_URL` is configured.
- **D-02:** If `JINA_BASE_URL` is not configured, `auto` mode should use direct local extraction. It must not default to hosted Jina or Ollama Cloud fetch.
- **D-03:** Hosted Jina and Ollama Cloud fetch remain explicit hosted compatibility paths only.
- **D-04:** The user does not currently have Jina configured. This phase should provide clear setup guidance for self-hosted Jina, while larger onboarding surfaces remain Phase 6.
- **D-05:** Add `JINA_BASE_URL` as the self-hosted Jina Reader base URL.
- **D-06:** Keep `JINA_API_KEY` as hosted Jina authentication only. Do not reuse it to imply self-hosted routing.
- **D-07:** Configuration and messaging should clearly distinguish base URLs for local/self-hosted services from API keys for hosted services.
- **D-08:** If `JINA_BASE_URL` is configured but self-hosted Jina fails for a page, fall back to direct local extraction with a warning that self-hosted Jina failed.
- **D-09:** Do not automatically fall back from failed self-hosted Jina to hosted Jina, even when `JINA_API_KEY` exists.
- **D-10:** Private/internal URL blocking must run before any extraction provider dispatch, including self-hosted Jina, hosted Jina, Ollama Cloud fetch, and direct extraction.
- **D-11:** Keep returned extracted page content clean; do not prepend routine provider notices to the content body.
- **D-12:** Expose source labels and fallback warnings through structured details and rendering. Planning should use source labels such as self-hosted Jina, hosted Jina, direct, and Ollama Cloud fetch or equivalent stable names.
- **D-13:** Hosted/privacy boundary messaging should appear when hosted extraction is explicitly used, unavailable, or avoided due to local-first policy.
- **D-14:** Highest-priority regression coverage is the full page extraction provider-selection matrix plus SSRF/private URL guard tests.
- **D-15:** Tests must prove that `fetch_page` and SearXNG-backed `search_and_read` share the same extraction provider selection behavior.
- **D-16:** Tests must prove hosted Jina and Ollama Cloud fetch are opt-in and are not reached from `auto` local-first paths.

### Claude's Discretion
- Exact adapter type names, helper file split, details field names, render wording, and setup-doc location are left to research and planning, bounded by the decisions above.
- Exact self-hosted Jina setup instructions can be chosen during research, but they should be practical for a maintainer who does not already have Jina configured.

### Deferred Ideas (OUT OF SCOPE)
- Full onboarding/key-manager/web setup flows for self-hosted page reader belong to Phase 6. Phase 5 should provide enough setup guidance for implementation and docs, but not broaden into the full UX phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PAGE-01 | Self-hosted Jina Reader is supported through a configurable base URL. | Use `JINA_BASE_URL` and call the configured Reader-compatible base URL before direct extraction in auto mode. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |
| PAGE-02 | Hosted Jina Reader is opt-in and clearly identified as hosted. | Keep `https://r.jina.ai` behind explicit hosted selection only, and keep `JINA_API_KEY` scoped to hosted auth. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:48`] |
| PAGE-03 | Direct/local extraction remains available when no reader service is configured. | Existing `fetchDirectFallback()` already performs direct HTTP extraction and should become the default auto path when `JINA_BASE_URL` is unset. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:102`] |
| PAGE-04 | Page extraction provider selection is shared by `fetch_page` and `search_and_read`. | `search_and_read` already calls `fetchOnePage()` for SearXNG result URLs, so provider selection belongs in or immediately behind that helper. [VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts:395`] |
| PAGE-05 | Private/internal URL blocking remains enforced before extraction providers are called. | `fetchOnePage()` currently checks `isBlockedUrl()` before dispatch, and the registered `fetch_page` tool checks it before calling `fetchOnePage()`. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:278`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:423`] |
| TEST-04 | Focused tests cover self-hosted Jina/hosted Jina/direct page extraction selection. | Add Node test-runner tests using mocked `globalThis.fetch` and env helpers, matching current search provider tests. [VERIFIED: `src/tests/llm-context-searxng.test.ts`] [VERIFIED: `src/tests/provider.test.ts`] |
</phase_requirements>

## Phase Summary

Phase 05 should be planned as a narrow extraction-provider refactor inside `src/resources/extensions/search-the-web`, not as a new service implementation inside this repo. [VERIFIED: `docs/fork/UPSTREAM_MERGE_STRATEGY.md`] The current `fetchOnePage()` path sends every allowed URL to hosted Jina first, then may call Ollama Cloud if `OLLAMA_API_KEY` is present, and only then falls back to direct local extraction. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:288`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:299`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:323`]

The target behavior is local-first auto selection: configured self-hosted Jina via `JINA_BASE_URL`, otherwise direct extraction; hosted Jina and Ollama Cloud fetch must be explicit hosted compatibility paths only. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] The shared behavior should remain anchored at `fetchOnePage()` because both `fetch_page` and SearXNG-backed `search_and_read` already use that helper. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:274`] [VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts:395`]

Primary recommendation: use the official OSS Jina Reader container as the documented self-hosted setup, but implement GSD only as a base-URL adapter plus fallback/visibility logic; do not vendor Jina Reader, install ReaderLM-v2, or require Docker inside this agent container. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md]

## External Research: Jina Reader Options

| Option | What It Provides | Fit For Phase 05 | Evidence |
|--------|------------------|------------------|----------|
| Official OSS Reader container `ghcr.io/jina-ai/reader:oss` | Reader-compatible HTTP service; stateless by default; maps HTTP/1.1 port 8081 or h2c port 8080; example command maps host port 3000 to container port 8081. | Recommended setup path because it best matches current hosted `r.jina.ai` URL-to-markdown semantics with minimal GSD code changes. | [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] |
| Jina Reader source checkout with `npm install` / `npm run dev` | Local development path for Reader itself; Docker is optional only for local MinIO bucket caching; local assets may be required. | Useful for Reader contributors, not the recommended maintainer setup for this fork because it expands host prerequisites and moves page-extraction service maintenance into the user's environment. | [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] |
| ReaderLM-v2 | A model for HTML-to-Markdown or HTML-to-JSON transformation, runnable through Transformers, vLLM, SGLang, or Docker Model Runner. | Not a drop-in replacement for Reader HTTP API because it does not fetch URLs, render JavaScript pages, handle PDF/Office fetch pipelines, or expose `r.jina.ai`-compatible routes by itself. | [CITED: https://huggingface.co/jinaai/ReaderLM-v2] [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md] |
| Direct extraction only | Existing in-repo HTTP fetch plus crude HTML/text/JSON/PDF handling. | Required default when no reader service is configured, but lower quality than Reader for JavaScript-heavy pages, PDFs, Office files, and content cleanup. | [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:102`] [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md] |
| Hosted `https://r.jina.ai` | Hosted Reader API with GET/POST, API key rate-limit behavior, and hosted data boundary. | Keep only as explicit hosted compatibility path because URLs leave local infrastructure. | [CITED: https://jina.ai/en-US/reader/] [VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`] |

Jina Reader's OSS branch is explicitly described as the open-source branch behind hosted `r.jina.ai` and `s.jina.ai`, with MongoDB-backed SaaS storage excluded and stateless or bucket-cached modes available. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] Its architecture uses a Node.js app with headless Chrome, a curl engine, PDF.js, LibreOffice, multiple HTML-to-Markdown profiles, and a default auto engine. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md] These dependencies make a separate container or host-level service the cleanest local deployment boundary for GSD. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md] [ASSUMED]

Hosted Reader currently documents `https://r.jina.ai` as the Reader API endpoint, supports GET/POST, and tracks rate limits per IP or API key. [CITED: https://jina.ai/en-US/reader/] It also exposes headers/options such as return format, selector extraction, cache behavior, proxy routing, cookies, and browser engine controls. [CITED: https://jina.ai/en-US/reader/] Phase 05 should preserve the currently used subset: `Accept: text/plain`, `X-Return-Format: markdown`, `X-No-Cache`, and `X-Target-Selector`. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:50`]

## Recommendation

Use official OSS Jina Reader as a separately hosted service and integrate it with `JINA_BASE_URL`. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] Do not require Docker in repo code or tests; docs should give host/container setup instructions that a separate environment agent can execute outside this ephemeral agent container. [VERIFIED: user special context]

The base URL should be normalized once and used to build Reader-compatible URLs like `${base}/${targetUrl}`, because the official local container example reads `http://localhost:3000/https://example.com`. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] Use `JINA_BASE_URL=http://127.0.0.1:3000` or another host-reachable URL as documentation examples, with no embedded credentials. [VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`]

Recommended precedence for `auto`:

1. Reject invalid/private/internal target URLs with `isBlockedUrl()` before any provider call. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:278`]
2. If `JINA_BASE_URL` is set, call self-hosted Jina. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`]
3. If self-hosted Jina fails, call direct extraction and return structured warning/details. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`]
4. If `JINA_BASE_URL` is unset, call direct extraction. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`]
5. Call hosted Jina or Ollama Cloud fetch only through explicit hosted selection. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`]

Preferred explicit hosted selector: add a small page-extraction provider preference helper with values `auto`, `direct`, `jina-hosted`, and `ollama-cloud`, using call-time env reads and optional test override parameters rather than broad onboarding changes. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts:36`] [ASSUMED] If the planner wants zero new user-facing preference in Phase 05, keep explicit hosted paths as internal helper branches for future Phase 06 UI and add tests around helper overrides only. [ASSUMED]

## Implementation Implications

Create a small helper such as `page-extraction-provider.ts` or a focused section in `tool-fetch-page.ts` that owns env reads, URL construction, source labels, and fallback warnings. [VERIFIED: `docs/fork/UPSTREAM_MERGE_STRATEGY.md`] Keep `fetchOnePage()` as the shared public helper used by `fetch_page` and `search_and_read`. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:274`] [VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts:395`]

Recommended type shape:

```typescript
type PageExtractionProvider = "self-hosted-jina" | "hosted-jina" | "direct" | "ollama-cloud";

interface PageExtractionResolution {
  preference: "auto" | "direct" | "jina-hosted" | "ollama-cloud";
  primary: PageExtractionProvider;
  fallback?: "direct";
  hosted: boolean;
  baseUrl?: string;
  notice?: string;
  setupGuidance?: string;
}
```

This shape mirrors existing search provider resolution details while keeping page extraction independent from search provider choice. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts:65`] [ASSUMED] Add `getJinaBaseUrl()` beside existing env helpers or in the new helper; keep `getJinaApiKey()` hosted-only. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts:46`] [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`]

Update `FetchPageResult.source` and cached source types from `"jina" | "direct"` to stable labels that distinguish self-hosted Jina from hosted Jina and Ollama Cloud fetch. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:265`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:343`] Cache keys may need to include provider identity and base URL so a hosted/direct/self-hosted result for the same URL does not masquerade as another source. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:434`] [ASSUMED]

Do not prepend routine provider notices to extracted content; keep warnings in `details` and `renderResult()`. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] The existing render surface already shows `[direct]` and Jina failure warnings, so planning should extend that pattern rather than changing content formatting. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:568`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:575`]

Update docs/fork rows for hosted Jina and Ollama Cloud fetch after behavior changes because the inventory currently describes hosted Jina as the first fetch path and Ollama as a possible fallback. [VERIFIED: `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`] [VERIFIED: `docs/fork/UPSTREAM_MERGE_STRATEGY.md`]

## Setup Guidance For Host/Container Environment

Recommended quick host setup:

```bash
# Run outside this agent container, in the user's persistent host/container environment.
docker run --rm -p 3000:8081 ghcr.io/jina-ai/reader:oss

# Configure GSD to use the self-hosted Reader service.
export JINA_BASE_URL=http://127.0.0.1:3000

# Smoke test from the same environment where GSD will run.
curl "$JINA_BASE_URL/https://example.com"
```

The image name, port mapping, and stateless default come from the official Reader README. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] Use port 8081 for HTTP/1.1 quick testing, or map 8080 for h2c/production-shape traffic if the host environment supports it. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md]

Optional cached setup should use S3-compatible bucket environment variables only in host/container docs, with secret placeholders such as `<access-key>` and `<secret-key>`. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] Do not commit real keys, realistic tokens, or local secret-bearing URLs. [VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`]

Source checkout fallback:

```bash
git clone https://github.com/jina-ai/reader.git
cd reader
npm install
npm run assets:download
npm run dev
```

The source checkout path is official, but it is a development workflow and may require assets such as GeoLite databases, fonts, and user-agent lists. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md] Prefer the container path for users who only need a local Reader service. [ASSUMED]

This agent container does not have Docker available, and local installs inside it are not persistent. [VERIFIED: `docker --version` returned no command output] [VERIFIED: user special context] Planning should therefore include documentation/setup tasks, not attempts to run Jina Reader from this container. [VERIFIED: user special context]

## Codebase Patterns

Existing provider/env helpers read environment variables at call time so hot-reloaded keys and test env changes work. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts:36`] Follow that pattern for `JINA_BASE_URL`. [ASSUMED]

Existing search provider tests use `withSearchEnv()` and mocked `globalThis.fetch` to assert provider routing without live network calls. [VERIFIED: `src/tests/provider.test.ts`] Existing SearXNG `search_and_read` tests already mock SearXNG, hosted Jina fetches, and captured URLs. [VERIFIED: `src/tests/llm-context-searxng.test.ts`]

Current SSRF protection blocks non-HTTP(S), localhost, selected metadata names, RFC1918 IPv4 ranges, link-local, loopback, and local IPv6-style ranges by hostname string before provider dispatch. [VERIFIED: `src/resources/extensions/search-the-web/url-utils.ts:5`] This is necessary but not complete DNS-rebinding protection because it does not resolve public hostnames to IPs before dispatch. [VERIFIED: `src/resources/extensions/search-the-web/url-utils.ts:24`] [ASSUMED]

Current direct extraction supports JSON passthrough, plain text, PDF detection message, and crude HTML text extraction. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:102`] It does not render JavaScript or parse PDFs into markdown. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:145`] [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md]

## Test Strategy

Add or extend a focused `src/tests/fetch-page-provider.test.ts` test file using the Node built-in test runner and the repo resolver command. [VERIFIED: `package.json`] Recommended command:

```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/fetch-page-provider.test.ts src/tests/llm-context-searxng.test.ts src/tests/provider.test.ts
```

Test matrix:

| Requirement | Test Case | Expected Assertion |
|-------------|-----------|--------------------|
| PAGE-01 | `JINA_BASE_URL=http://127.0.0.1:3000`, no hosted keys, fetch public URL. | First fetch goes to `http://127.0.0.1:3000/https://example.com/...`, source is self-hosted Jina, no hosted URL is called. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |
| PAGE-02 | `JINA_API_KEY` set but `JINA_BASE_URL` unset in auto mode. | Auto uses direct extraction and does not call `https://r.jina.ai`. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |
| PAGE-02 / D-03 | Explicit hosted Jina selection with `JINA_API_KEY`. | Hosted branch calls `https://r.jina.ai/...`, sends Authorization only in hosted branch, and details identify hosted Jina. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:48`] |
| PAGE-03 | No `JINA_BASE_URL`, no explicit hosted provider. | Direct extraction is used first and source is direct. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |
| PAGE-03 / D-08 | `JINA_BASE_URL` configured but self-hosted Reader returns 500 or network error. | Direct fallback runs, details include self-hosted Jina failure warning, no hosted Jina/Ollama call occurs. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |
| PAGE-04 | SearXNG `search_and_read` with `JINA_BASE_URL`. | SearXNG result page fetches use the same self-hosted Jina URL construction as `fetch_page`. [VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts:395`] |
| PAGE-05 | Private/internal target URL to `fetch_page`. | Tool returns SSRF error and captured fetch array is empty. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:423`] |
| PAGE-05 | Private/internal SearXNG result URL. | `search_and_read` skips/rejects before self-hosted Jina, hosted Jina, Ollama Cloud, or direct extraction sees the URL. [VERIFIED: `src/tests/llm-context-searxng.test.ts`] |
| TEST-04 | `OLLAMA_API_KEY` set in auto mode. | Auto does not call `https://ollama.com/api/web_fetch`; explicit Ollama branch is required. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |

Keep tests purely mocked; no live Jina, Docker, hosted Jina, or Ollama Cloud calls should be required. [VERIFIED: `src/tests/llm-context-searxng.test.ts`] [ASSUMED]

## Threat Model Inputs

| Threat | STRIDE | Planning Control |
|--------|--------|------------------|
| SSRF to local/private network through target URL or SearXNG result URL | Information Disclosure / Elevation of Privilege | Keep `isBlockedUrl()` before every provider dispatch and add provider-matrix tests that assert no fetch is attempted for blocked URLs. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:278`] |
| Hosted boundary bypass when `JINA_API_KEY` or `OLLAMA_API_KEY` exists | Information Disclosure | Auto mode must not call hosted Jina or Ollama Cloud; hosted paths require explicit provider selection and render/details messaging. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`] |
| Secret leakage in headers, docs, tests, or warnings | Information Disclosure | Use placeholders only in docs; do not echo Authorization headers or env values in errors/details. [VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`] |
| Self-hosted Reader exposed beyond loopback | Information Disclosure / Tampering | Setup docs should recommend loopback binding or trusted network exposure only, and should warn that Reader can fetch arbitrary public URLs reachable from the service. [ASSUMED] |
| Proxy/cookie/custom headers passed to Reader | Information Disclosure | Phase 05 should not forward cookies, proxy credentials, or arbitrary user headers to Jina; preserve only existing selector/format/cache headers unless explicitly planned. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:50`] |
| DNS rebinding or public hostname resolving to private IP | Information Disclosure | Current hostname-string SSRF guard does not verify resolved IPs; planner should either document this residual risk or plan a scoped DNS/IP resolution hardening task. [VERIFIED: `src/resources/extensions/search-the-web/url-utils.ts:24`] [ASSUMED] |

## Planning Risks And Open Questions

1. **Explicit hosted selection surface**
   - What we know: Hosted Jina and Ollama Cloud fetch must remain explicit compatibility paths. [VERIFIED: `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md`]
   - What's unclear: There is no current page-extraction provider preference command equivalent to search provider preferences. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts`]
   - Recommendation: Plan a small helper-level preference/override now and defer broader onboarding/key-manager UX to Phase 6. [ASSUMED]

2. **SSRF hardening depth**
   - What we know: The current guard blocks many private literals and known hostnames before dispatch. [VERIFIED: `src/resources/extensions/search-the-web/url-utils.ts:5`]
   - What's unclear: Whether Phase 05 should add DNS resolution to block public hostnames resolving to private IPs. [ASSUMED]
   - Recommendation: Include a planner decision: minimum is preserve existing guard and matrix tests; stronger option is add DNS resolution with timeout and platform-safe behavior. [ASSUMED]

3. **Source labels and cache key migration**
   - What we know: Current cache stores only `"jina" | "direct"` and keys by URL plus selector. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:29`] [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts:434`]
   - What's unclear: Whether cached entries from earlier provider choices can confuse source details after env changes in the same process. [ASSUMED]
   - Recommendation: Include provider identity and effective base URL in the cache key or clear provider-specific ambiguity in details. [ASSUMED]

4. **Host setup validation**
   - What we know: Docker is unavailable in this agent container and local installs here will not persist. [VERIFIED: `docker --version` returned no command output] [VERIFIED: user special context]
   - What's unclear: Whether the user's separate environment uses Docker, Podman, compose, or source checkout.
   - Recommendation: Write setup guidance that supports official container first and source checkout fallback, but do not make implementation tests depend on either. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md]

## Authoritative Sources

### Primary
- Jina Reader hosted docs: `https://jina.ai/en-US/reader/` - verified hosted endpoint, GET/POST, API-key rate-limit behavior, selector/format/cache/proxy options, and ReaderLM-v2 hosted option. [CITED: https://jina.ai/en-US/reader/]
- Official Jina Reader README: `https://raw.githubusercontent.com/jina-ai/reader/main/README.md` - verified OSS branch status, stateless/bucket-cached modes, GHCR image, Docker port mapping, local development workflow, and assets note. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/README.md]
- Official Jina Reader architecture: `https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md` - verified Node app, headless Chrome, curl engine, PDF.js, LibreOffice, auto engine, and storage stages. [CITED: https://raw.githubusercontent.com/jina-ai/reader/main/architecture.md]
- ReaderLM-v2 model page: `https://huggingface.co/jinaai/ReaderLM-v2` - verified model deployment modes and model scope. [CITED: https://huggingface.co/jinaai/ReaderLM-v2]

### Codebase
- `src/resources/extensions/search-the-web/tool-fetch-page.ts` - current hosted Jina, direct fallback, Ollama Cloud fetch, cache, details, and shared `fetchOnePage()` behavior. [VERIFIED: codebase grep/read]
- `src/resources/extensions/search-the-web/tool-llm-context.ts` - SearXNG `search_and_read` sharing through `fetchOnePage()`. [VERIFIED: codebase grep/read]
- `src/resources/extensions/search-the-web/provider.ts` - call-time env helper and provider-resolution pattern. [VERIFIED: codebase grep/read]
- `src/resources/extensions/search-the-web/url-utils.ts` - existing SSRF/private URL guard. [VERIFIED: codebase grep/read]
- `src/tests/llm-context-searxng.test.ts` and `src/tests/provider.test.ts` - mocked fetch/env test patterns. [VERIFIED: codebase grep/read]

### Project Policy
- `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md` - locked decisions D-01 through D-16. [VERIFIED: codebase read]
- `.planning/REQUIREMENTS.md` - PAGE-01 through PAGE-05 and TEST-04. [VERIFIED: codebase read]
- `.planning/ROADMAP.md` - Phase 05 goal and success criteria. [VERIFIED: codebase read]
- `docs/fork/LOCAL_FIRST_POLICY.md` - local-first provider and security policy. [VERIFIED: codebase read]
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - hosted Jina and Ollama Cloud rows requiring update. [VERIFIED: codebase read]
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - small adapter and test-backed fork-delta guidance. [VERIFIED: codebase read]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Jina Reader's heavy runtime dependencies make a separate container or host-level service the cleanest deployment boundary for GSD. | External Research | Planner might over-prefer container setup where source checkout is better for the user's host. |
| A2 | Add a helper-level page extraction preference/override for explicit hosted paths. | Recommendation / Implementation Implications | Planner may need a different explicit-hosted selection surface to align with future Phase 6 UX. |
| A3 | Provider identity and base URL should be included in cache keys. | Implementation Implications / Open Questions | Cached content may remain correct but source labels could be stale if this is not needed. |
| A4 | Current SSRF guard does not cover DNS rebinding because it does not resolve hostnames. | Codebase Patterns / Threat Model | Planner may add unnecessary hardening if this threat is out of phase scope. |
| A5 | Loopback/trusted-network setup guidance is sufficient for local Reader exposure. | Threat Model | User's host deployment may require stronger auth or network controls. |

