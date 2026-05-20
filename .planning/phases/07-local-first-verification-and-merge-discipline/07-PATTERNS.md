# Phase 07: Local-First Verification And Merge Discipline - Pattern Map

**Mapped:** 2026-05-19
**Files analyzed:** 20
**Analogs found:** 20 / 20

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | documentation | batch/checklist | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | exact |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | documentation | batch/inventory | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | role-match |
| `src/tests/provider.test.ts` | test | transform | `src/tests/provider.test.ts` | exact |
| `src/tests/search-provider-command.test.ts` | test | command/request-response | `src/tests/provider.test.ts` | role-match |
| `src/tests/search-searxng.test.ts` | test | request-response | `src/tests/llm-context-searxng.test.ts` | role-match |
| `src/tests/search-tavily.test.ts` | test | request-response | `src/tests/provider.test.ts` | role-match |
| `src/tests/llm-context-searxng.test.ts` | test | request-response | `src/tests/llm-context-searxng.test.ts` | exact |
| `src/tests/llm-context-tavily.test.ts` | test | request-response | `src/tests/llm-context-searxng.test.ts` | role-match |
| `src/tests/docs-backend-provider.test.ts` | test | transform | `src/tests/docs-backend-provider.test.ts` | exact |
| `src/tests/docs-neuledge.test.ts` | test | local process/file-I/O | `src/tests/docs-neuledge.test.ts` | exact |
| `src/tests/docs-context7-compat.test.ts` | test | request-response | `src/tests/docs-backend-provider.test.ts` | role-match |
| `src/tests/fetch-page-provider.test.ts` | test | request-response | `src/tests/fetch-page-provider.test.ts` | exact |
| `src/tests/url-utils.test.ts` | test | transform/security guard | `src/tests/fetch-page-provider.test.ts` | role-match |
| `src/tests/onboarding-local-first.test.ts` | test | transform/config hydration | `src/tests/onboarding-local-first.test.ts` | exact |
| `src/tests/web-onboarding-contract.test.ts` | test | request-response/contract | `src/tests/onboarding-local-first.test.ts` | role-match |
| `src/tests/web-onboarding-presentation.test.ts` | test | transform/presentation | `src/tests/onboarding-local-first.test.ts` | role-match |
| `src/tests/integration/web-mode-onboarding.test.ts` | test | request-response/integration | `src/tests/onboarding-local-first.test.ts` | partial |
| `src/resources/extensions/gsd/tests/key-manager.test.ts` | test | transform/config status | `src/tests/onboarding-local-first.test.ts` | role-match |
| `src/resources/extensions/gsd/tests/doctor-providers.test.ts` | test | transform/diagnostics | `src/tests/onboarding-local-first.test.ts` | role-match |
| `src/tests/welcome-screen.test.ts` | test | transform/presentation | `src/tests/onboarding-local-first.test.ts` | role-match |

## Pattern Assignments

### `docs/fork/UPSTREAM_MERGE_STRATEGY.md` (documentation, batch/checklist)

**Analog:** `docs/fork/UPSTREAM_MERGE_STRATEGY.md`

**Strategy pattern** (lines 13-21):
```markdown
Keep local-first behavior as small, explicit, and test-backed patches:

- Prefer root extension surfaces, provider adapters, settings, and user-facing setup text before editing vendored packages.
- Keep hosted providers as explicit fallbacks unless a later plan intentionally removes a hosted path.
- Update the central inventory in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` whenever a hosted, paid, API-key, external-network, or local-first provider boundary changes.
- Pair every runtime fork delta with focused tests that can be run after upstream merges.
- Stage only phase-owned paths in dirty worktrees.
```

**Fork-delta table pattern** (lines 41-48):
```markdown
| Delta | Files | Upstream touchpoint | Isolation rationale | Required tests | Owner phase | Notes |
|-------|-------|---------------------|---------------------|----------------|-------------|-------|
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/command-search-provider.ts`, `src/resources/extensions/search-the-web/tool-search.ts`, `src/resources/extensions/search-the-web/searxng.ts` | Upstream search provider resolution, provider preference commands, and search request construction may change. | SearXNG is a self-hosted provider path and should be selected through configuration without removing explicit Tavily, Brave, or Ollama choices. | `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-tavily.test.ts` | Phase 2 | Provider resolution, command wording, SearXNG routing, and hosted fallback compatibility are covered by focused Phase 2 tests. |
```

**Dirty-worktree discipline pattern** (lines 61-71):
```markdown
## Dirty Worktree Discipline

This repository may contain extensive unrelated local changes during fork work. Future phases must:

- Read `git status --short` before staging.
- Stage explicit phase-owned paths only.
- Never run broad cleanup, blanket restore, or formatting over unrelated files.
- Leave unrelated modified or untracked files untouched.
- Document any commit hook blocker that is caused by unrelated dirty files.
```

**Merge command checklist pattern** (lines 83-94):
````markdown
## Merge Verification Commands

Use focused verification first, then broaden only when the touched surface justifies it:

```bash
git status --short
rg -n "Service \\| Category \\| Env/config" .planning/ROADMAP.md .planning/STATE.md
rg -n "SearXNG|Neuledge|Jina|search_and_read|Context7|Tavily|Brave|Ollama" docs/fork/CLOUD_DEPENDENCY_INVENTORY.md docs/fork/UPSTREAM_MERGE_STRATEGY.md
npm test -- --test-name-pattern search
```
````

Apply this by replacing the placeholder test command with the explicit file-targeted Node command from `07-RESEARCH.md` and `package.json` lines 56-60. Keep broad commands as escalation checks.

---

### `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` (documentation, batch/inventory)

**Analog:** `docs/fork/UPSTREAM_MERGE_STRATEGY.md`

**Update rule pattern** (lines 73-81):
```markdown
Every implementation phase that changes a local-first surface must update one of these records before completion:

- The relevant row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` when provider behavior, env/config, privacy risk, cost risk, runtime risk, or hosted/local classification changes.
- The relevant row in this document's `Fork-Delta Inventory` when files, upstream touchpoints, isolation rationale, or required tests change.
- The phase summary when a planned local-first delta is deferred, narrowed, or intentionally left unchanged.
```

Only modify `CLOUD_DEPENDENCY_INVENTORY.md` if Phase 07 finds stale hosted/local classification, provider behavior, privacy risk, cost risk, runtime risk, or file/test ownership.

---

### `src/tests/provider.test.ts` (test, transform)

**Analog:** `src/tests/provider.test.ts`

**Imports and helpers pattern** (lines 10-21):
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

**Hosted override proof pattern** (lines 104-124):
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

**No-hosted-fallback setup guidance pattern** (lines 181-200):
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

Use this style for provider-resolution gap tests: dynamic imports, `withSearchEnv`, exact `assert.deepEqual`, and explicit setup-guidance assertions.

---

### `src/tests/llm-context-searxng.test.ts` (test, request-response)

**Analog:** `src/tests/llm-context-searxng.test.ts`

**Tool harness and fetch mocking pattern** (lines 7-42):
```typescript
import { registerLLMContextTool } from "../resources/extensions/search-the-web/tool-llm-context.ts";
import { withSearchEnv } from "./search-env-test-helpers.ts";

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

function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init?: RequestInit }> = [];
```

**No hosted provider boundary pattern** (lines 202-220):
```typescript
test("search_and_read uses self-hosted Jina for SearXNG result pages when JINA_BASE_URL is configured", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: "BSA-test-key",
      TAVILY_API_KEY: "tvly-test-key",
      OLLAMA_API_KEY: "ollama-test-key",
      SEARXNG_BASE_URL: "http://localhost:8086",
      JINA_BASE_URL: "http://127.0.0.1:3000",
      JINA_API_KEY: "hosted-jina-key",
    },
    async () => {
      const { captured, restore } = mockFetch((url, init) => {
        if (
          url.startsWith("https://r.jina.ai/") ||
          url === "https://ollama.com/api/web_fetch" ||
          url.includes("api.tavily.com") ||
          url.includes("api.search.brave.com")
        ) {
          assert.fail(`hosted provider should not be fetched in SearXNG local-first auto mode: ${url}`);
```

**Tool execution assertions pattern** (lines 276-313):
```typescript
try {
  const pi = createMockPI();
  registerLLMContextTool(pi as any);
  const tool = pi.getRegisteredTool();
  assert.ok(tool, "search_and_read tool should be registered");

  const result = await tool.execute(
    "call-searxng-self-hosted-jina",
    {
      query: "typescript handbook self-hosted Jina",
      maxTokens: 2048,
      maxUrls: 2,
      threshold: "strict",
      count: 10,
    },
    new AbortController().signal,
    () => {},
    { ui: { notify() {} } },
  );

  assert.equal(result.isError, undefined);
  assert.equal(result.details.provider, "searxng");
  assert.equal(result.details.providerPreference, "auto");
  assert.equal(result.details.sourceCount, 2);
```

**Private URL guard pattern** (lines 401-421):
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
          url.includes("r.jina.ai/http://192.168.1.10") ||
          url.includes("r.jina.ai/http://169.254.169.254") ||
          url.startsWith("http://localhost/admin") ||
          url.startsWith("http://10.0.0.5/admin") ||
          url.startsWith("http://192.168.1.10/status") ||
          url.startsWith("http://169.254.169.254/latest/meta-data/")
        ) {
          assert.fail(`blocked SearXNG result URL should not be extracted: ${url}`);
```

Apply this pattern to `search-searxng`, `llm-context-*`, and any new search/search-and-read gap test: boundary-mock `fetch`, fail on unexpected hosted URLs, assert registered tool details, and restore mocks in `finally`.

---

### `src/tests/docs-backend-provider.test.ts` and `src/tests/docs-neuledge.test.ts` (test, transform/local process)

**Analog:** `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`

**Docs env isolation pattern** (`docs-backend-provider.test.ts` lines 7-35):
```typescript
const DOCS_ENV_KEYS = [
	"DOCUMENTATION_BACKEND",
	"NEULEDGE_CONTEXT_BIN",
	"CONTEXT7_API_KEY",
] as const;

function withDocsEnv<T>(
	vars: Partial<Record<(typeof DOCS_ENV_KEYS)[number], string | undefined>>,
	fn: () => T,
): T {
	const originals: Partial<Record<(typeof DOCS_ENV_KEYS)[number], string | undefined>> = {};
	for (const key of DOCS_ENV_KEYS) {
		originals[key] = process.env[key];
		delete process.env[key];
	}
```

**No hosted Context7 fallback pattern** (`docs-backend-provider.test.ts` lines 73-84):
```typescript
test("auto without NEULEDGE_CONTEXT_BIN returns setup guidance and no hosted fallback", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({ CONTEXT7_API_KEY: "context7-test-key" }, () => {
		const resolution = resolveDocumentationBackendDetails("auto");
		assert.equal(resolution.preference, "auto");
		assert.equal(resolution.backend, null);
		assert.match(resolution.setupGuidance ?? "", /NEULEDGE_CONTEXT_BIN/);
		assert.match(resolution.setupGuidance ?? "", /does not use hosted Context7/);
	});
});
```

**Local fake binary pattern** (`docs-neuledge.test.ts` lines 50-75):
```typescript
function installMockContextBin(): () => void {
	mkdirSync(dirname(TEST_BIN), { recursive: true });
	rmSync(CALL_LOG, { force: true });
	writeFileSync(
		TEST_BIN,
		`#!/usr/bin/env node
const { appendFileSync } = require("node:fs");
const args = process.argv.slice(2);
appendFileSync(${JSON.stringify(CALL_LOG)}, JSON.stringify(args) + "\\n");
if (args[0] === "list") {
  process.stdout.write("package\\n@scope/context-query-lib@1.2.3\\n");
  process.exit(0);
}
```

**Lazy boundary source assertion pattern** (`docs-neuledge.test.ts` lines 116-124):
```typescript
test("Neuledge adapter source preserves lazy local command boundary", () => {
	const source = readFileSync("src/resources/extensions/context7/neuledge-backend.ts", "utf8");
	assert.match(source, /context list/);
	assert.match(source, /context query/);
	assert.equal(source.includes(["context", "browse"].join(" ")), false);
	assert.equal(source.includes(["context", "install"].join(" ")), false);
	assert.equal(source.includes(["npx", "--yes"].join(" ")), false);
	assert.equal(source.includes(["shell:", "true"].join(" ")), false);
});
```

Use this style for docs-backend gaps: isolate `DOCUMENTATION_BACKEND`, avoid live Neuledge/Context7, fake the local CLI, and assert lazy local command boundaries.

---

### `src/tests/fetch-page-provider.test.ts` and `src/tests/url-utils.test.ts` (test, request-response/security guard)

**Analog:** `src/tests/fetch-page-provider.test.ts`

**Imports and provider env helper pattern** (lines 1-20):
```typescript
import test from 'node:test'
import assert from 'node:assert/strict'

import { fetchOnePage, registerFetchPageTool } from '../resources/extensions/search-the-web/tool-fetch-page.ts'
import { withSearchEnv } from './search-env-test-helpers.ts'

const PAGE_ENV_KEYS = [
  "JINA_BASE_URL",
  "JINA_API_KEY",
  "OLLAMA_API_KEY",
] as const

type PageEnvKey = typeof PAGE_ENV_KEYS[number]
type PageEnvVars = Partial<Record<PageEnvKey, string | undefined>>

function withPageEnv<T>(
  vars: PageEnvVars,
  fn: () => T | Promise<T>,
): T | Promise<T> {
  return withSearchEnv(vars, fn)
```

**Self-hosted/direct/hosted resolution matrix pattern** (lines 74-115):
```typescript
test('auto uses self-hosted Jina when JINA_BASE_URL is configured', async () => {
  const { resolvePageExtractionProviderDetails } = await import(
    '../resources/extensions/search-the-web/page-extraction-provider.ts'
  )

  withPageEnv(
    {
      JINA_BASE_URL: '  http://127.0.0.1:3000/// ',
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('auto'), {
        preference: 'auto',
        primary: 'self-hosted-jina',
        hosted: false,
        baseUrl: 'http://127.0.0.1:3000',
      })
    },
  )
})

test('auto uses direct extraction without JINA_BASE_URL even when hosted keys exist', async () => {
```

**No hosted auto dispatch pattern** (lines 260-305):
```typescript
test('registered fetch_page auto uses self-hosted Jina from JINA_BASE_URL and keeps content clean', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url, init) => {
        if (url === 'http://127.0.0.1:3000/https://example.com/handbook') {
          const headers = init?.headers as Record<string, string>
          assert.equal(headers.Authorization, undefined)
          assert.equal(headers.Accept, 'text/plain')
          assert.equal(headers['X-Return-Format'], 'markdown')
```

**Private URL dispatch guard pattern** (lines 559-580):
```typescript
test('blocked private URLs fail before any provider dispatch', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        assert.fail(`blocked URL should not be fetched: ${url}`)
      })

      try {
        await assert.rejects(
          () => fetchOnePage('http://localhost/admin', { providerPreference: 'jina-hosted' }),
          /Blocked URL: requests to private\/internal addresses are not allowed\./,
        )
        assert.equal(captured.length, 0)
      } finally {
        restore()
      }
```

Use this for page-extraction gaps and URL guard regression tests: assert dispatch source and `hosted: false` for auto, assert hosted only when explicitly selected, and make blocked URLs fail before any provider call.

---

### `src/tests/onboarding-local-first.test.ts` and related UX tests (test, transform/config hydration)

**Analog:** `src/tests/onboarding-local-first.test.ts`

**Imports pattern** (lines 1-12):
```typescript
import assert from "node:assert/strict";
import test from "node:test";

import { AuthStorage } from "@gsd/pi-coding-agent";
import {
  CLOUD_BOUNDARY_COPY,
  CLOUD_PROVIDERS_LABEL,
  LOCAL_SERVICE_CONFIGS,
  validateServiceConfigValue,
} from "../local-first-setup.js";
import { loadStoredEnvKeys } from "../wizard.js";
import { TOOL_KEYS } from "../resources/extensions/gsd/commands-config.js";
```

**Local-first ordering and wording pattern** (lines 14-21):
```typescript
test("local service setup catalog keeps local-first order and copy", () => {
  assert.deepEqual(
    LOCAL_SERVICE_CONFIGS.map((service) => service.label),
    ["SearXNG", "Neuledge Context", "Jina Reader self-hosted"],
  );
  assert.equal(CLOUD_PROVIDERS_LABEL, "Cloud providers");
  assert.equal(CLOUD_BOUNDARY_COPY, "Cloud providers send requests to third-party services.");
});
```

**Config value validation pattern** (lines 23-45):
```typescript
test("local service validation normalizes base URLs and accepts CLI paths", () => {
  assert.deepEqual(validateServiceConfigValue("searxng", " http://localhost:8080/ "), {
    ok: true,
    value: "http://localhost:8080",
  });
  assert.deepEqual(validateServiceConfigValue("jina-base-url", "http://127.0.0.1:3000/"), {
    ok: true,
    value: "http://127.0.0.1:3000",
  });

  assert.deepEqual(validateServiceConfigValue("neuledge", "/usr/local/bin/neuledge"), {
    ok: true,
    value: "/usr/local/bin/neuledge",
  });
```

**Stored config hydration and env restore pattern** (lines 47-73):
```typescript
test("loadStoredEnvKeys hydrates local service values from auth storage", () => {
  const previous = {
    SEARXNG_BASE_URL: process.env.SEARXNG_BASE_URL,
    NEULEDGE_CONTEXT_BIN: process.env.NEULEDGE_CONTEXT_BIN,
    JINA_BASE_URL: process.env.JINA_BASE_URL,
  };
  delete process.env.SEARXNG_BASE_URL;
  delete process.env.NEULEDGE_CONTEXT_BIN;
  delete process.env.JINA_BASE_URL;

  try {
    const auth = AuthStorage.inMemory({
      searxng: { type: "api_key", key: "http://localhost:8080" },
      neuledge: { type: "api_key", key: "/usr/local/bin/neuledge" },
      "jina-base-url": { type: "api_key", key: "http://127.0.0.1:3000" },
    });
```

Apply this to CLI/web/key-manager/doctor/welcome tests: assert local services before cloud providers, assert "Base URL" and "CLI path" labels, and restore process env in `finally`.

---

### `package.json` command references (config, batch)

**Analog:** `package.json`

**Existing test script pattern** (lines 56-60, 67-68):
```json
"test:unit": "node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --experimental-test-isolation=process --test src/resources/extensions/gsd/tests/*.test.ts src/resources/extensions/gsd/tests/*.test.mjs src/tests/*.test.ts",
"test:integration": "node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --experimental-test-isolation=process --test src/resources/extensions/gsd/tests/*integration*.test.ts src/tests/integration/*.test.ts",
"test": "npm run test:unit && npm run test:integration",
"test:secret-scan": "node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/secret-scan.test.ts",
"secret-scan": "bash scripts/secret-scan.sh",
```

Do not add scripts unless implementation finds a real maintenance gap. Phase 07 should document an explicit `node --import ... --test <file list>` command for focused post-merge checks, then list `npm run test:unit`, `npm run test`, `npm run typecheck:extensions`, `npm run build`, `npm run test:secret-scan`, and `npm run secret-scan` as escalation commands.

## Shared Patterns

### Node Test Runner
**Source:** `package.json` lines 56-60
**Apply to:** All focused test command documentation and any new test files
```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs \
  --experimental-strip-types \
  --experimental-test-isolation=process \
  --test \
  src/tests/provider.test.ts
```

### Environment Isolation
**Source:** `src/tests/provider.test.ts` lines 15, 44-48; `src/tests/docs-backend-provider.test.ts` lines 13-35
**Apply to:** Provider, docs, page extraction, onboarding tests
```typescript
withSearchEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: 'http://localhost:8086' }, () => {
  const result = resolveSearchProvider('auto')
  assert.equal(result, 'searxng')
})
```

### Boundary-Mocked Network Calls
**Source:** `src/tests/llm-context-searxng.test.ts` lines 26-42; `src/tests/fetch-page-provider.test.ts` lines 23-39
**Apply to:** Search, `search_and_read`, and page extraction tests
```typescript
const { captured, restore } = mockFetch((url) => {
  if (url.startsWith("https://r.jina.ai/") || url.includes("api.search.brave.com")) {
    assert.fail(`hosted provider should not be fetched in local-first auto mode: ${url}`);
  }
  return new Response(JSON.stringify({ results: [] }), { status: 200 });
});
try {
  // execute focused tool path
} finally {
  restore();
}
```

### Explicit Hosted Compatibility
**Source:** `src/tests/provider.test.ts` lines 104-124; `src/tests/fetch-page-provider.test.ts` lines 498-526
**Apply to:** Hosted fallback proof tests
```typescript
for (const provider of ['tavily', 'brave', 'ollama'] as const) {
  assert.equal(resolveSearchProvider(provider), provider)
  assert.deepEqual(resolveSearchProviderDetails(provider), {
    preference: provider,
    provider,
  })
}
```

### No Silent Hosted Fallback
**Source:** `src/tests/provider.test.ts` lines 181-200; `src/tests/docs-backend-provider.test.ts` lines 73-84; `src/tests/fetch-page-provider.test.ts` lines 559-580
**Apply to:** SearXNG, Neuledge/Context7, Jina/direct extraction, and private URL guard tests
```typescript
const resolution = resolveDocumentationBackendDetails("auto");
assert.equal(resolution.preference, "auto");
assert.equal(resolution.backend, null);
assert.match(resolution.setupGuidance ?? "", /NEULEDGE_CONTEXT_BIN/);
assert.match(resolution.setupGuidance ?? "", /does not use hosted Context7/);
```

### Fork Docs Are Authoritative
**Source:** `docs/fork/UPSTREAM_MERGE_STRATEGY.md` lines 73-81
**Apply to:** Phase 07 documentation plan
```markdown
Active `.planning` files should link to authoritative fork docs. They should not duplicate full inventory rows or archived invalid roadmap content.
```

## No Analog Found

None. Phase 07 is intentionally an organization/documentation and focused-test-hardening phase. Every likely modified file has an exact or role-match analog in existing focused tests or fork docs.

## Metadata

**Analog search scope:** `src/tests`, `src/resources/extensions/gsd/tests`, `docs/fork`, `package.json`
**Files scanned:** 200+ test/doc/config paths via `rg --files`; 7 strong analog files read with line numbers
**Pattern extraction date:** 2026-05-19
**Non-phase-owned source:** `package.json` is a command reference for docs; do not modify it unless planning discovers a real script gap.
