# Phase 06: Local-First Onboarding And Provider UX - Research

**Researched:** 2026-05-19
**Domain:** CLI onboarding, web onboarding, provider configuration UX, key-manager/status surfaces [VERIFIED: .planning/ROADMAP.md]
**Confidence:** HIGH [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/onboarding.ts][VERIFIED: src/web/onboarding-service.ts]

<user_constraints>
## User Constraints (from CONTEXT.md)

> Source: copied from `.planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md`. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

### Locked Decisions

#### Local-First Setup Ordering
- **D-01:** CLI onboarding/setup should present the local/self-hosted stack first: local model setup, SearXNG, Neuledge Context, and self-hosted Jina before cloud providers.
- **D-02:** Web onboarding should actively allow users to configure local service values during onboarding, including base URLs and local CLI paths. It should not only show passive readiness.
- **D-03:** Missing local services should not block onboarding. They are encouraged and visible, but users can continue without configuring them.
- **D-04:** Onboarding should include practical inline examples for local setup values, such as `SEARXNG_BASE_URL=http://localhost:8080`, rather than relying only on external docs.

#### Credential And Service Configuration Model
- **D-05:** User-facing setup surfaces should separate **Local services** from **Cloud providers**. Base URLs and CLI paths should not be visually treated as API keys.
- **D-06:** To keep the patch small and portable, planning should prefer reusing existing auth storage for local service values, with non-secret value labels and safe display masking, unless research finds a concrete blocker.
- **D-07:** SearXNG, Neuledge, and self-hosted Jina inputs should be described as service configuration: `Base URL` or `CLI path`, never `API key`.
- **D-08:** Local service validation should be lightweight when possible: URL shape checks or path existence checks are acceptable, but onboarding should not require live network/service calls to continue.

#### Status And Welcome Language
- **D-09:** The CLI welcome screen should show compact local readiness badges, such as `SearXNG local`, `Neuledge local`, and `Jina self-hosted`, while showing cloud-provider badges only when those are explicitly configured.
- **D-10:** Status surfaces should continue showing local-first setup hints until local services are configured. Keep the hints concise enough that startup/status surfaces do not become full reports.
- **D-11:** Web onboarding/status should emphasize configured local services and explicit cloud fallbacks, so users can quickly see the privacy/cost boundary.
- **D-12:** Source/status labels should use plain terms: `local/self-hosted`, `direct local`, `cloud provider`, and `explicit cloud fallback`.

#### Cloud Provider Presentation
- **D-13:** Use **Cloud providers** as the grouping label from now on. Do not use `Hosted optional`; it is ambiguous because it can read as if the same service can optionally be hosted or self-hosted.
- **D-14:** Cloud providers should appear after local/self-hosted services in onboarding and setup lists.
- **D-15:** Use brief cloud boundary copy: `Cloud providers send requests to third-party services.` Do not add extra wording like `Local services stay on infrastructure you configure` unless a later UI-specific plan needs it.
- **D-16:** If both local and cloud options are configured, status should show the effective local default plus cloud availability as an explicit fallback.
- **D-17:** Cloud setup should remain easy from onboarding, but it should come after local setup and use clear cloud-provider labeling.

### Claude's Discretion

- Exact component layout, icon choices, badge styling, and short-form copy can be decided during planning and implementation, bounded by the decisions above and existing UI patterns.
- Exact internal helper names and catalog file splits can be decided during planning, but the user-facing grouping must distinguish Local services from Cloud providers.

### Deferred Ideas (OUT OF SCOPE)

None - discussion stayed within Phase 06 scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UX-01 | CLI onboarding presents local/self-hosted setup paths before paid API-key paths. [VERIFIED: .planning/REQUIREMENTS.md] | `src/onboarding.ts` owns the first-run CLI wizard and currently orders hosted setup before SearXNG/tool values, so plan work there first. [VERIFIED: src/onboarding.ts] |
| UX-02 | Web onboarding exposes local model, SearXNG, Neuledge Context, and self-hosted page reader configuration. [VERIFIED: .planning/REQUIREMENTS.md] | `src/web/onboarding-service.ts`, `web/app/api/onboarding/route.ts`, and `web/components/gsd/onboarding-gate.tsx` own web onboarding state, API actions, and presentation. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: web/components/gsd/onboarding-gate.tsx] |
| UX-03 | Key manager and setup commands distinguish API keys from local service base URLs. [VERIFIED: .planning/REQUIREMENTS.md] | `commands-config.ts` already has Base URL and CLI path entries, while `key-manager.ts` still has provider-category and message paths that can display local values as keys. [VERIFIED: src/resources/extensions/gsd/commands-config.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts] |
| UX-04 | Welcome/status surfaces show configured local services without implying paid APIs are required. [VERIFIED: .planning/REQUIREMENTS.md] | `welcome-screen.ts` currently prints compact badges for hosted tool env vars, and `doctor-providers.ts` currently reports optional provider state with key-oriented language. [VERIFIED: src/welcome-screen.ts][VERIFIED: src/resources/extensions/gsd/doctor-providers.ts] |
| UX-05 | Existing hosted provider flows continue to work when explicitly configured. [VERIFIED: .planning/REQUIREMENTS.md] | Existing hosted provider flows live in the same onboarding/key-manager/web paths and are covered by provider, key-manager, and web onboarding contract tests that should remain in the focused run set. [VERIFIED: src/tests/provider.test.ts][VERIFIED: src/resources/extensions/gsd/tests/key-manager.test.ts][VERIFIED: src/tests/web-onboarding-contract.test.ts] |
</phase_requirements>

## Summary

Phase 06 should be planned as an additive UX/catalog pass over existing runtime provider behavior, not as a new provider implementation phase. [VERIFIED: .planning/ROADMAP.md][VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md] Phases 02, 04, and 05 already established SearXNG, Neuledge Context, and self-hosted Jina runtime contracts, so Phase 06 should make onboarding, setup, key-manager, welcome/status, and web presentation match those contracts. [VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md]

The most important planning risk is split ownership: local service values appear in CLI onboarding, `/gsd config`, key-manager dashboards/actions, startup env hydration, web onboarding state, web API actions, web UI components, welcome badges, and provider doctor/status messaging. [VERIFIED: src/onboarding.ts][VERIFIED: src/wizard.ts][VERIFIED: src/resources/extensions/gsd/commands-config.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: web/components/gsd/onboarding/step-optional.tsx][VERIFIED: src/welcome-screen.ts][VERIFIED: src/resources/extensions/gsd/doctor-providers.ts] The planner should assign work by surface and shared catalog helpers so the same local/cloud grouping and value labels do not drift. [VERIFIED: src/resources/extensions/gsd/commands-config.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts]

**Primary recommendation:** Reuse existing auth storage for local service values, add provider metadata that separates `Local services` from `Cloud providers`, hydrate `SEARXNG_BASE_URL`, `NEULEDGE_CONTEXT_BIN`, and `JINA_BASE_URL` consistently, and validate local entries with URL/path shape checks only. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/wizard.ts][VERIFIED: packages/pi-coding-agent/src/auth/index.ts]

## Project Constraints (from AGENTS.md)

- The worktree is intentionally dirty, and planning/implementation must not revert or mix unrelated local changes. [VERIFIED: AGENTS.md]
- Local changes should stay small and portable against current upstream GSD 2. [VERIFIED: AGENTS.md]
- Node.js 22+ and npm are the runtime/package-manager baseline declared by the project. [VERIFIED: AGENTS.md][VERIFIED: package.json]
- Loader and extension entrypoints should preserve lazy-loading patterns to avoid startup regressions. [VERIFIED: AGENTS.md][VERIFIED: src/loader.ts][VERIFIED: src/onboarding.ts]
- Windows, macOS, and Linux behavior must remain covered because native modules, paths, shells, and symlinks are platform-sensitive. [VERIFIED: AGENTS.md]
- Search/provider work must avoid leaking API keys, tokens, or local secrets into logs, docs, tests, or commits. [VERIFIED: AGENTS.md]
- The repo uses ESM TypeScript with NodeNext module semantics and `.js` extensions in source imports. [VERIFIED: AGENTS.md][VERIFIED: tsconfig.json]
- Root tests use Node's built-in test runner with TypeScript stripping and the repo resolver hook. [VERIFIED: AGENTS.md][VERIFIED: package.json]
- Workflow state is disk-first, with `.gsd/` as the active runtime workflow state location for v2. [VERIFIED: AGENTS.md]
- Before file-changing work, project workflow guidance says to start through a GSD command; this research invocation is already a GSD phase research operation. [VERIFIED: AGENTS.md][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|--------------|----------------|-----------|
| CLI first-run onboarding | CLI / Agent Runtime | Disk auth state | `src/onboarding.ts` owns first-run flow and writes provider values through `AuthStorage`. [VERIFIED: src/onboarding.ts] |
| CLI setup command catalog | CLI / GSD Extension | Disk auth state | `commands-config.ts` owns `/gsd config` tool setup entries and writes values into auth storage/env vars. [VERIFIED: src/resources/extensions/gsd/commands-config.ts] |
| Key manager grouping and labels | CLI / GSD Extension | Disk auth state | `key-manager.ts` owns provider registry, dashboard formatting, add/remove/test flows, and value display masking. [VERIFIED: src/resources/extensions/gsd/key-manager.ts] |
| Startup env hydration | CLI / Agent Runtime | Disk auth state | `src/wizard.ts` copies stored credentials into process env before providers execute. [VERIFIED: src/wizard.ts] |
| Web onboarding state and persistence | Frontend Server / API Route | Disk auth state | `src/web/onboarding-service.ts` builds onboarding state and `web/app/api/onboarding/route.ts` dispatches onboarding actions. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts] |
| Web onboarding presentation | Browser / Client | Frontend Server / API Route | `web/components/gsd/onboarding-gate.tsx` orchestrates web steps and child components render provider/setup state from API responses. [VERIFIED: web/components/gsd/onboarding-gate.tsx][VERIFIED: web/components/gsd/onboarding/step-optional.tsx] |
| Welcome and status readiness | CLI / Agent Runtime | Provider env/auth state | `welcome-screen.ts` renders startup badges and `doctor-providers.ts` reports optional provider readiness. [VERIFIED: src/welcome-screen.ts][VERIFIED: src/resources/extensions/gsd/doctor-providers.ts] |
| Runtime provider selection | API / Backend Provider Layer | CLI/Web setup surfaces | Search, docs, and page extraction provider selection already come from prior phases; Phase 06 should not change those runtime defaults except where setup metadata must hydrate them. [VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md] |

## Standard Stack

### Core

| Library / Surface | Version | Purpose | Why Standard |
|-------------------|---------|---------|--------------|
| Node.js | Project requires `>=22.0.0`; local runtime is `v22.22.3`. [VERIFIED: package.json][VERIFIED: node --version] | Runs the CLI, tests, and web/service build scripts. [VERIFIED: package.json] | This is the declared project baseline. [VERIFIED: package.json] |
| npm / npx | Project package manager is declared as npm; local npm/npx are `10.9.8`. [VERIFIED: package.json][VERIFIED: npm --version][VERIFIED: npx --version] | Runs package scripts and registry checks. [VERIFIED: package.json] | The repo declares npm workspaces and package-manager metadata. [VERIFIED: package.json] |
| TypeScript / NodeNext | Root project is strict TypeScript with NodeNext conventions. [VERIFIED: tsconfig.json][VERIFIED: AGENTS.md] | Implements CLI, extension, web service, and tests. [VERIFIED: AGENTS.md] | Existing imports and emitted runtime surfaces assume this convention. [VERIFIED: tsconfig.json][VERIFIED: AGENTS.md] |
| `AuthStorage` / `StoredCredential` | Vendored workspace API. [VERIFIED: packages/pi-coding-agent/src/auth/index.ts] | Stores provider values used by onboarding, wizard hydration, key manager, and web onboarding. [VERIFIED: src/onboarding.ts][VERIFIED: src/wizard.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/web/onboarding-service.ts] | User decision D-06 directs reuse of existing auth storage for local service values unless a blocker appears. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| `@clack/prompts` | Project range is `^1.1.0`; npm latest checked as `1.4.0`, published 2026-05-12. [VERIFIED: package.json][VERIFIED: npm view @clack/prompts version][VERIFIED: npm view @clack/prompts time --json] | Renders interactive CLI onboarding prompts. [VERIFIED: src/onboarding.ts] | Existing onboarding lazy-loads it through `loadClack()`. [VERIFIED: src/onboarding.ts] |
| `picocolors` | Project range is `^1.1.1`; npm latest checked as `1.1.1`, published 2024-10-16. [VERIFIED: package.json][VERIFIED: npm view picocolors version][VERIFIED: npm view picocolors time --json] | Provides CLI color formatting in onboarding. [VERIFIED: src/onboarding.ts] | Existing onboarding lazy-loads it through `loadPico()`. [VERIFIED: src/onboarding.ts] |
| Next.js | Web package uses `16.1.6`; npm latest checked as `16.2.6`, published 2026-05-07. [VERIFIED: web/package.json][VERIFIED: npm view next version][VERIFIED: npm view next time --json] | Hosts web onboarding pages and API routes. [VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: web/components/gsd/onboarding-gate.tsx] | Phase 06 should use the existing web app stack rather than upgrading framework versions. [VERIFIED: web/package.json][VERIFIED: .planning/ROADMAP.md] |
| React | Web package uses `19.2.4`; npm latest checked as `19.2.6`, published 2026-05-06. [VERIFIED: web/package.json][VERIFIED: npm view react version][VERIFIED: npm view react time --json] | Renders web onboarding components. [VERIFIED: web/components/gsd/onboarding-gate.tsx] | Phase 06 is a UX/config change over existing React components. [VERIFIED: web/components/gsd/onboarding-gate.tsx][VERIFIED: .planning/ROADMAP.md] |
| Node test runner | Built into Node; root scripts invoke `node --test` with strip-types/resolver hooks. [VERIFIED: package.json] | Runs focused TypeScript tests for CLI, provider, key-manager, and web contracts. [VERIFIED: package.json][VERIFIED: src/tests/web-onboarding-contract.test.ts][VERIFIED: src/resources/extensions/gsd/tests/key-manager.test.ts] | Existing test infrastructure already covers the impacted surfaces. [VERIFIED: .planning/codebase/TESTING.md] |

### Supporting

| Library / Surface | Version | Purpose | When to Use |
|-------------------|---------|---------|-------------|
| Radix UI components | Web package includes Radix primitives such as `@radix-ui/react-tooltip` `1.2.8`; npm latest checked as `1.2.8`. [VERIFIED: web/package.json][VERIFIED: npm view @radix-ui/react-tooltip version] | Provides accessible UI primitives used by web components. [VERIFIED: web/package.json] | Use existing primitives for any input/tooltips/status controls in web onboarding. [VERIFIED: web/components/gsd/onboarding] |
| `lucide-react` | Web package uses `^0.564.0`; npm latest checked as `1.16.0`. [VERIFIED: web/package.json][VERIFIED: npm view lucide-react version] | Provides icons in the web UI. [VERIFIED: web/package.json] | Use existing icon package for local/cloud/status indicators if icons are needed. [VERIFIED: AGENTS.md][VERIFIED: web/package.json] |
| Tailwind CSS | Web package uses Tailwind CSS 4 packages. [VERIFIED: web/package.json] | Styles web onboarding components. [VERIFIED: web/package.json][VERIFIED: web/components/gsd/onboarding-gate.tsx] | Keep visual changes within existing web styling conventions. [VERIFIED: AGENTS.md] |
| Local model `models.json` | User docs define local/custom model entries under `~/.gsd/agent/models.json`. [VERIFIED: docs/custom-models.md] | Configures local or OpenAI-compatible model endpoints. [VERIFIED: docs/custom-models.md][VERIFIED: src/onboarding.ts] | Use it for local model setup rather than adding a new model runtime. [VERIFIED: docs/custom-models.md][VERIFIED: src/onboarding.ts] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Existing `AuthStorage` for local service values | A new separate config database | A new store would increase migration and upstream-portability cost, while D-06 explicitly prefers existing auth storage. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| Existing CLI/web onboarding surfaces | A new standalone setup wizard | Current flow ownership is already split across `src/onboarding.ts`, `src/web/onboarding-service.ts`, and web components, so a new wizard would duplicate state. [VERIFIED: src/onboarding.ts][VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/components/gsd/onboarding-gate.tsx] |
| Shape-only validation for local services | Required live health checks | D-08 says onboarding should not require live network/service calls to continue. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| Existing provider runtime contracts | Rewriting provider precedence | Prior phases already implemented local-first runtime behavior for search, docs, and page extraction. [VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md] |

**Installation:**

```bash
# No new package installation is recommended for Phase 06.
npm install
```

**Version verification:** Recommended external package versions were checked with `npm view` where npm package versions matter, and the project should not upgrade Next/React/lucide as part of this phase because Phase 06 is scoped to local-first onboarding/provider UX. [VERIFIED: npm view @clack/prompts version][VERIFIED: npm view picocolors version][VERIFIED: npm view next version][VERIFIED: npm view react version][VERIFIED: npm view lucide-react version][VERIFIED: .planning/ROADMAP.md]

## Architecture Patterns

### System Architecture Diagram

```text
CLI first run / /gsd config
  -> local/cloud setup catalog
  -> shape validation for Base URL or CLI path
  -> AuthStorage value write
  -> wizard env hydration
  -> provider runtime selection
  -> welcome/status/key-manager display

Web onboarding UI
  -> onboarding API route
  -> OnboardingService catalog/state
  -> AuthStorage value write
  -> bridge/auth refresh
  -> local readiness and cloud fallback presentation

Provider runtime layer
  -> SearXNG search, Neuledge docs, self-hosted Jina page reader
  -> hosted providers only when explicitly configured/selected
```

The primary data flow is setup input to auth storage to env hydration to provider runtime to status surfaces. [VERIFIED: src/onboarding.ts][VERIFIED: src/wizard.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/web/onboarding-service.ts] Hosted provider runtime behavior should remain explicit and compatible. [VERIFIED: .planning/REQUIREMENTS.md][VERIFIED: src/tests/provider.test.ts]

### Recommended Project Structure

```text
src/
- onboarding.ts                         # CLI first-run local-first setup flow
- wizard.ts                             # stored provider value env hydration
- welcome-screen.ts                     # CLI startup local/cloud badges
- web/onboarding-service.ts             # web onboarding state and persistence
- resources/extensions/gsd/
  - commands-config.ts                  # /gsd config setup catalog
  - key-manager.ts                      # provider registry, labels, dashboard, actions
  - doctor-providers.ts                 # status/local-first hints
  - tests/key-manager.test.ts           # key-manager grouping/display tests
web/
- app/api/onboarding/route.ts           # web onboarding POST action dispatch
- components/gsd/onboarding-gate.tsx    # web step orchestration
- components/gsd/onboarding/*.tsx       # web onboarding presentation components
src/tests/
- web-onboarding-contract.test.ts       # web API/state contract tests
- web-onboarding-presentation.test.ts   # web presentation state tests
- welcome-screen.test.ts                # CLI welcome/status output tests
```

This file map matches the phase-owned surfaces identified in roadmap and dependency docs. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md][VERIFIED: .planning/ROADMAP.md]

### Pattern 1: Shared Setup Metadata

**What:** Define local/cloud group, value label, env var, example, and validation kind once per provider/service, then adapt it into CLI, web, key-manager, and status views. [VERIFIED: src/resources/extensions/gsd/commands-config.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts]

**When to use:** Use this when a surface needs to display or save provider setup values. [VERIFIED: src/onboarding.ts][VERIFIED: src/web/onboarding-service.ts]

**Example:**

```typescript
// Source: pattern derived from commands-config.ts and key-manager.ts.
type SetupGroup = "local_services" | "cloud_providers";
type SetupValueKind = "base_url" | "cli_path" | "api_key";

const serviceSetupCatalog = [
  {
    id: "searxng",
    group: "local_services",
    label: "SearXNG",
    env: "SEARXNG_BASE_URL",
    valueLabel: "Base URL",
    validation: "base_url",
    example: "http://localhost:8080",
  },
  {
    id: "neuledge",
    group: "local_services",
    label: "Neuledge Context",
    env: "NEULEDGE_CONTEXT_BIN",
    valueLabel: "CLI path",
    validation: "cli_path",
    example: "/usr/local/bin/neuledge",
  },
  {
    id: "jina-base-url",
    group: "local_services",
    label: "Jina Reader self-hosted",
    env: "JINA_BASE_URL",
    valueLabel: "Base URL",
    validation: "base_url",
    example: "http://127.0.0.1:3000",
  },
] as const;
```

### Pattern 2: Reuse Auth Storage But Do Not Label Values As Keys

**What:** Store local values with existing auth storage when that keeps the patch small, but format them as `Base URL` or `CLI path` in all user-facing text. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: packages/pi-coding-agent/src/auth/index.ts]

**When to use:** Use this for SearXNG base URL, Neuledge CLI path, and self-hosted Jina base URL unless implementation finds a concrete blocker. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

**Example:**

```typescript
// Source: auth storage write/read pattern already used by onboarding and key manager.
await authStorage.set("searxng", {
  type: "api_key",
  key: normalizedBaseUrl,
  source: "manual",
});
process.env.SEARXNG_BASE_URL = normalizedBaseUrl;
```

The storage shape may remain `api_key`, but display functions should branch on provider metadata before writing labels like `API key`. [VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

### Pattern 3: Web Local Service Save Action

**What:** Add a web onboarding action for local service configuration so local values do not go through the hosted `save_api_key` validation path. [VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: src/web/onboarding-service.ts]

**When to use:** Use this when saving SearXNG, Neuledge, or self-hosted Jina from web onboarding. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

**Example:**

```typescript
// Source: route action pattern follows web/app/api/onboarding/route.ts.
if (action === "save_service_config") {
  const result = await service.saveServiceConfig({
    id: body.id,
    value: body.value,
  });
  return NextResponse.json(result);
}
```

The service method should run URL-shape or path-existence checks and return non-blocking warnings instead of requiring live service calls. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

### Pattern 4: Env-Isolated Focused Tests

**What:** Extend the existing focused test style with env cleanup around local provider variables. [VERIFIED: src/tests/search-env-test-helpers.ts][VERIFIED: src/tests/welcome-screen.test.ts]

**When to use:** Use this for welcome badges, key-manager display, `/gsd config`, and web onboarding contract tests. [VERIFIED: src/tests/search-env-test-helpers.ts][VERIFIED: src/resources/extensions/gsd/tests/key-manager.test.ts][VERIFIED: src/tests/web-onboarding-contract.test.ts]

**Example:**

```typescript
// Source: env isolation pattern follows src/tests/search-env-test-helpers.ts.
const oldSearxng = process.env.SEARXNG_BASE_URL;
try {
  process.env.SEARXNG_BASE_URL = "http://localhost:8080";
  // assert local readiness label
} finally {
  process.env.SEARXNG_BASE_URL = oldSearxng;
}
```

### Anti-Patterns to Avoid

- **Live local service calls during onboarding:** This contradicts D-08 and creates slow/flaky setup behavior. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
- **Displaying base URLs or CLI paths as API keys:** This contradicts D-05 and D-07 and currently can happen through generic key-manager wording. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/resources/extensions/gsd/key-manager.ts]
- **Changing runtime provider precedence while changing UX:** Prior phases already define SearXNG, Neuledge, and self-hosted Jina runtime behavior. [VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md]
- **Eager-loading onboarding/UI dependencies at CLI startup:** Project constraints call out startup performance, and current onboarding lazy-loads prompt/color packages. [VERIFIED: AGENTS.md][VERIFIED: src/onboarding.ts]
- **Renaming or removing existing hosted provider IDs:** UX-05 requires hosted flows to keep working when explicitly configured. [VERIFIED: .planning/REQUIREMENTS.md][VERIFIED: src/onboarding.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Secret/config persistence | A new provider config database | Existing `AuthStorage` and web auth storage | D-06 prefers existing auth storage, and existing CLI/web surfaces already read it. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/web/web-auth-storage.ts] |
| Local model runtime | A new local model provider implementation | Existing `models.json` custom/OpenAI-compatible model configuration | Project docs already document local/custom model setup under `~/.gsd/agent/models.json`. [VERIFIED: docs/custom-models.md] |
| Web onboarding state machine | A new frontend-only store for provider setup | Existing `OnboardingService`, onboarding API route, and workspace store | Existing web onboarding already has server state, route actions, and client presentation state. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: web/lib/gsd-workspace-store.tsx] |
| Input UI primitives | New raw controls/icons/styles | Existing web components, Radix primitives, lucide-react, Tailwind | The web app already uses these packages and project UI guidance prefers existing component patterns. [VERIFIED: web/package.json][VERIFIED: AGENTS.md] |
| Local readiness validation | Custom network probe framework | URL shape checks and path existence checks | D-08 allows lightweight checks and forbids blocking onboarding on live calls. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| Provider status language | Separate status subsystem | Existing `doctor-providers.ts`, `welcome-screen.ts`, and key-manager formatting | Existing status surfaces already centralize startup/status/provider display. [VERIFIED: src/resources/extensions/gsd/doctor-providers.ts][VERIFIED: src/welcome-screen.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts] |

**Key insight:** The hard part is not provider execution; it is keeping local/cloud grouping, value labels, env hydration, and hosted fallback language consistent across many existing surfaces. [VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md][VERIFIED: src/onboarding.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/web/onboarding-service.ts]

## Common Pitfalls

### Pitfall 1: Updating Display Without Updating Env Hydration

**What goes wrong:** A user saves `JINA_BASE_URL` or `NEULEDGE_CONTEXT_BIN`, but runtime provider code never sees it after restart. [VERIFIED: src/wizard.ts][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md]

**Why it happens:** `src/wizard.ts` currently hydrates SearXNG and hosted tool values, but the inspected provider mapping does not include `jina-base-url` or `neuledge`. [VERIFIED: src/wizard.ts]

**How to avoid:** Plan an explicit env-hydration task for `SEARXNG_BASE_URL`, `NEULEDGE_CONTEXT_BIN`, and `JINA_BASE_URL` after any auth-storage write path. [VERIFIED: src/wizard.ts][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

**Warning signs:** Tests pass for in-process writes but fail after constructing a fresh auth storage/session. [VERIFIED: src/tests/web-onboarding-contract.test.ts][VERIFIED: src/resources/extensions/gsd/tests/key-manager.test.ts]

### Pitfall 2: Local Services Still Look Like API Keys

**What goes wrong:** The UI says `API key` for SearXNG, Neuledge, or self-hosted Jina even though the user is entering a base URL or CLI path. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/resources/extensions/gsd/key-manager.ts]

**Why it happens:** Some current display helpers format generic `api_key` credential records as API keys without consulting provider metadata. [VERIFIED: src/resources/extensions/gsd/key-manager.ts]

**How to avoid:** Make display formatting provider-aware and use `valueLabel`/validation kind for every prompt, confirmation, dashboard row, and remove/test message. [VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/resources/extensions/gsd/commands-config.ts]

**Warning signs:** Tests search for `API key` near `SEARXNG_BASE_URL`, `NEULEDGE_CONTEXT_BIN`, or `JINA_BASE_URL`. [VERIFIED: .planning/REQUIREMENTS.md]

### Pitfall 3: Web Optional Sections Remain Passive

**What goes wrong:** Web onboarding shows that local services exist but does not let users configure base URLs or CLI paths during onboarding. [VERIFIED: web/components/gsd/onboarding/step-optional.tsx][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

**Why it happens:** Current optional section state exposes section-level readiness, not provider-level input metadata. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/components/gsd/onboarding/step-optional.tsx]

**How to avoid:** Extend optional section/provider state with provider entries, `valueLabel`, `example`, `configured`, and a save action for local service values. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/lib/gsd-workspace-store.tsx]

**Warning signs:** Web contract tests only assert `skippable` sections and do not assert SearXNG/Neuledge/Jina input metadata. [VERIFIED: src/tests/web-onboarding-contract.test.ts]

### Pitfall 4: Hosted Provider Regression

**What goes wrong:** Local-first ordering accidentally hides, renames, or breaks existing hosted provider setup. [VERIFIED: .planning/REQUIREMENTS.md][VERIFIED: src/onboarding.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts]

**Why it happens:** Hosted and local entries currently share catalogs and storage mechanics in several files. [VERIFIED: src/onboarding.ts][VERIFIED: src/resources/extensions/gsd/commands-config.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/web/onboarding-service.ts]

**How to avoid:** Keep provider IDs/env vars stable, add local/cloud grouping metadata, and rerun focused hosted-flow tests after reordering. [VERIFIED: src/tests/provider.test.ts][VERIFIED: src/tests/web-onboarding-contract.test.ts][VERIFIED: .planning/REQUIREMENTS.md]

**Warning signs:** Existing tests for Anthropic/API-key/custom provider onboarding or provider registry start failing after label/order changes. [VERIFIED: src/tests/web-onboarding-contract.test.ts][VERIFIED: src/tests/provider.test.ts]

### Pitfall 5: Startup Regression From Setup Catalog Imports

**What goes wrong:** The CLI pays onboarding/UI import cost on every startup. [VERIFIED: AGENTS.md][VERIFIED: src/onboarding.ts]

**Why it happens:** Shared setup metadata can tempt direct imports from heavy UI or prompt modules into loader/startup paths. [VERIFIED: src/loader.ts][VERIFIED: src/onboarding.ts]

**How to avoid:** Keep shared catalogs data-only and keep prompt/color/UI imports lazy at the leaf surface. [VERIFIED: src/onboarding.ts][VERIFIED: AGENTS.md]

**Warning signs:** `src/loader.ts` or extension registration starts importing web components, `@clack/prompts`, or other heavy UI modules eagerly. [VERIFIED: src/loader.ts][VERIFIED: src/onboarding.ts]

## Code Examples

Verified patterns from local sources:

### Env Hydration Needs Local Service Coverage

```typescript
// Source: src/wizard.ts currently hydrates stored provider credentials into env.
const providers = [
  ["searxng", "SEARXNG_BASE_URL"],
  ["neuledge", "NEULEDGE_CONTEXT_BIN"],
  ["jina-base-url", "JINA_BASE_URL"],
] as const;
```

Plan this as an extension of the existing `loadStoredEnvKeys()` provider/env mapping, not a new startup subsystem. [VERIFIED: src/wizard.ts]

### Key-Manager Display Should Use Provider Metadata

```typescript
// Source: src/resources/extensions/gsd/key-manager.ts already has valueLabel metadata.
function displayProviderValue(provider: ProviderConfig, credential: StoredCredential): string {
  if (provider.valueLabel === "Base URL") {
    return maskDisplayUrl(credential.key);
  }
  if (provider.valueLabel === "CLI path") {
    return credential.key;
  }
  return maskApiKey(credential.key);
}
```

The planner should ensure the actual implementation handles missing or non-api-key credential variants using the existing type model. [VERIFIED: packages/pi-coding-agent/src/auth/index.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts]

### Web Optional Section Should Carry Provider Inputs

```typescript
// Source: src/web/onboarding-service.ts currently returns optional sections.
type OptionalProviderConfigState = {
  id: string;
  label: string;
  group: "local_services" | "cloud_providers";
  valueLabel: "Base URL" | "CLI path" | "API key";
  example?: string;
  configured: boolean;
};
```

This adds provider-level metadata while preserving the existing section state model. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/lib/gsd-workspace-store.tsx]

### Welcome Badges Should Prefer Local Readiness

```typescript
// Source: src/welcome-screen.ts currently derives compact badges from env vars.
const localBadges = [
  process.env.SEARXNG_BASE_URL ? "SearXNG local" : null,
  process.env.NEULEDGE_CONTEXT_BIN ? "Neuledge local" : null,
  process.env.JINA_BASE_URL ? "Jina self-hosted" : null,
].filter(Boolean);
```

Cloud badges should still be shown when their env vars are explicitly configured. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/welcome-screen.ts]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Web search setup surfaces could put Brave/Tavily before SearXNG. [VERIFIED: src/onboarding.ts][VERIFIED: src/resources/extensions/gsd/commands-config.ts] | SearXNG local setup should appear before cloud search providers. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] | Phase 06 planning. [VERIFIED: .planning/ROADMAP.md] | Reorder UX only; keep explicit hosted providers working. [VERIFIED: .planning/REQUIREMENTS.md] |
| Context7/Jina could be presented as hosted optional tool keys. [VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/resources/extensions/gsd/commands-config.ts] | Neuledge CLI path and self-hosted Jina base URL are Local services; Context7/Jina API keys are Cloud providers. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] | Phase 04 and Phase 05 added local runtime contracts; Phase 06 updates UX. [VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md] | Labels must stop using `Hosted optional`. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| Web optional onboarding sections are section-level and passive. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/components/gsd/onboarding/step-optional.tsx] | Web onboarding should actively configure local service values with examples. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] | Phase 06 planning. [VERIFIED: .planning/ROADMAP.md] | Add provider-level input metadata and save action without blocking onboarding. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| Welcome/status badges emphasize hosted API env vars. [VERIFIED: src/welcome-screen.ts][VERIFIED: src/resources/extensions/gsd/doctor-providers.ts] | Welcome/status should show local readiness and concise local-first hints. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] | Phase 06 planning. [VERIFIED: .planning/ROADMAP.md] | Add local badges/hints and show cloud availability as explicit fallback. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |

**Deprecated/outdated:**

- `Hosted optional` is outdated for this phase because D-13 replaces it with `Cloud providers`. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
- API-key wording for SearXNG, Neuledge, and self-hosted Jina is outdated because D-07 requires `Base URL` or `CLI path`. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
- Passive-only web local service readiness is outdated because D-02 requires active web onboarding configuration. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]

## Assumptions Log

All claims in this research were verified or cited in-session; no `[ASSUMED]` claims were used. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/onboarding.ts][VERIFIED: src/web/onboarding-service.ts]

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| None | No assumed claims. [VERIFIED: local research artifact] | All | None. [VERIFIED: local research artifact] |

## Open Questions (RESOLVED)

1. **How much dedicated local model UX belongs in Phase 06?**
   - What we know: Phase 06 requires local model setup first, and existing docs/config support local/custom model entries in `~/.gsd/agent/models.json`. [VERIFIED: .planning/ROADMAP.md][VERIFIED: docs/custom-models.md][VERIFIED: src/onboarding.ts]
   - What's unclear: The user decisions do not specify whether the CLI/web should add an Ollama-specific first-class flow or relabel/extend the existing custom OpenAI-compatible model flow. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: src/onboarding.ts]
   - Recommendation: Plan the smallest portable path: a local model setup option backed by existing `models.json`/custom OpenAI-compatible configuration, with inline examples for local endpoints. [VERIFIED: docs/custom-models.md][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
   - Resolution: Phase 06 plans use the existing `models.json` / custom OpenAI-compatible local model path with inline local examples instead of introducing a new model runtime provider. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-01-PLAN.md][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-02-PLAN.md]

2. **Should the key-manager command name change?**
   - What we know: The existing implementation is named key-manager and manages provider credentials/values. [VERIFIED: src/resources/extensions/gsd/key-manager.ts]
   - What's unclear: The context requires local values not be visually treated as API keys, but it does not require renaming command IDs. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
   - Recommendation: Keep command IDs stable for compatibility and change headings/prompts/dashboard labels to `Local services` and `Cloud providers`. [VERIFIED: .planning/REQUIREMENTS.md][VERIFIED: src/resources/extensions/gsd/key-manager.ts]
   - Resolution: Phase 06 plans keep `/gsd keys` and `/gsd config` command IDs stable while changing broad headings, prompts, grouping, and display labels to distinguish local service values from cloud provider API keys. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-01-PLAN.md][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-03-PLAN.md]

3. **Where should web local service setup appear in the step order?**
   - What we know: Web onboarding currently has required provider/authentication steps and an optional/extras step. [VERIFIED: web/components/gsd/onboarding-gate.tsx]
   - What's unclear: The context does not lock exact web component layout. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
   - Recommendation: Expose Local services before Cloud providers in the optional/setup area, keep them non-blocking, and keep existing hosted setup reachable after local options. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
   - Resolution: Phase 06 plans put local service configuration in the existing optional onboarding area, relabeled as the `Services` step, with `Local services` before `Cloud providers` and non-blocking Continue behavior. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-02-PLAN.md]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | CLI scripts, tests, web service code | yes | `v22.22.3` [VERIFIED: node --version] | None needed. [VERIFIED: package.json] |
| npm | Workspace scripts and package/version checks | yes | `10.9.8` [VERIFIED: npm --version] | None needed. [VERIFIED: package.json] |
| npx | Context7 CLI fallback if documentation lookup is needed | yes | `10.9.8` [VERIFIED: npx --version] | Use official docs/web only if needed. [VERIFIED: npx --version] |
| git | Optional research commit and dirty-worktree checks | yes | `2.43.0` [VERIFIED: git --version] | None needed. [VERIFIED: git --version] |
| ripgrep | Codebase audits and focused searches | yes | `15.1.0` [VERIFIED: rg --version] | Use slower shell search if needed. [VERIFIED: rg --version] |
| Live SearXNG / Neuledge / self-hosted Jina services | Manual smoke checks only | not required for automated planning | not probed [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] | Mock or shape-check in tests. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md] |

**Missing dependencies with no fallback:**

- None found for research and planning. [VERIFIED: node --version][VERIFIED: npm --version][VERIFIED: git --version][VERIFIED: rg --version]

**Missing dependencies with fallback:**

- Live local/self-hosted services are not required because D-08 allows non-blocking lightweight validation and prior phase tests mock provider behavior. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md]

## Security Domain

Security enforcement is enabled by default because `.planning/config.json` does not explicitly set `security_enforcement` to `false`. [VERIFIED: .planning/config.json] OWASP ASVS is an application security verification standard with categories that include authentication, session management, access control, input validation, and cryptography. [CITED: https://owasp.org/www-project-application-security-verification-standard/][CITED: https://devguide.owasp.org/en/06-verification/01-guides/03-asvs/]

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | yes | Preserve existing hosted provider auth/API-key flows and do not add new hosted auth mechanisms. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts] |
| V3 Session Management | yes | Preserve web onboarding/bridge session behavior and avoid client-only trust for save actions. [VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: web/lib/gsd-workspace-store.tsx] |
| V4 Access Control | yes | Keep onboarding API actions behind existing onboarding route/bridge control paths. [VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: src/web/onboarding-service.ts] |
| V5 Input Validation | yes | Validate local base URLs with URL shape checks and local CLI paths with path checks, without blocking on live network calls. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| V6 Cryptography | yes | Do not hand-roll cryptography; keep using existing auth storage/file-permission behavior for secret material. [VERIFIED: src/web/web-auth-storage.ts][VERIFIED: packages/pi-coding-agent/src/auth/index.ts] |

### Known Threat Patterns for This Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Secret leakage through logs, docs, or tests | Information Disclosure | Keep test values non-secret, preserve masking for API keys, and avoid printing raw hosted credentials. [VERIFIED: AGENTS.md][VERIFIED: src/resources/extensions/gsd/key-manager.ts] |
| URL userinfo exposure in local base URLs | Information Disclosure | Keep or extend `maskDisplayUrl()` behavior for displayed base URLs. [VERIFIED: src/resources/extensions/gsd/key-manager.ts] |
| Surprise cloud fallback after local setup | Information Disclosure | Label cloud providers explicitly and show cloud availability as fallback only when configured. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md] |
| Client-side-only validation bypass in web onboarding | Tampering | Validate service IDs and values in `OnboardingService`/API route, not only in React components. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts] |
| Path handling differences across platforms | Tampering / Denial of Service | Use Node path/fs checks and keep shell invocation out of CLI path validation. [VERIFIED: AGENTS.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md] |
| Hosted provider regression from catalog refactor | Denial of Service | Preserve provider IDs/env vars and rerun hosted-flow contract tests. [VERIFIED: .planning/REQUIREMENTS.md][VERIFIED: src/tests/provider.test.ts][VERIFIED: src/tests/web-onboarding-contract.test.ts] |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md` - locked user decisions and discretion boundaries. [VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
- `.planning/REQUIREMENTS.md` - UX-01 through UX-05 requirement definitions. [VERIFIED: .planning/REQUIREMENTS.md]
- `.planning/ROADMAP.md` - Phase 06 goal, dependencies, plans, and success criteria. [VERIFIED: .planning/ROADMAP.md]
- `.planning/STATE.md` - current phase position and prior local-first decisions. [VERIFIED: .planning/STATE.md]
- Phase 02/04/05 summaries - dependency behavior for SearXNG, Neuledge, and self-hosted Jina. [VERIFIED: .planning/phases/02-searxng-first-search/02-SUMMARY.md][VERIFIED: .planning/phases/04-neuledge-documentation-context/04-SUMMARY.md][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md]
- `src/onboarding.ts`, `src/wizard.ts`, `src/welcome-screen.ts` - CLI onboarding, env hydration, and startup badge surfaces. [VERIFIED: src/onboarding.ts][VERIFIED: src/wizard.ts][VERIFIED: src/welcome-screen.ts]
- `src/resources/extensions/gsd/commands-config.ts`, `key-manager.ts`, `doctor-providers.ts` - CLI setup catalog, provider registry, and status surfaces. [VERIFIED: src/resources/extensions/gsd/commands-config.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/resources/extensions/gsd/doctor-providers.ts]
- `src/web/onboarding-service.ts`, `web/app/api/onboarding/route.ts`, `web/components/gsd/onboarding-gate.tsx`, `web/components/gsd/onboarding/step-optional.tsx`, `web/lib/gsd-workspace-store.tsx` - web onboarding state, API, presentation, and client store. [VERIFIED: src/web/onboarding-service.ts][VERIFIED: web/app/api/onboarding/route.ts][VERIFIED: web/components/gsd/onboarding-gate.tsx][VERIFIED: web/components/gsd/onboarding/step-optional.tsx][VERIFIED: web/lib/gsd-workspace-store.tsx]
- `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - fork policy and upstream-portability guidance. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md][VERIFIED: docs/fork/CLOUD_DEPENDENCY_INVENTORY.md][VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]
- npm registry checks for `@clack/prompts`, `picocolors`, `next`, `react`, `lucide-react`, and `@radix-ui/react-tooltip`. [VERIFIED: npm view @clack/prompts version][VERIFIED: npm view picocolors version][VERIFIED: npm view next version][VERIFIED: npm view react version][VERIFIED: npm view lucide-react version][VERIFIED: npm view @radix-ui/react-tooltip version]

### Secondary (MEDIUM confidence)

- OWASP ASVS official project and developer guide pages for security category framing. [CITED: https://owasp.org/www-project-application-security-verification-standard/][CITED: https://devguide.owasp.org/en/06-verification/01-guides/03-asvs/]

### Tertiary (LOW confidence)

- None. [VERIFIED: local research artifact]

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH - versions and local package usage were verified against package files, local runtime commands, and npm registry checks. [VERIFIED: package.json][VERIFIED: web/package.json][VERIFIED: node --version][VERIFIED: npm view next version]
- Architecture: HIGH - impacted files are directly identified from local source inspection and prior phase artifacts. [VERIFIED: src/onboarding.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: src/web/onboarding-service.ts][VERIFIED: .planning/phases/05-self-hosted-page-extraction/05-SUMMARY.md]
- Pitfalls: HIGH - pitfalls are grounded in current implementation gaps and locked decisions. [VERIFIED: src/wizard.ts][VERIFIED: src/resources/extensions/gsd/key-manager.ts][VERIFIED: web/components/gsd/onboarding/step-optional.tsx][VERIFIED: .planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md]
- Security: MEDIUM - local threat paths were verified from code, and ASVS category framing was checked against OWASP pages. [VERIFIED: src/web/onboarding-service.ts][CITED: https://owasp.org/www-project-application-security-verification-standard/]

**Research date:** 2026-05-19
**Valid until:** 2026-06-18 for local code findings; 2026-05-26 for npm latest-version claims. [VERIFIED: current session date][VERIFIED: npm view next version]
