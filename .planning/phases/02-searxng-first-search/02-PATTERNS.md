# Phase 02: SearXNG-First Search - Pattern Map

**Mapped:** 2026-05-13
**Files analyzed:** 10 new/modified files
**Analogs found:** 10 / 10

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/resources/extensions/search-the-web/provider.ts` | service/config | file-I/O + transform | `src/resources/extensions/search-the-web/provider.ts` | exact |
| `src/resources/extensions/search-the-web/command-search-provider.ts` | controller | event-driven request-response | `src/resources/extensions/search-the-web/command-search-provider.ts` | exact |
| `src/resources/extensions/search-the-web/tool-search.ts` | service | request-response + external HTTP | `src/resources/extensions/search-the-web/tool-search.ts` | exact |
| `src/resources/extensions/search-the-web/searxng.ts` | utility/provider | transform | `src/resources/extensions/search-the-web/searxng.ts` | exact |
| `src/tests/provider.test.ts` | test | transform + file-I/O | `src/tests/provider.test.ts` | exact |
| `src/tests/search-provider-command.test.ts` | test | event-driven request-response | `src/tests/search-provider-command.test.ts` | exact |
| `src/tests/search-searxng.test.ts` | test | request-response + mocked HTTP | `src/tests/search-searxng.test.ts` | exact |
| `src/tests/search-tavily.test.ts` | test | request-response + mocked HTTP | `src/tests/search-tavily.test.ts` | exact |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | config/documentation | batch | `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | exact |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | config/documentation | batch | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | exact |

## Pattern Assignments

### `src/resources/extensions/search-the-web/provider.ts` (service/config, file-I/O + transform)

**Analog:** `src/resources/extensions/search-the-web/provider.ts`

**Imports pattern** (lines 12-16):
```typescript
import { AuthStorage } from '@gsd/pi-coding-agent'
import { homedir } from 'os'
import { join } from 'path'
import { resolveSearchProviderFromPreferences } from '../gsd/preferences.js'
```

**Provider type and validation pattern** (lines 23-27):
```typescript
export type SearchProvider = 'tavily' | 'brave' | 'ollama' | 'searxng'
export type SearchProviderPreference = SearchProvider | 'auto'

const VALID_PREFERENCES = new Set<string>(['tavily', 'brave', 'ollama', 'searxng', 'auto'])
const PREFERENCE_KEY = 'search_provider'
```

**Env reads stay call-time, not module-load credential reads** (lines 29-41, 53-55):
```typescript
export function getTavilyApiKey(): string {
  return process.env.TAVILY_API_KEY || ''
}

export function getBraveApiKey(): string {
  return process.env.BRAVE_API_KEY || ''
}

export function getSearxngBaseUrl(): string {
  return process.env.SEARXNG_BASE_URL?.trim() || ''
}

export function getOllamaApiKey(): string {
  return process.env.OLLAMA_API_KEY || ''
}
```

**Preference storage pattern** (lines 64-83):
```typescript
export function getSearchProviderPreference(authPath?: string): SearchProviderPreference {
  const auth = AuthStorage.create(authPath ?? authFilePath)
  const cred = auth.get(PREFERENCE_KEY)
  if (cred?.type === 'api_key' && typeof cred.key === 'string' && VALID_PREFERENCES.has(cred.key)) {
    return cred.key as SearchProviderPreference
  }
  return 'auto'
}

export function setSearchProviderPreference(pref: SearchProviderPreference, authPath?: string): void {
  const auth = AuthStorage.create(authPath ?? authFilePath)
  auth.remove(PREFERENCE_KEY)
  auth.set(PREFERENCE_KEY, { type: 'api_key', key: pref })
}
```

**Resolution boundary to edit** (lines 99-123, 126-165):
```typescript
export function resolveSearchProvider(overridePreference?: string): SearchProvider | null {
  const tavilyKey = getTavilyApiKey()
  const braveKey = getBraveApiKey()
  const ollamaKey = getOllamaApiKey()
  const searxngBaseUrl = getSearxngBaseUrl()

  const hasTavily = tavilyKey.length > 0
  const hasBrave = braveKey.length > 0
  const hasOllama = ollamaKey.length > 0
  const hasSearxng = searxngBaseUrl.length > 0

  let pref: SearchProviderPreference
  if (overridePreference && VALID_PREFERENCES.has(overridePreference)) {
    pref = overridePreference as SearchProviderPreference
  } else {
    const mdPref = resolveSearchProviderFromPreferences()
    if (mdPref && mdPref !== 'auto' && mdPref !== 'native') {
      pref = mdPref as SearchProviderPreference
    } else if (overridePreference !== undefined && !VALID_PREFERENCES.has(overridePreference)) {
      pref = 'auto'
    } else {
      pref = getSearchProviderPreference()
    }
  }

  if (pref === 'auto') {
    if (hasTavily) return 'tavily'
    if (hasBrave) return 'brave'
    if (hasOllama) return 'ollama'
    if (hasSearxng) return 'searxng'
    return null
  }
  // explicit provider branches continue below
}
```

**Planner note:** Change branch ordering and explicit fallback semantics inside this function. Preserve `preferences.md` priority, call-time env reads, and the exported function surface unless a plan explicitly updates tests.

---

### `src/resources/extensions/search-the-web/command-search-provider.ts` (controller, event-driven request-response)

**Analog:** `src/resources/extensions/search-the-web/command-search-provider.ts`

**Imports pattern** (lines 11-22):
```typescript
import type { ExtensionAPI } from '@gsd/pi-coding-agent'
import type { AutocompleteItem } from '@gsd/pi-tui'
import {
  getTavilyApiKey,
  getBraveApiKey,
  getOllamaApiKey,
  getSearxngBaseUrl,
  getSearchProviderPreference,
  setSearchProviderPreference,
  resolveSearchProvider,
  type SearchProviderPreference,
} from './provider.js'
```

**Option/status pattern** (lines 24-40):
```typescript
const VALID_PREFERENCES: SearchProviderPreference[] = ['tavily', 'brave', 'ollama', 'searxng', 'auto']

function providerStatus(provider: 'tavily' | 'brave' | 'ollama' | 'searxng'): string {
  if (provider === 'tavily') return getTavilyApiKey() ? '✓' : '✗'
  if (provider === 'ollama') return getOllamaApiKey() ? '✓' : '✗'
  if (provider === 'searxng') return getSearxngBaseUrl() ? '✓' : '✗'
  return getBraveApiKey() ? '✓' : '✗'
}

function buildSelectOptions(): string[] {
  return [
    `tavily (key: ${providerStatus('tavily')})`,
    `brave (key: ${providerStatus('brave')})`,
    `ollama (key: ${providerStatus('ollama')})`,
    `searxng (url: ${providerStatus('searxng')})`,
    `auto`,
  ]
}
```

**Completion pattern** (lines 51-70):
```typescript
export function registerSearchProviderCommand(pi: ExtensionAPI): void {
  pi.registerCommand('search-provider', {
    description: 'Switch search provider (tavily, brave, ollama, searxng, auto)',

    getArgumentCompletions(prefix: string): AutocompleteItem[] | null {
      const trimmed = prefix.trim().toLowerCase()
      return VALID_PREFERENCES
        .filter((p) => p.startsWith(trimmed))
        .map((p) => {
          let description: string
          if (p === 'auto') {
            description = `Auto-select (tavily: ${providerStatus('tavily')}, brave: ${providerStatus('brave')}, ollama: ${providerStatus('ollama')}, searxng: ${providerStatus('searxng')})`
          } else if (p === 'searxng') {
            description = `url: ${providerStatus(p)}`
          } else {
            description = `key: ${providerStatus(p)}`
          }
          return { value: p, label: p, description }
        })
    },
```

**Handler/notification pattern** (lines 72-104):
```typescript
async handler(args, ctx) {
  const trimmed = args.trim().toLowerCase()

  let chosen: SearchProviderPreference

  if (trimmed && (VALID_PREFERENCES as string[]).includes(trimmed)) {
    chosen = trimmed as SearchProviderPreference
  } else {
    const current = getSearchProviderPreference()
    const options = buildSelectOptions()
    const result = await ctx.ui.select(
      `Search provider (current: ${current})`,
      options,
    )

    if (result === undefined) {
      return
    }

    chosen = parseSelectChoice(Array.isArray(result) ? result[0] : result)
  }

  setSearchProviderPreference(chosen)
  const effective = resolveSearchProvider()
  const isAnthropic = ctx.model?.provider === 'anthropic'
  const nativeNote = isAnthropic ? '\nNote: Native Anthropic web search is also active (automatic, no API key needed).' : ''
  ctx.ui.notify(
    `Search provider set to ${chosen}. Effective provider: ${effective ?? 'none (no API keys)'}${nativeNote}`,
    'info',
  )
},
```

**Planner note:** Update text in descriptions, completions, select options, and notify messages. Keep the same command registration shape and avoid moving provider logic out of `provider.ts` unless the fallback-reason text must be shared by tool and command.

---

### `src/resources/extensions/search-the-web/tool-search.ts` (service, request-response + external HTTP)

**Analog:** `src/resources/extensions/search-the-web/tool-search.ts`

**Imports pattern** (lines 13-38):
```typescript
import type { ExtensionAPI } from "@gsd/pi-coding-agent";
import { truncateHead, formatSize, DEFAULT_MAX_BYTES, DEFAULT_MAX_LINES } from "@gsd/pi-coding-agent";
import { Text } from "@gsd/pi-tui";
import { Type } from "@sinclair/typebox";
import { StringEnum } from "@gsd/pi-ai";

import { LRUTTLCache } from "./cache.js";
import { fetchWithRetryTimed, fetchWithRetry, classifyError, type RateLimitInfo } from "./http.js";
import { normalizeQuery, toDedupeKey, detectFreshness } from "./url-utils.js";
import { formatSearchResults, type SearchResultFormatted, type FormatSearchOptions } from "./format.js";
import {
  getTavilyApiKey,
  getOllamaApiKey,
  getBraveApiKey,
  getSearxngBaseUrl,
  braveHeaders,
  resolveSearchProvider,
} from "./provider.js";
```

**Tool schema/validation pattern** (lines 352-390):
```typescript
export function registerSearchTool(pi: ExtensionAPI) {
  pi.registerTool({
    name: "search-the-web",
    label: "Web Search",
    description:
      "Search the web using the configured search provider. Returns top results with titles, URLs, descriptions, " +
      "extra contextual snippets, result ages, and optional AI summary. " +
      "Supports freshness filtering, domain filtering, and auto-detects recency-sensitive queries.",
    promptSnippet: "Search the web for information",
    promptGuidelines: [
      "Use this tool when the user asks about current events, facts, or external knowledge not in the codebase.",
      "Always provide the search query to the user in your response.",
      "Limit to 3-5 results unless more context is needed.",
      "Use freshness='week' or 'month' for queries about recent events, releases, or updates.",
      "Use the fetch_page tool to read the full content of promising URLs from search results.",
    ],
    parameters: Type.Object({
      query: Type.String({ description: "Search query (e.g., 'latest AI news')" }),
      count: Type.Optional(
        Type.Number({ minimum: 1, maximum: 10, default: 5, description: "Number of results to return (default: 5)" })
      ),
```

**No-provider guidance pattern** (lines 400-406):
```typescript
const provider = resolveSearchProvider();
if (!provider) {
  return {
    content: [{ type: "text", text: "Web search unavailable: No search provider is configured. Use secure_env_collect to set TAVILY_API_KEY, BRAVE_API_KEY, OLLAMA_API_KEY, or SEARXNG_BASE_URL." }],
    isError: true,
    details: { errorKind: "auth_error", error: "No search API key set" } satisfies Partial<SearchDetails>,
  };
}
```

**Domain and cache-key pattern** (lines 425-439):
```typescript
let effectiveQuery = params.query;
if ((provider === "brave" || provider === "searxng") && params.domain) {
  if (!effectiveQuery.toLowerCase().includes("site:")) {
    effectiveQuery = `site:${params.domain} ${effectiveQuery}`;
  }
}
// Tavily uses include_domains in request body - no query modification

const cacheKey = normalizeQuery(effectiveQuery) + `|f:${freshness || ""}|s:${wantSummary}|p:${provider}`;
```

**SearXNG execution pattern** (lines 266-295):
```typescript
async function executeSearxngSearch(
  params: { query: string; freshness: string | null; wantSummary: boolean },
  signal?: AbortSignal,
): Promise<{ results: CachedSearchResult; latencyMs: number; rateLimit?: RateLimitInfo }> {
  const url = buildSearxngSearchUrl(getSearxngBaseUrl(), {
    query: params.query,
    timeRange: mapFreshnessToSearxng(params.freshness),
  });

  const timed = await fetchWithRetryTimed(url.toString(), {
    method: "GET",
    headers: { "Accept": "application/json" },
    signal,
  }, 2);

  const data: SearxngSearchResponse = await timed.response.json();
  const normalized = (data.results || []).map(normalizeSearxngResult);
  const deduplicated = deduplicateResults(normalized);
```

**Provider dispatch pattern** (lines 522-538):
```typescript
if (provider === "tavily") {
  const tavilyResult = await executeTavilySearch(
    { query: params.query, freshness, domain: params.domain, wantSummary },
    signal
  );
  searchResult = tavilyResult.results;
  latencyMs = tavilyResult.latencyMs;
  rateLimit = tavilyResult.rateLimit;
} else if (provider === "searxng") {
  const searxngResult = await executeSearxngSearch(
    { query: effectiveQuery, freshness, wantSummary },
    signal,
  );
  searchResult = searxngResult.results;
  latencyMs = searxngResult.latencyMs;
  rateLimit = searxngResult.rateLimit;
}
```

**Error handling pattern** (lines 647-659):
```typescript
} catch (error) {
  const classified = classifyError(error);
  return {
    content: [{ type: "text", text: `Search failed: ${classified.message}` }],
    details: {
      errorKind: classified.kind,
      error: classified.message,
      retryAfterMs: classified.retryAfterMs,
      query: params.query,
      provider,
    } satisfies Partial<SearchDetails>,
    isError: true,
  };
}
```

**Planner note:** Keep shared formatting, cache, truncation, and error classification. Phase 02 should only alter provider-specific messaging/guidance and SearXNG failure semantics, not introduce a new fetch stack.

---

### `src/resources/extensions/search-the-web/searxng.ts` (utility/provider, transform)

**Analog:** `src/resources/extensions/search-the-web/searxng.ts`

**Types/import pattern** (lines 1-25):
```typescript
import type { SearchResultFormatted } from "./format.js";
import { publishedDateToAge } from "./tavily.js";

export interface SearxngResult {
  url: string;
  title?: string;
  content?: string;
  score?: number;
  publishedDate?: string | null;
  published_date?: string | null;
  pubdate?: string | null;
  engine?: string;
  category?: string;
  [key: string]: unknown;
}
```

**URL construction pattern** (lines 34-50):
```typescript
export function normalizeSearxngBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, "");
}

export function buildSearxngSearchUrl(
  baseUrl: string,
  params: { query: string; timeRange?: string | null },
): URL {
  const root = normalizeSearxngBaseUrl(baseUrl);
  const url = new URL("/search", `${root}/`);
  url.searchParams.set("q", params.query);
  url.searchParams.set("format", "json");
  if (params.timeRange) {
    url.searchParams.set("time_range", params.timeRange);
  }
  return url;
}
```

**Freshness mapping pattern** (lines 27-32, 52-55):
```typescript
const BRAVE_TO_SEARXNG_FRESHNESS: Record<string, string> = {
  pd: "day",
  pw: "week",
  pm: "month",
  py: "year",
};

export function mapFreshnessToSearxng(braveFreshness: string | null): string | null {
  if (braveFreshness === null) return null;
  return BRAVE_TO_SEARXNG_FRESHNESS[braveFreshness] ?? null;
}
```

**Result normalization and summary pattern** (lines 57-97):
```typescript
export function normalizeSearxngResult(result: SearxngResult): SearchResultFormatted {
  const publishedDate = getSearxngPublishedDate(result);

  return {
    title: result.title || "(untitled)",
    url: result.url,
    description: result.content || "",
    age: publishedDate ? publishedDateToAge(publishedDate) : undefined,
  };
}

export function getSearxngSummary(response: SearxngSearchResponse): string | undefined {
  const answers = Array.isArray(response.answers)
    ? response.answers
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean)
    : [];

  if (answers.length > 0) {
    return answers.join("\n\n");
  }
```

**Planner note:** Preserve the `/search`, `format=json`, `q`, and `time_range` contract. If malformed URL handling changes, keep it near `buildSearxngSearchUrl()` or the SearXNG dispatch catch path so tests can isolate it.

---

### `src/tests/provider.test.ts` (test, transform + file-I/O)

**Analog:** `src/tests/provider.test.ts`

**Imports and env helper pattern** (lines 10-18, 18-51):
```typescript
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

function withEnv(
  vars: Record<string, string | undefined>,
  fn: () => void | Promise<void>,
): void | Promise<void> {
  const originals: Record<string, string | undefined> = {}
  for (const key of Object.keys(vars)) {
    originals[key] = process.env[key]
    if (vars[key] === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = vars[key]
    }
  }
```

**Temp auth file pattern** (lines 53-58):
```typescript
function makeTmpAuth(data: Record<string, unknown> = {}): { authPath: string; cleanup: () => void } {
  const tmp = mkdtempSync(join(tmpdir(), 'gsd-provider-test-'))
  const authPath = join(tmp, 'auth.json')
  writeFileSync(authPath, JSON.stringify(data))
  return { authPath, cleanup: () => rmSync(tmp, { recursive: true, force: true }) }
}
```

**Provider matrix pattern** (lines 90-108, 130-148):
```typescript
test('resolveSearchProvider returns searxng when only SEARXNG_BASE_URL is set', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: 'http://localhost:8086' }, () => {
    const result = resolveSearchProvider('auto')
    assert.equal(result, 'searxng')
  })
})

test('resolveSearchProvider returns null when neither key is set', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: undefined }, () => {
    const result = resolveSearchProvider('auto')
    assert.equal(result, null)
  })
})
```

**Export surface guard** (lines 295-324):
```typescript
test('provider.ts exports exactly the 8 expected functions', async () => {
  const provider = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )

  const expectedExports = [
    'resolveSearchProvider',
    'getTavilyApiKey',
    'getBraveApiKey',
    'getSearxngBaseUrl',
    'braveHeaders',
    'getOllamaApiKey',
    'getSearchProviderPreference',
    'setSearchProviderPreference',
  ] as const
```

**Planner note:** Extend the existing matrix instead of creating a separate resolver suite. Use placeholder env values only. Update export-surface expectations if and only if the implementation adds a public helper.

---

### `src/tests/search-provider-command.test.ts` (test, event-driven request-response)

**Analog:** `src/tests/search-provider-command.test.ts`

**Command capture pattern** (lines 101-124):
```typescript
interface CapturedCommand {
  name: string
  description?: string
  getArgumentCompletions?: (prefix: string) => any
  handler: (args: string, ctx: any) => Promise<void>
}

async function loadCommand(): Promise<CapturedCommand> {
  const { registerSearchProviderCommand } = await import(
    '../resources/extensions/search-the-web/command-search-provider.ts'
  )

  let captured: CapturedCommand | undefined
  const mockPi = {
    registerCommand(name: string, options: any) {
      captured = { name, ...options }
    },
  }

  registerSearchProviderCommand(mockPi as any)
  assert.ok(captured, 'registerSearchProviderCommand should register a command')
  assert.equal(captured!.name, 'search-provider')
  return captured!
}
```

**Mock UI context pattern** (lines 65-93):
```typescript
interface MockCtx {
  ui: {
    select: (title: string, options: string[]) => Promise<string | undefined>
    notify: (message: string, type?: string) => void
    selectCalls: Array<{ title: string; options: string[] }>
    notifyCalls: Array<{ message: string; type?: string }>
    selectReturn: string | undefined
  }
  cwd: string
}

function makeMockCtx(selectReturn?: string): MockCtx {
  const ctx: MockCtx = {
    ui: {
      selectCalls: [],
      notifyCalls: [],
      selectReturn,
```

**Direct command assertion pattern** (lines 130-152):
```typescript
test('direct arg "tavily" sets preference and notifies', async () => {
  const { setSearchProviderPreference, getSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const cmd = await loadCommand()
  const { authPath, cleanup } = makeTmpAuth()

  try {
    await withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: undefined }, async () => {
      setSearchProviderPreference('auto', authPath)

      const ctx = makeMockCtx()
      await cmd.handler('tavily', ctx)

      assert.equal(ctx.ui.selectCalls.length, 0, 'should not show select UI for direct arg')
      assert.equal(ctx.ui.notifyCalls.length, 1, 'should notify once')
      assert.match(ctx.ui.notifyCalls[0].message, /Search provider set to tavily/, 'notification should confirm provider set')
      assert.match(ctx.ui.notifyCalls[0].message, /Effective provider: tavily/, 'notification should show effective provider')
    })
```

**Completion/select option assertion pattern** (lines 232-248, 310-324):
```typescript
test('no arg shows select UI with 4 providers plus auto, user picks brave', async () => {
  const cmd = await loadCommand()

  await withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: 'BSA-test', SEARXNG_BASE_URL: 'http://localhost:8086' }, async () => {
    const ctx = makeMockCtx('brave (key: ✓)')
    await cmd.handler('', ctx)

    assert.equal(ctx.ui.selectCalls.length, 1, 'should show select UI')
    assert.equal(ctx.ui.selectCalls[0].options.length, 5)
    assert.match(ctx.ui.selectCalls[0].options[0], /tavily \(key: ✓\)/)
    assert.match(ctx.ui.selectCalls[0].options[3], /searxng \(url: ✓\)/)
    assert.equal(ctx.ui.selectCalls[0].options[4], 'auto')
  })
})
```

**Fallback/no-provider notice pattern** (lines 357-385):
```typescript
test('notify message shows effective provider (fallback case)', async () => {
  const cmd = await loadCommand()

  await withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: undefined }, async () => {
    const ctx = makeMockCtx()
    await cmd.handler('brave', ctx)

    assert.equal(ctx.ui.notifyCalls.length, 1)
    assert.match(ctx.ui.notifyCalls[0].message, /Search provider set to brave/)
    assert.match(ctx.ui.notifyCalls[0].message, /Effective provider: tavily/)
  })
})

test('notify message shows "none" when no API keys available', async () => {
  const cmd = await loadCommand()

  await withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: undefined }, async () => {
    const ctx = makeMockCtx()
    await cmd.handler('auto', ctx)
```

**Planner note:** Add local-first wording and hosted fallback label assertions here. Be careful: `setSearchProviderPreference()` uses the module-level auth path unless the implementation is changed.

---

### `src/tests/search-searxng.test.ts` (test, request-response + mocked HTTP)

**Analog:** `src/tests/search-searxng.test.ts`

**Env restore pattern** (lines 6-25):
```typescript
const ORIGINAL_ENV = {
  BRAVE_API_KEY: process.env.BRAVE_API_KEY,
  TAVILY_API_KEY: process.env.TAVILY_API_KEY,
  OLLAMA_API_KEY: process.env.OLLAMA_API_KEY,
  SEARXNG_BASE_URL: process.env.SEARXNG_BASE_URL,
};

function restoreSearchEnv() {
  if (ORIGINAL_ENV.BRAVE_API_KEY === undefined) delete process.env.BRAVE_API_KEY;
  else process.env.BRAVE_API_KEY = ORIGINAL_ENV.BRAVE_API_KEY;
  // same pattern for TAVILY_API_KEY, OLLAMA_API_KEY, SEARXNG_BASE_URL
}
```

**Tool registration and fetch mock pattern** (lines 27-60):
```typescript
function createMockPI() {
  const toolsByName = new Map<string, any>();

  return {
    registerCommand(_name: string, _command: unknown) {},
    registerTool(tool: any) {
      if (typeof tool?.name === "string") {
        toolsByName.set(tool.name, tool);
      }
    },
    getRegisteredTool(name = "search-the-web") {
      return toolsByName.get(name);
    },
    writeTempFile: async (_content: string, _opts?: unknown) => "/tmp/search-out.txt",
  };
}

function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init?: RequestInit }> = [];
```

**SearXNG endpoint contract test pattern** (lines 62-137):
```typescript
test("search-the-web uses SearXNG /search JSON endpoint, maps results, and ignores number_of_results=0", async () => {
  delete process.env.BRAVE_API_KEY;
  delete process.env.TAVILY_API_KEY;
  delete process.env.OLLAMA_API_KEY;
  process.env.SEARXNG_BASE_URL = "http://localhost:8086/";

  const { captured, restore } = mockFetch(() => new Response(JSON.stringify({
    query: "site:example.com typescript release notes",
    number_of_results: 0,
    answers: ["A concise answer from SearXNG."],
    results: [
      {
        url: "https://example.com/releases/typescript-5-9",
        title: "TypeScript 5.9",
        content: "Release notes for TypeScript 5.9.",
        score: 1.0,
        publishedDate: "2025-03-01T10:00:00Z",
      },
```

**Request/result assertions** (lines 121-132):
```typescript
const requestUrl = new URL(captured[0].url);
assert.equal(requestUrl.origin + requestUrl.pathname, "http://localhost:8086/search");
assert.equal(requestUrl.searchParams.get("format"), "json");
assert.equal(requestUrl.searchParams.get("q"), "site:example.com typescript release notes");
assert.equal(requestUrl.searchParams.get("time_range"), "week");

assert.equal(result.details.provider, "searxng");
assert.equal(result.details.count, 2, "duplicate URLs should be deduplicated");
assert.equal(result.details.hasSummary, true, "SearXNG answers should surface as summary text");
```

**Planner note:** Extend this file for freshness variants, infobox summary fallback, malformed base URL, and configured-but-unreachable SearXNG behavior. Keep network calls mocked.

---

### `src/tests/search-tavily.test.ts` (test, request-response + mocked HTTP)

**Analog:** `src/tests/search-tavily.test.ts`

**Imports pattern** (lines 14-20):
```typescript
import test from "node:test";
import assert from "node:assert/strict";

import { resolveSearchProvider } from "../resources/extensions/search-the-web/provider.ts";
import { normalizeQuery } from "../resources/extensions/search-the-web/url-utils.ts";
import { mapFreshnessToTavily } from "../resources/extensions/search-the-web/tavily.ts";
import { normalizeHeaders, parseJsonBody } from "./fetch-test-helpers.ts";
```

**Fixture and mock fetch pattern** (lines 26-80):
```typescript
function makeTavilyResponse(overrides: Record<string, unknown> = {}) {
  return {
    query: "test query",
    answer: null,
    results: [
      {
        title: "First Result",
        url: "https://example.com/first",
        content: "Description of first result.",
        score: 0.95,
        published_date: "2025-12-01T10:00:00Z",
      },
    ],
    response_time: "0.5",
    ...overrides,
  };
}

function mockFetch(responseBody: unknown, status = 200) {
  const captured: {
    url?: string;
    method?: string;
    headers?: Record<string, string>;
    body?: Record<string, unknown>;
  } = {};
```

**Hosted request shape pattern** (lines 86-142):
```typescript
test("executeTavilySearch sends POST to Tavily API and produces CachedSearchResult", async () => {
  const origKey = process.env.TAVILY_API_KEY;
  process.env.TAVILY_API_KEY = "tvly-test-key-12345";

  const { captured, restore } = mockFetch(makeTavilyResponse());

  try {
    const { normalizeTavilyResult } = await import("../resources/extensions/search-the-web/tavily.ts");
    const requestBody: Record<string, unknown> = {
      query: "test query",
      max_results: 10,
      search_depth: "basic",
    };

    const response = await globalThis.fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer tvly-test-key-12345",
      },
```

**Cache/freshness/domain regression pattern** (lines 206-229, 287-344):
```typescript
test("cache keys with same query but different providers are distinct strings", () => {
  const query = "typescript tutorial";
  const freshness = "pw";
  const wantSummary = false;

  const braveKey = normalizeQuery(`site:example.com ${query}`) + `|f:${freshness}|s:${wantSummary}|p:brave`;
  const tavilyKey = normalizeQuery(query) + `|f:${freshness}|s:${wantSummary}|p:tavily`;

  assert.notEqual(braveKey, tavilyKey, "Cache keys for different providers must not collide");
});

test("freshness='week' maps to time_range='week' in Tavily request body", () => {
  const freshnessMap: Record<string, string> = {
    day: "pd", week: "pw", month: "pm", year: "py",
  };
  const tavilyTimeRange = mapFreshnessToTavily(freshnessMap["week"]);
  assert.equal(tavilyTimeRange, "week", "Brave 'pw' should map to Tavily 'week'");
});
```

**Planner note:** Preserve hosted compatibility tests while changing local-first precedence. Current no-key error text in this file is outdated relative to the current tool message and Phase 02 guidance.

---

### `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` (config/documentation, batch)

**Analog:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`

**Inventory rule pattern** (lines 7-20):
```markdown
## Inventory Rules

- Inventory every hosted, paid, API-key, or external-network dependency found during source audit, even when replacement is deferred.
- Use source paths for every row. Do not classify from memory.
- Use env var names and placeholders only. Do not include real or realistic keys, bearer tokens, bot tokens, or webhook URLs.
- State whether data leaves the local machine in `Privacy risk`.
- Keep this document descriptive. Runtime provider behavior changes belong to later phases.
```

**Search provider row pattern** (lines 35-42):
```markdown
| Service | Category | Env/config | Current behavior | Replacement status | Privacy risk | Cost risk | Runtime/startup risk | Merge-risk notes | Sources | Phase |
|---------|----------|------------|------------------|--------------------|--------------|-----------|----------------------|------------------|---------|-------|
| Tavily Search | hosted search | `TAVILY_API_KEY`, search provider preference | `resolveSearchProvider()` currently prefers Tavily in `auto` when its key exists; search calls `https://api.tavily.com/search`. | optional fallback | Search queries and optional domains leave the local machine for Tavily. | Paid or rate-limited API key may be required. | Network call only when search/search_and_read invokes Tavily, not CLI startup. | Phase 2 must preserve explicit Tavily selection while making local search win when configured. | `src/resources/extensions/search-the-web/provider.ts:29`, `src/resources/extensions/search-the-web/provider.ts:127`, `src/resources/extensions/search-the-web/tool-search.ts:236`, `src/resources/extensions/search-the-web/tool-llm-context.ts:219` | Phase 2 |
| Brave Search API | hosted search | `BRAVE_API_KEY`, search provider preference | `resolveSearchProvider()` falls back to Brave before Ollama and SearXNG in `auto`; Brave headers send the subscription token. | optional fallback | Search queries leave the local machine for Brave. | Paid or rate-limited API key may be required. | Network call only when search invokes Brave. | Phase 2 must retain explicit Brave selection but stop treating it as local-first. | `src/resources/extensions/search-the-web/provider.ts:34`, `src/resources/extensions/search-the-web/provider.ts:44`, `src/resources/extensions/search-the-web/provider.ts:128` | Phase 2 |
| SearXNG | self-hosted search | `SEARXNG_BASE_URL` | Existing provider type and command/key surfaces support SearXNG; search builds a request to the configured instance. | local replacement | Search queries leave the local machine only to the configured local or self-hosted SearXNG instance. | No paid hosted cost is implied by GSD. | Network call only when search invokes SearXNG. | Phase 2 should make configured SearXNG the preferred local path without breaking explicit hosted overrides. | `src/resources/extensions/search-the-web/provider.ts:39`, `src/resources/extensions/search-the-web/provider.ts:159`, `src/resources/extensions/search-the-web/tool-search.ts:266`, `src/resources/extensions/gsd/commands-config.ts:28` | Phase 2 |
```

**Follow-up rule pattern** (lines 69-75):
```markdown
## Follow-Up Rules

- Every later phase that changes one of these surfaces must update the affected row or cite why it remains accurate.
- If a new hosted/API-key/external-network dependency is discovered, add a row before implementing against it.
- If a local replacement becomes the default, keep the hosted provider row as `optional fallback` unless the hosted path is removed by an explicit plan.
- Do not mark a hosted provider as local just because it uses an OpenAI-compatible API. Classification depends on where data goes.
- Keep all examples as env var names, placeholders, or source paths only.
```

**Planner note:** Update only the Phase 2 search rows whose behavior/source line evidence changes. Do not paste secrets, realistic keys, or private URLs.

---

### `docs/fork/UPSTREAM_MERGE_STRATEGY.md` (config/documentation, batch)

**Analog:** `docs/fork/UPSTREAM_MERGE_STRATEGY.md`

**Strategy pattern** (lines 11-21):
```markdown
## Strategy

Keep local-first behavior as small, explicit, and test-backed patches:

- Prefer root extension surfaces, provider adapters, settings, and user-facing setup text before editing vendored packages.
- Keep hosted providers as explicit fallbacks unless a later plan intentionally removes a hosted path.
- Update the central inventory in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` whenever a hosted, paid, API-key, external-network, or local-first provider boundary changes.
- Pair every runtime fork delta with focused tests that can be run after upstream merges.
- Stage only phase-owned paths in dirty worktrees.
```

**Checklist pattern** (lines 23-35):
```markdown
## Local-First Change Checklist

| Check | Required Answer |
|-------|-----------------|
| Local-first delta | What behavior differs from upstream, and when does local or self-hosted configuration win? |
| Upstream touchpoint | Which upstream files, tool contracts, settings, docs, or UI surfaces are likely to change during a merge? |
| Isolation rationale | Why is the change additive, configured, or adapter-based instead of a broad rewrite? |
| Vendored package impact | Does the change avoid `packages/pi-*`; if not, why can the root extension/config surface not own it? |
| Tests | Which focused tests prove the fork delta still works after upstream changes? |
| Inventory update | Which row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` or which phase note was updated? |
| Dirty-worktree staging | Which exact paths are owned by the task, and how will unrelated dirty files be left unstaged? |
```

**SearXNG fork-delta row pattern** (lines 41-44):
```markdown
| Delta | Files | Upstream touchpoint | Isolation rationale | Required tests | Owner phase | Notes |
|-------|-------|---------------------|---------------------|----------------|-------------|-------|
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/tool-search.ts`, `src/resources/extensions/search-the-web/searxng.ts` | Upstream search provider resolution, provider preference commands, and search request construction may change. | SearXNG is a self-hosted provider path and should be selected through configuration without removing explicit Tavily, Brave, or Ollama choices. | `src/tests/search-searxng.test.ts`, `src/tests/search-provider-command.test.ts`, provider-resolution tests added by Phase 2. | Phase 2 | Update the cloud inventory row for SearXNG and hosted search fallbacks whenever provider precedence changes. |
```

**Dirty worktree and update-rule pattern** (lines 61-81):
```markdown
## Dirty Worktree Discipline

This repository may contain extensive unrelated local changes during fork work. Future phases must:

- Read `git status --short` before staging.
- Stage explicit phase-owned paths only.
- Never run broad cleanup, blanket restore, or formatting over unrelated files.
- Leave unrelated modified or untracked files untouched.
- Document any commit hook blocker that is caused by unrelated dirty files.

## Per-Phase Update Rule

Every implementation phase that changes a local-first surface must update one of these records before completion:

- The relevant row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` when provider behavior, env/config, privacy risk, cost risk, runtime risk, or hosted/local classification changes.
- The relevant row in this document's `Fork-Delta Inventory` when files, upstream touchpoints, isolation rationale, or required tests change.
- The phase summary when a planned local-first delta is deferred, narrowed, or intentionally left unchanged.
```

**Planner note:** Update the SearXNG-first row only if owned files, touchpoints, rationale, tests, or notes change. Preserve the checklist and dirty-worktree discipline.

## Shared Patterns

### Provider Resolution Boundary

**Source:** `src/resources/extensions/search-the-web/provider.ts:99-168`
**Apply to:** `provider.ts`, `tool-search.ts`, `command-search-provider.ts`, provider tests, command tests

```typescript
export function resolveSearchProvider(overridePreference?: string): SearchProvider | null {
  const tavilyKey = getTavilyApiKey()
  const braveKey = getBraveApiKey()
  const ollamaKey = getOllamaApiKey()
  const searxngBaseUrl = getSearxngBaseUrl()
  // Determine effective preference, then resolve provider.
}
```

All search entrypoints should use this boundary instead of reimplementing env precedence in command/tool files.

### Search HTTP And Error Handling

**Source:** `src/resources/extensions/search-the-web/http.ts:33-63`, `src/resources/extensions/search-the-web/http.ts:228-237`, `src/resources/extensions/search-the-web/tool-search.ts:647-659`
**Apply to:** `tool-search.ts`, SearXNG tests, Tavily tests

```typescript
export function classifyError(err: unknown): { kind: SearchErrorKind; message: string; retryAfterMs?: number } {
  if (err instanceof HttpError) {
    const code = err.statusCode;
    if (code === 401 || code === 403) {
      return { kind: "auth_error", message: `HTTP ${code}: Invalid or missing API key. Check your API key with secure_env_collect.` };
    }
    if (code === 429) {
      return { kind: "rate_limited", message: `Rate limited (HTTP 429). Wait before retrying.` };
    }
  }
  if (err instanceof TypeError) {
    return { kind: "network_error", message: `Network error: ${(err as Error).message}` };
  }
  return { kind: "unknown", message: (err as Error)?.message ?? String(err) };
}

export async function fetchWithRetryTimed(
  url: string,
  options: RequestInit,
  maxRetries: number = 2
): Promise<TimedResponse> {
  const start = performance.now();
  const response = await fetchWithRetry(url, options, maxRetries);
  const latencyMs = Math.round(performance.now() - start);
  const rateLimit = extractRateLimitInfo(response);
  return { response, latencyMs, rateLimit };
}
```

Keep SearXNG network failure handling compatible with this taxonomy. Add SearXNG-specific setup guidance at the tool boundary if needed.

### Shared Result Contract

**Source:** `src/resources/extensions/search-the-web/format.ts:8-15`, `src/resources/extensions/search-the-web/searxng.ts:62-70`, `src/resources/extensions/search-the-web/tavily.ts:47-54`
**Apply to:** SearXNG adapter, Tavily compatibility tests, search tool details

```typescript
export interface SearchResultFormatted {
  title: string;
  url: string;
  description: string;
  age?: string;
  extra_snippets?: string[];
  [key: string]: unknown;
}

export function normalizeSearxngResult(result: SearxngResult): SearchResultFormatted {
  const publishedDate = getSearxngPublishedDate(result);

  return {
    title: result.title || "(untitled)",
    url: result.url,
    description: result.content || "",
    age: publishedDate ? publishedDateToAge(publishedDate) : undefined,
  };
}
```

Do not create a SearXNG-only output shape. Preserve title, URL, description/snippet, age when present, and URL dedupe.

### Test Isolation

**Source:** `src/tests/provider.test.ts:18-58`, `src/tests/search-searxng.test.ts:44-60`
**Apply to:** all Phase 02 focused tests

```typescript
function withEnv(
  vars: Record<string, string | undefined>,
  fn: () => void | Promise<void>,
): void | Promise<void> {
  const originals: Record<string, string | undefined> = {}
  // set env, run fn, restore in finally/Promise.finally
}

function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init?: RequestInit }> = [];

  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    captured.push({ url, init });
    return handler(url, init);
  };
}
```

Focused tests should not use live provider credentials or real network calls.

### Documentation And Merge Discipline

**Source:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md:7-20`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md:61-81`
**Apply to:** both fork docs and phase closeout

```markdown
- Use env var names and placeholders only. Do not include real or realistic keys, bearer tokens, bot tokens, or webhook URLs.
- Stage explicit phase-owned paths only.
- Never run broad cleanup, blanket restore, or formatting over unrelated files.
- Leave unrelated modified or untracked files untouched.
```

The scoped status check showed many already-dirty search and test files. Planner should include explicit staging instructions for only Phase 02 owned paths.

## No Analog Found

All expected files have exact analogs in the current codebase.

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| None | n/a | n/a | Every target file already exists or has an exact current documentation analog. |

## Metadata

**Analog search scope:** `src/resources/extensions/search-the-web`, `src/tests`, `docs/fork`, `.planning/phases/02-searxng-first-search`
**Files scanned:** 98 files by `rg --files` across the search/test/docs/phase scope
**Key supporting analogs:** `src/resources/extensions/search-the-web/http.ts`, `src/resources/extensions/search-the-web/format.ts`, `src/resources/extensions/search-the-web/tavily.ts`
**Project instructions:** `CLAUDE.md` not present; `.claude/skills` and `.agents/skills` not present
**Pattern extraction date:** 2026-05-13
