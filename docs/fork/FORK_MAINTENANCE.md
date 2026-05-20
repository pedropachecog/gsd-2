# Fork Maintenance Framework

**Status:** Active
**Date:** 2026-05-20
**Scope:** Recurring upstream sync for the GSD2 local-first fork

This document is the operating model for keeping this fork current with upstream. It exists so upstream updates are handled as a repeatable maintenance pipeline, not as a fresh merge design every time.

The fork-maintenance goal is simple:

1. Import upstream regularly.
2. Preserve local-first deltas intentionally.
3. Keep planning and fork documentation visible in git.
4. Verify the fork-specific behavior after every sync.
5. Push and merge the sync so `origin/main` is installable from any host.
6. Leave behind an auditable record of what changed and why.

## Plain-English Trigger Contract

Future sessions should recognize ordinary user language. If the user says any variant of "update the fork", "sync upstream", "catch up with upstream", "bring in upstream/main", "keep the repo up to date", or "run the fork sync", that means: use this framework.

The default interpretation is an actual upstream sync, not a new planning debate:

1. Run preflight against `upstream/main`.
2. Run the impact report against `upstream/main`.
3. Create a sync worktree and branch.
4. Merge `upstream/main` inside that worktree.
5. Preserve every local-first delta in `FORK_DELTA_MANIFEST.json`.
6. Run local-first verification.
7. Commit the verified sync result.
8. Push the sync branch.
9. Open and merge a PR into the fork integration branch.
10. Verify `origin/main` and this shared checkout now install the synced version.

If the user says "check fork sync status", "how far behind are we", "what would change", or "preflight only", run only preflight and impact reporting. Do not merge in status-only mode.

Do not infer that the checkout is dirty from old project wording. Check `git status`; report only real semantic changes. The broad dirty checkout from 2026-05-19 was line-ending/index noise and has been cleaned with LF policy in `.gitattributes`.

## Operating Model

The fork has three separate concepts that must not be collapsed:

| Concept | Meaning | Rule |
|---------|---------|------|
| Upstream baseline | `upstream/main` or a selected upstream tag/release | Never edit directly. Fetch and inspect it. |
| Fork integration branch | The branch users should run from after sync, currently `origin/main` | Must contain upstream plus intentional fork deltas and be updated before the sync is considered complete. |
| Sync worktree | Temporary worktree/branch for one upstream import | All upstream merges happen here first. |

The root checkout is not the place to discover whether an upstream merge works. Sync branches and worktrees are disposable; the fork integration branch is the product. A pushed sync branch or open draft PR is not the product.

## Definition Of Done

A full fork sync is done only when all install surfaces have moved.

Required remote state:

- `origin/main` contains `upstream/main`.
- `origin/main:package.json` reports the synced package version.
- If the upstream release has a tag matching that version, such as `v3.0.0`, `origin` has the same tag.
- The sync PR is merged, not draft and not merely open.

Required local state:

- The shared checkout at `/d/Pedro/Repos/exper/gsd-2` is on `main`.
- `HEAD` equals `origin/main`.
- `npm pkg get version` reports the synced package version.
- `git status --short --branch` shows no semantic product changes.

Use these commands before reporting completion:

```bash
npm run fork:verify-remote-install -- upstream/main origin/main
git fetch origin main --tags
gh pr view <sync-pr-number> --repo pedropachecog/gsd-2 --json state,mergedAt,mergeCommit
git merge-base --is-ancestor upstream/main origin/main
git rev-list --left-right --count origin/main...upstream/main
git show origin/main:package.json | rg '"version"' -n -m 1
git ls-remote --tags origin vX.Y.Z
git checkout main
git pull --ff-only origin main
npm pkg get version
git status --short --branch
```

Expected results: the PR state is `MERGED`; `merge-base --is-ancestor` exits `0`; the right-hand number from `rev-list --left-right --count origin/main...upstream/main` is `0`; the package version matches the synced upstream version.

## Permanent Fork-Owned State

These paths are fork-owned even when upstream does not contain them:

- `.planning/**`
- `docs/fork/**`
- `AGENTS.md`

During a merge, upstream absence of those paths is not evidence that they should be deleted. Any delete or rename touching those paths must be treated as a preservation conflict and resolved deliberately.

The machine-readable source for fork-owned paths and local-first deltas is [FORK_DELTA_MANIFEST.json](./FORK_DELTA_MANIFEST.json).

## Required Checks

Every sync must pass the first five checks before merge work starts. The final remote installability check must pass before reporting the sync complete.

1. Workspace baseline check
   - Ensure local git config uses LF line endings:
     `git config core.autocrlf false` and `git config core.eol lf`.
   - Run `git diff --check`.
   - Use `git diff --name-only` for semantic local changes; do not treat stat noise as product work.

2. Upstream identity check
   - Run `git fetch upstream --prune`.
   - Record `git rev-parse upstream/main`.
   - If syncing a release, record the tag SHA with `git ls-remote --tags upstream <tag>`.

3. Divergence check
   - Compute `git merge-base HEAD upstream/main`.
   - Count both directions:
     `git rev-list --count HEAD..upstream/main`
     and
     `git rev-list --count upstream/main..HEAD`.
   - Large divergence requires a sync milestone, not an ad-hoc merge.

4. Fork-delta impact check
   - Run `node scripts/fork-sync/impact-report.mjs upstream/main`.
   - Any upstream change that intersects a manifest path must be reviewed under that delta's preserve rules.
   - Any upstream delete of fork-owned state is resolved as preserve-local unless a plan explicitly says otherwise.

5. Verification surface check
   - Run `scripts/fork-sync/verify-local-first.sh --dry-run` before merge to confirm required tests still exist.
   - Run `scripts/fork-sync/verify-local-first.sh` after conflict resolution.
   - Escalate to `npm run test:unit`, `npm run typecheck:extensions`, `npm run build`, or secret scans based on touched surfaces.

6. Remote installability check
   - Run `npm run fork:verify-remote-install -- upstream/main origin/main` after the PR is merged.
   - This verifies `origin/main` contains upstream, the package version matches, the shared checkout is on updated `main`, and the matching release tag exists on `origin` when upstream has one.

## Sync Workflow

Use this flow for every upstream update.

```bash
bash scripts/fork-sync/preflight.sh upstream/main
bash scripts/fork-sync/start-worktree.sh sync/upstream-YYYYMMDD upstream/main
cd ../gsd-2-sync-upstream-YYYYMMDD
git merge upstream/main
node scripts/fork-sync/impact-report.mjs upstream/main
bash scripts/fork-sync/verify-local-first.sh
git commit -m "chore(fork): sync upstream main YYYYMMDD"
gh auth setup-git
git push -u origin sync/upstream-YYYYMMDD
gh pr create --repo pedropachecog/gsd-2 --base main --head sync/upstream-YYYYMMDD --title "chore(fork): sync upstream main YYYYMMDD" --body-file <pr-body-file>
gh pr ready <sync-pr-number> --repo pedropachecog/gsd-2
gh pr merge <sync-pr-number> --repo pedropachecog/gsd-2 --merge
git fetch origin main --tags
git checkout main
git pull --ff-only origin main
npm run fork:verify-remote-install -- upstream/main origin/main
```

If using the GitHub connector instead of `gh`, perform the same PR lifecycle: create the PR, mark it ready, merge it, and verify the remote merge commit. Do not stop at an open PR unless the user explicitly asked for PR-only review.

After tests pass, merge the sync branch back into the fork integration branch through a PR. The sync branch should include:

- The upstream merge.
- Conflict resolutions.
- Any fork-delta updates required by changed behavior.
- Any updates to this maintenance framework or manifest.

If upstream has a release tag matching the synced package version and the fork lacks it, push the tag after the PR merge:

```bash
git fetch upstream --tags
git push origin refs/tags/vX.Y.Z
git ls-remote --tags origin vX.Y.Z
npm run fork:verify-remote-install -- upstream/main origin/main
```

## 2026-05-20 Lessons Captured

The 2026-05-20 sync exposed process gaps that are now hard rules:

- A local merge commit does not help another host install the update.
- A pushed sync branch does not help another host that installs from `main`.
- A draft PR is still not an updated fork.
- A mergeable PR is still not an updated fork until it is merged.
- The Windows host and this agent share `/d/Pedro/Repos/exper/gsd-2`; leaving that checkout on a stale feature branch makes local installs report the stale version.
- The release tag matters when users or tools ask for an upstream release by tag; mirror the matching upstream tag to `origin`.
- Git HTTPS credential setup may exist in one worktree but not another; run `gh auth setup-git` before pushing from a new checkout or worktree.

## Cadence

Run the preflight at least weekly and before starting any major local-first feature work.

If `upstream/main` has moved and the impact report touches any local-first delta, create a sync milestone before new feature work. If upstream only changes isolated docs or release metadata, a quick sync is acceptable, but it still uses the same worktree and verification scripts.

## Current Cross-Check Snapshot

This snapshot records the checks that motivated this framework.

| Check | Result |
|-------|--------|
| Upstream ref | `upstream/main` resolved to `a4a5167b5b13fd9f8a9c93246859963a7b121b50` on 2026-05-19. |
| Release tag | `v3.0.0` resolved to `a1f28659974a334a4d6a1f20403f06751c1e2585`. |
| Merge base | Current fork branch and upstream main share `64c092620aa627dafbc3a2b643e83f4fcd1387af`. |
| Divergence | Upstream is 4633 commits ahead of the merge base; the fork branch is 185 commits ahead. |
| Fork overlap | Upstream and fork changes overlap key search, docs backend, onboarding, and GSD command files. |
| Planning preservation | `HEAD..upstream/main` treats `.planning/**`, `AGENTS.md`, and `docs/fork/**` as absent upstream; those are fork-owned and must be preserved. |
| Workspace hygiene | The broad modified listing was line-ending/index noise. LF policy is now explicit in `.gitattributes`, and local git config should keep `core.autocrlf=false`, `core.eol=lf`. |

## Conflict Resolution Principles

Use these rules in order:

1. Preserve the upstream implementation unless it crosses a fork-delta preserve rule.
2. Preserve the fork adapter boundary before preserving exact old code.
3. Prefer small reapplications over broad vendored rewrites.
4. Keep hosted provider compatibility explicit and opt-in.
5. Update the manifest when a delta's file set, tests, or rules change.
6. Do not delete fork-owned planning or policy docs because upstream lacks them.

## Verification Ladder

Always start with:

```bash
bash scripts/fork-sync/verify-local-first.sh
```

Escalate based on touched surfaces:

| Surface | Extra verification |
|---------|--------------------|
| Shared runtime, provider resolution, multiple deltas | `npm run test:unit` |
| Extension contracts or command registration | `npm run typecheck:extensions` |
| Package exports, build scripts, native/web assets | `npm run build` |
| Docs, auth, key manager, provider examples | `npm run test:secret-scan` |
| Broad release/provider sweeps | `npm run secret-scan` |

Live-provider checks are not part of default sync verification. They require intentional credentials/configuration and should be run only for live integration health.

## Maintenance Debt Rules

If a sync reveals repeated manual work, add it to this framework before completing the sync. Examples:

- A new local-first delta needs a manifest row.
- A recurring conflict needs a preserve rule.
- A missing test causes manual inspection.
- A new upstream release process changes branch or tag assumptions.

This document and the manifest are part of the fork, not temporary planning notes.
