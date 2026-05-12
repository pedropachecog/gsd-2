# Invalid Generated Roadmap Archive - 2026-05-12

**Status:** Archived
**Archive date:** 2026-05-12
**Source commit:** `21cbb2643`
**Active replacement:** `.planning/ROADMAP.md`

## Why This Archive Exists

The previous generated roadmap was invalid because it was created before the user clarified the real fork direction. It framed the project as a narrow GSD 2 fork-maintenance effort centered on durable planning, upstream-port hygiene, SearXNG preservation, and verification readiness.

The current milestone direction is broader and explicit: GSD2 is a local-first fork. The active roadmap now plans self-hosted search, local search-and-read composition, Neuledge documentation context, self-hosted page extraction, local-first onboarding, and focused verification for upstream merges.

This archive is outside `.planning/` so normal GSD scans do not treat invalid generated content as active context. active GSD planning now uses .planning/ROADMAP.md.

## Source Evidence

The invalid generated roadmap source was audited from git history:

```bash
find .planning/phases -maxdepth 2 -type f | sort
git show 21cbb2643:.planning/ROADMAP.md
git show 21cbb2643:.planning/REQUIREMENTS.md
git ls-tree -r --name-only 21cbb2643 .planning/phases
```

Findings:

- Commit `21cbb2643` contained the invalid `.planning/ROADMAP.md` and `.planning/REQUIREMENTS.md`.
- `git ls-tree -r --name-only 21cbb2643 .planning/phases` returned no paths.
- No .planning/phases artifacts existed in commit 21cbb2643 for the invalid generated roadmap.
- The active `.planning/phases` tree contains the current local-first phase directories `01-local-first-fork-baseline` through `07-local-first-verification-and-merge-discipline`, plus Phase 1 planning artifacts.
- No active invalid old generated phase artifacts were found outside the current local-first phase directories, so nothing was moved into this archive.

## Invalid Generated Roadmap

The invalid roadmap at commit `21cbb2643` was titled `GSD 2 Fork Maintenance`. Its overview said the project would become a maintainable brownfield fork baseline and would separate intended fork work from unrelated dirty-tree changes.

The old phase list was:

- `Planning Foundation` - commit durable planning context and agent guidance for the brownfield fork.
- `Upstream Port Hygiene` - distinguish intended fork deltas from unrelated local changes.
- `SearXNG Provider Preservation` - preserve SearXNG provider behavior across search tools.
- `Verification Readiness` - record focused checks for future upstream ports.

Those items were not wrong as generic maintenance tasks, but they were incomplete for the user's actual direction. They treated SearXNG preservation as the center of the fork instead of treating SearXNG as one part of a local-first product direction.

## Invalid Requirements

The invalid requirements at commit `21cbb2643` were scoped to brownfield planning and upstream hygiene. They included:

- `PLAN-01`: project context documents the current brownfield architecture and active maintenance scope.
- `PLAN-02`: workflow configuration declares mode, granularity, parallelization, git tracking, and model profile.
- `PLAN-03`: roadmap and state files map all v1 requirements to executable phases.
- `PLAN-04`: project instruction file gives future agents current project context and GSD workflow guidance.
- `SYNC-01`: maintainer can identify intended fork modifications versus unrelated dirty worktree changes.
- `SYNC-02`: maintainer can port intended fork modifications onto current upstream without unrelated local files.
- `SYNC-03`: maintainer can verify the upstream-port branch with focused build, typecheck, and test commands.

The active local-first requirements replace that frame with `FORK-*`, `SRCH-*`, `READ-*`, `DOCS-*`, `PAGE-*`, `UX-*`, and `TEST-*` requirements. The old requirement IDs `PLAN-01` and `SYNC-01` are preserved here only as audit evidence.

## Comparison To Current Local-First Roadmap

| Old item | Old intent | Current disposition | Current phase/requirement |
|----------|------------|---------------------|---------------------------|
| Planning Foundation | Create durable brownfield project context and agent guidance. | Replaced by local-first baseline docs and targeted active planning links. | Phase 1 / `FORK-01`, `FORK-04` |
| Upstream Port Hygiene | Separate intended fork deltas from unrelated dirty-tree changes. | Expanded into adapter-first fork-delta rules, vendored package boundaries, dirty-worktree discipline, and merge verification. | Phase 1 / `FORK-02`, `FORK-03`; Phase 7 / `TEST-*` |
| SearXNG Provider Preservation | Preserve an existing SearXNG provider behavior. | Reframed as SearXNG-first local search, followed by local search-and-read composition. | Phase 2 / `SRCH-*`; Phase 3 / `READ-*` |
| Verification Readiness | Document checks for future upstream ports. | Deferred until local-first provider behavior exists, then verified through focused tests and merge discipline. | Phase 7 / `TEST-*` |
| `PLAN-01` | Explain brownfield architecture and active maintenance scope. | Superseded by local-first fork identity and authoritative fork docs. | Phase 1 / `FORK-01` |
| `SYNC-01` | Identify intended fork modifications versus dirty worktree changes. | Preserved and narrowed into fork-delta inventory plus explicit dirty-worktree staging rules. | Phase 1 / `FORK-02`, `FORK-03` |

## Active Planning Pollution Check

The active pollution check found current local-first phase artifacts only:

- `.planning/phases/01-local-first-fork-baseline`
- `.planning/phases/02-searxng-first-search`
- `.planning/phases/03-local-search-and-read`
- `.planning/phases/04-neuledge-documentation-context`
- `.planning/phases/05-self-hosted-page-extraction`
- `.planning/phases/06-local-first-onboarding-and-provider-ux`
- `.planning/phases/07-local-first-verification-and-merge-discipline`

No old generated phase directories or files from the invalid four-phase roadmap were present in the active `.planning/phases` tree. Because no such active artifacts were found, this archive contains a narrative audit rather than moved old phase files.

## Current Authoritative Planning

Current authoritative planning is:

- `.planning/ROADMAP.md` - active local-first roadmap and phase order.
- `.planning/REQUIREMENTS.md` - active local-first requirements and traceability.
- `.planning/PROJECT.md` - active project identity and constraints.
- `docs/fork/LOCAL_FIRST_POLICY.md` - local-first fork policy.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - hosted/cloud dependency inventory.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - upstream merge discipline and fork-delta inventory.

This archive should be used only to understand why the generated May 2026 roadmap was replaced.
