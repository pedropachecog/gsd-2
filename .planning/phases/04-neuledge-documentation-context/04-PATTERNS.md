# Phase 4: Neuledge Documentation Context - Pattern Map

**Mapped:** 2026-05-18
**Files analyzed:** 14
**Analogs found:** 14 / 14

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/resources/extensions/context7/index.ts` | route | request-response | `src/resources/extensions/context7/index.ts` | exact |
| `src/resources/extensions/context7/backend.ts` | service | request-response | `src/resources/extensions/search-the-web/provider.ts` | exact |
| `src/resources/extensions/context7/context7-backend.ts` | service | request-response | `src/resources/extensions/context7/index.ts` | exact |
| `src/resources/extensions/context7/neuledge-backend.ts` | service | file-I/O | `src/resources/extensions/search-the-web/searxng.ts` | role-match |
| `src/resources/extensions/context7/format.ts` | utility | transform | `src/resources/extensions/context7/index.ts` | exact |
| `src/resources/extensions/context7/command-docs-backend.ts` | controller | request-response | `src/resources/extensions/search-the-web/command-search-provider.ts` | exact |
| `src/resources/extensions/context7/extension-manifest.json` | config | request-response | `src/resources/extensions/context7/extension-manifest.json` | exact |
| `src/resources/extensions/gsd/commands-config.ts` | config | CRUD | `src/resources/extensions/gsd/commands-config.ts` | exact |
| `src/resources/extensions/gsd/key-manager.ts` | config | CRUD | `src/resources/extensions/gsd/key-manager.ts` | exact |
| `src/wizard.ts` | config | CRUD | `src/wizard.ts` | exact |
| `src/web/onboarding-service.ts` | service | CRUD | `src/web/onboarding-service.ts` | exact |
| `src/tests/docs-backend-provider.test.ts` | test | request-response | `src/tests/provider.test.ts` | exact |
| `src/tests/docs-neuledge.test.ts` | test | request-response | `src/tests/search-searxng.test.ts` | role-match |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | config | transform | existing rows in same files | exact |

## Pattern Assignments

### `src/resources/extensions/context7/index.ts` (route, request-response)

**Analog:** `src/resources/extensions/context7/index.ts`

**Imports pattern** (lines 25-33):
```typescript
import type { ExtensionAPI } from "@gsd/pi-coding-agent";
import {
	DEFAULT_MAX_BYTES,
	DEFAULT_MAX_LINES,
	formatSize,
	truncateHead,
} from "@gsd/pi-coding-agent";
import { Text } from "@gsd/pi-tui";
import { Type } from "@sinclair/typebox";
```

**Stable tool registration pattern** (lines 159-184):
```typescript
pi.registerTool({
	name: "resolve_library",
	label: "Resolve Library",
	description:
		"Search the Context7 library catalogue by name and return matching libraries with metadata. " +
		"Use this to find the correct library ID before fetching documentation. " +
		"Results are ranked by trustScore (0-10) and benchmarkScore - prefer the highest. " +
		"If you already have a library ID (e.g. /vercel/next.js), skip this and call get_library_docs directly.",
	promptSnippet: "Search Context7 for a library by name to get its ID for documentation lookup",
	promptGuidelines: [
		"Call resolve_library first when the user asks about a library, package, or framework you need current docs for.",
		"Choose the result with the highest trustScore and benchmarkScore when multiple matches appear.",
		"Pass the user's question as the query parameter - it improves result ranking.",
	],
	parameters: Type.Object({
		libraryName: Type.String({
			description:
				"Library or framework name to search for, e.g. 'react', 'next.js', 'tailwindcss', 'prisma', 'langchain'",
		}),
```

**Docs tool schema pattern** (lines 248-281):
```typescript
pi.registerTool({
	name: "get_library_docs",
	label: "Get Library Docs",
	description:
		"Fetch up-to-date documentation from Context7 for a specific library. " +
		"Pass the library ID from resolve_library (e.g. /websites/react_dev) and a focused topic query " +
		"to get the most relevant snippets. " +
		"The tokens parameter controls how much documentation to retrieve (default 5000, max 10000). " +
		"A specific query (e.g. 'server actions form submission') returns better results than a broad one.",
	promptSnippet: "Fetch up-to-date, version-specific documentation for a library from Context7",
	promptGuidelines: [
		"Use a specific topic query for best results - e.g. 'useEffect cleanup' not just 'hooks'.",
		"Start with tokens=5000. Increase to 10000 only if the first response lacks the detail you need.",
		"Results are cached per-session - repeated calls for the same library+query have no API cost.",
	],
	parameters: Type.Object({
		libraryId: Type.String({
			description:
				"Context7 library ID from resolve_library, e.g. /websites/react_dev or /vercel/next.js",
		}),
```

**Execution/cache/error pattern** (lines 283-331):
```typescript
async execute(_toolCallId, params, signal, _onUpdate, _ctx) {
	const tokens = Math.min(Math.max(params.tokens ?? 5000, 500), 10000);
	const libraryId = params.libraryId.startsWith("@")
		? params.libraryId.slice(1)
		: params.libraryId;
	const query = params.query?.trim() || undefined;

	const cacheKey = `${libraryId}::${query ?? ""}::${tokens}`;

	if (docCache.has(cacheKey)) {
		const cached = docCache.get(cacheKey)!;
		return {
			content: [{ type: "text", text: cached }],
			details: {
				libraryId,
				query,
				tokens,
				cached: true,
				truncated: false,
				charCount: cached.length,
			} as DocsDetails,
		};
	}

	let rawText: string;
	try {
		rawText = await apiFetchText(url.toString(), signal);
	} catch (err: unknown) {
		const msg = err instanceof Error ? err.message : String(err);
		return {
			content: [{ type: "text", text: `Context7 doc fetch failed: ${msg}` }],
			isError: true,
```

**Render pattern** (lines 379-414):
```typescript
renderCall(args, theme) {
	let text = theme.fg("toolTitle", theme.bold("get_library_docs "));
	text += theme.fg("accent", args.libraryId);
	if (args.query) text += theme.fg("muted", ` - "${args.query}"`);
	if (args.tokens && args.tokens !== 5000) text += theme.fg("dim", ` (${args.tokens} tokens)`);
	return new Text(text, 0, 0);
},

renderResult(result, { isPartial, expanded }, theme) {
	const d = result.details as DocsDetails | undefined;

	if (isPartial) return new Text(theme.fg("warning", "Fetching documentation..."), 0, 0);
	if ((result as any).isError || d?.error) {
		return new Text(theme.fg("error", `Error: ${d?.error ?? "unknown"}`), 0, 0);
	}
```

**Session cleanup pattern** (lines 417-422):
```typescript
pi.on("session_shutdown", async () => {
	searchCache.clear();
	docCache.clear();
});
```

### `src/resources/extensions/context7/backend.ts` (service, request-response)

**Analog:** `src/resources/extensions/search-the-web/provider.ts`

**Imports and runtime path pattern** (lines 12-21):
```typescript
import { AuthStorage } from '@gsd/pi-coding-agent'
import { homedir } from 'os'
import { join } from 'path'
import { resolveSearchProviderFromPreferences } from '../gsd/preferences.js'

const gsdHome = process.env.GSD_HOME || join(homedir(), '.gsd')
const authFilePath = join(gsdHome, 'agent', 'auth.json')
```

**Types and storage-key pattern** (lines 23-35):
```typescript
export type SearchProvider = 'tavily' | 'brave' | 'ollama' | 'searxng'
export type SearchProviderPreference = SearchProvider | 'auto'

export interface SearchProviderResolution {
  preference: SearchProviderPreference
  provider: SearchProvider | null
  notice?: string
  setupGuidance?: string
}

const VALID_PREFERENCES = new Set<string>(['tavily', 'brave', 'ollama', 'searxng', 'auto'])
const PREFERENCE_KEY = 'search_provider'
```

**Preference persistence pattern** (lines 71-91):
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

**Local-first resolution pattern** (lines 116-190):
```typescript
export function resolveSearchProviderDetails(overridePreference?: string): SearchProviderResolution {
  const tavilyKey = getTavilyApiKey()
  const braveKey = getBraveApiKey()
  const ollamaKey = getOllamaApiKey()
  const searxngBaseUrl = getSearxngBaseUrl()

  const hasTavily = tavilyKey.length > 0
  const hasBrave = braveKey.length > 0
  const hasOllama = ollamaKey.length > 0
  const hasSearxng = searxngBaseUrl.length > 0

  const pref = resolveEffectivePreference(overridePreference)

  if (pref === 'auto') {
    if (hasSearxng) return { preference: pref, provider: 'searxng' }
    if (hasTavily) return { preference: pref, provider: 'tavily' }
    if (hasBrave) return { preference: pref, provider: 'brave' }
    if (hasOllama) return { preference: pref, provider: 'ollama' }
    return { preference: pref, provider: null }
  }

  if (pref === 'searxng') {
    if (hasSearxng) return { preference: pref, provider: 'searxng' }
    return {
      preference: pref,
      provider: null,
      setupGuidance: 'SearXNG is selected but SEARXNG_BASE_URL is not set. Set SEARXNG_BASE_URL to your local/self-hosted SearXNG base URL; hosted providers are not used for an explicit SearXNG selection.',
    }
  }

  return { preference: pref, provider: null }
}
```

Planner should adapt this to `DocumentationBackend = "neuledge" | "context7"` and `PREFERENCE_KEY = "documentation_backend"`. In `auto`, check local Neuledge configuration before hosted Context7. In explicit `neuledge`, return setup guidance and no hosted fallback. In explicit `context7`, use Context7 if available, otherwise fall back to Neuledge only when configured with a clear notice.

### `src/resources/extensions/context7/context7-backend.ts` (service, request-response)

**Analog:** `src/resources/extensions/context7/index.ts`

**Hosted API header pattern** (lines 67-80):
```typescript
const BASE_URL = "https://context7.com/api/v2";

function getApiKey(): string | undefined {
	return process.env.CONTEXT7_API_KEY;
}

function buildHeaders(): Record<string, string> {
	const headers: Record<string, string> = {
		"User-Agent": "pi-coding-agent/context7-extension",
	};
	const key = getApiKey();
	if (key) headers["Authorization"] = `Bearer ${key}`;
	return headers;
}
```

**Hosted API error pattern** (lines 82-98):
```typescript
async function apiFetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
	const res = await fetch(url, { headers: { ...buildHeaders(), Accept: "application/json" }, signal });
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new Error(`Context7 API ${res.status}: ${body.slice(0, 300)}`);
	}
	return res.json();
}

async function apiFetchText(url: string, signal?: AbortSignal): Promise<string> {
	const res = await fetch(url, { headers: { ...buildHeaders(), Accept: "text/plain" }, signal });
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new Error(`Context7 API ${res.status}: ${body.slice(0, 300)}`);
	}
	return res.text();
}
```

**Library search fetch pattern** (lines 201-218):
```typescript
const url = new URL(`${BASE_URL}/libs/search`);
url.searchParams.set("libraryName", params.libraryName);
if (params.query) url.searchParams.set("query", params.query);

let libs: C7Library[];
try {
	const data = (await apiFetchJson(url.toString(), signal)) as C7SearchResponse;
	libs = Array.isArray(data?.results) ? data.results : [];
} catch (err: unknown) {
	const msg = err instanceof Error ? err.message : String(err);
	return {
		content: [{ type: "text", text: `Context7 search failed: ${msg}` }],
		isError: true,
		details: { query: params.libraryName, resultCount: 0, cached: false, error: msg } as ResolveDetails,
	};
}

searchCache.set(cacheKey, libs);
```

### `src/resources/extensions/context7/neuledge-backend.ts` (service, file-I/O)

**Analog:** `src/resources/extensions/search-the-web/searxng.ts`

**Normalization utility pattern** (lines 34-50):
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

**Normalization/transform pattern** (lines 57-70):
```typescript
export function getSearxngPublishedDate(result: SearxngResult): string | undefined {
  const candidates = [result.publishedDate, result.published_date, result.pubdate];
  return candidates.find((value): value is string => typeof value === "string" && value.trim().length > 0);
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

For Neuledge, use this shape for small pure helpers like `getNeuledgeContextBin()`, `normalizeNeuledgePackageId()`, `parseNeuledgeListOutput()`, and `parseNeuledgeQueryOutput()`. Invoke the CLI lazily inside adapter methods and use argument arrays rather than shell strings.

**Local provider execution analog** (from `src/resources/extensions/search-the-web/tool-search.ts`, lines 267-296):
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

  return {
    results: {
      results: deduplicated,
      summaryText: params.wantSummary ? getSearxngSummary(data) : undefined,
      queryCorrected: false,
      moreResultsAvailable: false,
    },
    latencyMs: timed.latencyMs,
    rateLimit: timed.rateLimit,
  };
}
```

### `src/resources/extensions/context7/format.ts` (utility, transform)

**Analog:** `src/resources/extensions/context7/index.ts`

**Library formatting pattern** (lines 100-133):
```typescript
function formatLibraryList(libs: C7Library[], query: string): string {
	if (libs.length === 0) {
		return `No libraries found for "${query}". Try a different name or spelling.`;
	}

	const lines: string[] = [
		`Found ${libs.length} ${libs.length === 1 ? "library" : "libraries"} matching "${query}":\n`,
	];

	for (const lib of libs) {
		let line = `* ${lib.title}  (ID: ${lib.id})`;
		if (lib.description) line += `\n  ${lib.description}`;

		const meta: string[] = [];
		if (lib.trustScore !== undefined) meta.push(`trust: ${lib.trustScore}/10`);
		if (lib.benchmarkScore !== undefined) meta.push(`benchmark: ${lib.benchmarkScore.toFixed(1)}`);
		if (lib.totalSnippets !== undefined) meta.push(`${lib.totalSnippets.toLocaleString()} snippets`);
		if (lib.totalTokens !== undefined) meta.push(`${(lib.totalTokens / 1000).toFixed(0)}k tokens`);
		if (lib.lastUpdateDate) meta.push(`updated: ${lib.lastUpdateDate.split("T")[0]}`);
		if (meta.length > 0) line += `\n  ${meta.join(" * ")}`;

		lines.push(line);
	}

	lines.push(
		"\nUse the ID (e.g. /websites/react_dev) with get_library_docs to fetch documentation.",
	);

	return lines.join("\n");
}
```

**Truncation pattern** (lines 350-364):
```typescript
const truncation = truncateHead(rawText, {
	maxLines: DEFAULT_MAX_LINES,
	maxBytes: DEFAULT_MAX_BYTES,
});

let finalText = truncation.content;
if (truncation.truncated) {
	finalText +=
		`\n\n[Truncated: showing ${truncation.outputLines}/${truncation.totalLines} lines` +
		` (${formatSize(truncation.outputBytes)} of ${formatSize(truncation.totalBytes)}).` +
		` Use a more specific query to reduce output size.]`;
}

docCache.set(cacheKey, finalText);
```

### `src/resources/extensions/context7/command-docs-backend.ts` (controller, request-response)

**Analog:** `src/resources/extensions/search-the-web/command-search-provider.ts`

**Command imports and preference list pattern** (lines 11-24):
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
  resolveSearchProviderDetails,
  type SearchProviderPreference,
} from './provider.js'

const VALID_PREFERENCES: SearchProviderPreference[] = ['tavily', 'brave', 'ollama', 'searxng', 'auto']
```

**Status/options pattern** (lines 26-49):
```typescript
function providerStatus(provider: 'tavily' | 'brave' | 'ollama' | 'searxng'): string {
  if (provider === 'tavily') return getTavilyApiKey() ? '✓' : '✗'
  if (provider === 'ollama') return getOllamaApiKey() ? '✓' : '✗'
  if (provider === 'searxng') return getSearxngBaseUrl() ? '✓' : '✗'
  return getBraveApiKey() ? '✓' : '✗'
}

function buildSelectOptions(): string[] {
  return [
    `tavily (hosted fallback, key: ${providerStatus('tavily')})`,
    `brave (hosted fallback, key: ${providerStatus('brave')})`,
    `ollama (hosted fallback, key: ${providerStatus('ollama')})`,
    `searxng (local/self-hosted, url: ${providerStatus('searxng')})`,
    `auto`,
  ]
}
```

**Command handler pattern** (lines 51-112):
```typescript
export function registerSearchProviderCommand(pi: ExtensionAPI): void {
  pi.registerCommand('search-provider', {
    description: 'Switch search provider (auto is local-first: SearXNG via SEARXNG_BASE_URL, then hosted Tavily, Brave, or Ollama Cloud fallbacks)',

    getArgumentCompletions(prefix: string): AutocompleteItem[] | null {
      const trimmed = prefix.trim().toLowerCase()
      return VALID_PREFERENCES
        .filter((p) => p.startsWith(trimmed))
        .map((p) => {
          let description: string
          if (p === 'auto') {
            description = `Local-first auto: SearXNG (SEARXNG_BASE_URL) first; hosted fallbacks: Tavily, Brave, Ollama Cloud`
          } else if (p === 'searxng') {
            description = `local/self-hosted, url: ${providerStatus(p)}`
          } else {
            description = `hosted fallback, key: ${providerStatus(p)}`
          }
          return { value: p, label: p, description }
        })
    },

    async handler(args, ctx) {
      const trimmed = args.trim().toLowerCase()
      let chosen: SearchProviderPreference
      if (trimmed && (VALID_PREFERENCES as string[]).includes(trimmed)) {
        chosen = trimmed as SearchProviderPreference
      } else {
        const current = getSearchProviderPreference()
        const options = buildSelectOptions()
        const result = await ctx.ui.select(`Search provider (current: ${current})`, options)
        if (result === undefined) return
        chosen = parseSelectChoice(Array.isArray(result) ? result[0] : result)
      }

      setSearchProviderPreference(chosen)
      const resolution = resolveSearchProviderDetails()
      const resolutionNote = resolution.notice
        ? ` ${resolution.notice}`
        : resolution.setupGuidance
          ? ` ${resolution.setupGuidance}`
          : ''
      ctx.ui.notify(
        `Search provider set to ${chosen}. Effective provider: ${resolution.provider ?? 'none'}${resolutionNote}`,
        'info',
      )
    },
  })
}
```

### `src/resources/extensions/context7/extension-manifest.json` (config, request-response)

**Analog:** `src/resources/extensions/context7/extension-manifest.json`

**Manifest pattern** (lines 1-12):
```json
{
  "id": "context7",
  "name": "Context7",
  "version": "1.0.0",
  "description": "Fetch up-to-date library documentation and code examples from Context7",
  "tier": "bundled",
  "requires": { "platform": ">=2.29.0" },
  "provides": {
    "tools": ["resolve_library", "get_library_docs"],
    "hooks": ["session_start"]
  }
}
```

Planner should keep `tools` unchanged. If the docs backend command is added, add the command surface consistently with existing manifest conventions only if this repo's manifest schema supports commands for bundled extensions.

### `src/resources/extensions/gsd/commands-config.ts` (config, CRUD)

**Analog:** `src/resources/extensions/gsd/commands-config.ts`

**Tool setup registry pattern** (lines 12-32):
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
  { id: "context7", env: "CONTEXT7_API_KEY",  label: "Context7 Docs",     hint: "context7.com/dashboard" },
  { id: "jina",     env: "JINA_API_KEY",      label: "Jina Page Extract", hint: "jina.ai/api" },
  { id: "groq",     env: "GROQ_API_KEY",      label: "Groq Voice",        hint: "console.groq.com" },
];
```

**Env hydration pattern** (lines 38-53):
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
    // Failed to load tool keys - ignore, they can still be set via env vars
  }
}
```

**Interactive setup pattern** (lines 87-101):
```typescript
const tool = TOOL_KEYS[toolIdx];
const input = await ctx.ui.input(
  `${tool.inputLabel ?? "API key"} for ${tool.label} (${tool.hint}):`,
  tool.inputLabel === "Base URL" ? "paste the URL here" : "paste your key here",
);

if (input !== null && input !== undefined) {
  const key = input.trim();
  if (key) {
    auth.set(tool.id, { type: "api_key", key });
    process.env[tool.env] = key;
    ctx.ui.notify(`${tool.label} key saved and activated.`, "info");
```

### `src/resources/extensions/gsd/key-manager.ts` (config, CRUD)

**Analog:** `src/resources/extensions/gsd/key-manager.ts`

**Provider registry pattern** (lines 23-34, 54-62):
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

// Tool Keys
{ id: "context7",  label: "Context7 Docs",     category: "tool", envVar: "CONTEXT7_API_KEY",  dashboardUrl: "context7.com/dashboard" },
{ id: "jina",      label: "Jina Page Extract",  category: "tool", envVar: "JINA_API_KEY",      dashboardUrl: "jina.ai/api" },

// Search Providers
{ id: "tavily",    label: "Tavily Search",      category: "search", envVar: "TAVILY_API_KEY",  dashboardUrl: "tavily.com/app/api-keys" },
{ id: "brave",     label: "Brave Search",       category: "search", envVar: "BRAVE_API_KEY",   dashboardUrl: "brave.com/search/api" },
{ id: "searxng",   label: "SearXNG",            category: "search", envVar: "SEARXNG_BASE_URL", valueLabel: "Base URL" },
```

**Status display pattern for base URLs** (lines 153-176):
```typescript
export function getAllKeyStatuses(auth: AuthStorage): KeyStatus[] {
  return PROVIDER_REGISTRY.map((provider) => {
    const creds = auth.getCredentialsForProvider(provider.id);
    const envKey = provider.envVar ? process.env[provider.envVar] : undefined;

    if (creds.length > 0) {
      const firstCred = creds[0];
      if (firstCred.type === "api_key" && !(firstCred as ApiKeyCredential).key) {
        return {
          provider,
          configured: false,
          source: "none" as const,
          credentialCount: 0,
          description: "empty key (skipped setup)",
          backedOff: false,
        };
      }
      const desc =
        creds.length > 1
          ? `${creds.length} keys (round-robin)`
          : provider.valueLabel === "Base URL" && firstCred.type === "api_key"
            ? `Base URL (${(firstCred as ApiKeyCredential).key})`
            : describeCredential(firstCred);
```

**Add-key pattern** (lines 313-344):
```typescript
const input = await ctx.ui.input(
  `${provider.valueLabel ?? "API key"} for ${provider.label}:`,
  provider.envVar ? `or set ${provider.envVar} env var` : "paste your key here",
);

if (input === null || input === undefined) return false;
const key = input.trim();
if (!key) {
  ctx.ui.notify("No key provided.", "warning");
  return false;
}

auth.set(provider.id, { type: "api_key", key });
if (provider.envVar) {
  process.env[provider.envVar] = key;
}

const displayValue = provider.valueLabel === "Base URL" ? key : maskKey(key);
ctx.ui.notify(`${provider.valueLabel ?? "Key"} saved for ${provider.label}: ${displayValue}`, "success");
return true;
```

**Provider test pattern for self-hosted URL** (lines 469-532):
```typescript
searxng: {
  url: "",
  headers: () => ({ Accept: "application/json" }),
},

let url = endpoint.url;
if (provider.id === "telegram_bot") {
  url = `https://api.telegram.org/bot${key}/getMe`;
} else if (provider.id === "searxng") {
  url = `${key.replace(/\/+$/, "")}/search?q=test&format=json`;
}
```

### `src/wizard.ts` (config, CRUD)

**Analog:** `src/wizard.ts`

**Stored env hydration pattern** (lines 10-33):
```typescript
export function loadStoredEnvKeys(authStorage: AuthStorage): void {
  const providers: Array<[string, string]> = [
    ['brave',         'BRAVE_API_KEY'],
    ['brave_answers', 'BRAVE_ANSWERS_KEY'],
    ['context7',      'CONTEXT7_API_KEY'],
    ['jina',          'JINA_API_KEY'],
    ['searxng',       'SEARXNG_BASE_URL'],
    ['tavily',        'TAVILY_API_KEY'],
    ['slack_bot',     'SLACK_BOT_TOKEN'],
    ['discord_bot',   'DISCORD_BOT_TOKEN'],
    ['telegram_bot',  'TELEGRAM_BOT_TOKEN'],
    ['groq',          'GROQ_API_KEY'],
    ['ollama-cloud',  'OLLAMA_API_KEY'],
    ['custom-openai', 'CUSTOM_OPENAI_API_KEY'],
  ]
  for (const [provider, envVar] of providers) {
    if (!process.env[envVar]) {
      const cred = authStorage.get(provider)
      if (cred?.type === 'api_key' && cred.key) {
        process.env[envVar] = cred.key as string
      }
    }
  }
}
```

Use this for `NEULEDGE_CONTEXT_BIN` or another chosen local configuration env var if stored through auth storage. Do not hydrate a hosted token for Neuledge unless planning explicitly introduces one.

### `src/web/onboarding-service.ts` (service, CRUD)

**Analog:** `src/web/onboarding-service.ts`

**Optional section catalog pattern** (lines 158-185):
```typescript
const OPTIONAL_SECTION_CATALOG: OptionalSectionCatalogEntry[] = [
  {
    id: "web_search",
    label: "Web search",
    providers: [
      { id: "brave", label: "Brave Search", envVar: "BRAVE_API_KEY" },
      { id: "tavily", label: "Tavily", envVar: "TAVILY_API_KEY" },
      { id: "searxng", label: "SearXNG", envVar: "SEARXNG_BASE_URL" },
    ],
  },
  {
    id: "tool_keys",
    label: "Tool API keys",
    providers: [
      { id: "context7", label: "Context7", envVar: "CONTEXT7_API_KEY" },
      { id: "jina", label: "Jina AI", envVar: "JINA_API_KEY" },
      { id: "groq", label: "Groq", envVar: "GROQ_API_KEY" },
    ],
  },
];
```

**Configured optional state pattern** (lines 635-655):
```typescript
private buildOptionalSectionState(authStorage: AuthStorageInstance): OnboardingOptionalSectionState[] {
  const env = this.deps.env ?? process.env;

  return OPTIONAL_SECTION_CATALOG.map((section) => {
    const configuredItems = section.providers
      .filter((provider) => {
        const envConfigured = provider.envVar ? typeof env[provider.envVar] === "string" && env[provider.envVar]!.trim().length > 0 : false;
        const storedConfigured = hasStoredCredentialValue(authStorage, provider.id);
        return envConfigured || storedConfigured;
      })
      .map((provider) => provider.label);

    return {
      id: section.id,
      label: section.label,
      blocking: false,
      skippable: true,
      configured: configuredItems.length > 0,
      configuredItems,
    };
  });
}
```

### `src/tests/docs-backend-provider.test.ts` (test, request-response)

**Analog:** `src/tests/provider.test.ts`

**Imports and temp auth pattern** (lines 10-22):
```typescript
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { withSearchEnv } from './search-env-test-helpers.ts'

function makeTmpAuth(data: Record<string, unknown> = {}): { authPath: string; cleanup: () => void } {
  const tmp = mkdtempSync(join(tmpdir(), 'gsd-provider-test-'))
  const authPath = join(tmp, 'auth.json')
  writeFileSync(authPath, JSON.stringify(data))
  return { authPath, cleanup: () => rmSync(tmp, { recursive: true, force: true }) }
}
```

**Local-first auto test pattern** (lines 228-247):
```typescript
test('auto prefers SearXNG when SearXNG configured with hosted keys', async () => {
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
      assert.equal(resolveSearchProvider('auto'), 'searxng')
      assert.deepEqual(resolveSearchProviderDetails('auto'), {
        preference: 'auto',
        provider: 'searxng',
      })
    },
  )
})
```

**Explicit local no-hosted-fallback test pattern** (lines 181-201):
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
      assert.deepEqual(resolveSearchProviderDetails('searxng'), {
        preference: 'searxng',
        provider: null,
        setupGuidance: 'SearXNG is selected but SEARXNG_BASE_URL is not set. Set SEARXNG_BASE_URL to your local/self-hosted SearXNG base URL; hosted providers are not used for an explicit SearXNG selection.',
      })
    },
  )
})
```

**Preference persistence tests** (lines 300-348):
```typescript
test('getSearchProviderPreference returns auto when no preference stored', async () => {
  const { getSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth()
  try {
    const pref = getSearchProviderPreference(authPath)
    assert.equal(pref, 'auto')
  } finally {
    cleanup()
  }
})

test('setSearchProviderPreference writes to auth.json via AuthStorage', async () => {
  const { getSearchProviderPreference, setSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth()
  try {
    setSearchProviderPreference('brave', authPath)
    const pref = getSearchProviderPreference(authPath)
    assert.equal(pref, 'brave')
  } finally {
    cleanup()
  }
})
```

### `src/tests/docs-neuledge.test.ts` (test, request-response)

**Analog:** `src/tests/search-searxng.test.ts`

**Configured local failure with no hosted fallback pattern** (lines 267-307):
```typescript
test("malformed SEARXNG_BASE_URL fails with SearXNG setup guidance and no hosted fallback", async () => {
  process.env.BRAVE_API_KEY = "BSA-test";
  process.env.TAVILY_API_KEY = "tvly-test";
  process.env.OLLAMA_API_KEY = "ollama-test";
  process.env.SEARXNG_BASE_URL = "not a url";

  const { captured, restore } = mockFetch(() => {
    throw new Error("hosted provider URL should not be fetched");
  });

  try {
    const { registerSearchTool, setSearchProviderPreference } = await loadSearchModules();
    setSearchProviderPreference("auto");
    const pi = createMockPI();
    registerSearchTool(pi as any);
    const tool = pi.getRegisteredTool();
    assert.ok(tool, "search tool should be registered");

    const result = await tool.execute(
      "call-searxng-malformed-base",
      { query: "typescript release notes" },
      new AbortController().signal,
      () => {},
      { ui: { notify() {} } },
    );

    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /SearXNG search failed/);
    assert.equal(result.details.provider, "searxng");
    assert.equal(captured.length, 0, "malformed SearXNG base URL should not call hosted providers");
  } finally {
    restore();
    restoreSearchEnv();
  }
});
```

**Explicit local missing-config test pattern** (lines 354-390):
```typescript
test("explicit SearXNG without SEARXNG_BASE_URL returns setup guidance", async () => {
  process.env.BRAVE_API_KEY = "BSA-test";
  process.env.TAVILY_API_KEY = "tvly-test";
  process.env.OLLAMA_API_KEY = "ollama-test";
  delete process.env.SEARXNG_BASE_URL;

  const { captured, restore } = mockFetch(() => {
    throw new Error("hosted provider URL should not be fetched");
  });

  try {
    const { registerSearchTool, setSearchProviderPreference } = await loadSearchModules();
    setSearchProviderPreference("searxng");

    const pi = createMockPI();
    registerSearchTool(pi as any);
    const tool = pi.getRegisteredTool();
    assert.ok(tool, "search tool should be registered");

    const result = await tool.execute(
      "call-searxng-missing-base",
      {
        query: "typescript release notes",
        freshness: "week",
      },
      new AbortController().signal,
      () => {},
      { ui: { notify() {} } },
    );

    assert.equal(result.isError, true);
    assert.equal(captured.length, 0, "hosted provider URLs are not fetched for explicit SearXNG without a base URL");
    assert.match(result.content[0].text, /Web search unavailable: SearXNG is selected but SEARXNG_BASE_URL is not set/);
  } finally {
    restore();
    restoreSearchEnv();
  }
});
```

### `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md` (config, transform)

**Analog:** existing rows in same files

**Cloud inventory row pattern** (from `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, lines 42-43):
```markdown
| SearXNG | self-hosted search | `SEARXNG_BASE_URL` | Provider resolution prefers configured SearXNG in auto mode, search builds `/search?format=json` requests to the configured instance, and `search_and_read` composes SearXNG results with shared page extraction and local budgeting. Configured but malformed or unreachable SearXNG fails with setup guidance instead of silently using hosted search. | local replacement | Search queries leave the local machine only to the configured local or self-hosted SearXNG instance. | No paid hosted cost is implied by GSD. | Network call only when search or search_and_read invokes SearXNG. | Phase 2 makes SearXNG the preferred local search path; Phase 3 extends it to local search-and-read composition without breaking explicit hosted overrides. | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/tool-search.ts`, `src/resources/extensions/search-the-web/tool-llm-context.ts`, `src/resources/extensions/search-the-web/searxng.ts`, `src/tests/search-searxng.test.ts`, `src/tests/llm-context-searxng.test.ts` | Phases 2 and 3 |
| Context7 | hosted documentation context | `CONTEXT7_API_KEY` optional | Native extension calls `https://context7.com/api/v2` with optional bearer auth and warns when no key is set. | replace-now | Library names, doc queries, and topics leave the local machine for Context7. | Free tier is limited; higher limits use hosted auth. | Extension registers at session start; network calls occur when docs tools are used. | Phase 4 should add Neuledge/local backend while keeping Context7 as optional compatibility. | `src/resources/extensions/context7/index.ts:15`, `src/resources/extensions/context7/index.ts:67`, `src/resources/extensions/context7/index.ts:82`, `src/resources/extensions/context7/index.ts:91` | Phase 4 |
```

**Merge strategy row pattern** (from `docs/fork/UPSTREAM_MERGE_STRATEGY.md`, lines 43-45):
```markdown
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/command-search-provider.ts`, `src/resources/extensions/search-the-web/tool-search.ts`, `src/resources/extensions/search-the-web/searxng.ts` | Upstream search provider resolution, provider preference commands, and search request construction may change. | SearXNG is a self-hosted provider path and should be selected through configuration without removing explicit Tavily, Brave, or Ollama choices. | `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-tavily.test.ts` | Phase 2 | Provider resolution, command wording, SearXNG routing, and hosted fallback compatibility are covered by focused Phase 2 tests. |
| Neuledge docs context backend | `src/resources/extensions/context7/*`, docs backend selection settings, key/setup surfaces | Upstream may assume Context7 as the only docs backend or change the `resolve_library` / `get_library_docs` tool surface. | Add a backend adapter so Neuledge can be preferred locally while Context7 remains optional hosted compatibility. | Backend-selection tests for `neuledge`, `context7`, and `auto`; tool-contract tests for existing docs commands. | Phase 4 | Preserve lazy invocation; docs lookup should not add CLI startup network work. |
```

## Shared Patterns

### Backend Selection
**Source:** `src/resources/extensions/search-the-web/provider.ts`
**Apply to:** `backend.ts`, docs backend command, docs tool execution
```typescript
if (pref === 'auto') {
  if (hasSearxng) return { preference: pref, provider: 'searxng' }
  if (hasTavily) return { preference: pref, provider: 'tavily' }
  if (hasBrave) return { preference: pref, provider: 'brave' }
  if (hasOllama) return { preference: pref, provider: 'ollama' }
  return { preference: pref, provider: null }
}
```

### Explicit Local Setup Guidance
**Source:** `src/resources/extensions/search-the-web/provider.ts`
**Apply to:** explicit `neuledge` selection
```typescript
return {
  preference: pref,
  provider: null,
  setupGuidance: 'SearXNG is selected but SEARXNG_BASE_URL is not set. Set SEARXNG_BASE_URL to your local/self-hosted SearXNG base URL; hosted providers are not used for an explicit SearXNG selection.',
}
```

### Tool Error Return
**Source:** `src/resources/extensions/search-the-web/tool-search.ts`
**Apply to:** `resolve_library` and `get_library_docs`
```typescript
if (!provider) {
  if (resolution.setupGuidance) {
    return {
      content: [{ type: "text", text: `Web search unavailable: ${resolution.setupGuidance}` }],
      isError: true,
      details: { errorKind: "auth_error", error: "SearXNG setup required" } satisfies Partial<SearchDetails>,
    };
  }
}
```

### Lazy Loading
**Source:** `src/resources/extensions/search-the-web/index.ts`
**Apply to:** any extracted heavy Neuledge adapter/module if imported from extension entrypoint
```typescript
let toolsPromise: Promise<void> | null = null;

async function registerSearchTools(pi: ExtensionAPI): Promise<void> {
  if (!toolsPromise) {
    toolsPromise = (async () => {
      const [
        { registerSearchTool, resetSearchLoopGuardState },
        { registerFetchPageTool },
        { registerLLMContextTool },
      ] = await Promise.all([
        importExtensionModule<typeof import("./tool-search.js")>(import.meta.url, "./tool-search.js"),
        importExtensionModule<typeof import("./tool-fetch-page.js")>(import.meta.url, "./tool-fetch-page.js"),
        importExtensionModule<typeof import("./tool-llm-context.js")>(import.meta.url, "./tool-llm-context.js"),
      ]);
      resetSearchLoopGuardStateRef = resetSearchLoopGuardState;
      registerSearchTool(pi);
      registerFetchPageTool(pi);
      registerLLMContextTool(pi);
    })().catch((error) => {
      toolsPromise = null;
      throw error;
    });
  }

  return toolsPromise;
}
```

### Credential Setup Surfaces
**Source:** `src/resources/extensions/gsd/commands-config.ts`, `src/resources/extensions/gsd/key-manager.ts`, `src/wizard.ts`, `src/web/onboarding-service.ts`
**Apply to:** Neuledge local binary/path/env config and hosted Context7 compatibility
```typescript
{ id: "searxng",  env: "SEARXNG_BASE_URL",  label: "SearXNG", hint: "base URL, e.g. http://localhost:8086", inputLabel: "Base URL" },
{ id: "context7", env: "CONTEXT7_API_KEY",  label: "Context7 Docs", hint: "context7.com/dashboard" },
```

### Focused Provider Tests
**Source:** `src/tests/provider.test.ts`, `src/tests/search-searxng.test.ts`
**Apply to:** `docs-backend-provider.test.ts`, `docs-neuledge.test.ts`, `docs-context7-compat.test.ts`
```typescript
assert.equal(resolveSearchProvider('auto'), 'searxng')
assert.deepEqual(resolveSearchProviderDetails('auto'), {
  preference: 'auto',
  provider: 'searxng',
})
```

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| None | n/a | n/a | Every planned file has a same-role or adjacent local-first provider analog. |

## Metadata

**Analog search scope:** `src/resources/extensions/context7`, `src/resources/extensions/search-the-web`, `src/resources/extensions/gsd`, `src/web`, `src/tests`, `docs/fork`
**Files scanned:** 80+
**Pattern extraction date:** 2026-05-18
