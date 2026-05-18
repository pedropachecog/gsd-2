# Phase 04: Neuledge Documentation Context - Research

**Researched:** 2026-05-18 [VERIFIED: system date]
**Domain:** TypeScript extension backend selection for local-first documentation lookup [VERIFIED: `.planning/ROADMAP.md`; VERIFIED: `src/resources/extensions/context7/index.ts`]
**Confidence:** MEDIUM [VERIFIED: npm registry; CITED: neuledge.com/docs; VERIFIED: local source audit]

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
## Implementation Decisions

### Backend Selection Pattern
- **D-01:** Follow the Phase 2 SearXNG provider-selection pattern for documentation context: in `auto` mode, a configured local Neuledge backend wins over hosted Context7.
- **D-02:** If Neuledge is explicitly selected but not configured or unavailable, fail with Neuledge setup guidance. Do not silently send documentation queries to hosted Context7.
- **D-03:** If Context7 is explicitly selected and credentialed or otherwise available, keep it working as a hosted compatibility backend.
- **D-04:** If Context7 is explicitly selected but unavailable and Neuledge is configured, fall back to Neuledge with a clear notice that the hosted docs backend is unavailable and the local backend is being used.

### Tool Contract Compatibility
- **D-05:** Preserve the existing agent-facing tools: `resolve_library` and `get_library_docs`.
- **D-06:** Preserve existing input semantics where practical: library lookup first, then docs fetch by library ID with optional focused query/topic and budget.
- **D-07:** Backend-specific differences should be hidden behind a small adapter layer. Any result details added for backend visibility must be additive and must not break existing tool callers or prompt guidance.

### Local-First Messaging
- **D-08:** User-facing status, setup, and error text should describe Neuledge as the local-first documentation backend.
- **D-09:** Context7 should be labeled as hosted/optional where privacy or cost boundaries matter.
- **D-10:** When no documentation backend is configured, guidance should recommend Neuledge/local setup first, then mention Context7 as an explicit hosted fallback.

### Upstream Merge Discipline
- **D-11:** Keep the patch shape close to the Phase 2 search-provider approach: narrow provider resolution, backend adapters, focused tests, and targeted docs updates.
- **D-12:** Preserve lazy invocation. Neuledge integration must not add CLI startup network work or eager heavy imports.
- **D-13:** Update the Context7 row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and the Neuledge docs context row in `docs/fork/UPSTREAM_MERGE_STRATEGY.md` when implementation changes behavior, files, or tests.

### the agent's Discretion
- Exact environment variable names, stored-auth IDs, adapter type names, and test file layout are left to research and planning, bounded by the SearXNG-style selection behavior above.
- Exact Neuledge invocation mechanism is left to research and planning, but it should prefer local/self-hosted operation and remain lazy.

### Claude's Discretion
- Exact environment variable names, stored-auth IDs, adapter type names, and test file layout are left to research and planning, bounded by the SearXNG-style selection behavior above.
- Exact Neuledge invocation mechanism is left to research and planning, but it should prefer local/self-hosted operation and remain lazy.

### Deferred Ideas (OUT OF SCOPE)
None - discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DOCS-01 | Neuledge Context is supported as the preferred local documentation context backend. [VERIFIED: `.planning/REQUIREMENTS.md`] | Use a local Neuledge adapter selected before Context7 in `auto` when configured. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`; CITED: https://neuledge.com/docs] |
| DOCS-02 | Context7 remains available as an optional hosted compatibility backend. [VERIFIED: `.planning/REQUIREMENTS.md`] | Keep existing Context7 API adapter and mark it hosted/optional in messages and fork docs. [VERIFIED: `src/resources/extensions/context7/index.ts`; VERIFIED: `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`] |
| DOCS-03 | The existing `resolve_library` and `get_library_docs` tool surface remains stable unless a planned migration explicitly changes it. [VERIFIED: `.planning/REQUIREMENTS.md`] | Keep tool names and parameter schemas in `src/resources/extensions/context7/index.ts`; add only additive `details.backend` metadata if needed. [VERIFIED: `src/resources/extensions/context7/index.ts:159`; VERIFIED: `src/resources/extensions/context7/index.ts:248`] |
| DOCS-04 | Documentation backend selection is configurable through environment, preferences, or auth storage without hardcoding Context7. [VERIFIED: `.planning/REQUIREMENTS.md`] | Add `documentation_backend` preference plus env/auth hydration for local Neuledge values, mirroring `search_provider` and `SEARXNG_BASE_URL` patterns. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `src/resources/extensions/gsd/preferences-types.ts`] |
| DOCS-05 | Neuledge integration is lazy-loaded or invoked only when documentation tools are used. [VERIFIED: `.planning/REQUIREMENTS.md`] | Keep Neuledge process/package imports inside adapter methods and avoid session-start probes. [VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`; VERIFIED: `src/resources/extensions/context7/index.ts:426`] |
</phase_requirements>

## Summary

Phase 4 should refactor the current Context7-only extension into a stable tool registration layer plus two backend adapters: `neuledge` for local documentation context and `context7` for hosted compatibility. [VERIFIED: `src/resources/extensions/context7/index.ts`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`] The agent-facing tools should remain `resolve_library` and `get_library_docs`; backend choice belongs behind those tools, not in a new tool contract. [VERIFIED: `src/resources/extensions/context7/extension-manifest.json`; VERIFIED: `.planning/REQUIREMENTS.md`]

The recommended Neuledge implementation is local-installed-package first: use the configured `context` CLI or an explicitly configured binary path to list/query installed packages, and do not auto-download registry packages during `auto` docs lookup. [CITED: https://neuledge.com/docs; VERIFIED: `npx --yes @neuledge/context list`; ASSUMED] This keeps Phase 4 aligned with the local-first policy because Neuledge package registry browse/install can contact a configured download server, while installed-package query is local. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md; CITED: https://github.com/neuledge/context]

**Primary recommendation:** Implement `resolveDocumentationBackendDetails()` plus `DocumentationBackend` adapters under `src/resources/extensions/context7/`, use `neuledge` first in `auto` when local Neuledge is configured, and keep Context7 as hosted/optional fallback with focused selection and contract tests. [VERIFIED: `.planning/phases/02-searxng-first-search/02-CONTEXT.md`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`]

## Project Constraints (from AGENTS.md)

- Preserve brownfield safety: do not revert unrelated worktree changes and stage only phase-owned paths. [VERIFIED: `AGENTS.md`]
- Keep changes upstream-portable as small patches against current GSD 2. [VERIFIED: `AGENTS.md`; VERIFIED: `docs/fork/UPSTREAM_MERGE_STRATEGY.md`]
- Keep Node.js 22+ and npm as the runtime baseline. [VERIFIED: `AGENTS.md`; VERIFIED: `package.json`]
- Preserve lazy-loading patterns for loader and extension entrypoints. [VERIFIED: `AGENTS.md`; VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`]
- Preserve Windows, macOS, and Linux behavior for paths, shells, and native modules. [VERIFIED: `AGENTS.md`]
- Do not leak API keys, tokens, local secrets, or realistic credentials into logs, docs, tests, or commits. [VERIFIED: `AGENTS.md`; VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`]
- Start implementation edits through a GSD workflow unless the user explicitly bypasses it. [VERIFIED: `AGENTS.md`]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Agent-facing docs tools | Extension runtime | TUI renderer | Tool registration already lives in `src/resources/extensions/context7/index.ts`, and TUI rendering is local to that extension. [VERIFIED: `src/resources/extensions/context7/index.ts`] |
| Backend selection | Extension runtime | GSD preferences/auth storage | Search provider selection already uses extension-local resolution plus preferences/auth/env reads. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `src/resources/extensions/gsd/preferences-models.ts`] |
| Neuledge docs query | Local process/filesystem | Optional Neuledge registry server | Installed Neuledge docs are local SQLite packages, while package browse/install can use a server. [CITED: https://github.com/neuledge/context; CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md] |
| Context7 docs query | Hosted API | Env/auth storage | Existing Context7 code calls `https://context7.com/api/v2` and optionally sends bearer auth from `CONTEXT7_API_KEY`. [VERIFIED: `src/resources/extensions/context7/index.ts:67`; VERIFIED: `src/resources/extensions/context7/index.ts:73`] |
| Setup/status surfaces | CLI/web onboarding | Extension runtime | Existing setup surfaces list Context7/Jina/search providers outside the docs extension. [VERIFIED: `src/resources/extensions/gsd/commands-config.ts`; VERIFIED: `src/web/onboarding-service.ts`] |

## Standard Stack

### Core

| Library/Tool | Version | Purpose | Why Standard |
|--------------|---------|---------|--------------|
| Node.js | 22.22.3 available; repo requires `>=22.0.0` | Runtime, `fetch`, `AbortSignal`, child process execution | This is the repo baseline and avoids a new runtime. [VERIFIED: `node --version`; VERIFIED: `package.json`] |
| TypeScript / ESM | TypeScript dependency `^5.4.0`; repo `type: module` | Extension implementation | Existing extension code is TypeScript ESM with `.js` import conventions. [VERIFIED: `package.json`; VERIFIED: `AGENTS.md`] |
| `@neuledge/context` CLI | npm registry latest `1.1.0`, published 2026-05-15; local/global `context` command reports `0.5.1` | Local docs package list/query via `context list` and `context query` | Official docs expose `context list`, `context query`, `context serve`, `context browse`, and `context install`; the version mismatch must be verified before coding. [VERIFIED: npm registry; VERIFIED: `npx --yes @neuledge/context --help`; CITED: https://neuledge.com/docs] |
| Existing Context7 extension code | In-repo bundled extension version `1.0.0` | Tool registration, cache, formatting, TUI renderers, hosted adapter seed | This is the existing tool contract and should be refactored, not replaced. [VERIFIED: `src/resources/extensions/context7/extension-manifest.json`; VERIFIED: `src/resources/extensions/context7/index.ts`] |

### Supporting

| Library/Tool | Version | Purpose | When to Use |
|--------------|---------|---------|-------------|
| `@sinclair/typebox` | `^0.34.41` in repo | Tool parameter schemas | Keep existing schema style for `resolve_library` and `get_library_docs`. [VERIFIED: `package.json`; VERIFIED: `src/resources/extensions/context7/index.ts:33`] |
| `@modelcontextprotocol/sdk` | repo dependency `^1.27.1`; npm latest `1.29.0` | MCP protocol support if the implementation chooses an MCP client/server bridge | Prefer not to build a custom MCP bridge in Phase 4 unless CLI/query adapters are insufficient. [VERIFIED: `package.json`; VERIFIED: npm registry; ASSUMED] |
| `AuthStorage` from `@gsd/pi-coding-agent` | vendored workspace package | Store backend preference/base path/bin config like existing tool/search providers | Existing config/key-manager code already uses this storage for provider settings. [VERIFIED: `src/resources/extensions/gsd/commands-config.ts`; VERIFIED: `src/resources/extensions/gsd/key-manager.ts`] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Lazy CLI adapter for `context list/query` | Direct import from `@neuledge/context` | Direct import would require a new dependency and the public package exports do not expose the `search()` function in `index.d.ts`; CLI behavior is documented and easier to keep optional. [VERIFIED: npm package tarball; CITED: https://github.com/neuledge/context] |
| Installed-package-only Neuledge lookup | Neuledge `browse/install` registry workflow | Registry lookup/download can contact a configured server, so using it automatically would add a new hosted/external dependency boundary. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md; VERIFIED: `npx --yes @neuledge/context browse npm/react`] |
| Native MCP client to Neuledge `serve` | Direct CLI query | MCP would match Neuledge's native model, but it adds process/session management and tool-name translation complexity for only two existing GSD tools. [CITED: https://github.com/neuledge/context; ASSUMED] |

**Installation:**

```bash
# Runtime should not require a hard dependency if users provide a local context CLI.
npm view @neuledge/context version
npx --yes @neuledge/context --help
```

**Version verification:** `npm view @neuledge/context version description time --json` returned `1.1.0` with modified timestamp `2026-05-15T09:56:50.739Z`, but `npx --yes @neuledge/context --version` printed `0.5.1` in this environment. [VERIFIED: npm registry; VERIFIED: command output] Planner should include a Wave 0 verification task for the exact CLI version and output formats before implementation. [VERIFIED: command output]

## Architecture Patterns

### System Architecture Diagram

```text
Agent calls resolve_library/get_library_docs
  |
  v
Existing context7 extension tool registration
  |
  v
resolveDocumentationBackendDetails(preference/env/auth)
  |
  +-- explicit neuledge -> Neuledge configured?
  |       | yes -> Neuledge adapter: local context list/query
  |       | no  -> setup guidance, no hosted fallback
  |
  +-- explicit context7 -> Context7 available?
  |       | yes -> Context7 adapter: hosted API
  |       | no + Neuledge configured -> Neuledge adapter with notice
  |       | no + no Neuledge -> hosted setup guidance
  |
  +-- auto -> Neuledge configured?
          | yes -> Neuledge adapter
          | no + Context7 available -> Context7 adapter as hosted optional
          | no -> local-first setup guidance
```

All arrows and branches reflect Phase 4 decisions and Phase 2 fallback precedent. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`; VERIFIED: `.planning/phases/02-searxng-first-search/02-CONTEXT.md`]

### Recommended Project Structure

```text
src/resources/extensions/context7/
├── index.ts                 # stable tool registration and renderers
├── backend.ts               # backend types and resolution
├── context7-backend.ts      # hosted API adapter from existing code
├── neuledge-backend.ts      # lazy local Neuledge CLI/package adapter
└── format.ts                # shared library/docs formatting if extracted

src/tests/
├── docs-backend-provider.test.ts
├── docs-neuledge.test.ts
└── docs-context7-compat.test.ts
```

This structure keeps Phase 4 changes under the root extension surface and focused tests, matching upstream merge rules. [VERIFIED: `docs/fork/UPSTREAM_MERGE_STRATEGY.md`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`]

### Pattern 1: Provider Resolution Mirrors Search

**What:** Add `DocumentationBackendPreference = "neuledge" | "context7" | "auto"` and `resolveDocumentationBackendDetails()` returning `{ preference, backend, notice?, setupGuidance? }`. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`]

**When to use:** Every `resolve_library` and `get_library_docs` execution should resolve the backend at call time so env/auth updates work without process restart where existing patterns allow it. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `src/resources/extensions/gsd/commands-config.ts`]

**Example:**

```typescript
// Source: src/resources/extensions/search-the-web/provider.ts
export type DocumentationBackend = "neuledge" | "context7";
export type DocumentationBackendPreference = DocumentationBackend | "auto";

export interface DocumentationBackendResolution {
  preference: DocumentationBackendPreference;
  backend: DocumentationBackend | null;
  notice?: string;
  setupGuidance?: string;
}
```

### Pattern 2: Stable Tool Registration With Adapter Dispatch

**What:** Keep `pi.registerTool({ name: "resolve_library" ... })` and `pi.registerTool({ name: "get_library_docs" ... })` in `index.ts`, but replace hardcoded Context7 fetches with `backend.resolveLibrary()` and `backend.getLibraryDocs()`. [VERIFIED: `src/resources/extensions/context7/index.ts`]

**When to use:** Use this when preserving tool names, parameter schemas, prompt snippets, and renderers while changing the backend implementation. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `src/resources/extensions/context7/extension-manifest.json`]

**Example:**

```typescript
// Source: src/resources/extensions/context7/index.ts; planned adapter shape
const resolution = resolveDocumentationBackendDetails(params.backend);
if (!resolution.backend) return setupGuidanceResult(resolution);
const backend = createDocumentationBackend(resolution.backend);
return await backend.getLibraryDocs({ libraryId, query, tokens, signal });
```

### Pattern 3: Lazy Neuledge Invocation

**What:** Check only cheap configuration at module/session startup; spawn `context` or dynamically import Neuledge code only inside tool execution. [VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`; VERIFIED: `src/resources/extensions/context7/index.ts`]

**When to use:** Use this for `DOCS-05` and startup performance constraints. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `AGENTS.md`]

**Example:**

```typescript
// Source: Node.js standard child_process pattern; exact command args require Wave 0 verification.
const child = spawn(neuledgeBin, ["query", libraryId, query], {
  stdio: ["ignore", "pipe", "pipe"],
  signal,
});
```

### Anti-Patterns to Avoid

- **New agent-facing tools:** Do not expose `get_docs`, `search_packages`, or `download_package` directly to agents in Phase 4; keep `resolve_library` and `get_library_docs`. [VERIFIED: `.planning/REQUIREMENTS.md`; CITED: https://github.com/neuledge/context]
- **Automatic Neuledge registry downloads:** Do not call `context install` or `download_package` automatically in `auto` mode without an explicit plan because registry access is a hosted/external dependency boundary. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md; VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`; ASSUMED]
- **Session-start Neuledge probe:** Do not spawn `context list`, start MCP, or query Context7 from `session_start`; it risks CLI startup regression. [VERIFIED: `AGENTS.md`; VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`]
- **Context7 free-tier warning in local-first mode:** The current startup warning should be removed or narrowed so local Neuledge users are not told they need Context7. [VERIFIED: `src/resources/extensions/context7/index.ts:426`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Full-text docs search | Custom SQLite FTS parser/query layer in GSD | Neuledge `context query` or Neuledge package APIs | Neuledge packages already use SQLite FTS5 and package metadata. [CITED: https://neuledge.com/; VERIFIED: npm package tarball] |
| Hosted Context7 API client from scratch | A second Context7 implementation | Extract existing Context7 fetch helpers into `context7-backend.ts` | Existing code already handles headers, errors, caches, token budgets, and truncation. [VERIFIED: `src/resources/extensions/context7/index.ts`] |
| Backend preference system | One-off env-only switch | Mirror `search_provider` preference/env/auth resolution | Phase 2 established this fork's provider-selection pattern. [VERIFIED: `.planning/phases/02-searxng-first-search/02-CONTEXT.md`; VERIFIED: `src/resources/extensions/search-the-web/provider.ts`] |
| MCP protocol client | Custom JSON-RPC bridge to Neuledge MCP | Use CLI/package adapter unless Wave 0 proves MCP is necessary | MCP adds session lifecycle and tool translation while GSD needs only two stable tools. [CITED: https://github.com/neuledge/context; ASSUMED] |
| Secret masking | New redaction regexes | Reuse existing key-manager/onboarding masking and secret-scan scripts | Existing project already has secret scanning and credential display patterns. [VERIFIED: `src/resources/extensions/gsd/key-manager.ts`; VERIFIED: `scripts/secret-scan.sh`] |

**Key insight:** The hard part is not documentation search itself; it is preserving local-first backend selection, lazy invocation, and the existing GSD tool contract while avoiding a new hidden hosted registry dependency. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`; CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md]

## Common Pitfalls

### Pitfall 1: Treating Neuledge Registry Access As Purely Local

**What goes wrong:** `resolve_library` calls `context browse` or `download_package` in `auto` and silently contacts the default Neuledge package server. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md; VERIFIED: `npx --yes @neuledge/context browse npm/react`]
**Why it happens:** Neuledge is local-first for installed package queries, but registry browse/download are separate server-backed operations. [CITED: https://github.com/neuledge/context; CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md]
**How to avoid:** In Phase 4, make Neuledge resolution use installed packages first and return setup guidance for missing packages. [ASSUMED]
**Warning signs:** Tests require network, `context install`, `downloadPackage()`, or `searchPackages()` during normal docs lookup. [VERIFIED: npm package tarball]

### Pitfall 2: Breaking Agent Tool Prompting

**What goes wrong:** Agents are trained by prompt snippets to call `resolve_library` before `get_library_docs`; changing tool names or required IDs breaks existing workflows. [VERIFIED: `src/resources/extensions/context7/index.ts`; VERIFIED: `src/resources/GSD-WORKFLOW.md`]
**Why it happens:** Neuledge's native MCP tool is named `get_docs`, not `get_library_docs`. [VERIFIED: npm package tarball; CITED: https://github.com/neuledge/context]
**How to avoid:** Translate internally: `libraryName`/`libraryId` in GSD maps to installed Neuledge package names such as `react@19.0.0`. [CITED: https://github.com/neuledge/context; ASSUMED]
**Warning signs:** Manifest tools change away from `["resolve_library", "get_library_docs"]`. [VERIFIED: `src/resources/extensions/context7/extension-manifest.json`]

### Pitfall 3: Eager Process Spawning

**What goes wrong:** The extension spawns `context serve`, `context list`, or `npx` during session startup, adding startup latency and network/process risk. [VERIFIED: `AGENTS.md`; CITED: https://neuledge.com/docs]
**Why it happens:** Neuledge docs often describe long-running MCP server setup. [CITED: https://neuledge.com/docs; CITED: https://github.com/neuledge/context]
**How to avoid:** Start no Neuledge process until a docs tool executes; cache results in-session after first use. [VERIFIED: `src/resources/extensions/context7/index.ts`; ASSUMED]
**Warning signs:** New code under `pi.on("session_start")` invokes Neuledge. [VERIFIED: `src/resources/extensions/context7/index.ts:426`]

### Pitfall 4: Version/CLI Format Drift

**What goes wrong:** Parser tests pass against one CLI version but users have another output format. [VERIFIED: command output]
**Why it happens:** npm metadata says `@neuledge/context@1.1.0`, while this environment's `context` command and `npx --yes @neuledge/context --version` reported `0.5.1`. [VERIFIED: npm registry; VERIFIED: command output]
**How to avoid:** Add Wave 0 verification for `context --version`, `context list`, `context query`, and selected output parsing; prefer robust parsing and setup guidance over brittle assumptions. [VERIFIED: command output]
**Warning signs:** Tests assert exact human-readable CLI lines instead of normalized parser behavior. [ASSUMED]

## Code Examples

Verified patterns from official and local sources:

### Search-Style Backend Resolution

```typescript
// Source: src/resources/extensions/search-the-web/provider.ts
export function resolveSearchProviderDetails(overridePreference?: string): SearchProviderResolution {
  const searxngBaseUrl = getSearxngBaseUrl();
  const hasSearxng = searxngBaseUrl.length > 0;
  const pref = resolveEffectivePreference(overridePreference);
  if (pref === "auto") {
    if (hasSearxng) return { preference: pref, provider: "searxng" };
  }
  return { preference: pref, provider: null };
}
```

### Existing Context7 Tool Contract

```typescript
// Source: src/resources/extensions/context7/index.ts
pi.registerTool({
  name: "get_library_docs",
  parameters: Type.Object({
    libraryId: Type.String({ description: "Context7 library ID from resolve_library" }),
    query: Type.Optional(Type.String({ description: "Specific topic to focus the docs on" })),
    tokens: Type.Optional(Type.Number({ minimum: 500, maximum: 10000 })),
  }),
  async execute(_toolCallId, params, signal) {
    // Dispatch to selected backend here.
  },
});
```

### Neuledge CLI Capability To Verify

```bash
# Source: @neuledge/context CLI help in this environment
context list
context query "react@19.0.0" "useEffect cleanup"
context browse npm/react
```

Neuledge CLI help documents `list`, `query`, `browse`, `install`, and `serve`; only `list/query` should be in the default local docs path for Phase 4. [VERIFIED: `npx --yes @neuledge/context --help`; ASSUMED]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Context7-only hosted docs lookup | Neuledge local installed docs first, Context7 hosted optional | Phase 4 requirement set on 2026-05-12 | Planner should create an adapter boundary instead of replacing tool names. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `.planning/STATE.md`] |
| Context7 startup warning when no key | Local-first no-backend guidance recommending Neuledge setup first | Phase 4 target | Startup should not imply Context7 is required. [VERIFIED: `src/resources/extensions/context7/index.ts:426`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`] |
| Search provider precedence as hosted-key-first | SearXNG wins in auto when configured | Phase 2 completed 2026-05-13 | Docs backend selection should mirror this pattern. [VERIFIED: `.planning/ROADMAP.md`; VERIFIED: `.planning/phases/02-searxng-first-search/02-CONTEXT.md`] |

**Deprecated/outdated:**
- Treating Context7 as the only documentation context backend is outdated for this fork. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`]
- Prompt text that says "Search Context7" should be changed to backend-neutral or local-first wording. [VERIFIED: `src/resources/extensions/context7/index.ts:163`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Default Neuledge `resolve_library` should search installed local packages only and return setup guidance rather than automatically browsing/downloading from the registry. | Summary, Common Pitfalls | If users expect auto registry install, Phase 4 may feel less seamless; if automatic registry use is added, docs inventory must add a new hosted dependency row. |
| A2 | CLI adapter is preferable to adding `@neuledge/context` as a runtime dependency or building an MCP client. | Standard Stack, Don't Hand-Roll | If the CLI output is unstable or unavailable, planner may need to switch to a package/MCP adapter. |
| A3 | Mapping GSD `libraryId` to Neuledge installed package names like `name@version` is acceptable. | Common Pitfalls | If Neuledge IDs differ materially, adapter parsing and prompt guidance must change. |

## Resolved Planning Decisions

1. **Neuledge command/API target**
   - What we know: Official docs expose `context query <library> <topic>`, `context list`, and `context serve`; npm package exports `ContextServer`, `PackageStore`, and package download/search helpers. [CITED: https://neuledge.com/docs; VERIFIED: npm package tarball]
   - Decision: Plan 04-01 Wave 0 resolves the exact Neuledge CLI/API shape before implementation by recording sanitized `context --version`, `context --help`, `context list --help`, `context query --help`, and parser-contract outputs in `04-NEULEDGE-CLI-SPIKE.md`. Implementation plans then target only the verified `context list` and `context query` path through `NEULEDGE_CONTEXT_BIN`; if Wave 0 shows the local CLI shape is unusable, the executor must update the spike note and adapter task summary rather than guessing. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-01-PLAN.md`; VERIFIED: command output]

2. **Neuledge registry browse/download scope**
   - What we know: Neuledge registry browse/download uses a configurable server and default server URL. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md]
   - Decision: Registry browse/download stays out of Phase 4 unless explicitly configured in a later user decision. Phase 4 must not call `context browse`, `context install`, `downloadPackage`, or `searchPackages` during normal docs lookup; missing local packages return setup guidance instead of contacting a registry. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-02-PLAN.md`]

3. **Docs backend preference and auth names**
   - What we know: Search preference lives in preferences/auth with `search_provider`, and env/base URL credentials are hydrated through existing setup surfaces. [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `src/resources/extensions/gsd/preferences-types.ts`; VERIFIED: `src/wizard.ts`]
   - Decision: Lock Phase 4 to `documentation_backend?: "neuledge" | "context7" | "auto"` as the preference/auth key, `DOCUMENTATION_BACKEND` as the environment override, and `NEULEDGE_CONTEXT_BIN` as the local Neuledge CLI path. Context7 remains keyed by existing `CONTEXT7_API_KEY`. User-facing setup/status labels are `Neuledge Context` for the local backend and `Context7 Docs (hosted optional)` for hosted compatibility. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-01-PLAN.md`; VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-03-PLAN.md`]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | TypeScript tests and runtime | yes | `v22.22.3` | None needed; repo requires Node 22+. [VERIFIED: `node --version`; VERIFIED: `package.json`] |
| npm | Package metadata verification and test scripts | yes | `10.9.8` available; `packageManager` declares `npm@10.9.3` | Use repo npm scripts. [VERIFIED: `npm --version`; VERIFIED: `package.json`] |
| `context` CLI | Neuledge local adapter | yes, but version mismatch | `context --version` printed `0.5.1`; npm latest is `1.1.0` | Use explicit `NEULEDGE_CONTEXT_BIN` guidance and Wave 0 verification. [VERIFIED: command output; VERIFIED: npm registry] |
| Context7 API access | Hosted compatibility adapter | network available in existing code path | API version is hardcoded as `https://context7.com/api/v2` | Keep existing fetch adapter. [VERIFIED: `src/resources/extensions/context7/index.ts`] |
| Graphify knowledge graph | Semantic context discovery | no | disabled and no `.planning/graphs/graph.json` found | Continue with direct source/document reads. [VERIFIED: graphify status command] |

**Missing dependencies with no fallback:**
- None for research; implementation must not require live Context7 or live Neuledge registry in unit tests. [VERIFIED: local test patterns; ASSUMED]

**Missing dependencies with fallback:**
- Neuledge current CLI behavior is uncertain; fallback is a Wave 0 verification task and setup guidance. [VERIFIED: command output]

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | yes | Keep Context7 bearer token in env/auth storage only; Neuledge local query should not need a token. [VERIFIED: `src/resources/extensions/context7/index.ts`; CITED: https://neuledge.com/docs] |
| V3 Session Management | no | No browser session is added in Phase 4. [VERIFIED: `.planning/ROADMAP.md`] |
| V4 Access Control | yes | Do not expose private Neuledge package registry auth or platform cookies in logs; if using `~/.context/auth.json`, treat it as external secret state. [VERIFIED: npm package tarball; CITED: https://github.com/neuledge/context] |
| V5 Input Validation | yes | Validate backend preference enum and sanitize library/topic strings before process args. [VERIFIED: `src/resources/extensions/gsd/preferences-validation.ts`; ASSUMED] |
| V6 Cryptography | yes | Do not implement crypto; rely on existing AuthStorage and OS file permissions where applicable. [VERIFIED: `src/resources/extensions/gsd/key-manager.ts`; VERIFIED: npm package tarball] |

### Known Threat Patterns for Docs Backend

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Secret leakage in error text | Information Disclosure | Redact env/token-like text and avoid dumping stderr wholesale. [VERIFIED: `src/web/onboarding-service.ts`; VERIFIED: `docs/fork/LOCAL_FIRST_POLICY.md`] |
| Shell injection through library/topic | Tampering/Elevation | Use `spawn`/`execFile` with argument arrays, not shell strings. [ASSUMED] |
| Hidden hosted fallback from local backend | Information Disclosure | Explicit Neuledge failures must not send docs queries to Context7. [VERIFIED: `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md`] |
| Registry server contact during local lookup | Information Disclosure | Default Neuledge adapter should query installed packages only. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md; ASSUMED] |
| Excess output from docs query | Denial of Service | Reuse existing `truncateHead`, `DEFAULT_MAX_LINES`, and `DEFAULT_MAX_BYTES` guards. [VERIFIED: `src/resources/extensions/context7/index.ts`] |

## Sources

### Primary (HIGH confidence)
- `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md` - locked Phase 4 decisions and scope. [VERIFIED: file read]
- `.planning/REQUIREMENTS.md` - DOCS-01 through DOCS-05. [VERIFIED: file read]
- `.planning/ROADMAP.md` - Phase 4 goal, success criteria, and plan split. [VERIFIED: file read]
- `src/resources/extensions/context7/index.ts` - existing tool contract, Context7 hosted API, cache, truncation, and startup warning. [VERIFIED: file read]
- `src/resources/extensions/search-the-web/provider.ts` - provider-selection precedent. [VERIFIED: file read]
- `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - local-first and merge discipline. [VERIFIED: file read]
- npm registry for `@neuledge/context` and `@modelcontextprotocol/sdk`. [VERIFIED: npm registry]
- Neuledge official docs and GitHub README. [CITED: https://neuledge.com/docs; CITED: https://github.com/neuledge/context]

### Secondary (MEDIUM confidence)
- Neuledge raw `SERVER_SPEC.md` for package registry server API and package schema. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md]
- `@neuledge/context@1.1.0` npm tarball declarations and built JS inspected via `npm pack`. [VERIFIED: npm package tarball]

### Tertiary (LOW confidence)
- Recommended installed-package-only behavior is a local-first interpretation, not a Neuledge official mandate. [ASSUMED]

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - npm and official docs were verified, but CLI version output conflicted with registry metadata. [VERIFIED: npm registry; VERIFIED: command output]
- Architecture: HIGH - existing Context7 extension and Phase 2 provider precedent are clear. [VERIFIED: `src/resources/extensions/context7/index.ts`; VERIFIED: `src/resources/extensions/search-the-web/provider.ts`]
- Pitfalls: MEDIUM - registry/local boundary is documented, but exact desired Neuledge registry behavior is a planning decision. [CITED: https://raw.githubusercontent.com/neuledge/context/main/SERVER_SPEC.md; ASSUMED]

**Research date:** 2026-05-18 [VERIFIED: system date]
**Valid until:** 2026-05-25 for Neuledge CLI/API details; 2026-06-17 for repo-local architecture. [ASSUMED]
