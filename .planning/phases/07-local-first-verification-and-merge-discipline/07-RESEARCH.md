# Phase 07: Local-First Verification And Merge Discipline - Research

**Researched:** 2026-05-19 [VERIFIED: system date]
**Domain:** Local-first provider verification, Node test runner discipline, fork-delta documentation [VERIFIED: .planning/ROADMAP.md]
**Confidence:** HIGH [VERIFIED: focused test command run 2026-05-19]

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
## Implementation Decisions

### Verification Suite Shape
- **D-01:** Use a fast, focused verification suite first. Planning should prefer existing provider-specific unit and contract tests over broad end-to-end or live-provider suites.
- **D-02:** Cover each local-first feature path explicitly: SearXNG search, SearXNG-backed `search_and_read`, Neuledge/Context7 docs backend selection, self-hosted Jina/direct/hosted extraction selection, and local-first onboarding/provider UX.
- **D-03:** Tests should be deterministic and mocked where external services would otherwise be required. Phase 07 should not require live Docker, live SearXNG, live Neuledge, live Jina, hosted search APIs, or hosted LLM credentials.
- **D-04:** Reuse and organize the existing focused tests where they already cover the required behavior. Add new tests only for gaps that prevent quick post-merge verification.

### Hosted Fallback Proof
- **D-05:** Hosted fallback verification must prove both sides of the boundary: local/self-hosted paths win in `auto` when configured, and hosted providers are reached only through explicit hosted choices or compatibility fallback rules already decided in prior phases.
- **D-06:** Hosted fallback tests should prioritize provider-resolution and tool-contract behavior. User-facing messaging assertions should be included where prior phase decisions made privacy/cost wording part of the behavior.
- **D-07:** Missing or failed local/self-hosted configuration must not silently send private URLs, docs queries, page content, or search queries to hosted services. Tests should assert the no-silent-hosted-fallback rule for the surfaces where that risk exists.

### Fork-Delta Inventory Format
- **D-08:** Keep `docs/fork/UPSTREAM_MERGE_STRATEGY.md` as the authoritative fork-delta inventory instead of creating a second competing inventory.
- **D-09:** Phase 07 should update the existing fork-delta table so each local-first feature row names owned files, upstream touchpoints, isolation rationale, required focused tests, owner phase, and any merge notes.
- **D-10:** If the current table becomes too dense, add a compact verification matrix in the same document rather than splitting runtime, docs, and test ownership across separate files.
- **D-11:** Update `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` only when Phase 07 discovers stale hosted/local classification, provider behavior, privacy risk, cost risk, runtime risk, or file/test ownership.

### Merge Verification Commands
- **D-12:** Document a feature-by-feature merge verification checklist: start with dirty-worktree and docs sanity checks, then run focused commands for each changed local-first surface.
- **D-13:** The default post-merge command set should be fast enough to run after every upstream merge. Broader build, coverage, web, native, and live-provider commands should be listed as escalation checks tied to touched surfaces.
- **D-14:** The checklist must include exact commands where practical, especially existing tests named in the fork-delta inventory. Placeholder command patterns should be replaced or narrowed when Phase 07 verifies the actual script/test invocation.
- **D-15:** Verification documentation should preserve dirty-worktree discipline: inspect `git status --short`, stage explicit phase-owned paths only, and keep unrelated local changes out of planning and implementation commits.

### Claude's Discretion
- The user delegated all Phase 07 discussion areas to the builder. Planner may choose exact test grouping, exact command ordering, whether to add a compact matrix in `UPSTREAM_MERGE_STRATEGY.md`, and the smallest documentation edits needed to make the merge discipline usable.

### Deferred Ideas (OUT OF SCOPE)
## Deferred Ideas

None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TEST-01 | Focused tests cover local-first provider resolution and explicit hosted-provider overrides. [VERIFIED: .planning/REQUIREMENTS.md] | `src/tests/provider.test.ts` already covers auto SearXNG precedence, explicit hosted overrides, and no-hosted fallback for explicit SearXNG. [VERIFIED: src/tests/provider.test.ts] |
| TEST-02 | Focused tests cover SearXNG search and SearXNG-backed search-and-read behavior. [VERIFIED: .planning/REQUIREMENTS.md] | `src/tests/search-searxng.test.ts` and `src/tests/llm-context-searxng.test.ts` cover JSON search, freshness/domain behavior, local composition, page extraction sharing, and private URL skipping. [VERIFIED: src/tests/search-searxng.test.ts; src/tests/llm-context-searxng.test.ts] |
| TEST-03 | Focused tests cover Neuledge/Context7 backend selection boundaries. [VERIFIED: .planning/REQUIREMENTS.md] | `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, and `src/tests/docs-context7-compat.test.ts` cover backend resolution, lazy local command behavior, tool contract stability, and explicit Context7 compatibility. [VERIFIED: src/tests/docs-backend-provider.test.ts; src/tests/docs-neuledge.test.ts; src/tests/docs-context7-compat.test.ts] |
| TEST-04 | Focused tests cover self-hosted Jina/hosted Jina/direct page extraction selection. [VERIFIED: .planning/REQUIREMENTS.md] | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, and `src/tests/url-utils.test.ts` cover auto self-hosted Jina, auto direct extraction, explicit hosted providers, fallback warnings, and private/internal URL blocking. [VERIFIED: src/tests/fetch-page-provider.test.ts; src/tests/llm-context-searxng.test.ts; src/tests/url-utils.test.ts] |
| TEST-05 | Onboarding/key-manager tests cover local service base URLs and hosted fallbacks. [VERIFIED: .planning/REQUIREMENTS.md] | Existing CLI, web, key-manager, doctor, and welcome tests cover local service ordering, Base URL/CLI path labels, save-service-config behavior, cloud grouping, and hosted badges. [VERIFIED: src/tests/onboarding-local-first.test.ts; src/tests/web-onboarding-contract.test.ts; src/resources/extensions/gsd/tests/key-manager.test.ts; src/resources/extensions/gsd/tests/doctor-providers.test.ts; src/tests/welcome-screen.test.ts] |
</phase_requirements>

## Project Constraints (from AGENTS.md)

- Preserve brownfield safety: the worktree is intentionally dirty and unrelated local changes must not be reverted or mixed into planning commits. [VERIFIED: AGENTS.md]
- Keep local changes small and portable against upstream GSD 2. [VERIFIED: AGENTS.md]
- Maintain Node.js 22+ and npm baseline from `package.json`. [VERIFIED: AGENTS.md; package.json]
- Preserve lazy-loading patterns for loader and extension entrypoints. [VERIFIED: AGENTS.md]
- Keep Windows, macOS, and Linux behavior covered where paths, shells, native modules, and symlinks are platform-sensitive. [VERIFIED: AGENTS.md]
- Do not expose API keys, tokens, local secrets, or credentials in logs, docs, tests, or commits. [VERIFIED: AGENTS.md]
- Before file-changing work, use the GSD workflow context; this research file is a planning artifact explicitly requested by the phase workflow. [VERIFIED: AGENTS.md; user objective]

## Summary

Phase 07 should mostly organize and document existing evidence, not invent a new test framework. The repo already has focused deterministic tests for all five verification requirements, and the candidate local-first verification command passed with `231` passing tests in about `90s` on 2026-05-19. [VERIFIED: focused command run 2026-05-19; package.json]

The planner should split work into two narrow plans matching the roadmap: first, add only missing or organizational test coverage for local-first provider paths; second, update `docs/fork/UPSTREAM_MERGE_STRATEGY.md` with exact file/test mappings and post-merge commands. `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` should change only if Phase 07 finds stale classification or ownership details. [VERIFIED: .planning/ROADMAP.md; .planning/phases/07-local-first-verification-and-merge-discipline/07-CONTEXT.md; docs/fork/UPSTREAM_MERGE_STRATEGY.md]

**Primary recommendation:** Use the existing Node built-in test runner command with an explicit file list as the default local-first merge check, and document broader `npm run test:unit`, `npm run test`, `npm run typecheck:extensions`, `npm run build`, and secret-scan commands as escalation checks by touched surface. [VERIFIED: package.json; focused command run 2026-05-19]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|--------------|----------------|-----------|
| Provider resolution verification | API / Backend | Browser / Client for onboarding display | Search, docs, and extraction provider choices are implemented in Node extension/runtime modules, while browser tests only verify presentation and API contract exposure. [VERIFIED: src/resources/extensions/search-the-web/provider.ts; src/resources/extensions/context7/backend.ts; src/web/onboarding-service.ts; web/components/gsd/onboarding/step-optional.tsx] |
| Local-first search and `search_and_read` verification | API / Backend | External local/self-hosted services mocked at boundary | Tool execution, provider selection, fetch mocking, result budgeting, and private URL filtering run in Node tests without live SearXNG or hosted APIs. [VERIFIED: src/tests/search-searxng.test.ts; src/tests/llm-context-searxng.test.ts; src/tests/search-env-test-helpers.ts] |
| Documentation backend verification | API / Backend | Local process boundary | Docs tools keep `resolve_library` and `get_library_docs` stable while Neuledge is invoked through a local command adapter only when docs tools run. [VERIFIED: src/tests/docs-context7-compat.test.ts; src/tests/docs-neuledge.test.ts] |
| Page extraction verification | API / Backend | External page/reader boundary mocked via `fetch` | `fetch_page` and `search_and_read` share provider selection; tests assert dispatch choices and blocked URL handling before provider calls. [VERIFIED: src/tests/fetch-page-provider.test.ts; src/tests/llm-context-searxng.test.ts; src/tests/url-utils.test.ts] |
| Merge-discipline documentation | Repository docs / Static | Git CLI | Fork-delta ownership and post-merge checklist live in `docs/fork/UPSTREAM_MERGE_STRATEGY.md`; dirty-worktree checks use `git status --short`. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md] |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js built-in test runner | Node `v22.22.3` installed; project requires `>=22.0.0` | Runs TypeScript-stripped unit and integration tests with explicit file targeting and process isolation. | The repo already uses `node --test` plus the resolver hook in `package.json`; Node v22 docs confirm explicit file/glob arguments and process-level file isolation. [VERIFIED: `node --version`; package.json; CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html] |
| Repo resolver hook | `src/resources/extensions/gsd/tests/resolve-ts.mjs` | Rewrites TS/JS imports for the repo's ESM + TypeScript test setup. | All root test scripts invoke this hook for TypeScript tests. [VERIFIED: package.json] |
| TypeScript | Installed `5.9.3`; package range `^5.4.0`; npm latest `6.0.3`, modified 2026-04-16 | Type-checks repo and extension code. | Phase 07 does not require a TypeScript upgrade; use the lockfile-installed version for reproducible planning. [VERIFIED: `npx tsc --version`; package-lock.json; npm registry] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| c8 | Installed `11.0.0`; npm latest `11.0.0`, modified 2026-02-25 | Coverage command wrapper for existing `npm run test:coverage`. | Escalation only; the default post-merge local-first check should remain focused and faster than coverage. [VERIFIED: `npx c8 --version`; package.json; npm registry] |
| npm | Installed `10.9.8`; project declares `npm@10.9.3` | Script runner and package manager. | Use existing npm scripts for full-suite or build escalation; do not add a new package manager. [VERIFIED: `npm --version`; package.json] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Explicit Node test file list | `npm run test:unit` | `npm run test:unit` is simpler but runs many unrelated tests; explicit file lists keep post-merge verification tied to local-first fork deltas. [VERIFIED: package.json; focused command run 2026-05-19] |
| Node `--test-name-pattern` | Explicit file groups | Node docs state test-name patterns do not change which files execute, so name filtering is useful inside a selected file set but not a substitute for file-targeted merge checks. [CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html] |
| Live SearXNG/Neuledge/Jina checks | Mocked boundary tests | Live checks prove deployment health, but Phase 07 locked deterministic tests that require no live Docker, services, or hosted credentials. [VERIFIED: 07-CONTEXT.md] |

**Installation:**
```bash
# No new packages recommended for Phase 07. [VERIFIED: package.json; 07-CONTEXT.md]
npm install
```

**Version verification:**
```bash
npm view typescript version time.modified
npm view c8 version time.modified
node --version
npm --version
npx tsc --version
npx c8 --version
```

## Architecture Patterns

### System Architecture Diagram

```text
Upstream merge or local-first surface change
  -> dirty-worktree sanity check (`git status --short`)
  -> docs sanity checks (`rg` against fork docs and planning docs)
  -> choose changed local-first capability
     -> search provider files changed?
        -> run provider/search/search_and_read focused tests
     -> docs backend files changed?
        -> run Neuledge/Context7 focused tests
     -> page extraction files changed?
        -> run fetch_page/search_and_read/url guard focused tests
     -> onboarding/provider UX files changed?
        -> run CLI/web/key-manager/doctor/welcome focused tests
  -> if focused tests pass
     -> update `UPSTREAM_MERGE_STRATEGY.md` matrix/checklist
  -> if shared runtime/build/native/web surfaces changed
     -> escalate to unit/full/build/typecheck/secret-scan commands
```

### Recommended Project Structure
```text
docs/fork/
├── UPSTREAM_MERGE_STRATEGY.md       # authoritative fork-delta inventory and merge checklist [VERIFIED: 07-CONTEXT.md]
├── CLOUD_DEPENDENCY_INVENTORY.md    # update only for classification/ownership drift [VERIFIED: 07-CONTEXT.md]
└── LOCAL_FIRST_POLICY.md            # policy reference, not phase-owned unless stale [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md]

src/tests/
├── provider.test.ts                 # provider resolution and hosted override checks [VERIFIED: src/tests/provider.test.ts]
├── search-searxng.test.ts           # SearXNG search contract [VERIFIED: src/tests/search-searxng.test.ts]
├── llm-context-searxng.test.ts      # SearXNG-backed search_and_read [VERIFIED: src/tests/llm-context-searxng.test.ts]
├── docs-*.test.ts                   # Neuledge/Context7 backend boundary [VERIFIED: src/tests/docs-backend-provider.test.ts]
├── fetch-page-provider.test.ts      # Jina/direct/Ollama extraction selection [VERIFIED: src/tests/fetch-page-provider.test.ts]
└── web/onboarding/welcome tests     # local-first UX contracts [VERIFIED: src/tests/web-onboarding-contract.test.ts]
```

### Pattern 1: Explicit File-Targeted Verification
**What:** Run Node's test runner with resolver hook, TypeScript stripping, process isolation, and an explicit local-first file list. [VERIFIED: package.json; CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html]

**When to use:** Default post-merge local-first check and Phase 07 verification. [VERIFIED: 07-CONTEXT.md]

**Example:**
```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs \
  --experimental-strip-types \
  --experimental-test-isolation=process \
  --test \
  src/tests/provider.test.ts \
  src/tests/search-provider-command.test.ts \
  src/tests/search-searxng.test.ts \
  src/tests/search-tavily.test.ts \
  src/tests/llm-context-searxng.test.ts \
  src/tests/llm-context-tavily.test.ts \
  src/tests/docs-backend-provider.test.ts \
  src/tests/docs-neuledge.test.ts \
  src/tests/docs-context7-compat.test.ts \
  src/tests/fetch-page-provider.test.ts \
  src/tests/url-utils.test.ts \
  src/tests/onboarding-local-first.test.ts \
  src/tests/web-onboarding-contract.test.ts \
  src/tests/web-onboarding-presentation.test.ts \
  src/tests/integration/web-mode-onboarding.test.ts \
  src/resources/extensions/gsd/tests/key-manager.test.ts \
  src/resources/extensions/gsd/tests/doctor-providers.test.ts \
  src/tests/welcome-screen.test.ts
```
This command passed on 2026-05-19 with `231` passing tests and `0` failures. [VERIFIED: focused command run 2026-05-19]

### Pattern 2: Boundary-Mocked Provider Tests
**What:** Replace live external services with `globalThis.fetch` handlers or local fake binaries, assert unexpected hosted URLs fail the test, and restore environment variables after each test. [VERIFIED: src/tests/search-searxng.test.ts; src/tests/llm-context-searxng.test.ts; src/tests/docs-neuledge.test.ts; src/tests/fetch-page-provider.test.ts; src/tests/search-env-test-helpers.ts]

**When to use:** Any new gap test for provider selection, no-silent-hosted-fallback behavior, or local service value handling. [VERIFIED: 07-CONTEXT.md]

**Example:**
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
Pattern adapted from existing tests. [VERIFIED: src/tests/llm-context-searxng.test.ts; src/tests/fetch-page-provider.test.ts]

### Pattern 3: Fork-Delta Row as Operational Contract
**What:** Each row in `UPSTREAM_MERGE_STRATEGY.md` should connect behavior, files, upstream touchpoints, isolation rationale, required tests, owner phase, and merge notes. [VERIFIED: 07-CONTEXT.md; docs/fork/UPSTREAM_MERGE_STRATEGY.md]

**When to use:** Plan 07-02 should update the existing table and optionally add a compact verification matrix in the same document. [VERIFIED: 07-CONTEXT.md]

### Anti-Patterns to Avoid
- **Creating a competing inventory:** `UPSTREAM_MERGE_STRATEGY.md` remains authoritative for fork deltas. [VERIFIED: 07-CONTEXT.md]
- **Adding live-service verification to the default path:** Phase 07 explicitly excludes live Docker, SearXNG, Neuledge, Jina, hosted APIs, and hosted credentials. [VERIFIED: 07-CONTEXT.md]
- **Relying only on `--test-name-pattern`:** Node docs state name patterns do not change the executed file set, so file-targeted commands should remain the merge-check backbone. [CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html]
- **Broad staging in a dirty repo:** `git status --short` returned extensive unrelated modified files; plans must stage only phase-owned paths. [VERIFIED: `git status --short` 2026-05-19; AGENTS.md]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Test runner | Custom test harness or shell loops | Node built-in test runner with explicit files | Existing scripts already use Node test runner; Node v22 supports explicit file/glob execution and process isolation. [VERIFIED: package.json; CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html] |
| Environment isolation | Ad hoc inline env mutation without restore | Existing `withSearchEnv`, `withDocsEnv`, and test-local restore helpers | Existing helpers clear and restore provider env keys around tests. [VERIFIED: src/tests/search-env-test-helpers.ts; src/tests/docs-backend-provider.test.ts] |
| Provider verification | Live hosted calls or real local services | Mock `fetch`, fake local CLI binaries, and in-memory `AuthStorage` | Existing focused tests prove provider selection without credentials or live services. [VERIFIED: src/tests/search-searxng.test.ts; src/tests/docs-neuledge.test.ts; src/tests/web-onboarding-contract.test.ts] |
| Fork-delta tracking | New spreadsheet or parallel Markdown file | Extend `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | The phase context locks this file as authoritative. [VERIFIED: 07-CONTEXT.md] |
| Secret checks | Manual eyeballing only | Existing `npm run test:secret-scan` and `npm run secret-scan` escalation | Package scripts already expose both test and shell secret scans. [VERIFIED: package.json] |

**Key insight:** Phase 07 is a verification and merge-discipline phase, so the highest-risk mistake is expanding infrastructure instead of making existing local-first evidence easy to run and audit. [VERIFIED: 07-CONTEXT.md; docs/fork/UPSTREAM_MERGE_STRATEGY.md]

## Common Pitfalls

### Pitfall 1: Letting Hosted Fallbacks Hide Broken Local Setup
**What goes wrong:** A missing or broken local setting silently routes queries, URLs, docs requests, or page content to hosted services. [VERIFIED: 07-CONTEXT.md]
**Why it happens:** Auto-provider resolution can be changed upstream or during refactors. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]
**How to avoid:** Keep tests that assert hosted URLs fail in auto local-first paths and that explicit hosted choices are required for hosted calls. [VERIFIED: src/tests/llm-context-searxng.test.ts; src/tests/fetch-page-provider.test.ts]
**Warning signs:** Tests stop asserting captured URLs, or commands only check return text without asserting provider details. [VERIFIED: src/tests/llm-context-searxng.test.ts; src/tests/fetch-page-provider.test.ts]

### Pitfall 2: Overusing Broad Suites for Every Merge
**What goes wrong:** Maintainers stop running checks because the default command is too broad. [VERIFIED: 07-CONTEXT.md]
**Why it happens:** `npm run test:unit` and full builds cover many unrelated subsystems. [VERIFIED: package.json; .planning/codebase/TESTING.md]
**How to avoid:** Document a fast focused command first, then list escalation commands by touched surface. [VERIFIED: 07-CONTEXT.md]
**Warning signs:** Merge checklist only says `npm test` or `npm run build` without feature-specific test files. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md current placeholder]

### Pitfall 3: Duplicate or Stale Fork Inventories
**What goes wrong:** Docs drift because fork deltas are split across multiple inventories. [VERIFIED: 07-CONTEXT.md]
**Why it happens:** A new phase creates a second checklist instead of updating the authoritative one. [VERIFIED: 07-CONTEXT.md]
**How to avoid:** Update the existing fork-delta table and add a compact matrix only inside the same document if needed. [VERIFIED: 07-CONTEXT.md]
**Warning signs:** New docs under `docs/fork/` duplicate the `Fork-Delta Inventory` table. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]

### Pitfall 4: Dirty-Worktree Pollution
**What goes wrong:** Planning or docs commits accidentally include unrelated upstream/local changes. [VERIFIED: AGENTS.md; `git status --short` 2026-05-19]
**Why it happens:** The checkout has extensive modified files, and broad staging would mix unrelated work. [VERIFIED: `git status --short` 2026-05-19]
**How to avoid:** Plans must stage only `.planning/phases/07-.../07-RESEARCH.md`, later phase-owned tests, and the specific fork docs touched by Plan 07-02. [VERIFIED: AGENTS.md; 07-CONTEXT.md]
**Warning signs:** `git diff --cached --name-only` includes broad `src/`, `web/`, or package files unrelated to Phase 07. [VERIFIED: AGENTS.md]

## Code Examples

### Focused Local-First Merge Verification
```bash
node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs \
  --experimental-strip-types \
  --experimental-test-isolation=process \
  --test \
  src/tests/provider.test.ts \
  src/tests/search-provider-command.test.ts \
  src/tests/search-searxng.test.ts \
  src/tests/search-tavily.test.ts \
  src/tests/llm-context-searxng.test.ts \
  src/tests/llm-context-tavily.test.ts \
  src/tests/docs-backend-provider.test.ts \
  src/tests/docs-neuledge.test.ts \
  src/tests/docs-context7-compat.test.ts \
  src/tests/fetch-page-provider.test.ts \
  src/tests/url-utils.test.ts \
  src/tests/onboarding-local-first.test.ts \
  src/tests/web-onboarding-contract.test.ts \
  src/tests/web-onboarding-presentation.test.ts \
  src/tests/integration/web-mode-onboarding.test.ts \
  src/resources/extensions/gsd/tests/key-manager.test.ts \
  src/resources/extensions/gsd/tests/doctor-providers.test.ts \
  src/tests/welcome-screen.test.ts
```
[VERIFIED: focused command run 2026-05-19]

### Docs Sanity Checks
```bash
git status --short
rg -n "Service \\| Category \\| Env/config" .planning/ROADMAP.md .planning/STATE.md
rg -n "SearXNG|Neuledge|Jina|search_and_read|Context7|Tavily|Brave|Ollama" \
  docs/fork/CLOUD_DEPENDENCY_INVENTORY.md \
  docs/fork/UPSTREAM_MERGE_STRATEGY.md
```
[VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md]

### Escalation Commands by Surface
```bash
npm run test:unit
npm run test
npm run typecheck:extensions
npm run build
npm run test:secret-scan
npm run secret-scan
```
[VERIFIED: package.json]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Placeholder merge test command `npm test -- --test-name-pattern search` | Explicit local-first test file list | Phase 07 research, 2026-05-19 | Avoids relying on name filtering and ties verification to fork-delta files. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md; focused command run 2026-05-19; CITED: Node v22 docs] |
| Hosted Context7 as assumed docs path | Neuledge preferred in auto only when configured; Context7 remains explicit/compatibility backend | Phase 4 completed 2026-05-18 | Merge checks must preserve docs tool contract and no silent hosted fallback in auto. [VERIFIED: .planning/ROADMAP.md; src/tests/docs-backend-provider.test.ts] |
| Hosted Jina as automatic page reader | Auto uses self-hosted Jina when `JINA_BASE_URL` exists, otherwise direct extraction; hosted Jina is explicit | Phase 5 completed 2026-05-18 | Merge checks must assert no hosted Jina/Ollama dispatch in auto. [VERIFIED: .planning/ROADMAP.md; src/tests/fetch-page-provider.test.ts] |

**Deprecated/outdated:**
- `npm test -- --test-name-pattern search` as the only post-merge check is outdated for this phase because Node name patterns do not reduce file execution and the current fork-delta needs docs, extraction, and onboarding coverage beyond search-named tests. [VERIFIED: docs/fork/UPSTREAM_MERGE_STRATEGY.md; CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html]

## Assumptions Log

All claims in this research were verified or cited during this session; no `[ASSUMED]` claims are intentionally present. [VERIFIED: research source list below]

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| — | — | — | — |

## Open Questions

1. **RESOLVED: Plan 07-01 should not add an npm script for the focused local-first command by default.**
   - Decision: Document the explicit focused `node --test` command in the Phase 07 matrix and in `UPSTREAM_MERGE_STRATEGY.md` instead of changing `package.json` by default. [VERIFIED: 07-01-PLAN.md; 07-02-PLAN.md]
   - Rationale: The explicit command already passed and avoids package metadata churn in a dirty brownfield fork while still giving maintainers an exact command. [VERIFIED: focused command run 2026-05-19; AGENTS.md]

2. **RESOLVED: `CLOUD_DEPENDENCY_INVENTORY.md` should change only if stale classification or ownership is found.**
   - Decision: Keep `docs/fork/UPSTREAM_MERGE_STRATEGY.md` as the authoritative Phase 07 fork-delta and merge-discipline edit target; do not edit `CLOUD_DEPENDENCY_INVENTORY.md` unless execution finds stale hosted/local classification, provider behavior, privacy risk, cost risk, runtime risk, or file/test ownership. [VERIFIED: 07-CONTEXT.md; 07-02-PLAN.md]
   - Rationale: The inventory already classifies SearXNG, Context7, Neuledge, self-hosted Jina, hosted Jina, Ollama Cloud, and onboarding/provider UX rows with tests and phase ownership, and D-11 gates edits on concrete stale data. [VERIFIED: docs/fork/CLOUD_DEPENDENCY_INVENTORY.md; 07-CONTEXT.md]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Test runner and repo scripts | yes | `v22.22.3` | Blocking if missing because package requires Node `>=22.0.0`. [VERIFIED: `node --version`; package.json] |
| npm | Script execution | yes | `10.9.8` installed; `10.9.3` declared package manager | Use direct `node --test` command for focused checks if npm script execution is unavailable. [VERIFIED: `npm --version`; package.json] |
| TypeScript | Typecheck escalation | yes | `5.9.3` installed | Use existing lockfile version; no Phase 07 upgrade recommended. [VERIFIED: `npx tsc --version`; package-lock.json] |
| c8 | Coverage escalation | yes | `11.0.0` | Skip coverage for default focused verification; use only escalation. [VERIFIED: `npx c8 --version`; package.json] |
| Live SearXNG / Neuledge / Jina / hosted APIs | Not required by default verification | not required | — | Mocked tests are the standard path. [VERIFIED: 07-CONTEXT.md; focused command run 2026-05-19] |

**Missing dependencies with no fallback:**
- None for Phase 07 default verification. [VERIFIED: focused command run 2026-05-19]

**Missing dependencies with fallback:**
- Live local/hosted services are intentionally not required; mocked tests are the fallback and default. [VERIFIED: 07-CONTEXT.md]

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | no direct auth implementation | Preserve existing auth storage and onboarding tests; do not introduce new credential handling. [VERIFIED: Phase scope in 07-CONTEXT.md; src/tests/web-onboarding-contract.test.ts] |
| V3 Session Management | no direct session implementation | No new session behavior planned; web onboarding tests are contract checks only. [VERIFIED: 07-CONTEXT.md; src/tests/web-onboarding-contract.test.ts] |
| V4 Access Control | no direct authorization implementation | Keep provider/config behavior scoped to existing tool contracts. [VERIFIED: 07-CONTEXT.md] |
| V5 Input Validation | yes | Preserve Base URL/CLI path validation and private/internal URL blocking tests. [VERIFIED: src/tests/onboarding-local-first.test.ts; src/tests/url-utils.test.ts; src/tests/fetch-page-provider.test.ts] |
| V6 Cryptography | no new cryptography | Do not add crypto; preserve existing secret-scanning escalation. [VERIFIED: package.json; AGENTS.md] |

### Known Threat Patterns for Local-First Provider Verification

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Silent hosted fallback leaks private query/content | Information Disclosure | Tests assert local/self-hosted auto paths do not call hosted provider URLs and explicit hosted choices are required. [VERIFIED: src/tests/llm-context-searxng.test.ts; src/tests/fetch-page-provider.test.ts] |
| SSRF through page extraction or SearXNG results | Tampering / Information Disclosure | Keep private/internal URL blocking before page provider dispatch. [VERIFIED: src/tests/url-utils.test.ts; src/tests/llm-context-searxng.test.ts; src/tests/fetch-page-provider.test.ts] |
| Secret leakage in docs/tests | Information Disclosure | Use env var names/placeholders only and run secret-scan escalation when docs or examples change. [VERIFIED: docs/fork/LOCAL_FIRST_POLICY.md; package.json] |
| URL userinfo disclosure in local service display | Information Disclosure | Existing key-manager tests redact URL userinfo in displayed Base URLs. [VERIFIED: src/resources/extensions/gsd/tests/key-manager.test.ts] |

## Sources

### Primary (HIGH confidence)
- `.planning/phases/07-local-first-verification-and-merge-discipline/07-CONTEXT.md` - locked phase decisions, scope, and constraints. [VERIFIED: file read]
- `.planning/REQUIREMENTS.md` - TEST-01 through TEST-05 definitions. [VERIFIED: file read]
- `.planning/ROADMAP.md` - phase goal, dependencies, plans, success criteria. [VERIFIED: file read]
- `.planning/STATE.md` - dirty-worktree warning and recent Phase 5/6 decisions. [VERIFIED: file read]
- `AGENTS.md` - project constraints and GSD workflow rules. [VERIFIED: file read]
- `docs/fork/LOCAL_FIRST_POLICY.md` - local-first and hosted fallback policy. [VERIFIED: file read]
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - hosted/local dependency classifications. [VERIFIED: file read]
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - fork-delta inventory and merge checklist. [VERIFIED: file read]
- `package.json` and `package-lock.json` - scripts and installed dependency versions. [VERIFIED: local command]
- Focused local-first test command result: `231` pass, `0` fail, `duration_ms 89979.469666`. [VERIFIED: command run 2026-05-19]
- Node.js v22.22.0 official test runner documentation - file/glob execution, name filtering, and process isolation. [CITED: https://nodejs.org/download/release/v22.22.0/docs/api/test.html]

### Secondary (MEDIUM confidence)
- npm registry version checks for `typescript` and `c8`. [VERIFIED: npm registry]

### Tertiary (LOW confidence)
- None. [VERIFIED: research source review]

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Existing package scripts, installed versions, npm registry, and Node official docs were checked. [VERIFIED: package.json; package-lock.json; npm registry; Node docs]
- Architecture: HIGH - Phase scope maps directly to existing Node extension/tool tests and fork docs. [VERIFIED: source files and docs listed above]
- Pitfalls: HIGH - Pitfalls are derived from locked phase decisions, current fork docs, and existing regression tests. [VERIFIED: 07-CONTEXT.md; docs/fork/UPSTREAM_MERGE_STRATEGY.md; focused tests]

**Research date:** 2026-05-19 [VERIFIED: system date]
**Valid until:** 2026-06-18 for repo-local test/doc strategy; re-check Node/npm/package versions after dependency updates or upstream merges. [VERIFIED: current package and environment audit]
