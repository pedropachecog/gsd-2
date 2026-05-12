# Phase 1: Local-First Fork Baseline - Pattern Map

**Mapped:** 2026-05-12T17:47:28Z
**Files analyzed:** 8
**Analogs found:** 8 / 8

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `docs/fork/LOCAL_FIRST_POLICY.md` | documentation / policy | transform | `docs/ADR-001-branchless-worktree-architecture.md` | role-match |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | documentation / inventory | batch | `docs/configuration.md` | role-match |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | documentation / governance | transform | `docs/git-strategy.md` | role-match |
| `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` | documentation / audit archive | file-I/O + transform | `docs/ADR-003-pipeline-simplification.md` | role-match |
| `.planning/PROJECT.md` | planning summary | transform | `.planning/PROJECT.md` | exact |
| `.planning/REQUIREMENTS.md` | planning traceability | transform | `.planning/REQUIREMENTS.md` | exact |
| `.planning/ROADMAP.md` | planning roadmap | transform | `.planning/ROADMAP.md` | exact |
| `.planning/STATE.md` | planning state | transform | `.planning/STATE.md` | exact |

## Pattern Assignments

### `docs/fork/LOCAL_FIRST_POLICY.md` (documentation / policy, transform)

**Analog:** `docs/ADR-001-branchless-worktree-architecture.md`

Use the ADR shape: title, metadata, context, explicit decision, consequences, risks, alternatives, validation, action items.

**Document metadata pattern** (lines 1-6):

```markdown
# ADR-001: Branchless Worktree Architecture

**Status:** Proposed
**Date:** 2026-03-15
**Deciders:** Lex Christopherson
**Advisors:** Claude Opus 4.6, Gemini 2.5 Pro, GPT-5.4 (Codex)
```

**Context / problem statement pattern** (lines 8-18):

```markdown
## Context

GSD uses git for isolation during autonomous coding sessions. The current architecture (shipped in M003, v2.13.0) creates a **worktree per milestone** with **slice branches inside each worktree**.

### Problems

**1. Planning artifact invisibility (loop detection failures)**

When `research-slice` or `plan-slice` dispatches, the agent writes artifacts (e.g., `S02-RESEARCH.md`) on a slice branch.
```

**Decision / non-negotiables pattern** (lines 51-56):

```markdown
## Decision

**Eliminate slice branches entirely.** All work within a milestone worktree commits sequentially on a single branch (`milestone/<MID>`). No branch creation, no branch switching, no slice merges, no conflict resolution within a worktree.

Track `.gsd/` planning artifacts in git. Gitignore only runtime/ephemeral state.
```

**Allowed / disallowed table pattern** (lines 77-93):

```markdown
### Git Primitives Used

| Primitive | Purpose |
|-----------|---------|
| **Worktrees** | One per active milestone. Filesystem isolation. |
| **Commits** | Granular sequential history of every action. |

### Git Primitives NOT Used

| Primitive | Why Not |
|-----------|---------|
| Slice branches | Slices are sequential. Branches add complexity with no rollback benefit. |
| Branch switching | Never happens. All work on one branch. |
```

**Content source to copy from** (`.planning/PROJECT.md` lines 70-89):

```markdown
## Constraints

- **Brownfield safety**: Existing local changes must not be reverted or mixed into planning commits.
- **Upstream compatibility**: Prefer additive adapters, env/config switches, and narrow extension points over broad rewrites.
- **Local-first defaults**: If a local/self-hosted provider is configured, it should win over paid hosted equivalents unless the user explicitly chooses hosted.
- **Startup performance**: Heavy integrations such as browser rendering, Neuledge MCP, or Jina self-host calls must lazy-load or run only when invoked.
- **Security**: Provider work must avoid leaking API keys, tokens, local URLs with secrets, or private documents into logs, tests, docs, or commits.
- **Privacy**: Hosted fallbacks must be visibly opt-in when they send URLs, page content, docs queries, or source context to third parties.
```

**Planner note:** The policy should be authoritative. `.planning/PROJECT.md` should summarize and link to it, not duplicate the full policy.

---

### `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` (documentation / inventory, batch)

**Analog:** `docs/configuration.md`

Use configuration-style tables for env/config keys, but expand them with replacement status and risk metadata from the Phase 1 context.

**API key table pattern** (lines 53-76):

```markdown
## Global API Keys (`/gsd config`)

Tool API keys are stored globally in `~/.gsd/agent/auth.json` and apply to all projects automatically.

### Supported keys

| Tool | Environment Variable | Purpose | Get a key |
|------|---------------------|---------|-----------|
| Tavily Search | `TAVILY_API_KEY` | Web search for non-Anthropic models | [tavily.com/app/api-keys](https://tavily.com/app/api-keys) |
| Brave Search | `BRAVE_API_KEY` | Web search for non-Anthropic models | [brave.com/search/api](https://brave.com/search/api) |
| Context7 Docs | `CONTEXT7_API_KEY` | Library documentation lookup | [context7.com/dashboard](https://context7.com/dashboard) |
```

**Environment variable table pattern** (lines 154-161):

```markdown
## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GSD_HOME` | `~/.gsd` | Global GSD directory. All paths derive from this unless individually overridden. Affects preferences, skills, sessions, and per-project state. (v2.39) |
| `GSD_PROJECT_ID` | (auto-hash) | Override the automatic project identity hash. Per-project state goes to `$GSD_HOME/projects/<GSD_PROJECT_ID>/` instead of the computed hash. Useful for CI/CD or sharing state across clones of the same repo. (v2.39) |
```

**Expanded inventory row schema from research** (`01-RESEARCH.md` lines 196-208):

```markdown
| Service | Category | Env/config | Current behavior | Replacement status | Privacy risk | Cost risk | Runtime/startup risk | Merge-risk notes | Sources | Phase |
|---------|----------|------------|------------------|--------------------|--------------|-----------|----------------------|------------------|---------|-------|
| Hosted Jina Reader | page extraction | `JINA_API_KEY` optional | `fetch_page` attempts `https://r.jina.ai/${url}` before direct fallback | replace-now: self-hosted reader + direct/local fallback in Phase 5 | Sends target URL/page fetch request to hosted reader | API key may affect rate/cost | Network call on page fetch path, not CLI startup | Provider-selection changes touch search extension and search_and_read sharing | `src/resources/extensions/search-the-web/tool-fetch-page.ts:48`, `:57`, `:269` | Phase 5 |
```

**Search provider evidence pattern** (`src/resources/extensions/search-the-web/provider.ts` lines 23-41, 99-132):

```typescript
export type SearchProvider = 'tavily' | 'brave' | 'ollama' | 'searxng'
export type SearchProviderPreference = SearchProvider | 'auto'

export function getTavilyApiKey(): string {
  return process.env.TAVILY_API_KEY || ''
}

export function getBraveApiKey(): string {
  return process.env.BRAVE_API_KEY || ''
}

export function getSearxngBaseUrl(): string {
  return process.env.SEARXNG_BASE_URL?.trim() || ''
}

export function resolveSearchProvider(overridePreference?: string): SearchProvider | null {
  const tavilyKey = getTavilyApiKey()
  const braveKey = getBraveApiKey()
  const ollamaKey = getOllamaApiKey()
  const searxngBaseUrl = getSearxngBaseUrl()

  if (pref === 'auto') {
    if (hasTavily) return 'tavily'
    if (hasBrave) return 'brave'
    if (hasOllama) return 'ollama'
    if (hasSearxng) return 'searxng'
    return null
  }
}
```

**Hosted page extraction evidence pattern** (`tool-fetch-page.ts` lines 44-60, 190-199, 419-423):

```typescript
async function fetchViaJina(
  url: string,
  options: { signal?: AbortSignal; selector?: string } = {}
): Promise<{ content: string; title?: string }> {
  const jinaUrl = `https://r.jina.ai/${url}`;

  // Use Jina API key if available for higher rate limits
  const jinaKey = process.env.JINA_API_KEY;
  if (jinaKey) {
    headers["Authorization"] = `Bearer ${jinaKey}`;
  }

  const response = await fetchSimple("https://ollama.com/api/web_fetch", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getOllamaApiKey()}`,

  if (isBlockedUrl(url)) {
    return {
      content: [{ type: "text", text: `Blocked URL: requests to private/internal addresses are not allowed.` }],
      isError: true,
```

**Context7 evidence pattern** (`src/resources/extensions/context7/index.ts` lines 1-22, 67-70, 426-430):

```typescript
/**
 * Context7 Documentation Extension
 *
 * Provides two tools for the LLM:
 *
 *   resolve_library   - Search for a library by name, returns candidates with metadata
 *   get_library_docs  - Fetch docs for a library ID, scoped to an optional query/topic
 *
 * Features:
 *   - Bearer auth via CONTEXT7_API_KEY env var (optional, increases rate limits)
 *
 * Setup:
 *   export CONTEXT7_API_KEY=your_key   (get one at context7.com/dashboard)
 */
const BASE_URL = "https://context7.com/api/v2";

function getApiKey(): string | undefined {
  return process.env.CONTEXT7_API_KEY;
}

pi.on("session_start", async (_event, ctx) => {
  if (!getApiKey()) {
    ctx.ui.notify(
      "Context7: No CONTEXT7_API_KEY set. Using free tier (1000 req/month limit). " +
```

**Remote questions evidence pattern** (`src/resources/extensions/remote-questions/config.ts` lines 16-27, 62-68):

```typescript
const ENV_KEYS: Record<RemoteChannel, string> = {
  slack: "SLACK_BOT_TOKEN",
  discord: "DISCORD_BOT_TOKEN",
  telegram: "TELEGRAM_BOT_TOKEN",
};

// Channel ID format validation - prevents SSRF if preferences are attacker-controlled
const CHANNEL_ID_PATTERNS: Record<RemoteChannel, RegExp> = {
  slack: /^[A-Z0-9]{9,12}$/,
  discord: /^\d{17,20}$/,
  telegram: /^-?\d{5,20}$/,
};

if (!process.env[envVar]) return `Remote questions: ${envVar} not set - remote questions disabled`;
```

**CI/release evidence pattern** (`.github/workflows/pipeline.yml` lines 21-38, 112-127, 204-218):

```yaml
runs-on: blacksmith-4vcpu-ubuntu-2404
container:
  image: ghcr.io/gsd-build/gsd-ci-builder:latest
  credentials:
    username: ${{ github.actor }}
    password: ${{ secrets.GITHUB_TOKEN }}

- uses: actions/setup-node@v6
  with:
    registry-url: https://registry.npmjs.org

- name: Build and push runtime Docker image
  run: |
    docker build --target runtime \
      -t "ghcr.io/gsd-build/gsd-pi:next" \
      -t "ghcr.io/gsd-build/gsd-pi:${DEV_VERSION}" \
      .
    docker push ghcr.io/gsd-build/gsd-pi:next

- name: Create GitHub Release
  env:
    GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}

- name: Post to Discord
  env:
    DISCORD_WEBHOOK: ${{ secrets.DISCORD_CHANGELOG_WEBHOOK }}
```

**Planner note:** Before final inventory writing, re-run the research audit commands from `01-RESEARCH.md` lines 371-377. Markdown secret scan is manual because the existing secret scan skips `*.md` according to `01-RESEARCH.md` lines 347-355.

---

### `docs/fork/UPSTREAM_MERGE_STRATEGY.md` (documentation / governance, transform)

**Analog:** `docs/git-strategy.md`

Use the existing git docs style: describe the strategy in prose, then give tables, diagrams, and concrete command/config examples.

**Strategy introduction pattern** (lines 1-17):

```markdown
# Git Strategy

GSD uses git for milestone isolation and sequential commits within each milestone. You choose an **isolation mode** that controls where work happens.

## Isolation Modes

GSD supports three isolation modes, configured via the `git.isolation` preference:

| Mode | Working Directory | Branch | Best For |
|------|-------------------|--------|----------|
| `worktree` (default) | `.gsd/worktrees/<MID>/` | `milestone/<MID>` | Most projects - full file isolation between milestones |
```

**Key properties / commit format pattern** (lines 71-85):

````markdown
### Key Properties

- **Sequential commits on one branch** - no per-slice branches, no merge conflicts within a milestone
- **Squash merge to main** - in worktree and branch modes, all commits are squashed into one clean commit on main (configurable via `merge_strategy`)

### Commit Format

Commits use conventional commit format with scope:

```
feat(S01/T01): core type definitions
feat(S01/T02): markdown parser for plan files
fix(M001/S03): bug fixes and doc corrections
docs(M001/S04): workflow documentation
```
````

**Config table pattern** (`docs/configuration.md` lines 368-405):

```markdown
### `git`

Git behavior configuration. All fields optional:

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `auto_push` | boolean | `false` | Push commits to remote after committing |
| `pre_merge_check` | bool/string | `false` | Run checks before merge (`true`/`false`/`"auto"`) |
| `merge_strategy` | string | `"squash"` | How worktree branches merge: `"squash"` (combine all commits) or `"merge"` (preserve individual commits) |
| `commit_docs` | boolean | `true` | Commit `.gsd/` planning artifacts to git. Set `false` to keep local-only |
```

**Required fork-delta checklist pattern** (`01-RESEARCH.md` lines 394-407):

```markdown
## Local-First Change Checklist

| Check | Required Answer |
|-------|-----------------|
| Local-first delta | What behavior differs from upstream? |
| Upstream touchpoint | Which upstream files/contracts are likely to change? |
| Isolation rationale | Why is this additive/configured rather than a rewrite? |
| Vendored package impact | Does this avoid `packages/pi-*`; if not, why is it necessary? |
| Tests | Which focused tests protect the behavior after upstream merges? |
| Inventory update | Which inventory row or phase note was updated? |
```

**Fork-delta inventory row pattern** (`01-RESEARCH.md` lines 218-224):

```markdown
| Delta | Files | Upstream touchpoint | Isolation rationale | Required tests | Owner phase | Notes |
|-------|-------|---------------------|---------------------|----------------|-------------|-------|
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/searxng.ts` | Upstream search provider resolution may change in `provider.ts` | Local provider is additive and should not remove explicit Tavily/Brave/Ollama selection | `src/tests/search-searxng.test.ts`, `src/tests/search-provider-command.test.ts` | Phase 2 | Update after provider resolution implementation |
```

**Planner note:** This document should explicitly require future phases to update the central fork-delta inventory or phase notes when they touch local-first behavior.

---

### `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` (documentation / audit archive, file-I/O + transform)

**Analog:** `docs/ADR-003-pipeline-simplification.md`

Use an audit narrative: source, why it failed, exact old content, mapping to new state, and what was not found.

**Audit trail pattern** (lines 716-727):

```markdown
## Audit Trail

### Round 1 - Three-model review (March 18, 2026)

**Claude Opus 4.6** identified 8 issues:
1. [fixed] Session count math inconsistent about S01 plan-slice skip - explicit derivation added with per-slice breakdown
2. [fixed] `discuss` session counted in pipeline but not in math - noted as interactive session, not auto-mode unit
3. [fixed] Token savings double-counting (eliminated sessions + re-ingestion) - removed overlap, noted savings are not additive
```

**Narrative decision context pattern** (`docs/ADR-001-branchless-worktree-architecture.md` lines 8-18, 44-56):

```markdown
## Context

GSD uses git for isolation during autonomous coding sessions.

### Problems

**1. Planning artifact invisibility (loop detection failures)**

When `research-slice` or `plan-slice` dispatches, the agent writes artifacts...

**5. Bug history**

- v2.11.1: URGENT fix for parse cache staleness causing repeated unit dispatch

## Decision

**Eliminate slice branches entirely.**
```

**Old roadmap source to compare** (`git show 21cbb2643:.planning/ROADMAP.md` lines 1-18):

```markdown
# Roadmap: GSD 2 Fork Maintenance

## Overview

This roadmap turns the current brownfield fork into a maintainable GSD project baseline.

- [ ] **Phase 1: Planning Foundation** - Commit durable planning context and agent guidance for this brownfield fork.
- [ ] **Phase 2: Upstream Port Hygiene** - Make intended fork deltas explicit and keep upstream-port work isolated from unrelated local changes.
- [ ] **Phase 3: SearXNG Provider Preservation** - Preserve and document the SearXNG provider behavior across search tools.
- [ ] **Phase 4: Verification Readiness** - Lock in focused checks for future upstream ports.
```

**Old requirements source to compare** (`git show 21cbb2643:.planning/REQUIREMENTS.md` lines 1-21, 52-62):

```markdown
# Requirements: GSD 2 Fork Maintenance

**Core Value:** The fork must stay safely portable to upstream GSD 2 while retaining the local capabilities that matter.

- [ ] **PLAN-01**: Project context documents the current brownfield architecture and active maintenance scope.
- [ ] **SYNC-01**: Maintainer can identify which local changes are intended fork modifications versus unrelated dirty worktree changes.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Full Pi package rewrite | Too broad for fork maintenance and risky while the tree is dirty. |
| Additional search providers | SearXNG preservation is the active provider scope. |
```

**Required absence note:** `git ls-tree -r --name-only 21cbb2643 .planning/phases` produced no paths, so the archive README should state that the invalid May 2026 generated roadmap had `.planning/ROADMAP.md` and `.planning/REQUIREMENTS.md` only, with no phase-directory artifacts at that commit.

**Planner note:** Do not put this archive under `.planning/`. User decision D-12 requires quarantine outside active GSD planning paths.

---

### `.planning/PROJECT.md` (planning summary, transform)

**Analog:** `.planning/PROJECT.md`

Use targeted summary edits only. Keep this file as the active project overview and link to dedicated authoritative docs.

**Existing structure pattern** (lines 1-13, 45-56):

```markdown
# GSD2 Local-First Fork

## What This Is

This project is the working plan for redefining this GSD 2 fork as a local-first coding-agent CLI while keeping it maintainable against upstream.

## Core Value

GSD2 must be usable with local or self-hosted infrastructure by default, while keeping fork-specific changes small enough to rebase onto upstream safely.

## Current Milestone: v0.2 Local-First Fork Definition

**Goal:** Redefine GSD2 as a local-first fork and plan the first implementation waves for self-hosted search, documentation, page extraction, and onboarding.
```

**Target update pattern:** Add a short "Authoritative Fork Docs" or "Fork Baseline Docs" section with links to the three docs and archive. Do not inline full inventory tables here.

---

### `.planning/REQUIREMENTS.md` (planning traceability, transform)

**Analog:** `.planning/REQUIREMENTS.md`

Use the existing requirements and traceability table shape. Add only targeted notes or status transitions after Phase 1 execution.

**Requirement row pattern** (lines 8-13):

```markdown
### Fork Direction

- [ ] **FORK-01**: Planning artifacts state that the prior generated roadmap is invalid and replaced by the local-first fork plan.
- [ ] **FORK-02**: Fork-specific changes are organized as small adapters/configured behavior rather than broad rewrites.
- [ ] **FORK-03**: A fork-delta inventory identifies local-first changes that must be preserved during upstream merges.
- [ ] **FORK-04**: Hosted services are classified as optional fallback, replace-now, replace-later, or out of scope.
```

**Out-of-scope table pattern** (lines 72-80):

```markdown
## Out of Scope

| Feature | Reason |
|---------|--------|
| Voice/transcription replacement | User explicitly said not to touch voice now. |
| Full agent runtime rewrite | Too broad and would make upstream merges harder. |
| Immediate replacement of every hosted integration | The first milestone must classify and replace the highest-impact dependencies first. |
```

**Traceability pattern** (lines 82-89):

```markdown
## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FORK-01 | Phase 1 | Pending |
| FORK-02 | Phase 1 | Pending |
| FORK-03 | Phase 1 | Pending |
| FORK-04 | Phase 1 | Pending |
```

---

### `.planning/ROADMAP.md` (planning roadmap, transform)

**Analog:** `.planning/ROADMAP.md`

Use the current roadmap format. Mark only Phase 1 plan/status updates after docs exist.

**Phase detail pattern** (lines 26-40):

```markdown
### Phase 1: Local-First Fork Baseline
**Goal**: Maintainers have an explicit local-first policy and know which cloud dependencies will be replaced or retained as opt-in.
**Depends on**: Nothing
**Requirements**: [FORK-01, FORK-02, FORK-03, FORK-04]
**UI hint**: no
**Success Criteria**:
  1. Previous generated phases are marked invalid.
  2. Cloud/API-key dependency inventory exists.
  3. Fork-delta preservation rules are documented.
  4. Voice is explicitly excluded from this milestone.
**Plans**: 2 plans

Plans:
- [ ] 01-01: Document local-first policy and paid/cloud dependency inventory.
- [ ] 01-02: Document upstream merge strategy and fork-delta boundaries.
```

**Progress table pattern** (lines 141-154):

```markdown
## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Local-First Fork Baseline | 0/2 | Not started | - |
```

---

### `.planning/STATE.md` (planning state, transform)

**Analog:** `.planning/STATE.md`

Only update this if Phase 1 planning/execution state changes. Preserve frontmatter shape.

**Frontmatter / current position pattern** (lines 1-15, 26-33):

```markdown
---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: planning
stopped_at: Phase 1 context gathered
last_updated: "2026-05-12T14:33:40.997Z"
last_activity: 2026-05-12 - Previous generated roadmap invalidated and replaced with user-directed local-first fork plan
progress:
  total_phases: 7
  completed_phases: 0
---

## Current Position

Phase: 1 of 7 (Local-First Fork Baseline)
Plan: 0 of 2 in current phase
Status: Replanned, ready to plan Phase 1
Last activity: 2026-05-12 - Previous generated roadmap invalidated and replaced with user-directed local-first fork plan
```

**Pending / concerns pattern** (lines 70-80):

```markdown
### Pending Todos

- Plan Phase 1 through `$gsd-plan-phase 1`.
- Preserve existing dirty code changes unless explicitly scoped into a later phase.
- Before implementation commits, stage only files owned by that phase.

### Blockers/Concerns

- The checkout contains extensive unrelated local changes; every commit needs explicit path staging.
```

## Shared Patterns

### Docs Index Links

**Source:** `docs/README.md` lines 5-36
**Apply to:** Optional `docs/README.md` update if the planner decides new fork docs should be discoverable from the docs index.

```markdown
## User Documentation

| Guide | Description |
|-------|-------------|
| [Remote Questions](./remote-questions.md) | Discord and Slack integration for headless auto-mode |
| [Configuration](./configuration.md) | Preferences, model selection, git settings, and token profiles |

## Architecture & Internals

| Guide | Description |
|-------|-------------|
| [ADR-001: Branchless Worktree Architecture](./ADR-001-branchless-worktree-architecture.md) | Decision record for the v2.14 git architecture |
```

Note: `docs/README.md` is already modified in the worktree. Treat any update as optional and inspect the existing dirty diff before planning or staging it.

### Evidence-Backed Inventory

**Source:** `01-CONTEXT.md` lines 16-20 and `01-RESEARCH.md` lines 269-305
**Apply to:** `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`

Every row must include service/surface, category, env/config key when known, current default or opt-in behavior, replacement status, privacy risk, cost risk, runtime/startup risk, merge-risk notes, source references, and phase owner/deferment.

Seed rows required by research include Tavily, Brave Search, Brave LLM Context, Ollama Cloud search/fetch, SearXNG, Context7, hosted Jina, Google/Gemini Search, paid LLM providers, custom OpenAI-compatible provider, OAuth-backed LLM auth, model catalog generation, remote questions, GitHub sync/gist/release surfaces, GitHub Actions/Blacksmith/GHCR/npm, package/tool manager network access, local web-mode network boundary, update checks, and voice/Groq transcription as out of scope.

### Archive Quarantine

**Source:** `01-CONTEXT.md` lines 28-32 and `01-RESEARCH.md` lines 228-234
**Apply to:** `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md`

Archive invalid generated roadmap material outside `.planning/`; active `.planning` files get concise links/summaries only. Use git-history evidence from commit `21cbb2643` and state that no `.planning/phases` files existed at that commit.

### Dirty Worktree Discipline

**Source:** `01-CONTEXT.md` lines 22-27, `.planning/STATE.md` lines 70-80
**Apply to:** All Phase 1 plans

Future implementation phases must ignore unrelated dirty files. Plan and stage only files owned by the phase. Do not clean or revert unrelated local changes.

### Secret Handling In Markdown

**Source:** `01-RESEARCH.md` lines 347-355, `scripts/secret-scan.sh` referenced by research
**Apply to:** All new docs

Use env var names and placeholder values only. Do not include realistic token prefixes, webhook URLs, or sample secrets in Markdown. Manual review is required because the existing secret scanner skips Markdown.

## No Analog Found

No mandatory Phase 1 output lacks an analog. All required files are Markdown documentation or planning summaries with existing doc/planning patterns in the repository.

## Metadata

**Analog search scope:** `.planning/`, `docs/`, `src/resources/extensions/search-the-web/`, `src/resources/extensions/context7/`, `src/resources/extensions/remote-questions/`, `.github/workflows/`, `src/update-check.ts`, `Dockerfile`, `package.json`
**Files scanned:** 40+ via `rg`, `rg --files`, and targeted reads
**Pattern extraction date:** 2026-05-12
**Project guidance:** No `CLAUDE.md` found; no `.claude/skills/` or `.agents/skills/` directories found. Applied AGENTS/project guidance from prompt.
