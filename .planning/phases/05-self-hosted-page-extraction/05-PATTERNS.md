# Phase 05: Self-Hosted Page Extraction - Pattern Map

**Mapped:** 2026-05-18
**Files analyzed:** 12
**Analogs found:** 12 / 12

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/resources/extensions/search-the-web/page-extraction-provider.ts` | service | request-response | `src/resources/extensions/search-the-web/provider.ts` | role-match |
| `src/resources/extensions/search-the-web/tool-fetch-page.ts` | controller/service | request-response | `src/resources/extensions/search-the-web/tool-fetch-page.ts` | exact |
| `src/resources/extensions/search-the-web/tool-llm-context.ts` | controller/service | request-response | `src/resources/extensions/search-the-web/tool-llm-context.ts` | exact |
| `src/resources/extensions/search-the-web/provider.ts` | utility/config | request-response | `src/resources/extensions/search-the-web/provider.ts` | exact |
| `src/tests/search-env-test-helpers.ts` | test utility | transform | `src/tests/search-env-test-helpers.ts` | exact |
| `src/tests/fetch-page-provider.test.ts` | test | request-response | `src/tests/llm-context-searxng.test.ts` | role-match |
| `src/tests/llm-context-searxng.test.ts` | test | request-response | `src/tests/llm-context-searxng.test.ts` | exact |
| `src/tests/provider.test.ts` | test | request-response | `src/tests/provider.test.ts` | exact |
| `src/resources/extensions/gsd/commands-config.ts` | config | CRUD | `src/resources/extensions/gsd/commands-config.ts` | exact |
| `src/resources/extensions/gsd/key-manager.ts` | config | CRUD | `src/resources/extensions/gsd/key-manager.ts` | exact |
| `docker/.env.example`, `docker/docker-compose.yml` | config/docs | file-I/O | same files | exact |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | docs/config | transform | same docs rows | exact |

## Pattern Assignments

### `src/resources/extensions/search-the-web/page-extraction-provider.ts` (service, request-response)

**Analog:** `src/resources/extensions/search-the-web/provider.ts`

**Imports/runtime path pattern** (lines 12-21):
```typescript
import { AuthStorage } from '@gsd/pi-coding-agent'
import { homedir } from 'os'
import { join } from 'path'
import { resolveSearchProviderFromPreferences } from '../gsd/preferences.js'

const gsdHome = process.env.GSD_HOME || join(homedir(), '.gsd')
const authFilePath = join(gsdHome, 'agent', 'auth.json')
```

**Call-time env helper pattern** (lines 36-63):
```typescript
export function getTavilyApiKey(): string {
  return process.env.TAVILY_API_KEY || ''
}

export function getSearxngBaseUrl(): string {
  return process.env.SEARXNG_BASE_URL?.trim() || ''
}

export function getOllamaApiKey(): string {
  return process.env.OLLAMA_API_KEY || ''
}
```

Planner should copy this call-time pattern for `getJinaBaseUrl()` and keep `getJinaApiKey()` hosted-only. Do not read env at module load. Suggested provider values from research: `auto`, `direct`, `jina-hosted`, `ollama-cloud`; source labels: `self-hosted-jina`, `hosted-jina`, `direct`, `ollama-cloud`.

**Resolution details pattern** (lines 23-31, 116-135):
```typescript
export type SearchProvider = 'tavily' | 'brave' | 'ollama' | 'searxng'
export type SearchProviderPreference = SearchProvider | 'auto'

export interface SearchProviderResolution {
  preference: SearchProviderPreference
  provider: SearchProvider | null
  notice?: string
  setupGuidance?: string
}

export function resolveSearchProviderDetails(overridePreference?: string): SearchProviderResolution {
  const tavilyKey = getTavilyApiKey()
  const braveKey = getBraveApiKey()
  const ollamaKey = getOllamaApiKey()
  const searxngBaseUrl = getSearxngBaseUrl()

  const pref = resolveEffectivePreference(overridePreference)

  if (pref === 'auto') {
    if (hasSearxng) return { preference: pref, provider: 'searxng' }
    if (hasTavily) return { preference: pref, provider: 'tavily' }
    if (hasBrave) return { preference: pref, provider: 'brave' }
    if (hasOllama) return { preference: pref, provider: 'ollama' }
    return { preference: pref, provider: null }
  }
```

For page extraction, adapt `auto` to: self-hosted Jina when `JINA_BASE_URL` is set, otherwise direct. Hosted Jina and Ollama Cloud must require explicit preference/override and must not be reached because `JINA_API_KEY` or `OLLAMA_API_KEY` exists.

### `src/resources/extensions/search-the-web/tool-fetch-page.ts` (controller/service, request-response)

**Analog:** `src/resources/extensions/search-the-web/tool-fetch-page.ts`

**Imports pattern** (lines 11-20):
```typescript
import type { ExtensionAPI } from "@gsd/pi-coding-agent";
import { truncateHead, DEFAULT_MAX_BYTES, DEFAULT_MAX_LINES } from "@gsd/pi-coding-agent";
import { Text } from "@gsd/pi-tui";
import { Type } from "@sinclair/typebox";

import { LRUTTLCache } from "./cache.js";
import { fetchSimple, HttpError } from "./http.js";
import { extractDomain, isBlockedUrl } from "./url-utils.js";
import { formatPageContent, type FormatPageOptions } from "./format.js";
import { getOllamaApiKey } from "./provider.js";
```

**Hosted Jina request pattern to split into hosted/self-hosted helpers** (lines 44-72):
```typescript
async function fetchViaJina(
  url: string,
  options: { signal?: AbortSignal; selector?: string } = {}
): Promise<{ content: string; title?: string }> {
  const jinaUrl = `https://r.jina.ai/${url}`;

  const headers: Record<string, string> = {
    "Accept": "text/plain",
    "X-Return-Format": "markdown",
    "X-No-Cache": "false",
  };

  const jinaKey = process.env.JINA_API_KEY;
  if (jinaKey) {
    headers["Authorization"] = `Bearer ${jinaKey}`;
  }

  if (options.selector) {
    headers["X-Target-Selector"] = options.selector;
  }

  const response = await fetchSimple(jinaUrl, {
    method: "GET",
    headers,
    signal: options.signal,
    timeoutMs: 20_000,
  });
```

Preserve headers and title cleanup, but construct self-hosted URLs from normalized `JINA_BASE_URL` as `${base}/${targetUrl}`. Only attach `Authorization` for explicit hosted Jina, never for self-hosted routing.

**Direct extraction fallback pattern** (lines 102-145):
```typescript
async function fetchDirectFallback(
  url: string,
  signal?: AbortSignal
): Promise<{ content: string; title?: string; contentType?: string }> {
  const response = await fetchSimple(url, {
    method: "GET",
    headers: {
      "Accept": "text/html,application/xhtml+xml,application/json,text/plain",
      "User-Agent": "Mozilla/5.0 (compatible; pi-coding-agent/1.0)",
    },
    signal,
    timeoutMs: 15_000,
  });

  const contentType = response.headers.get("content-type") || "";
```

Use this as the default `auto` path when `JINA_BASE_URL` is unset and as the direct fallback when configured self-hosted Jina fails.

**SSRF guard before provider dispatch** (lines 274-280 and 423-428):
```typescript
export async function fetchOnePage(
  url: string,
  options: { signal?: AbortSignal; selector?: string }
): Promise<FetchPageResult> {
  if (isBlockedUrl(url)) {
    throw new Error("Blocked URL: requests to private/internal addresses are not allowed.");
  }
```

```typescript
if (isBlockedUrl(url)) {
  return {
    content: [{ type: "text", text: `Blocked URL: requests to private/internal addresses are not allowed.` }],
    isError: true,
    details: { error: "SSRF blocked", url } satisfies Partial<FetchPageDetails>,
  };
}
```

Keep this before self-hosted Jina, hosted Jina, Ollama Cloud, and direct extraction. Provider matrix tests should assert blocked URLs produce no fetch calls.

**Current fallback block to replace** (lines 288-327):
```typescript
try {
  const result = await fetchViaJina(url, options);
  pageContent = result.content;
  pageTitle = result.title;
} catch (err) {
  jinaError = err instanceof HttpError
    ? `Jina HTTP ${err.statusCode}`
    : (err as Error).message ?? String(err);

  const ollamaKey = getOllamaApiKey();
  if (ollamaKey) {
    try {
      const ollamaResult = await fetchViaOllama(url, options.signal);
      if (ollamaResult.content && ollamaResult.content.length >= 50) {
        pageContent = ollamaResult.content;
        pageTitle = ollamaResult.title;
        source = "direct";
        return {
```

Replace with resolution-driven dispatch. In `auto`, do not check `OLLAMA_API_KEY`; configured self-hosted Jina failure falls back directly to `fetchDirectFallback()` with a structured warning.

**Details/render source visibility pattern** (lines 343-357, 520-534, 558-580):
```typescript
interface FetchPageDetails {
  url: string;
  title?: string;
  charCount: number;
  originalChars?: number;
  truncated: boolean;
  cached: boolean;
  source?: "jina" | "direct";
  jinaError?: string;
  contentType?: string;
  hasMore?: boolean;
  nextOffset?: number;
  offset?: number;
  selector?: string;
  error?: string;
}
```

```typescript
const details: FetchPageDetails = {
  url,
  title: result.title,
  charCount: trunc.content.length,
  originalChars: result.originalChars,
  truncated: trunc.truncated,
  cached: false,
  source: result.source,
  jinaError: result.jinaError,
  contentType: result.contentType,
  hasMore: trunc.hasMore,
  nextOffset: trunc.nextOffset,
  offset: offset || undefined,
  selector: params.selector,
};
```

```typescript
const sourceTag = details?.source === "direct" ? theme.fg("dim", " [direct]") : "";
const jinaTag = details?.jinaError
  ? theme.fg("warning", ` [jina failed: ${details.jinaError}]`)
  : "";
```

Extend this rather than prepending notices into page content. Add stable `source` values and a warning/detail for self-hosted Jina fallback.

### `src/resources/extensions/search-the-web/tool-llm-context.ts` (controller/service, request-response)

**Analog:** `src/resources/extensions/search-the-web/tool-llm-context.ts`

**Shared extraction import** (lines 43-49):
```typescript
import {
  buildSearxngSearchUrl,
  getSearxngPublishedDate,
  type SearxngResult,
  type SearxngSearchResponse,
} from "./searxng.js";
import { fetchOnePage } from "./tool-fetch-page.js";
```

**Shared `fetchOnePage()` composition pattern** (lines 366-413):
```typescript
async function executeSearxngLLMContext(
  params: { query: string; maxTokens: number; maxUrls: number; count: number; threshold: string },
  signal?: AbortSignal,
): Promise<{ cached: CachedLLMContext; latencyMs: number; rateLimit?: RateLimitInfo }> {
  const scoreThreshold = THRESHOLD_TO_SCORE[params.threshold] ?? 0.5;
  const url = buildSearxngSearchUrl(getSearxngBaseUrl(), { query: params.query });

  const timed = await fetchWithRetryTimed(url.toString(), {
    method: "GET",
    headers: { "Accept": "application/json" },
    signal,
  }, 2);

  const fetched = await Promise.all(
    ranked.map(async (result): Promise<TavilyResult | null> => {
      try {
        const page = await fetchOnePage(result.url, { signal });
        if (!page.content || page.content.length < 50) {
          return null;
        }
```

Planner should keep SearXNG-backed `search_and_read` on this path. If provider preference options are added to `fetchOnePage()`, thread them through without duplicating page extraction selection in `tool-llm-context.ts`.

### `src/resources/extensions/search-the-web/provider.ts` (utility/config, request-response)

**Analog:** `src/resources/extensions/search-the-web/provider.ts`

**Use for provider resolution details and call-time env helpers only.** If planner chooses not to create `page-extraction-provider.ts`, add page extraction types/helpers here in a clearly separate section and avoid coupling search provider selection to page extraction selection.

**Explicit hosted fallback notice style** (lines 138-185):
```typescript
if (pref === 'tavily') {
  if (hasTavily) return { preference: pref, provider: 'tavily' }
  if (hasSearxng) {
    return {
      preference: pref,
      provider: 'searxng',
      notice: 'Selected Tavily is unavailable because TAVILY_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
    }
  }
```

For page extraction, invert fallback rules per context: missing explicit hosted Jina should return setup guidance or direct only if explicitly planned; it must not silently choose hosted because a key exists in `auto`.

### `src/tests/search-env-test-helpers.ts` (test utility, transform)

**Analog:** `src/tests/search-env-test-helpers.ts`

**Env isolation pattern** (lines 1-25, 29-50):
```typescript
export const SEARCH_ENV_KEYS = [
  "TAVILY_API_KEY",
  "BRAVE_API_KEY",
  "OLLAMA_API_KEY",
  "SEARXNG_BASE_URL",
] as const

export type SearchEnvKey = typeof SEARCH_ENV_KEYS[number]
export type SearchEnvVars = Partial<Record<SearchEnvKey, string | undefined>>

export function withSearchEnv<T>(
  vars: SearchEnvVars,
  fn: () => T | Promise<T>,
): T | Promise<T> {
  const originals: SearchEnvVars = {}

  for (const key of SEARCH_ENV_KEYS) {
    originals[key] = process.env[key]
    delete process.env[key]
  }
```

Add `JINA_BASE_URL` and `JINA_API_KEY` to this helper, or create a parallel page extraction env helper if keeping search tests untouched is cleaner. Tests should not rely on ambient local env.

### `src/tests/fetch-page-provider.test.ts` (test, request-response)

**Analog:** `src/tests/llm-context-searxng.test.ts`

**Registered-tool mock pattern** (lines 10-23):
```typescript
function createMockPI() {
  const toolsByName = new Map<string, any>();

  return {
    registerTool(tool: any) {
      if (typeof tool?.name === "string") {
        toolsByName.set(tool.name, tool);
      }
    },
    getRegisteredTool(name = "search_and_read") {
      return toolsByName.get(name);
    },
    writeTempFile: async (_content: string, _opts?: unknown) => "/tmp/llm-context-out.txt",
  };
}
```

Use the same shape with default `getRegisteredTool("fetch_page")`, then call `registerFetchPageTool(pi as any)`.

**Mocked fetch capture pattern** (lines 26-41):
```typescript
function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init?: RequestInit }> = [];

  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    captured.push({ url, init });
    return handler(url, init);
  };

  return {
    captured,
    restore() {
      globalThis.fetch = originalFetch;
    },
  };
}
```

Test matrix to implement from research: self-hosted Jina first when `JINA_BASE_URL` is set; auto direct when unset even if `JINA_API_KEY` or `OLLAMA_API_KEY` exists; explicit hosted Jina only calls `https://r.jina.ai`; self-hosted failure falls back direct and never hosted; blocked URL produces empty captured fetches.

**Explicit hosted/no-hosted assertion style** (lines 363-462):
```typescript
if (url.includes("api.tavily.com") || url.includes("api.search.brave.com") || url.includes("ollama.com")) {
  assert.fail(`hosted provider should not be fetched in auto mode with SearXNG configured: ${url}`);
}

assert.equal(result.isError, undefined);
assert.equal(result.details.provider, "searxng");
assert.equal(result.details.providerPreference, "auto");

const fetchedUrls = captured.map((entry) => entry.url);
assert.equal(fetchedUrls.some((url) => url.includes("ollama.com")), false);
```

Copy this negative-assertion approach for hosted Jina and Ollama Cloud in page extraction auto tests.

### `src/tests/llm-context-searxng.test.ts` (test, request-response)

**Analog:** `src/tests/llm-context-searxng.test.ts`

**Current SearXNG plus page-reader assertion** (lines 91-199):
```typescript
test("search_and_read uses SearXNG search results and fetches only the top maxUrls pages via the shared page reader", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: undefined,
      TAVILY_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
      SEARXNG_BASE_URL: "http://localhost:8086",
    },
    async () => withJinaEnv(undefined, async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url.startsWith("http://localhost:8086/search")) {
          return new Response(JSON.stringify({
```

```typescript
const jinaFetches = captured
  .filter((entry) => entry.url.startsWith("https://r.jina.ai/"))
  .map((entry) => entry.url);
assert.deepEqual(jinaFetches, [
  "https://r.jina.ai/https://example.com/handbook",
  "https://r.jina.ai/https://example.com/getting-started",
]);
```

Update this to assert the same shared extraction behavior uses `JINA_BASE_URL` when configured, e.g. `http://127.0.0.1:3000/https://example.com/handbook`, and no `https://r.jina.ai/` or `ollama.com/api/web_fetch` URL is captured in auto mode.

**Private URL test pattern** (lines 202-319):
```typescript
test("search_and_read skips private and internal SearXNG result URLs before extraction", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: undefined,
      TAVILY_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
      SEARXNG_BASE_URL: "http://localhost:8086",
    },
    async () => withJinaEnv(undefined, async () => {
      const { captured, restore } = mockFetch((url) => {
        if (
          url.includes("r.jina.ai/http://localhost") ||
          url.includes("r.jina.ai/http://10.0.0.5") ||
          url.startsWith("http://localhost/admin") ||
          url.startsWith("http://10.0.0.5/admin")
        ) {
          assert.fail(`blocked SearXNG result URL should not be extracted: ${url}`);
        }
```

Extend blocked-url assertions to include self-hosted Jina base URL construction, direct URL fetches, hosted Jina, and Ollama Cloud fetch.

### `src/tests/provider.test.ts` (test, request-response)

**Analog:** `src/tests/provider.test.ts`

**Provider resolution matrix style** (lines 104-125, 181-200, 228-247):
```typescript
test('explicit hosted providers win when credentialed and SearXNG is configured', async () => {
  const { resolveSearchProvider, resolveSearchProviderDetails } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withSearchEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: 'http://localhost:8086',
    },
    () => {
      for (const provider of ['tavily', 'brave', 'ollama'] as const) {
        assert.equal(resolveSearchProvider(provider), provider)
        assert.deepEqual(resolveSearchProviderDetails(provider), {
          preference: provider,
          provider,
        })
      }
    },
  )
})
```

```typescript
test('explicit SearXNG without SEARXNG_BASE_URL returns setup guidance and no hosted fallback', async () => {
  const { resolveSearchProvider, resolveSearchProviderDetails } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withSearchEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: undefined,
    },
    () => {
      assert.equal(resolveSearchProvider('searxng'), null)
```

If page extraction resolution helper is exported, mirror this style for `resolvePageExtractionProviderDetails()`: auto + `JINA_BASE_URL`; auto + `JINA_API_KEY` only; auto + `OLLAMA_API_KEY` only; explicit hosted Jina; explicit Ollama Cloud; explicit direct; missing explicit self-hosted guidance.

### `src/resources/extensions/gsd/commands-config.ts` (config, CRUD)

**Analog:** `src/resources/extensions/gsd/commands-config.ts`

**Tool catalog pattern** (lines 12-33):
```typescript
type ToolKeyConfig = {
  readonly id: string;
  readonly env: string;
  readonly label: string;
  readonly hint: string;
  readonly inputLabel?: string;
};

export const TOOL_KEYS: readonly ToolKeyConfig[] = [
  { id: "tavily",   env: "TAVILY_API_KEY",   label: "Tavily Search",     hint: "tavily.com/app/api-keys" },
  { id: "brave",    env: "BRAVE_API_KEY",     label: "Brave Search",      hint: "brave.com/search/api" },
  { id: "searxng",  env: "SEARXNG_BASE_URL",  label: "SearXNG",           hint: "base URL, e.g. http://localhost:8086", inputLabel: "Base URL" },
  { id: "neuledge", env: "NEULEDGE_CONTEXT_BIN", label: "Neuledge Context", hint: "local context CLI path", inputLabel: "CLI path" },
  { id: "context7", env: "CONTEXT7_API_KEY",  label: "Context7 Docs (hosted optional)", hint: "context7.com/dashboard" },
  { id: "jina",     env: "JINA_API_KEY",      label: "Jina Page Extract", hint: "jina.ai/api" },
];
```

Add a base-URL entry using the SearXNG/Neuledge `inputLabel` pattern, e.g. `id: "jina-base-url"`, `env: "JINA_BASE_URL"`, `label: "Jina Reader (self-hosted)"`, `hint: "base URL, e.g. http://127.0.0.1:3000"`, `inputLabel: "Base URL"`. Keep hosted `JINA_API_KEY` labeled as hosted optional; do not present it as required for local routing.

**Storage hydration pattern** (lines 39-53):
```typescript
export function loadToolApiKeys(): void {
  try {
    const authPath = join(process.env.HOME ?? "", ".gsd", "agent", "auth.json");
    if (!existsSync(authPath)) return;

    const auth = AuthStorage.create(authPath);
    for (const tool of TOOL_KEYS) {
      const cred = auth.get(tool.id);
      if (cred && cred.type === "api_key" && cred.key && !process.env[tool.env]) {
        process.env[tool.env] = cred.key;
      }
    }
  } catch {
    // Failed to load tool keys — ignore, they can still be set via env vars
  }
}
```

### `src/resources/extensions/gsd/key-manager.ts` (config, CRUD)

**Analog:** `src/resources/extensions/gsd/key-manager.ts`

**Provider registry pattern** (lines 23-34, 54-63):
```typescript
export type ProviderCategory = "llm" | "tool" | "search" | "remote";

export interface ProviderInfo {
  id: string;
  label: string;
  category: ProviderCategory;
  envVar?: string;
  prefixes?: string[];
  hasOAuth?: boolean;
  dashboardUrl?: string;
  valueLabel?: string;
}
```

```typescript
// Tool Keys
{ id: "neuledge",  label: "Neuledge Context",  category: "tool", envVar: "NEULEDGE_CONTEXT_BIN", valueLabel: "CLI path" },
{ id: "context7",  label: "Context7 Docs (hosted optional)", category: "tool", envVar: "CONTEXT7_API_KEY",  dashboardUrl: "context7.com/dashboard" },
{ id: "jina",      label: "Jina Page Extract",  category: "tool", envVar: "JINA_API_KEY",      dashboardUrl: "jina.ai/api" },

// Search Providers
{ id: "searxng",   label: "SearXNG",            category: "search", envVar: "SEARXNG_BASE_URL", valueLabel: "Base URL" },
```

Add `JINA_BASE_URL` as a `tool` entry with `valueLabel: "Base URL"`. Keep `JINA_API_KEY` as hosted optional. Avoid broad key-manager UX redesign; Phase 6 owns larger onboarding.

**Base URL display pattern** (lines 172-177):
```typescript
const desc =
  creds.length > 1
    ? `${creds.length} keys (round-robin)`
    : provider.valueLabel === "Base URL" && firstCred.type === "api_key"
      ? `Base URL (${(firstCred as ApiKeyCredential).key})`
      : describeCredential(firstCred);
```

### `docker/.env.example` and `docker/docker-compose.yml` (config/docs, file-I/O)

**Analog:** existing Docker env/compose files.

**Env example pattern** (`docker/.env.example` lines 20-30):
```dotenv
# ── Optional: Research & Search Tools ──

# Brave Search API
# BRAVE_API_KEY=...

# Tavily Search API
# TAVILY_API_KEY=tvly-...

# Jina AI (reader/search)
# JINA_API_KEY=...
```

Add commented self-hosted Jina guidance here, using placeholders only:
```dotenv
# Self-hosted Jina Reader base URL (preferred for local-first page extraction)
# JINA_BASE_URL=http://127.0.0.1:3000

# Hosted Jina Reader API key (explicit hosted compatibility only)
# JINA_API_KEY=...
```

**Compose persistent service pattern** (`docker/docker-compose.yml` lines 7-26):
```yaml
services:
  gsd:
    build:
      context: .
      dockerfile: Dockerfile.sandbox
      args:
        GSD_VERSION: latest
    container_name: gsd-sandbox
    ports:
      - "3000:3000"
    volumes:
      - ../:/workspace
      - gsd-state:/home/gsd/.gsd
    env_file:
      - .env
    environment:
      - NODE_ENV=development
```

If compose is updated, add Jina Reader as optional persistent host/container guidance, not as an ad-hoc install in this agent container. Avoid forcing tests or CLI startup to depend on Docker. Use loopback/trusted-network wording and no secrets.

### `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md` (docs/config, transform)

**Analog:** existing fork docs rows.

**Inventory row pattern** (`docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` lines 41-45):
```markdown
| Ollama Cloud web search/fetch | hosted search and page fetch | `OLLAMA_API_KEY` | Search uses `https://ollama.com/api/web_search`; fetch uses `https://ollama.com/api/web_fetch`. Configured SearXNG wins in auto mode when SEARXNG_BASE_URL is set. Tavily, Brave, and Ollama Cloud remain hosted fallbacks when explicitly selected and credentialed. | optional fallback | Search queries and requested URLs leave the local machine for Ollama Cloud. | Hosted API key or quota may apply. | Network calls occur only when the Ollama provider is selected or fallback path is invoked. | Phase 2/5 preserve explicit Ollama selection while local options win when configured. | `src/resources/extensions/search-the-web/provider.ts:53`, `src/resources/extensions/search-the-web/tool-search.ts:319`, `src/resources/extensions/search-the-web/tool-fetch-page.ts:195`, `src/resources/extensions/search-the-web/tool-llm-context.ts:261`, `src/tests/provider.test.ts` | Phases 2 and 5 |
| Hosted Jina Reader | hosted page extraction | `JINA_API_KEY` optional | `fetch_page` builds `https://r.jina.ai/${url}` and adds Authorization when a key exists. | replace-now | Target URLs and page fetch requests leave the local machine for hosted Jina. | Hosted rate limits or paid API key may apply. | Network call only during page extraction. | Phase 5 should add self-hosted reader selection and keep hosted Jina opt-in. | `src/resources/extensions/search-the-web/tool-fetch-page.ts:44`, `src/resources/extensions/search-the-web/tool-fetch-page.ts:48`, `src/resources/extensions/search-the-web/tool-fetch-page.ts:56`, `src/resources/extensions/gsd/key-manager.ts:56` | Phase 5 |
```

Update both rows after behavior changes. Add a self-hosted Jina Reader row if the inventory needs a local replacement row; classify it as local/self-hosted network boundary with `JINA_BASE_URL`, not hosted.

**Merge strategy row pattern** (`docs/fork/UPSTREAM_MERGE_STRATEGY.md` lines 41-47):
```markdown
| Self-hosted page extraction | `src/resources/extensions/search-the-web/tool-fetch-page.ts`, shared extraction provider helpers, `search_and_read` integration | Upstream may change hosted Jina, Ollama Cloud fetch, direct extraction, or SSRF/private URL checks. | Put provider selection behind a small extraction adapter and keep private/internal URL blocking before provider dispatch. | Tests for self-hosted reader base URL, hosted Jina opt-in behavior, direct/local fallback, and private URL blocking. | Phase 5 | Update hosted Jina and Ollama Cloud rows in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` when selection rules change. |
```

Update file lists and required test names to match the actual Phase 5 files, especially if `page-extraction-provider.ts` and `src/tests/fetch-page-provider.test.ts` are created.

## Shared Patterns

### Local-First Provider Resolution
**Source:** `src/resources/extensions/search-the-web/provider.ts` lines 116-190  
**Apply to:** `page-extraction-provider.ts`, `tool-fetch-page.ts`, provider tests

Use call-time env reads, explicit preference branches, `notice`, and `setupGuidance`. For page extraction, `auto` is strictly self-hosted Jina when `JINA_BASE_URL` is set, otherwise direct local extraction. Hosted Jina and Ollama Cloud are explicit compatibility paths only.

### SSRF Guard
**Source:** `src/resources/extensions/search-the-web/url-utils.ts` lines 5-37 and `tool-fetch-page.ts` lines 274-280, 423-428  
**Apply to:** all page extraction dispatch from `fetch_page` and `search_and_read`

```typescript
export function isBlockedUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return true;
    const hostname = parsed.hostname.toLowerCase();
    if (BLOCKED_HOSTNAMES.has(hostname)) return true;
    for (const pattern of PRIVATE_IP_PATTERNS) {
      if (pattern.test(hostname)) return true;
    }
    return false;
  } catch {
    return true;
  }
}
```

Tests must prove blocked URLs do not hit self-hosted Jina, hosted Jina, Ollama Cloud, or direct extraction.

### Registered Tool Tests With Mocked Fetch
**Source:** `src/tests/llm-context-searxng.test.ts` lines 10-41 and 91-199  
**Apply to:** `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`

Register the tool against a minimal PI object, mock `globalThis.fetch`, capture all URLs, and assert both positive routes and negative "hosted not called" conditions. No live Jina, Docker, hosted Jina, or Ollama calls.

### Config Catalog Entries
**Source:** `src/resources/extensions/gsd/commands-config.ts` lines 25-33 and `src/resources/extensions/gsd/key-manager.ts` lines 54-63  
**Apply to:** base URL/key catalog updates

Use separate IDs/env vars for self-hosted base URL and hosted API key. Match existing `valueLabel: "Base URL"` and `inputLabel: "Base URL"` conventions.

### Host/Container Setup Guidance
**Source:** `docker/.env.example` lines 20-30 and `docker/docker-compose.yml` lines 7-26  
**Apply to:** Docker docs/config and fork docs

Document `JINA_BASE_URL=http://127.0.0.1:3000` as a host/container setup target. Do not install or run Jina inside this agent container as part of implementation or tests. Keep examples placeholders-only and avoid credentials.

## No Analog Found

All likely target files have close analogs. The only new surface, `page-extraction-provider.ts`, should copy the provider-resolution structure from `provider.ts`.

## Metadata

**Analog search scope:** `src/resources/extensions/search-the-web`, `src/tests`, `src/resources/extensions/gsd`, `docs/fork`, `docker`  
**Files scanned:** 18 direct reads/greps plus phase context and prior pattern maps  
**Pattern extraction date:** 2026-05-18

