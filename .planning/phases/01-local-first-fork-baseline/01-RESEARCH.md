# Phase 1: Local-First Fork Baseline - Research

**Researched:** 2026-05-12 [VERIFIED: `date -u +%Y-%m-%dT%H:%M:%SZ`]
**Domain:** Local-first fork governance, cloud dependency inventory, documentation architecture, upstream merge discipline [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]
**Confidence:** HIGH [VERIFIED: repo files, targeted `rg`, environment probes, OWASP ASVS v5 release CSV]

<user_constraints>
## User Constraints (from CONTEXT.md)

Copied verbatim from `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; this block is user-decision provenance for downstream planning. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

### Locked Decisions
## Implementation Decisions

### Cloud Inventory Scope
- **D-01:** The dependency inventory must be broad: include every hosted, paid, API-key, or external-network dependency identified, even when replacement is deferred outside v0.2.
- **D-02:** Inventory classification must include replacement status plus risk metadata: privacy risk, cost risk, runtime/startup risk, and merge-risk notes.
- **D-03:** Inventory rows must be evidence-backed. Each row should include service name, category, env/config key when known, current default/opt-in behavior, replacement status, risk notes, and source file or doc references.
- **D-04:** Dependencies outside v0.2 must still be classified and deferred. Mark them as `replace later` or `out of scope`; do not create immediate implementation scope for every dependency found.

### Fork-Delta Rules
- **D-05:** Use a decision checklist for upstream-merge discipline. Every local-first change should name upstream touchpoints, explain why it is additive or isolated, and identify tests that protect it.
- **D-06:** Fork-delta ownership should use a central inventory plus phase notes. Maintain one master inventory, with each phase updating its own section or notes as files change.
- **D-07:** Avoid vendored Pi package edits unless necessary. Prefer root extension, adapter, and config surfaces first; touch `packages/pi-*` only when the behavior truly lives there.
- **D-08:** Future implementation phases must ignore unrelated dirty worktree files. Plan and stage only files owned by the phase, and never clean or revert unrelated local changes.

### Invalid Roadmap Handling
- **D-09:** Invalidated prior generated phases should be archived with comparison, not merely noted. The archive must preserve old phase details and compare each old phase to the new local-first roadmap.
- **D-10:** The archive comparison must include a full narrative audit: how the old roadmap was generated, why it failed, and how each old item changed.
- **D-11:** Old phase directories and artifacts should be moved into an archive folder where applicable, rather than only documented in place.
- **D-12:** Archived old content should be quarantined outside `.planning/` so normal GSD scans do not accidentally treat it as active context. Preserve it for audit, but keep it out of active planning paths.

### Documentation Shape
- **D-13:** Local-first policy should live in a dedicated policy document, with the non-negotiables summarized in `.planning/PROJECT.md`.
- **D-14:** The broad cloud dependency inventory should live in a dedicated inventory document.
- **D-15:** Upstream merge strategy and fork-delta boundaries should live in a dedicated merge strategy document.
- **D-16:** Existing `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, and `.planning/ROADMAP.md` should receive targeted summaries and links. Dedicated docs remain authoritative; planning files should not duplicate them in full.

### Claude's Discretion
- Exact filenames and directory layout for the dedicated policy, inventory, and merge strategy docs are left to planning, as long as they are durable and linked from the planning files.
- Exact table schema is flexible, but it must satisfy the evidence-backed and risk-classified inventory requirements above.
- Exact archive/quarantine path is flexible, but archived old roadmap artifacts must not remain in the active `.planning/` scan path.

### Deferred Ideas (OUT OF SCOPE)
## Deferred Ideas

- Automating a formal merge gate is deferred. Phase 1 should document a checklist and planning requirement first; automation can be considered after provider phases expose the real enforcement needs.
- Replacing every hosted dependency immediately is deferred. Phase 1 classifies broad dependencies, but implementation remains limited to the roadmap phases.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FORK-01 | Planning artifacts state that the prior generated roadmap is invalid and replaced by the local-first fork plan. [VERIFIED: `.planning/REQUIREMENTS.md`] | Use a dedicated invalid-roadmap archive/audit outside `.planning/`, plus targeted links in `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, and `.planning/ROADMAP.md`. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `find .planning/phases -maxdepth 2 -type f`] |
| FORK-02 | Fork-specific changes are organized as small adapters/configured behavior rather than broad rewrites. [VERIFIED: `.planning/REQUIREMENTS.md`] | Document the upstream-merge checklist and root-extension-first rule; later implementation phases should prefer `src/resources/extensions/*`, config, and adapters before vendored `packages/pi-*`. [VERIFIED: `.planning/codebase/CONVENTIONS.md`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| FORK-03 | A fork-delta inventory identifies local-first changes that must be preserved during upstream merges. [VERIFIED: `.planning/REQUIREMENTS.md`] | Create a master fork-delta inventory with rows for feature, files, upstream touchpoints, isolation rationale, tests, owner phase, and update notes. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/ROADMAP.md`] |
| FORK-04 | Hosted services are classified as optional fallback, replace-now, replace-later, or out of scope. [VERIFIED: `.planning/REQUIREMENTS.md`] | Seed the inventory from provider registries, extension URLs, env-key hydration, onboarding catalogs, remote-question docs, update checks, GitHub workflows, and LLM provider env maps. [VERIFIED: `rg` over `src`, `packages`, `web`, `.github`, `docs`; VERIFIED: `.planning/codebase/INTEGRATIONS.md`] |
</phase_requirements>

## Summary

Phase 1 should be planned as documentation and inventory work only; provider replacement implementation belongs to later phases. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] The correct plan shape is two documentation waves: first define the local-first policy plus broad dependency inventory, then define merge discipline and fork-delta boundaries. [VERIFIED: `.planning/ROADMAP.md`]

The most important planning fact is that the inventory cannot be based only on the known list in PROJECT.md; the repo exposes additional cloud/API surfaces through provider registries, onboarding catalogs, direct HTTPS endpoints, OAuth flows, package/tool managers, GitHub workflows, update checks, local web-mode network boundaries, and LLM provider env resolution. [VERIFIED: `rg -n "https?://"`; VERIFIED: `rg -n "API_KEY|TOKEN|BASE_URL"`; VERIFIED: `packages/pi-ai/src/env-api-keys.ts`; VERIFIED: broad source audit] The planner should make the dedicated inventory evidence-backed from source paths and should classify each row without turning deferred hosted services into implementation scope. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

The current active `.planning/phases` tree contains only the new local-first phase directories plus Phase 1 context/log files, so old generated phase directories are not currently present there to move. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`] A second-pass git-history audit found the prior generated roadmap at commit `21cbb2643` (`docs: create roadmap (4 phases)`), with phases named `Planning Foundation`, `Upstream Port Hygiene`, `SearXNG Provider Preservation`, and `Verification Readiness`; that commit had no `.planning/phases` files. [VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`; VERIFIED: `git show 21cbb2643:.planning/REQUIREMENTS.md`; VERIFIED: `git ls-tree -r --name-only 21cbb2643 .planning/phases`] Older April phase directories exist in history, but they predate the current May 2026 replanning and should be treated as historical background unless execution finds active artifacts that still influence GSD scans. [VERIFIED: `git log --all --name-status -- .planning/phases`]

**Primary recommendation:** Plan Phase 1 around four durable docs: `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md`, and `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md`, with targeted summaries/links in active `.planning` files. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/ROADMAP.md`]

## Project Constraints (from AGENTS.md)

- The checkout is intentionally dirty and existing local changes must not be reverted or mixed into planning commits. [VERIFIED: `AGENTS.md`; VERIFIED: `git status --short`]
- Local changes should be small, portable patches against current upstream GSD 2. [VERIFIED: `AGENTS.md`]
- Node.js 22+ and npm remain the baseline declared in `package.json`. [VERIFIED: `AGENTS.md`; VERIFIED: `package.json`; VERIFIED: `node --version`]
- Loader and extension entrypoints should preserve lazy-loading patterns to avoid CLI startup regressions. [VERIFIED: `AGENTS.md`; VERIFIED: `.planning/codebase/CONCERNS.md`]
- Windows, macOS, and Linux behavior must stay covered because native modules, paths, shells, and symlinks are platform-sensitive. [VERIFIED: `AGENTS.md`; VERIFIED: `.planning/codebase/CONCERNS.md`]
- Search/provider work must avoid leaking API keys, tokens, or local secrets into logs, docs, tests, or commits. [VERIFIED: `AGENTS.md`; VERIFIED: `scripts/secret-scan.sh`]
- Before file-changing tools, work should happen through a GSD workflow unless explicitly bypassed. [VERIFIED: `AGENTS.md`]
- No project-local skills were found in `.claude/skills` or `.agents/skills`. [VERIFIED: `find .claude/skills .agents/skills -maxdepth 2 -name SKILL.md`]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|--------------|----------------|-----------|
| Local-first policy | Repository documentation / planning | `.planning` summaries | Dedicated docs should be authoritative, while `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, and `.planning/ROADMAP.md` should contain links and targeted summaries. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Cloud/API-key dependency inventory | Repository documentation / source inventory | Source code and workflow files | Inventory rows must be evidence-backed with source references, env/config keys, default/opt-in behavior, risk metadata, and replacement status. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Invalid generated-roadmap archive | Repository documentation / archive | `.planning` update links | Old content must be quarantined outside `.planning/`; current active phase tree has no old generated phase files visible, and the previous invalid four-phase roadmap is recoverable from commit `21cbb2643`. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `find .planning/phases -maxdepth 2 -type f`; VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`] |
| Fork-delta preservation | Repository documentation / merge discipline | Future phase notes | A central inventory plus per-phase notes should preserve local-first deltas during upstream merges. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Voice boundary | Repository documentation / scope control | Source inventory row only | Voice/transcription is explicitly out of scope for this milestone but can be listed as out of scope if encountered. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |

## Standard Stack

### Core

| Tool / Format | Version | Purpose | Why Standard |
|---------------|---------|---------|--------------|
| Markdown planning docs | repo convention | Policy, inventory, archive audit, and merge-strategy docs. [VERIFIED: `.planning/codebase/CONVENTIONS.md`] | GSD user-facing workflow docs use stable uppercase Markdown artifacts such as `PROJECT.md`, `REQUIREMENTS.md`, and `ROADMAP.md`. [VERIFIED: `.planning/codebase/CONVENTIONS.md`] |
| Git | 2.43.0 local | Track targeted documentation edits and avoid staging unrelated dirty worktree files. [VERIFIED: `git --version`; VERIFIED: `AGENTS.md`] | Phase commits must explicitly stage owned files because the worktree is very dirty. [VERIFIED: `.planning/STATE.md`; VERIFIED: `git status --short`] |
| ripgrep | 15.1.0 local | Audit provider names, env keys, URLs, and integration surfaces. [VERIFIED: `rg --version`] | `rg` was effective for the inventory seed audit across `src`, `packages`, `web`, `.github`, `docs`, and scripts. [VERIFIED: executed `rg` commands] |
| gsd-sdk | 1.41.2 local | Resolve phase paths and commit planning docs through GSD workflow tooling. [VERIFIED: `gsd-sdk --version`; VERIFIED: `gsd-sdk query init.phase-op "1"`] | Phase metadata, `commit_docs`, and paths come from `init.phase-op`. [VERIFIED: `gsd-sdk query init.phase-op "1"`] |

### Supporting

| Tool / Surface | Version | Purpose | When to Use |
|----------------|---------|---------|-------------|
| Node.js | v22.22.2 local; `package.json` requires `>=22.0.0` | Read package metadata and run existing repo scripts if verification is needed. [VERIFIED: `node --version`; VERIFIED: `package.json`] | Use for existing script checks, not for new implementation in this docs-only phase. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| npm | 10.9.7 local; `package.json` declares `npm@10.9.3` | Existing package manager and update-check surface. [VERIFIED: `npm --version`; VERIFIED: `package.json`] | Use only for existing scripts such as `npm run test:secret-scan` if the planner wants a docs safety check. [VERIFIED: `package.json`; VERIFIED: `.planning/codebase/TESTING.md`] |
| GitHub CLI `gh` | 2.89.0 local | Existing GitHub sync and workflow surfaces use `gh`, but Phase 1 documentation should not require authenticated GitHub operations. [VERIFIED: `gh --version`; VERIFIED: `src/resources/extensions/github-sync/cli.ts`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] | Inventory GitHub SaaS and GHCR/npm workflows; do not use `gh` to mutate issues/PRs in Phase 1. [VERIFIED: `.github/workflows/pipeline.yml`; VERIFIED: `src/resources/extensions/github-sync/sync.ts`] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Dedicated Markdown docs | Inline everything in `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, and `.planning/ROADMAP.md` | Rejected by user decision: dedicated docs are authoritative and planning files get targeted summaries/links only. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Evidence-backed inventory table | Narrative-only service list | Rejected by user decision: each row needs source references, env/config keys, behavior, replacement status, and risk metadata. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Decision checklist | Automated merge gate | Checklist is the locked Phase 1 scope; formal gate automation is deferred. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-DISCUSSION-LOG.md`] |

**Installation:**

```bash
# No new npm packages are needed for Phase 1 documentation/inventory work. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]
```

**Version verification:** No new npm packages are recommended; local tool versions were verified through `node --version`, `npm --version`, `git --version`, `rg --version`, `gh --version`, and `gsd-sdk --version`. [VERIFIED: environment probe commands]

## Architecture Patterns

### System Architecture Diagram

```text
Phase 1 inputs
  |
  |-- CONTEXT.md locked decisions
  |-- REQUIREMENTS.md FORK-01..FORK-04
  |-- ROADMAP.md Phase 1 success criteria
  |-- codebase maps + targeted grep evidence
  v
Research-backed planning
  |
  |-- Decision: policy / inventory / merge docs only
  |-- Decision: no provider replacement implementation
  |-- Decision: archive old roadmap outside .planning
  v
Documentation outputs
  |
  |-- docs/fork/LOCAL_FIRST_POLICY.md
  |-- docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  |-- docs/fork/UPSTREAM_MERGE_STRATEGY.md
  |-- docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md
  v
Active planning summaries
  |
  |-- .planning/PROJECT.md targeted summary + links
  |-- .planning/REQUIREMENTS.md targeted traceability notes
  |-- .planning/ROADMAP.md targeted Phase 1 completion notes
  v
Future phases
  |
  |-- update inventory rows as source files change
  |-- append phase notes for local-first fork deltas
  |-- run checklist before upstream merges
```

The diagram reflects a docs-only data flow from locked decisions and source evidence into durable docs and planning summaries. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/ROADMAP.md`]

### Recommended Project Structure

```text
docs/
└── fork/
    ├── LOCAL_FIRST_POLICY.md                  # authoritative fork policy [VERIFIED: D-13 in CONTEXT.md]
    ├── CLOUD_DEPENDENCY_INVENTORY.md          # authoritative hosted/API-key inventory [VERIFIED: D-14 in CONTEXT.md]
    ├── UPSTREAM_MERGE_STRATEGY.md             # authoritative merge checklist and fork-delta rules [VERIFIED: D-15 in CONTEXT.md]
    └── archive/
        └── invalid-generated-roadmap-2026-05-12/
            └── README.md                      # narrative audit and any moved old artifacts [VERIFIED: D-09..D-12 in CONTEXT.md]

.planning/
├── PROJECT.md                                 # targeted summary + links only [VERIFIED: D-16 in CONTEXT.md]
├── REQUIREMENTS.md                            # targeted traceability notes only [VERIFIED: D-16 in CONTEXT.md]
└── ROADMAP.md                                 # targeted phase completion notes only [VERIFIED: D-16 in CONTEXT.md]
```

### Component Responsibilities

| Component | Responsibility | Source |
|-----------|----------------|--------|
| `docs/fork/LOCAL_FIRST_POLICY.md` | Define local-first defaults, hosted fallback policy, explicit voice exclusion, privacy/security boundaries, and upstream-mergeability non-negotiables. | [VERIFIED: `.planning/PROJECT.md`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Store the broad hosted/API-key/external-network inventory with replacement status and risk metadata. | [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Store fork-delta checklist, adapter-first rule, vendored-package edit boundary, and phase-note update rule. | [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/codebase/CONVENTIONS.md`] |
| `docs/fork/archive/.../README.md` | Preserve the invalid-roadmap narrative audit and any old generated artifacts discovered during execution. | [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `find .planning/phases -maxdepth 2 -type f`] |
| `.planning/*` | Remain active GSD planning inputs with concise links and summaries, not full duplicated policy/inventory content. | [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |

### Pattern 1: Evidence-Backed Inventory Rows

**What:** Every dependency row should include service name, category, env/config key, current behavior, replacement status, privacy/cost/runtime/merge risk, source references, and phase owner. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**When to use:** Use for every hosted, paid, API-key, or external-network dependency found by grep or code review, including deferred/out-of-scope dependencies. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**Example:**

```markdown
| Service | Category | Env/config | Current behavior | Replacement status | Privacy risk | Cost risk | Runtime/startup risk | Merge-risk notes | Sources | Phase |
|---------|----------|------------|------------------|--------------------|--------------|-----------|----------------------|------------------|---------|-------|
| Hosted Jina Reader | page extraction | `JINA_API_KEY` optional | `fetch_page` attempts `https://r.jina.ai/${url}` before direct fallback | replace-now: self-hosted reader + direct/local fallback in Phase 5 | Sends target URL/page fetch request to hosted reader | API key may affect rate/cost | Network call on page fetch path, not CLI startup | Provider-selection changes touch search extension and search_and_read sharing | `src/resources/extensions/search-the-web/tool-fetch-page.ts:48`, `:57`, `:269` | Phase 5 |
```

The example row is derived from `fetchViaJina`, `JINA_API_KEY`, and `fetchOnePage` behavior in `tool-fetch-page.ts`. [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts`]

### Pattern 2: Fork-Delta Checklist Rows

**What:** Each local-first change should name the upstream touchpoint, isolation rationale, and tests that protect the fork delta. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**When to use:** Use for Phase 1 docs now and require later phases to update their section when they edit source files. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/ROADMAP.md`]

**Example:**

```markdown
| Delta | Files | Upstream touchpoint | Isolation rationale | Required tests | Owner phase | Notes |
|-------|-------|---------------------|---------------------|----------------|-------------|-------|
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/searxng.ts` | Upstream search provider resolution may change in `provider.ts` | Local provider is additive and should not remove explicit Tavily/Brave/Ollama selection | `src/tests/search-searxng.test.ts`, `src/tests/search-provider-command.test.ts` | Phase 2 | Update after provider resolution implementation |
```

The example uses current SearXNG source and tests found in the repo. [VERIFIED: `.planning/codebase/INTEGRATIONS.md`; VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `src/tests/search-searxng.test.ts`; VERIFIED: `src/tests/search-provider-command.test.ts`]

### Pattern 3: Archive Without Active Planning Pollution

**What:** Archive invalid generated roadmap material outside `.planning/`, and place only links/summaries in active planning files. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**When to use:** Use when documenting why the previous generated roadmap is invalid and how old items map to the local-first roadmap. [VERIFIED: `.planning/ROADMAP.md`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-DISCUSSION-LOG.md`]

**Execution note:** The current active `.planning/phases` directory contains only new local-first phase directories and Phase 1 context/log files. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`] The archive README should cite the actual previous invalid planning sources from commit `21cbb2643` instead of inventing old content: `.planning/ROADMAP.md` and `.planning/REQUIREMENTS.md` from that commit. [VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`; VERIFIED: `git show 21cbb2643:.planning/REQUIREMENTS.md`] It should also state that no phase-directory artifacts existed at that commit. [VERIFIED: `git ls-tree -r --name-only 21cbb2643 .planning/phases`]

### Anti-Patterns to Avoid

- **Inventory from memory:** The known list in `.planning/PROJECT.md` is incomplete without source grep; use code references for every row. [VERIFIED: `.planning/PROJECT.md`; VERIFIED: `rg -n "https?://"`]
- **Implementation creep:** Do not replace SearXNG/search-and-read/Context7/Jina/onboarding behavior in Phase 1. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/ROADMAP.md`]
- **Active archive pollution:** Do not leave invalid old planning artifacts under `.planning/` if they should be ignored by GSD scans; archive or reference the prior May 2026 generated roadmap from git history outside active GSD inputs. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`]
- **Vendored-package-first planning:** Do not direct later phases to `packages/pi-*` first when root extension/config surfaces can own the behavior. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/codebase/CONVENTIONS.md`]
- **Dirty-worktree broad staging:** Do not stage or commit unrelated modified files. [VERIFIED: `AGENTS.md`; VERIFIED: `.planning/STATE.md`; VERIFIED: `git status --short`]
- **Secret examples in Markdown:** Do not include real tokens or realistic-looking credentials in docs; `scripts/secret-scan.sh` skips `*.md`, so Markdown needs manual scrutiny. [VERIFIED: `scripts/secret-scan.sh`; VERIFIED: `src/tests/secret-scan.test.ts`]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cloud dependency discovery | A hand-authored provider list from memory | `rg` over provider env keys, direct URLs, onboarding catalogs, workflows, docs, and provider registries | The repo exposes cloud surfaces across `src`, `packages`, `web`, `.github`, `docs`, and scripts. [VERIFIED: `rg -n "https?://"`; VERIFIED: `rg -n "API_KEY|TOKEN|BASE_URL"`] |
| Merge enforcement | Automated merge gate in Phase 1 | A documented decision checklist | Formal gate automation is explicitly deferred by user decision. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Provider replacement | New adapters or runtime behavior | Documentation-only classification | Phase 1 boundary excludes implementation of provider replacements. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Secret redaction policy | Ad hoc examples with fake keys | Env var names, placeholder values, and existing scanner rules | Existing secret scanner detects many token forms but skips Markdown files, so docs must avoid realistic secret strings. [VERIFIED: `scripts/secret-scan.sh`; VERIFIED: `src/tests/secret-scan.test.ts`] |
| Archive detection | Invented old-roadmap details | Filesystem and git evidence, then explicit "not found" notes if absent | Current `.planning/phases` has no old generated phase artifact files visible; the invalid four-phase roadmap is in git history at `21cbb2643`. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`; VERIFIED: `git status --short .planning`; VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`] |

**Key insight:** Phase 1 value comes from making hidden external dependency and fork-delta assumptions visible, not from changing runtime behavior. [VERIFIED: `.planning/ROADMAP.md`; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

## Runtime State Inventory

Phase 1 is documentation/archive work, but it includes moving obsolete planning artifacts if they exist; the runtime-state check below prevents the planner from treating file grep as sufficient. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | `.planning/` is active planning state; `.gsd/` contained no files at max depth 3 in this checkout. [VERIFIED: `find .planning -maxdepth 3 -type f`; VERIFIED: `find .gsd -maxdepth 3 -type f`] | Update active `.planning` summaries/links; do not treat archived material as active GSD planning input. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Live service config | No live service config was required for this docs-only phase. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] | None for Phase 1; inventory GitHub/Slack/Discord/Telegram/etc. as dependencies, not live migrations. [VERIFIED: `.planning/REQUIREMENTS.md`] |
| OS-registered state | No OS-registered state is part of Phase 1. [VERIFIED: `.planning/ROADMAP.md`] | None. [VERIFIED: `.planning/ROADMAP.md`] |
| Secrets/env vars | Inventory must list env/config key names only; no real secret values are needed. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `scripts/secret-scan.sh`] | Manually inspect Markdown docs for realistic secrets because secret scan skips `*.md`. [VERIFIED: `scripts/secret-scan.sh`] |
| Build artifacts | No build artifact change is required for docs-only work. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] | None. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |

## Cloud/API Dependency Seed Inventory

These are seed rows the planner should require in `CLOUD_DEPENDENCY_INVENTORY.md`; execution should add any additional rows found by final grep. [VERIFIED: `rg` commands over `src`, `packages`, `web`, `.github`, `docs`, scripts]

| Service / Surface | Category | Env/config key | Current behavior | Recommended classification | Sources |
|-------------------|----------|----------------|------------------|----------------------------|---------|
| Tavily Search | Hosted search | `TAVILY_API_KEY` | `resolveSearchProvider()` auto currently checks Tavily before Brave, Ollama, and SearXNG. | replace-now for local-first default policy; keep as explicit hosted fallback. | [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `src/resources/extensions/search-the-web/tool-search.ts`; VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts`] |
| Brave Search API | Hosted search | `BRAVE_API_KEY`, `PREFER_BRAVE_SEARCH` | Brave search endpoints are used for web search and summarizer when Brave is selected; native search can prefer Brave with `PREFER_BRAVE_SEARCH`. | replace-now for local-first default policy; keep as explicit hosted fallback. | [VERIFIED: `src/resources/extensions/search-the-web/tool-search.ts`; VERIFIED: `src/resources/extensions/search-the-web/native-search.ts`] |
| Brave Answers credential | Hosted answer/search-adjacent key | `BRAVE_ANSWERS_KEY` | Stored auth hydration and smoke tests include a Brave Answers key even though current searched code did not reveal an active runtime caller. | inventory as hosted credential surface; verify active use during execution before assigning replacement work. | [VERIFIED: `src/wizard.ts`; VERIFIED: `src/welcome-screen.ts`; VERIFIED: `src/tests/app-smoke.test.ts`] |
| Brave LLM Context | Hosted search-and-read | `BRAVE_API_KEY` | `search_and_read` calls `https://api.search.brave.com/res/v1/llm/context` on the Brave path. | replace-now in Phase 3 with local composition; keep explicit hosted fallback. | [VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts`] |
| Ollama Cloud web search/fetch | Hosted web search/fetch | `OLLAMA_API_KEY` | Search uses `https://ollama.com/api/web_search`; page fetch fallback can call `https://ollama.com/api/web_fetch`. | optional hosted fallback / replace-later depending on Phase 2 and Phase 5 boundaries. | [VERIFIED: `src/resources/extensions/search-the-web/tool-search.ts`; VERIFIED: `src/resources/extensions/search-the-web/tool-llm-context.ts`; VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts`] |
| SearXNG | Self-hosted search | `SEARXNG_BASE_URL` | SearXNG is implemented and wired into search and search-and-read paths, but auto selection currently occurs after hosted keys. | local replacement / preferred configured provider. | [VERIFIED: `src/resources/extensions/search-the-web/provider.ts`; VERIFIED: `.planning/codebase/INTEGRATIONS.md`; VERIFIED: `src/tests/search-searxng.test.ts`] |
| Context7 | Hosted docs context | `CONTEXT7_API_KEY` optional | Context7 extension calls `https://context7.com/api/v2` and warns on session start when no key is set. | replace-now in Phase 4 with Neuledge preferred; Context7 optional hosted fallback. | [VERIFIED: `src/resources/extensions/context7/index.ts`; VERIFIED: `.planning/REQUIREMENTS.md`] |
| Hosted Jina Reader | Hosted page extraction | `JINA_API_KEY` optional | `fetch_page` attempts `https://r.jina.ai/${url}` before fallback; key is optional for higher rate limits. | replace-now in Phase 5 with self-hosted reader/direct fallback. | [VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts`; VERIFIED: `.planning/REQUIREMENTS.md`] |
| Google/Gemini Search | Hosted search | `GEMINI_API_KEY`, Google OAuth, `GEMINI_SEARCH_MODEL` | `google_search` uses Gemini Google Search grounding or Cloud Code Assist API fallback. | replace-later / evaluate in v0.3. | [VERIFIED: `src/resources/extensions/google-search/index.ts`; VERIFIED: `.planning/REQUIREMENTS.md`] |
| Paid LLM providers | Hosted LLMs | `ANTHROPIC_API_KEY`, `ANTHROPIC_OAUTH_TOKEN`, `OPENAI_API_KEY`, `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_BASE_URL`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `XAI_API_KEY`, `OPENROUTER_API_KEY`, `MISTRAL_API_KEY`, `CEREBRAS_API_KEY`, `AI_GATEWAY_API_KEY`, `ZAI_API_KEY`, `MINIMAX_API_KEY`, `MINIMAX_CN_API_KEY`, `HF_TOKEN`, `OPENCODE_API_KEY`, `KIMI_API_KEY`, `ALIBABA_API_KEY`, and GitHub/Copilot tokens | Env-key resolution and key manager support many hosted LLM providers. | optional hosted fallback; not replaced in Phase 1. | [VERIFIED: `packages/pi-ai/src/env-api-keys.ts`; VERIFIED: `packages/pi-ai/src/web-runtime-env-api-keys.ts`; VERIFIED: `src/resources/extensions/gsd/key-manager.ts`; VERIFIED: `src/web/onboarding-service.ts`] |
| Custom OpenAI-compatible provider | User-configured LLM endpoint | `CUSTOM_OPENAI_API_KEY`; user-entered base URL in `models.json` | Onboarding writes a custom provider with caller-supplied base URL and `env:CUSTOM_OPENAI_API_KEY`; endpoint could be local or hosted. | inventory as configurable boundary; classify per base URL, not provider name alone. | [VERIFIED: `src/onboarding.ts`; VERIFIED: `src/wizard.ts`; VERIFIED: `packages/pi-ai/src/env-api-keys.ts`] |
| OAuth-backed LLM auth flows | Hosted OAuth / local callback | OAuth credentials in auth storage; `ANTHROPIC_OAUTH_TOKEN`, GitHub/Copilot tokens, Google/OpenAI OAuth flows | Built-in OAuth providers contact Anthropic, OpenAI, Google, and GitHub authorization/token endpoints; some use localhost callback servers. | optional hosted auth; not replaced in Phase 1, but inventory privacy and token-storage boundary. | [VERIFIED: `packages/pi-ai/src/utils/oauth/anthropic.ts`; VERIFIED: `packages/pi-ai/src/utils/oauth/openai-codex.ts`; VERIFIED: `packages/pi-ai/src/utils/oauth/google-gemini-cli.ts`; VERIFIED: `packages/pi-ai/src/utils/oauth/github-copilot.ts`; VERIFIED: `packages/pi-coding-agent/src/core/auth-storage.ts`] |
| Model catalog generation | Hosted metadata fetch / dev script | provider-specific API keys may be needed after generation; generation itself fetches public metadata | `packages/pi-ai/scripts/generate-models.ts` fetches OpenRouter, Vercel AI Gateway, and `models.dev` metadata, then emits hosted base URLs for many providers. | inventory as development/release-time hosted dependency, not runtime provider replacement work. | [VERIFIED: `packages/pi-ai/scripts/generate-models.ts`] |
| Remote questions | Hosted messaging | `SLACK_BOT_TOKEN`, `DISCORD_BOT_TOKEN`, `TELEGRAM_BOT_TOKEN` | Adapters call Slack, Discord, and Telegram APIs; docs describe bot setup. | replace-later / v0.3 candidate. | [VERIFIED: `src/resources/extensions/remote-questions/config.ts`; VERIFIED: `src/resources/extensions/remote-questions/slack-adapter.ts`; VERIFIED: `src/resources/extensions/remote-questions/discord-adapter.ts`; VERIFIED: `src/resources/extensions/remote-questions/telegram-adapter.ts`; VERIFIED: `docs/remote-questions.md`] |
| GitHub sync | GitHub SaaS | `gh` auth / GitHub CLI credentials | GitHub sync is enabled only via preferences, uses `gh`, and stores mapping in `.gsd/github-sync.json`. | replace-later / optional SaaS. | [VERIFIED: `src/resources/extensions/github-sync/sync.ts`; VERIFIED: `src/resources/extensions/github-sync/cli.ts`; VERIFIED: `src/resources/extensions/github-sync/types.ts`] |
| GitHub gist sharing | GitHub SaaS | `gh` auth / GitHub CLI credentials | Interactive share flow shells out to `gh gist create --public=false` and returns a `gist.github.com` URL. | optional SaaS; inventory as explicit user-invoked external sharing surface. | [VERIFIED: `packages/pi-coding-agent/src/modes/interactive/slash-command-handlers.ts`] |
| GitHub release tool downloads | Hosted release downloads | none in repo config; GitHub rate limits may apply | Tool manager fetches latest GitHub releases and downloads `fd`/`rg` archives when local/system binaries are missing; `PI_OFFLINE` disables this path. | replace-later / offline policy documentation; not Phase 1 implementation. | [VERIFIED: `packages/pi-coding-agent/src/utils/tools-manager.ts`] |
| Blacksmith CI runners | Hosted CI compute | none in repo config | Workflows use `blacksmith-4vcpu-ubuntu-2404` and `blacksmith-4vcpu-windows-2025` runners for CI, pipeline, PR risk, AI triage, and cleanup jobs. | out of v0.2 replacement scope; inventory as hosted CI infrastructure. | [VERIFIED: `.github/workflows/ci.yml`; VERIFIED: `.github/workflows/pipeline.yml`; VERIFIED: `.github/workflows/pr-risk.yml`; VERIFIED: `.github/workflows/ai-triage.yml`; VERIFIED: `.github/workflows/cleanup-dev-versions.yml`] |
| GitHub Actions marketplace actions | Hosted CI dependencies | `GITHUB_TOKEN` in selected steps | Workflows depend on external actions including checkout, setup-node, upload/download artifacts, github-script, docker login, and peter-evans comment actions. | out of v0.2 replacement scope; inventory as hosted CI dependency chain. | [VERIFIED: `rg -n "actions/|docker/login-action|peter-evans" .github/workflows`] |
| GHCR container registry | Hosted container registry | `GITHUB_TOKEN` for login/push in workflows | Dockerfile, package scripts, and release workflows reference `ghcr.io/gsd-build/gsd-ci-builder` and `ghcr.io/gsd-build/gsd-pi`. | out of v0.2 replacement scope; inventory as hosted build/release infrastructure. | [VERIFIED: `Dockerfile`; VERIFIED: `package.json`; VERIFIED: `.github/workflows/pipeline.yml`] |
| npm publish and registry access | Hosted package registry | `NPM_TOKEN`, `NODE_AUTH_TOKEN` | Release workflows publish packages and configure registry access at `registry.npmjs.org`; runtime update checks also query npm. | out of v0.2 release replacement scope; runtime update check is replace-later / opt-in configurable. | [VERIFIED: `.github/workflows/pipeline.yml`; VERIFIED: `.github/workflows/cleanup-dev-versions.yml`; VERIFIED: `src/update-check.ts`] |
| GitHub release/repository mutation | GitHub SaaS release flow | `GITHUB_TOKEN`, `RELEASE_PAT`, `gh` auth | Release pipeline commits/tags/pushes, creates GitHub releases, and publishes container/package artifacts. | out of v0.2 replacement scope; inventory as hosted release infrastructure. | [VERIFIED: `.github/workflows/pipeline.yml`] |
| Release live LLM tests | Hosted LLM test traffic | `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GSD_LIVE_TESTS` | Pipeline optionally runs `npm run test:live` with Anthropic/OpenAI credentials and continues on error. | out of v0.2 replacement scope; inventory as optional hosted verification traffic. | [VERIFIED: `.github/workflows/pipeline.yml`; VERIFIED: `tests/live/run.ts`] |
| AI triage workflow | Hosted AI automation | `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` | Issue/PR triage workflow sends repository issue or PR context to hosted LLM providers. | out of v0.2 replacement scope; inventory as hosted automation with privacy risk. | [VERIFIED: `.github/workflows/ai-triage.yml`; VERIFIED: `.github/workflows/pr-risk.yml`] |
| Discord release webhook | Hosted messaging webhook | `DISCORD_CHANGELOG_WEBHOOK` passed as `DISCORD_WEBHOOK` | Release pipeline posts changelog text to Discord when the secret is configured. | out of v0.2 replacement scope; inventory as hosted release notification. | [VERIFIED: `.github/workflows/pipeline.yml`] |
| Package/extension manager network | npm/Git/external package source | package source strings; `PI_OFFLINE` disables network paths | Package manager checks npm latest versions, installs npm/git/local extension sources, and can clone/pull external sources. | replace-later / document offline behavior; not Phase 1 implementation. | [VERIFIED: `packages/pi-coding-agent/src/core/package-manager.ts`; VERIFIED: `packages/pi-coding-agent/src/utils/git.ts`] |
| Docker runtime network docs | External runtime allowlist | user-supplied provider keys | Docker docs explicitly list LLM APIs and package registry/network dependencies for containerized use. | inventory/reference row; no Phase 1 implementation. | [VERIFIED: `docker/README.md`; VERIFIED: `docker/.env.example`] |
| Docker build bootstrap | Hosted build dependency | none | Dockerfile downloads rustup from `https://sh.rustup.rs` during image build. | out of v0.2 replacement scope; inventory as build-time network dependency. | [VERIFIED: `Dockerfile`] |
| Local web mode HTTP/SSE boundary | Local network / auth token | `GSD_WEB_AUTH_TOKEN`, `GSD_WEB_ALLOWED_ORIGINS`, `GSD_WEB_HOST`, `GSD_WEB_PORT` | Web mode launches a localhost HTTP server and gates API/SSE routes with bearer token and origin checks; allowed origins can expose it to tunnels/LAN. | not a cloud dependency; inventory as local network/security boundary. | [VERIFIED: `src/web-mode.ts`; VERIFIED: `web/proxy.ts`; VERIFIED: `src/tests/web-mode-network-flags.test.ts`] |
| npm update checks | External registry | none for check; npm auth for publish | CLI and web update code fetch `https://registry.npmjs.org/gsd-pi/latest`; update command can run global npm install. | replace-later / opt-in configurable in v0.3. | [VERIFIED: `src/update-check.ts`; VERIFIED: `src/update-cmd.ts`; VERIFIED: `src/web/update-service.ts`; VERIFIED: `.planning/REQUIREMENTS.md`] |
| Voice / Groq transcription | Hosted voice/transcription | `GROQ_API_KEY` | Voice extension calls Groq transcription endpoint and onboarding/key-manager expose Groq. | out of scope for this milestone. | [VERIFIED: `src/resources/extensions/voice/speech-recognizer.py`; VERIFIED: `src/onboarding.ts`; VERIFIED: `.planning/REQUIREMENTS.md`] |

## Common Pitfalls

### Pitfall 1: Treating Known List as Complete

**What goes wrong:** The planner lists only Tavily, Brave, Context7, Jina, and SearXNG and misses CI, release, update, package/tool manager, remote-question, Google, OAuth, local web-mode, and LLM-provider surfaces. [VERIFIED: `.planning/PROJECT.md`; VERIFIED: `rg -n "https?://"`; VERIFIED: broad source audit]

**Why it happens:** Hosted dependencies are spread across extension code, provider registries, onboarding, workflows, docs, and scripts. [VERIFIED: `.planning/codebase/INTEGRATIONS.md`; VERIFIED: `packages/pi-ai/src/env-api-keys.ts`; VERIFIED: `.github/workflows/pipeline.yml`]

**How to avoid:** Require inventory rows to cite source file paths and run final `rg` audits before writing the inventory. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**Warning signs:** Rows without source references, rows without env/config keys, or rows that omit CI/update/remote providers. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `rg` results]

### Pitfall 1b: Collapsing All Network Surfaces Into "Cloud Providers"

**What goes wrong:** The planner treats local web mode, package-manager downloads, release tooling, model catalog generation, and GitHub gist sharing as the same kind of dependency as Tavily or Context7. [VERIFIED: broad URL/env grep; VERIFIED: `web/proxy.ts`; VERIFIED: `packages/pi-coding-agent/src/core/package-manager.ts`; VERIFIED: `packages/pi-coding-agent/src/modes/interactive/slash-command-handlers.ts`]

**Why it happens:** The inventory phrase includes cloud, API-key, and external-network dependencies; those categories overlap but do not have the same replacement scope. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**How to avoid:** Require each row to include `Category`, `Default behavior`, `Opt-in/automatic`, `Offline behavior`, `Replacement phase`, and `Privacy risk`. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `packages/pi-coding-agent/src/utils/tools-manager.ts`]

### Pitfall 2: Implementing Provider Replacements in Phase 1

**What goes wrong:** A docs phase turns into search provider resolution, Context7/Neuledge integration, or page extraction code changes. [VERIFIED: `.planning/ROADMAP.md`]

**Why it happens:** The inventory naturally exposes implementation gaps. [VERIFIED: `.planning/REQUIREMENTS.md`]

**How to avoid:** Mark rows as `replace-now`, `replace-later`, `optional fallback`, or `out of scope`, but keep implementation tasks in later roadmap phases. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**Warning signs:** Plan tasks that edit `src/resources/extensions/search-the-web/*`, `src/resources/extensions/context7/*`, or `web/components/*` for behavior changes in Phase 1. [VERIFIED: `.planning/ROADMAP.md`; VERIFIED: `.planning/codebase/STRUCTURE.md`]

### Pitfall 3: Archiving Nonexistent Old Artifacts by Invention

**What goes wrong:** The archive document claims to preserve old generated phase details that are not actually present in the current active `.planning` tree. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`]

**Why it happens:** User decisions require archiving where applicable, but the current tree already contains the new local-first phases. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `find .planning/phases -maxdepth 2 -type f`]

**How to avoid:** First check for old artifacts; move only what exists; otherwise write a narrative audit that says old generated phase artifacts were not found in the active phase tree and cites the command. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`]

**Warning signs:** Archive content has old phase names without source evidence. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

### Pitfall 4: Secret Leakage in Markdown

**What goes wrong:** Inventory examples include realistic tokens, webhook URLs, or local URLs containing secrets. [VERIFIED: `AGENTS.md`; VERIFIED: `scripts/secret-scan.sh`]

**Why it happens:** Existing secret scan skips `*.md`, while Phase 1 outputs are Markdown. [VERIFIED: `scripts/secret-scan.sh`]

**How to avoid:** Use env var names and placeholders only; run `npm run test:secret-scan` for code-path safety and manually inspect Markdown for secrets. [VERIFIED: `package.json`; VERIFIED: `src/tests/secret-scan.test.ts`]

**Warning signs:** Strings matching token prefixes such as `xoxb-`, `ghp_`, `sk-`, or webhook URLs in new docs. [VERIFIED: `scripts/secret-scan.sh`]

### Pitfall 5: Under-Documenting Merge Discipline

**What goes wrong:** The merge strategy says "prefer small patches" but does not require upstream touchpoints, isolation rationale, and tests per delta. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**Why it happens:** Policy-only wording is easier than a repeatable checklist. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-DISCUSSION-LOG.md`]

**How to avoid:** Make the checklist table required for every later local-first code phase. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**Warning signs:** Future phase plans edit providers without a fork-delta row or tests. [VERIFIED: `.planning/ROADMAP.md`; VERIFIED: `.planning/codebase/TESTING.md`]

## Code Examples

Verified patterns for Phase 1 documentation tasks are Markdown/table patterns and audit commands, not TypeScript implementation. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

### Inventory Audit Commands

```bash
rg -n "https?://" src packages web docs .github scripts tests --glob '!**/node_modules/**' --glob '!dist/**'
rg -n "API_KEY|TOKEN|BASE_URL|WEBHOOK|SECRET|GITHUB|NPM|CONTEXT7|JINA|TAVILY|BRAVE|OLLAMA|GEMINI|SLACK|DISCORD|TELEGRAM|GROQ" src packages web docs .github scripts tests --glob '!**/node_modules/**' --glob '!dist/**'
find .planning/phases -maxdepth 2 -type f | sort
```

These commands match the research audit strategy used for provider URLs, env keys, and active phase artifacts. [VERIFIED: executed `rg` and `find` commands]

### Local-First Policy Skeleton

```markdown
# Local-First Fork Policy

## Non-Negotiables

- Local/self-hosted providers win when configured unless the user explicitly chooses hosted. [VERIFIED: `.planning/PROJECT.md`]
- Hosted providers remain available as explicit opt-in fallbacks. [VERIFIED: `.planning/PROJECT.md`]
- Fork-specific changes use adapters/configuration before vendored package rewrites. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]
- Voice/transcription changes are excluded from this milestone. [VERIFIED: `.planning/REQUIREMENTS.md`]
```

### Merge Checklist Skeleton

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

This checklist implements the user-approved merge discipline decisions. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Generated roadmap without user input | User-directed local-first roadmap with Phase 1 baseline docs | 2026-05-12 | Phase 1 must explicitly invalidate and archive prior generated planning context. [VERIFIED: `.planning/STATE.md`; VERIFIED: `.planning/ROADMAP.md`] |
| Hidden hosted/API-key assumptions | Evidence-backed hosted dependency inventory with replacement status and risk metadata | 2026-05-12 | Planner must audit source files, not only project prose. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `rg` results] |
| Policy-only upstream discipline | Decision checklist for each local-first change | 2026-05-12 | Later implementation phases should update central inventory and phase notes. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Older ASVS category labels V2/V3/V4/V5/V6 in the generic template | ASVS 5.0.0 chapters V1..V17, including V1 Encoding and Sanitization, V12 Secure Communication, V14 Data Protection, and V16 Security Logging and Error Handling | ASVS 5.0.0 release checked 2026-05-12 | Security domain should use current ASVS v5 chapter names for this research. [CITED: https://github.com/OWASP/ASVS/releases/download/v5.0.0_release/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv] |

**Deprecated/outdated:**

- Treating Context7 as the only docs context target is outdated for this fork because Phase 4 requires Neuledge as the preferred local documentation backend and Context7 as optional hosted compatibility. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `.planning/ROADMAP.md`]
- Treating hosted Jina as an invisible default is outdated for this fork because Phase 5 requires self-hosted Jina/direct local extraction before hosted fallback. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `src/resources/extensions/search-the-web/tool-fetch-page.ts`]
- Treating voice as a v0.2 replacement target is out of scope because the user explicitly excluded it. [VERIFIED: `.planning/REQUIREMENTS.md`; VERIFIED: `.planning/STATE.md`]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The research validity window is estimated at 30 days for documentation structure. [ASSUMED] | Metadata | Low; planner should re-run inventory grep after upstream merges or provider code changes. [VERIFIED: `.planning/codebase/CONCERNS.md`] |

## Open Questions (RESOLVED)

1. **RESOLVED: Are there any non-git external generated-roadmap artifacts that need archival treatment?**
   - What we know: Active `.planning/phases` currently contains only new local-first phase directories and Phase 1 context/log files. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`]
   - What we know from git history: The prior invalid May 2026 generated plan is recoverable from commit `21cbb2643`, specifically `.planning/ROADMAP.md` and `.planning/REQUIREMENTS.md`; that commit had no `.planning/phases` files. [VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`; VERIFIED: `git show 21cbb2643:.planning/REQUIREMENTS.md`; VERIFIED: `git ls-tree -r --name-only 21cbb2643 .planning/phases`]
   - Resolution: For Phase 1 planning, archive scope is limited to repo-local active `.planning` artifacts and git-history evidence. No active invalid old phase artifacts were found in the repository, and external non-git artifacts are not phase inputs unless the user supplies them explicitly before or during execution. [VERIFIED: `git status --short .planning`; VERIFIED: `git ls-files .planning`]
   - Execution rule: Plan an archive README that cites `21cbb2643` as the invalid generated-roadmap source, states that no active phase-directory artifacts were found, and does not invent external artifacts. If the user later supplies external generated-roadmap artifacts, add them through a targeted follow-up update. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Existing repo scripts and metadata checks | Yes | v22.22.2 | None needed for docs-only work. [VERIFIED: `node --version`; VERIFIED: `package.json`] |
| npm | Existing repo scripts and package manager baseline | Yes | 10.9.7 local; package declares npm@10.9.3 | Use existing scripts only if verification is needed. [VERIFIED: `npm --version`; VERIFIED: `package.json`] |
| Git | Targeted staging/commit discipline | Yes | 2.43.0 | None. [VERIFIED: `git --version`] |
| ripgrep | Inventory audit | Yes | 15.1.0 | Use `grep` only if `rg` becomes unavailable. [VERIFIED: `rg --version`] |
| gsd-sdk | Phase metadata and optional docs commit | Yes | 1.41.2 | Manual file path handling if unavailable. [VERIFIED: `gsd-sdk --version`; VERIFIED: `gsd-sdk query init.phase-op "1"`] |
| GitHub CLI `gh` | Existing GitHub sync inventory surface | Yes | 2.89.0 | Phase 1 docs should not require authenticated GitHub mutation. [VERIFIED: `gh --version`; VERIFIED: `src/resources/extensions/github-sync/cli.ts`] |

**Missing dependencies with no fallback:**
- None for Phase 1 documentation/inventory work. [VERIFIED: environment probe commands; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`]

**Missing dependencies with fallback:**
- None identified for Phase 1. [VERIFIED: environment probe commands]

## Security Domain

Security enforcement is enabled by default because `.planning/config.json` does not set `security_enforcement` to `false`. [VERIFIED: `.planning/config.json`]

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V1 Encoding and Sanitization | Yes | Do not write real secrets, tokens, webhook URLs, or unredacted provider responses into Markdown; existing code redaction and secret scan patterns should inform examples. [CITED: OWASP ASVS 5.0.0 CSV; VERIFIED: `scripts/secret-scan.sh`; VERIFIED: `src/web/onboarding-service.ts`] |
| V2 Validation and Business Logic | Yes | Inventory classification must not change runtime behavior or imply hosted providers are disabled before implementation phases. [CITED: OWASP ASVS 5.0.0 CSV; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| V12 Secure Communication | Yes | Hosted dependencies should list external HTTPS service boundaries and whether local/self-hosted alternatives are preferred. [CITED: OWASP ASVS 5.0.0 CSV; VERIFIED: `rg -n "https?://"`] |
| V13 Configuration | Yes | Inventory rows should include env/config keys and current default/opt-in behavior. [CITED: OWASP ASVS 5.0.0 CSV; VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| V14 Data Protection | Yes | Privacy-risk notes should identify when URLs, page content, docs queries, prompts, source context, or messages leave the local machine. [CITED: OWASP ASVS 5.0.0 CSV; VERIFIED: `.planning/PROJECT.md`; VERIFIED: `rg -n "https?://"`] |
| V16 Security Logging and Error Handling | Yes | Documentation must not normalize logging secrets; provider errors already classify auth/rate/network categories and should remain non-secret. [CITED: OWASP ASVS 5.0.0 CSV; VERIFIED: `.planning/codebase/CONVENTIONS.md`; VERIFIED: `src/tests/tavily-helpers.test.ts`] |

### Known Threat Patterns for This Phase

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Secret disclosure in docs | Information Disclosure | Use env var names and placeholders only; manually inspect Markdown because secret scan skips `*.md`. [VERIFIED: `scripts/secret-scan.sh`; VERIFIED: `src/tests/secret-scan.test.ts`] |
| Unclear hosted-service boundary | Information Disclosure | Each inventory row should state privacy risk and current hosted/local/default behavior. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Planning artifact confusion | Tampering / Repudiation | Archive invalid generated content outside `.planning/` and link active summaries to authoritative docs. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |
| Dirty worktree contamination | Tampering | Stage only Phase 1-owned files and avoid unrelated reverts or cleanup. [VERIFIED: `AGENTS.md`; VERIFIED: `.planning/STATE.md`; VERIFIED: `git status --short`] |
| Overbroad provider removal | Denial of Service | Classify hosted providers as fallback/replace-now/replace-later/out-of-scope without removing behavior in Phase 1. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`] |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md` - locked user decisions, phase boundary, documentation shape, deferred ideas. [VERIFIED: file read]
- `.planning/REQUIREMENTS.md` - FORK-01 through FORK-04 and v0.2/v0.3 scope. [VERIFIED: file read]
- `.planning/ROADMAP.md` - Phase 1 goal, success criteria, and two planned plan titles. [VERIFIED: file read]
- `.planning/PROJECT.md` - local-first identity, constraints, known cloud surfaces, voice exclusion. [VERIFIED: file read]
- `.planning/STATE.md` - current phase position, dirty worktree concerns, deferred items. [VERIFIED: file read]
- `.planning/codebase/CONVENTIONS.md`, `INTEGRATIONS.md`, `CONCERNS.md`, `STRUCTURE.md`, `TESTING.md` - repo conventions, integration inventory, risks, layout, tests. [VERIFIED: file reads]
- `AGENTS.md` - project constraints, GSD workflow enforcement, technology stack summary, safety rules. [VERIFIED: file read]
- Targeted source reads: `src/resources/extensions/search-the-web/*`, `src/resources/extensions/context7/index.ts`, `src/resources/extensions/google-search/index.ts`, `src/resources/extensions/remote-questions/*`, `src/resources/extensions/github-sync/*`, `src/onboarding.ts`, `src/web/onboarding-service.ts`, `src/wizard.ts`, `src/welcome-screen.ts`, `src/web-mode.ts`, `web/proxy.ts`, `src/update-check.ts`, `src/update-cmd.ts`, `src/web/update-service.ts`, `.github/workflows/*.yml`, `scripts/secret-scan.sh`, `src/tests/secret-scan.test.ts`, `packages/pi-coding-agent/src/utils/tools-manager.ts`, `packages/pi-coding-agent/src/core/package-manager.ts`, `packages/pi-coding-agent/src/modes/interactive/slash-command-handlers.ts`, `packages/pi-ai/src/env-api-keys.ts`, `packages/pi-ai/src/web-runtime-env-api-keys.ts`, `packages/pi-ai/src/utils/oauth/*`, and `packages/pi-ai/scripts/generate-models.ts`. [VERIFIED: file reads and `rg`]
- Git history audit: `git log --all --format='%h %ad %s' --date=iso-strict -- .planning/ROADMAP.md .planning/REQUIREMENTS.md .planning/PROJECT.md .planning/STATE.md .planning/phases`, `git show 21cbb2643:.planning/ROADMAP.md`, `git show 21cbb2643:.planning/REQUIREMENTS.md`, and `git ls-tree -r --name-only 21cbb2643 .planning/phases`. [VERIFIED: command output]
- Second-pass CI/release grep: `rg -n "blacksmith|ghcr\\.io|registry\\.npmjs\\.org|actions/|docker/login-action|peter-evans|anthropic|openai|discord|NPM_TOKEN|GITHUB_TOKEN|RELEASE_PAT|NODE_AUTH_TOKEN" .github scripts Dockerfile docker package.json src web docs`. [VERIFIED: command output]
- Broad source audit: `rg -n "https?://|wss?://" ...`, `rg -n "\\b[A-Z][A-Z0-9_]*(API_KEY|TOKEN|SECRET|BASE_URL|WEBHOOK|CLIENT_ID|CLIENT_SECRET|AUTH|REGISTRY|URL)\\b" ...`, and `rg -n "fetch\\(|EventSource|WebSocket|registry\\.npmjs|api\\.github|openai|anthropic|groq|mistral|openrouter|tavily|brave|ollama|context7|jina|discord|slack|telegram" ...` over `src`, `packages`, `web`, `.github`, `scripts`, `docs`, `docker`, `Dockerfile`, and `package.json`, excluding build artifacts and lockfiles. [VERIFIED: command output]
- OWASP ASVS 5.0.0 release CSV - current ASVS chapter names used for the security domain. [CITED: https://github.com/OWASP/ASVS/releases/download/v5.0.0_release/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv]

### Secondary (MEDIUM confidence)

- None used for core recommendations. [VERIFIED: source hierarchy followed with repo and official OWASP source]

### Tertiary (LOW confidence)

- None. [VERIFIED: no unverified web/community sources used]

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependencies; local tool versions and package metadata were verified. [VERIFIED: environment probes; VERIFIED: `package.json`]
- Architecture: HIGH - phase is documentation-only with locked user decisions and explicit roadmap success criteria. [VERIFIED: `.planning/phases/01-local-first-fork-baseline/01-CONTEXT.md`; VERIFIED: `.planning/ROADMAP.md`]
- Archive evidence: HIGH - active filesystem state and git history now identify both absence of active old phase artifacts and the exact previous invalid four-phase roadmap source. [VERIFIED: `find .planning/phases -maxdepth 2 -type f`; VERIFIED: `git show 21cbb2643:.planning/ROADMAP.md`; VERIFIED: `git ls-tree -r --name-only 21cbb2643 .planning/phases`]
- Inventory seed: HIGH for listed rows - each row cites source files, workflows, or audited grep commands; final execution should still re-run the listed grep commands immediately before writing authoritative docs because upstream merges can add providers. [VERIFIED: `rg` commands; VERIFIED: source reads; VERIFIED: second-pass CI/release grep; VERIFIED: broad source audit]
- Pitfalls: HIGH - derived from locked user decisions, dirty worktree state, source layout, and scanner behavior. [VERIFIED: `.planning/STATE.md`; VERIFIED: `git status --short`; VERIFIED: `scripts/secret-scan.sh`]

**Research date:** 2026-05-12 [VERIFIED: `date -u +%Y-%m-%dT%H:%M:%SZ`]
**Valid until:** 2026-06-11 for Phase 1 docs structure; re-run inventory grep after upstream merges or provider code changes. [VERIFIED: `.planning/codebase/CONCERNS.md`; ASSUMED: 30-day validity window for docs-only research]
