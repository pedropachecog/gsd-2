# GSD 2 Fork Maintenance

## What This Is

This project is the working plan for maintaining this GSD 2 fork: a standalone TypeScript coding-agent CLI built on vendored Pi packages, bundled workflow extensions, a Next.js web mode, native Rust helpers, and editor integrations. The immediate focus is to keep the fork aligned with current upstream while preserving the local search-provider work, especially SearXNG support, and making future planning artifacts visible in git.

## Core Value

The fork must stay safely portable to upstream GSD 2 while retaining the local capabilities that matter.

## Requirements

### Validated

- ✓ GSD runs as a Node.js CLI through `src/loader.ts` and `src/cli.ts` — existing
- ✓ The Pi agent runtime, model providers, TUI, and SDK packages are vendored under `packages/*` — existing
- ✓ The core GSD workflow engine is bundled as `src/resources/extensions/gsd` — existing
- ✓ Web mode is implemented through `src/web/*` services and the Next.js app in `web/` — existing
- ✓ Native performance helpers are implemented in Rust under `native/crates/*` with TypeScript wrappers in `packages/native` — existing
- ✓ Bundled search tooling supports Brave, Tavily, Ollama, and the local SearXNG provider path — existing
- ✓ A brownfield codebase map exists under `.planning/codebase/` — existing

### Active

- [ ] Keep `.planning/` artifacts tracked so GSD project context survives across sessions and commits.
- [ ] Preserve SearXNG provider support across future upstream syncs.
- [ ] Keep search provider selection and `search_and_read` behavior covered by focused tests.
- [ ] Maintain a clear upstream-porting workflow for local fork changes.
- [ ] Avoid broad rewrites while the working tree contains large unrelated local changes.

### Out of Scope

- Replacing the vendored Pi architecture — too large and not needed for current fork maintenance.
- Redesigning the full web UI — not part of the current upstream-porting objective.
- Reworking `.gsd/` runtime state format — high data-loss risk and unrelated to the active scope.
- Adding new external search providers beyond preserving SearXNG — defer until SearXNG is stable on upstream.

## Context

The codebase map describes this as a large TypeScript/Node monorepo with Rust native modules, a Next.js web frontend, a VS Code extension, an Electron studio, and bundled agent extensions. The current checkout is brownfield and dirty, with broad pre-existing modifications across docs, native code, Pi packages, root source, web, bundled skills, tests, and editor integrations.

Recent work ported the fork's SearXNG provider modifications to current upstream in a clean worktree and pushed/merged that branch to `origin/main`. The original checkout remains on `feature/searxng-provider` and should be handled carefully because it contains extensive unrelated local changes.

The `.planning/codebase/` map was generated on 2026-05-11 and should be treated as the planning baseline for this project. `.planning/` was also removed from `.gitignore` so new project context can be committed normally.

## Constraints

- **Brownfield safety**: Existing local changes must not be reverted or mixed into planning commits — the worktree is intentionally dirty.
- **Upstream compatibility**: Local changes should be small, portable patches against current upstream GSD 2.
- **Runtime compatibility**: Node.js 22+ and npm remain the expected baseline because they are declared in `package.json`.
- **Startup performance**: Loader and extension entrypoints should preserve lazy-loading patterns to avoid CLI startup regressions.
- **Platform support**: Windows, macOS, and Linux behavior must stay covered because native modules, paths, shells, and symlinks are platform-sensitive.
- **Security**: Search/provider work must avoid leaking API keys, tokens, or local secrets into logs, docs, tests, or commits.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Track `.planning/` in git | Project context should survive normal commits and future GSD workflows. | — Pending |
| Treat SearXNG as the active local capability to preserve | It is the fork-specific modification already ported to current upstream. | — Pending |
| Keep planning commits scoped to `.planning/` and project guidance | The worktree contains extensive unrelated changes that should not be mixed into project initialization. | — Pending |
| Use conservative brownfield roadmap phases | The repo is large and safety-critical; planning should emphasize preservation, tests, and upstream hygiene. | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `$gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `$gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-11 after initialization*
