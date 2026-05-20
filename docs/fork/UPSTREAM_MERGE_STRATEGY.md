# Upstream Merge Strategy

**Status:** Active
**Date:** 2026-05-12
**Scope:** GSD2 v0.2 local-first fork baseline

GSD2 should remain portable to upstream while preserving the local-first fork deltas that make this fork useful. This document defines the merge discipline for future upstream ports and implementation phases.

Recurring upstream maintenance now has a durable operating model in [FORK_MAINTENANCE.md](./FORK_MAINTENANCE.md), backed by the machine-readable [FORK_DELTA_MANIFEST.json](./FORK_DELTA_MANIFEST.json) and scripts under `scripts/fork-sync/`.

## Strategy

Keep local-first behavior as small, explicit, and test-backed patches:

- Run the fork-maintenance preflight before every upstream sync: `npm run fork:preflight -- upstream/main`.
- Treat `origin/main` as the install surface. A full sync is not complete until the verified sync branch has been pushed, merged into `origin/main` through a PR, and the shared checkout is on updated `main`.
- Prefer root extension surfaces, provider adapters, settings, and user-facing setup text before editing vendored packages.
- Keep hosted providers as explicit fallbacks unless a later plan intentionally removes a hosted path.
- Update the central inventory in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` whenever a hosted, paid, API-key, external-network, or local-first provider boundary changes.
- Pair every runtime fork delta with focused tests that can be run after upstream merges.
- Stage only sync-owned paths and preserve fork-owned planning/documentation paths.

The expected merge shape is additive. When upstream changes touch the same provider, tool, onboarding, or configuration surface, preserve the local-first adapter boundary first and then reapply the smallest compatible patch.

## Local-First Change Checklist

Every future phase that changes local-first runtime behavior must answer this checklist before the task is complete.

| Check | Required Answer |
|-------|-----------------|
| Local-first delta | What behavior differs from upstream, and when does local or self-hosted configuration win? |
| Upstream touchpoint | Which upstream files, tool contracts, settings, docs, or UI surfaces are likely to change during a merge? |
| Isolation rationale | Why is the change additive, configured, or adapter-based instead of a broad rewrite? |
| Vendored package impact | Does the change avoid `packages/pi-*`; if not, why can the root extension/config surface not own it? |
| Tests | Which focused tests prove the fork delta still works after upstream changes? |
| Inventory update | Which row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` or which phase note was updated? |
| Dirty-worktree staging | Which exact paths are owned by the task, and how will unrelated dirty files be left unstaged? |

## Fork-Delta Inventory

This inventory names the local-first deltas that future phases must preserve. The table is intentionally operational: each row identifies likely upstream touchpoints, isolation rationale, expected tests, and owner phase.

| Delta | Files | Upstream touchpoint | Isolation rationale | Required tests | Owner phase | Notes |
|-------|-------|---------------------|---------------------|----------------|-------------|-------|
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/command-search-provider.ts`, `src/resources/extensions/search-the-web/tool-search.ts`, `src/resources/extensions/search-the-web/searxng.ts`, `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-tavily.test.ts` | Upstream search provider resolution, provider preference commands, hosted provider env handling, and search request construction may change. | SearXNG is a self-hosted provider path selected through configuration, while explicit Tavily, Brave, and Ollama Cloud choices remain compatibility paths. | `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-tavily.test.ts` | Phase 2 | Preserve configured `SEARXNG_BASE_URL` winning in `auto`, explicit hosted overrides when credentialed, and explicit SearXNG setup guidance with no hosted fallback. Focused command source: `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md`. |
| Local search-and-read composition | `src/resources/extensions/search-the-web/tool-llm-context.ts`, `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/tool-fetch-page.ts`, `src/resources/extensions/search-the-web/format.ts`, `src/tests/provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/llm-context-tavily.test.ts` | Upstream may change `search_and_read` provider selection, formatting, budgeting, caching, shared page extraction, or hosted context APIs. | Compose search results, extraction, ranking, and budgeting behind the existing tool contract instead of making Brave LLM Context mandatory. | `src/tests/provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/llm-context-tavily.test.ts` | Phase 3 | Preserve SearXNG-backed `search_and_read` in `auto`, explicit Brave/Tavily hosted compatibility, no cross-hosted fallback on missing credentials, and private/internal result URL skipping before extraction. |
| Neuledge docs context backend | `src/resources/extensions/context7/backend.ts`, `src/resources/extensions/context7/context7-backend.ts`, `src/resources/extensions/context7/neuledge-backend.ts`, `src/resources/extensions/context7/format.ts`, `src/resources/extensions/context7/index.ts`, `src/resources/extensions/context7/command-docs-backend.ts`, `src/resources/extensions/gsd/commands-config.ts`, `src/resources/extensions/gsd/key-manager.ts`, `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, `src/tests/docs-context7-compat.test.ts` | Upstream may assume Context7 as the only docs backend or change the `resolve_library` / `get_library_docs` tool surface. | Add a backend adapter so Neuledge can be preferred locally while Context7 remains optional hosted compatibility. | `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, `src/tests/docs-context7-compat.test.ts` | Phase 4 | Preserve lazy Neuledge invocation, `NEULEDGE_CONTEXT_BIN` setup guidance, stable docs tool parameters, explicit Context7 compatibility, and no hosted Context7 fallback for explicit or configured Neuledge failures. |
| Self-hosted page extraction | `src/resources/extensions/search-the-web/page-extraction-provider.ts`, `src/resources/extensions/search-the-web/tool-fetch-page.ts`, `src/resources/extensions/search-the-web/tool-llm-context.ts`, `src/resources/extensions/gsd/key-manager.ts`, `src/resources/extensions/gsd/commands-config.ts`, `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts` | Upstream may change hosted Jina, Ollama Cloud fetch, direct extraction, or SSRF/private URL checks. | Put provider selection behind a small extraction adapter and keep private/internal URL blocking before provider dispatch. | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts` | Phase 5 | Preserve auto behavior: self-hosted Jina Reader via `JINA_BASE_URL`, otherwise direct local extraction. Hosted Jina and Ollama Cloud remain explicit compatibility paths only. Host/container setup for the official OSS Jina Reader container runs outside this agent container and tests stay mocked. |
| Local-first onboarding and provider UX | `src/local-first-setup.ts`, `src/onboarding.ts`, `src/wizard.ts`, `src/web/onboarding-service.ts`, `web/app/api/onboarding/route.ts`, `web/components/gsd/onboarding/step-optional.tsx`, `src/resources/extensions/gsd/key-manager.ts`, `src/resources/extensions/gsd/doctor-providers.ts`, `src/resources/extensions/gsd/commands-config.ts`, `src/welcome-screen.ts`, `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/tests/integration/web-onboarding-presentation.test.ts`, `src/tests/integration/web-mode-onboarding.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, `src/tests/welcome-screen.test.ts` | Upstream may change setup catalogs, key manager labels, welcome/status text, local model configuration, and web onboarding flow. | Present local model, SearXNG local, Neuledge local, and Jina self-hosted setup before Cloud providers through existing CLI, web, key-manager, and status surfaces without redesigning the whole app. Base URL and CLI path values stay service configuration, not API keys. | `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/tests/integration/web-onboarding-presentation.test.ts`, `src/tests/integration/web-mode-onboarding.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, `src/tests/welcome-screen.test.ts` | Phase 6 | Preserve local setup ordering and hosted provider compatibility. `custom-openai` local model setup can satisfy required web onboarding; SearXNG, Neuledge, and Jina remain optional service config. Cloud providers send requests to third-party services. |
| Fork baseline documentation | `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md`, `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md`, `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md` | Upstream does not own fork planning docs, but merges can obscure which docs are authoritative or duplicate inventory rows into active planning files. | Keep fork policy, dependency classification, merge strategy, and invalid-roadmap audit in dedicated docs while active `.planning` files contain links and focused evidence only. | Markdown acceptance checks, secret-pattern checks, `rg` link checks, plan summary self-checks, and the focused command in `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md` | Phases 1 and 7 | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` remains the authoritative fork-delta inventory. `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` remains the classification inventory and should change only when hosted/local classification, provider behavior, privacy risk, cost risk, runtime risk, or ownership changes. |

## Vendored Package Boundary

Vendored `packages/pi-*` edits are allowed only when the behavior truly lives there and root extension/config surfaces cannot own it. Before touching vendored code, a plan must document:

1. The root extension, adapter, or configuration surface that was considered first.
2. Why that surface cannot safely own the behavior.
3. The smallest vendored file set required.
4. The focused tests that protect the fork delta after upstream updates.

When vendored edits are unavoidable, keep the patch narrow and avoid cross-cutting rewrites. Public tool contracts and package exports should stay stable unless a dedicated migration plan says otherwise.

## Dirty Worktree Discipline

This repository may contain extensive unrelated local changes during fork work. Future phases must:

- Read `git status --short` before staging.
- Stage explicit phase-owned paths only.
- Never run broad cleanup, blanket restore, or formatting over unrelated files.
- Leave unrelated modified or untracked files untouched.
- Document any commit hook blocker that is caused by unrelated dirty files.

The checklist row `Dirty-worktree staging` is mandatory because upstream ports are only reviewable when local-first changes are not mixed with unrelated worktree noise.

## Per-Phase Update Rule

Every implementation phase that changes a local-first surface must update one of these records before completion:

- The relevant row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` when provider behavior, env/config, privacy risk, cost risk, runtime risk, or hosted/local classification changes.
- The relevant row in this document's `Fork-Delta Inventory` when files, upstream touchpoints, isolation rationale, or required tests change.
- The phase summary when a planned local-first delta is deferred, narrowed, or intentionally left unchanged.

Active `.planning` files should link to authoritative fork docs. They should not duplicate full inventory rows or archived invalid roadmap content.

## Security And Inventory Boundaries

`docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` is the hosted/local dependency classification inventory. This document references that classification inventory but remains the single authoritative fork-delta inventory and merge-discipline checklist.

Default local-first verification performs no live hosted calls and does not require live local services; hosted providers are reached only through explicit hosted choices or intentional live-provider escalation, never through default post-merge checks.

Private/internal URL no-silent-hosted-fallback behavior is covered by focused tests in `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, and `src/tests/url-utils.test.ts`; those checks prove blocked URLs fail before hosted, self-hosted, Ollama Cloud, or direct extraction providers receive the request.

Do not include credential examples in this document. Use environment variable names, source paths, and test file names only. Before staging documentation changes, run `git status --short`, stage only explicit phase-owned paths, and inspect `git diff --cached --name-only`.

## Merge Verification Commands

Use focused verification first, then broaden only when the touched surface justifies it. Start with dirty-worktree and documentation sanity checks:

```bash
git status --short
rg -n "Service \\| Category \\| Env/config" .planning/ROADMAP.md .planning/STATE.md
rg -n "SearXNG|Neuledge|Jina|search_and_read|Context7|Tavily|Brave|Ollama" docs/fork/CLOUD_DEPENDENCY_INVENTORY.md docs/fork/UPSTREAM_MERGE_STRATEGY.md
```

The first command protects dirty-worktree staging. The second command catches accidental full inventory duplication into active planning files. The third command checks that authoritative fork docs still describe the central local-first surfaces.

Then run the default focused local-first verification command from `.planning/phases/07-local-first-verification-and-merge-discipline/07-LOCAL-FIRST-TEST-MATRIX.md`:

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
  src/tests/integration/web-onboarding-presentation.test.ts \
  src/tests/integration/web-mode-onboarding.test.ts \
  src/resources/extensions/gsd/tests/key-manager.test.ts \
  src/resources/extensions/gsd/tests/doctor-providers.test.ts \
  src/tests/welcome-screen.test.ts
```

Before committing after a merge, stage only explicit phase-owned paths and inspect the index:

```bash
git add -- <phase-owned-path-1> <phase-owned-path-2>
git diff --cached --name-only
```

Do not stage unrelated local changes. Check `git status` and treat only real semantic diffs as local work; do not infer dirty state from historical planning notes.

## Remote Install Verification

After a full upstream sync PR is merged, verify the remote and local install surfaces before telling the user the fork is updated:

```bash
npm run fork:verify-remote-install -- upstream/main origin/main
git fetch origin main --tags
gh pr view <sync-pr-number> --repo pedropachecog/gsd-2 --json state,mergedAt,mergeCommit
git merge-base --is-ancestor upstream/main origin/main
git rev-list --left-right --count origin/main...upstream/main
git show origin/main:package.json | rg '"version"' -n -m 1
git checkout main
git pull --ff-only origin main
npm pkg get version
git status --short --branch
```

If syncing an upstream release, mirror the matching release tag to the fork and verify it:

```bash
git fetch upstream --tags
git push origin refs/tags/vX.Y.Z
git ls-remote --tags origin vX.Y.Z
```

Expected state: the PR is `MERGED`, `origin/main` contains `upstream/main`, upstream-only commit count is `0`, `origin/main:package.json` and local `npm pkg get version` report the synced version, and the local checkout is `main...origin/main`. Do not leave the shared workspace on an older feature branch after a completed sync.

## Feature Verification Matrix

| Feature | Run when touched |
|---------|------------------|
| Search provider | `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-tavily.test.ts` |
| Search and read | `src/tests/provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/llm-context-tavily.test.ts` |
| Docs backend | `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, `src/tests/docs-context7-compat.test.ts` |
| Page extraction | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts` |
| Onboarding/provider UX | `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/tests/integration/web-onboarding-presentation.test.ts`, `src/tests/integration/web-mode-onboarding.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, `src/tests/welcome-screen.test.ts` |
| Fork docs | Focused command above plus `rg -n "07-LOCAL-FIRST-TEST-MATRIX\\.md|src/tests/provider\\.test\\.ts|src/tests/docs-backend-provider\\.test\\.ts|src/tests/fetch-page-provider\\.test\\.ts" docs/fork/UPSTREAM_MERGE_STRATEGY.md` |

## Escalation Checks

Run these broader commands only when the touched surface justifies escalation:

| Command | Run when touched |
|---------|------------------|
| `npm run test:unit` | Shared runtime modules, provider resolution, resource-extension helpers, or multiple local-first surfaces. |
| `npm run test` | Integration-facing changes, web-mode contracts, cross-extension behavior, or milestone closeout. |
| `npm run typecheck:extensions` | `src/resources/extensions/*`, extension manifests, command registration, setup/key-manager surfaces, or TypeScript contracts. |
| `npm run build` | Build scripts, package exports, web assets, native package boundaries, or release-shape files. |
| `npm run test:secret-scan` | Docs, tests, auth/key-manager code, provider examples, onboarding copy, or any file mentioning credentials. |
| `npm run secret-scan` | Pre-release or broad documentation/provider sweeps where the shell scanner coverage is required. |

Exact escalation command list:

```bash
npm run test:unit
npm run test
npm run typecheck:extensions
npm run build
npm run test:secret-scan
npm run secret-scan
```

Live-provider checks such as `npm run test:live` and `npm run test:live-regression` are not default post-merge checks. They require intentional credentials/configuration and should be run only when validating real hosted-provider integration health.

## Maintenance Automation

Formal CI merge-gate enforcement is still separate from this document, but local automation now exists for the recurring maintenance workflow:

```bash
npm run fork:preflight -- upstream/main
npm run fork:impact -- upstream/main
npm run fork:start-worktree -- sync/upstream-YYYYMMDD upstream/main
npm run fork:verify-local-first
```

These commands do not replace review. They make the required checks repeatable: upstream identity, divergence, fork-delta impact, fork-owned path preservation, and focused local-first verification. Revisit CI enforcement when the local script workflow is stable enough to run without live hosted credentials.
