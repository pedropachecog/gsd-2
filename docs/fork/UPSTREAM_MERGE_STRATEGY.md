# Upstream Merge Strategy

**Status:** Active
**Date:** 2026-05-12
**Scope:** GSD2 v0.2 local-first fork baseline

GSD2 should remain portable to upstream while preserving the local-first fork deltas that make this fork useful. This document defines the merge discipline for future upstream ports and implementation phases.

Phase 1 is documentation and inventory only. It does not implement formal automated merge-gate enforcement; formal automated merge-gate enforcement is deferred until provider phases expose the real enforcement needs.

## Strategy

Keep local-first behavior as small, explicit, and test-backed patches:

- Prefer root extension surfaces, provider adapters, settings, and user-facing setup text before editing vendored packages.
- Keep hosted providers as explicit fallbacks unless a later plan intentionally removes a hosted path.
- Update the central inventory in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` whenever a hosted, paid, API-key, external-network, or local-first provider boundary changes.
- Pair every runtime fork delta with focused tests that can be run after upstream merges.
- Stage only phase-owned paths in dirty worktrees.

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
| SearXNG-first search provider policy | `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/command-search-provider.ts`, `src/resources/extensions/search-the-web/tool-search.ts`, `src/resources/extensions/search-the-web/searxng.ts` | Upstream search provider resolution, provider preference commands, and search request construction may change. | SearXNG is a self-hosted provider path and should be selected through configuration without removing explicit Tavily, Brave, or Ollama choices. | `src/tests/provider.test.ts`, `src/tests/search-provider-command.test.ts`, `src/tests/search-searxng.test.ts`, `src/tests/search-tavily.test.ts` | Phase 2 | Provider resolution, command wording, SearXNG routing, and hosted fallback compatibility are covered by focused Phase 2 tests. |
| Local search-and-read composition | `src/resources/extensions/search-the-web/tool-llm-context.ts`, `src/resources/extensions/search-the-web/provider.ts`, `src/resources/extensions/search-the-web/tool-fetch-page.ts`, `src/resources/extensions/search-the-web/format.ts` | Upstream may change `search_and_read` provider selection, formatting, budgeting, caching, shared page extraction, or hosted context APIs. | Compose search results, extraction, ranking, and budgeting behind the existing tool contract instead of making Brave LLM Context mandatory. | `src/tests/provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/llm-context-tavily.test.ts` | Phase 3 | Keep Brave LLM Context available only as explicit hosted fallback unless a later plan removes it. |
| Neuledge docs context backend | `src/resources/extensions/context7/backend.ts`, `src/resources/extensions/context7/context7-backend.ts`, `src/resources/extensions/context7/neuledge-backend.ts`, `src/resources/extensions/context7/format.ts`, `src/resources/extensions/context7/index.ts`, `src/resources/extensions/context7/command-docs-backend.ts`, docs backend selection settings, key/setup surfaces | Upstream may assume Context7 as the only docs backend or change the `resolve_library` / `get_library_docs` tool surface. | Add a backend adapter so Neuledge can be preferred locally while Context7 remains optional hosted compatibility. | `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, `src/tests/docs-context7-compat.test.ts` | Phase 4 | Preserve lazy invocation; docs lookup should not add CLI startup network work. |
| Self-hosted page extraction | `src/resources/extensions/search-the-web/page-extraction-provider.ts`, `src/resources/extensions/search-the-web/tool-fetch-page.ts`, `src/resources/extensions/search-the-web/tool-llm-context.ts`, setup/docs surfaces | Upstream may change hosted Jina, Ollama Cloud fetch, direct extraction, or SSRF/private URL checks. | Put provider selection behind a small extraction adapter and keep private/internal URL blocking before provider dispatch. | `src/tests/fetch-page-provider.test.ts`, `src/tests/llm-context-searxng.test.ts`, `src/tests/url-utils.test.ts` | Phase 5 | Preserve auto behavior: self-hosted Jina Reader via `JINA_BASE_URL`, otherwise direct local extraction. Hosted Jina and Ollama Cloud remain explicit compatibility paths only. Host/container setup for the official OSS Jina Reader container runs outside this agent container and tests stay mocked. |
| Local-first onboarding and provider UX | `src/local-first-setup.ts`, `src/onboarding.ts`, `src/wizard.ts`, `src/web/onboarding-service.ts`, `web/app/api/onboarding/route.ts`, `web/components/gsd/onboarding/step-optional.tsx`, `src/resources/extensions/gsd/key-manager.ts`, `src/resources/extensions/gsd/doctor-providers.ts`, `src/resources/extensions/gsd/commands-config.ts`, `src/welcome-screen.ts` | Upstream may change setup catalogs, key manager labels, welcome/status text, and web onboarding flow. | Present local model, SearXNG local, Neuledge local, and Jina self-hosted setup before Cloud providers through existing CLI, web, key-manager, and status surfaces without redesigning the whole app. Base URL and CLI path values stay service configuration, not API keys. | `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/tests/web-onboarding-presentation.test.ts`, `src/tests/integration/web-mode-onboarding.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, `src/tests/welcome-screen.test.ts` | Phase 6 | Hosted provider flows must continue to work when explicitly configured. Cloud providers send requests to third-party services. |
| Fork baseline documentation | `docs/fork/LOCAL_FIRST_POLICY.md`, `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`, `docs/fork/UPSTREAM_MERGE_STRATEGY.md`, `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md`, targeted `.planning` links | Upstream does not own fork planning docs, but merges can obscure which docs are authoritative. | Keep fork policy, dependency inventory, merge strategy, and invalid-roadmap audit in dedicated docs while active `.planning` files contain links only. | Markdown acceptance checks, secret-pattern checks, and plan summary self-checks. | Phase 1 | Do not copy archived invalid roadmap content back into active `.planning` scan paths. |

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

## Merge Verification Commands

Use focused verification first, then broaden only when the touched surface justifies it:

```bash
git status --short
rg -n "Service \\| Category \\| Env/config" .planning/ROADMAP.md .planning/STATE.md
rg -n "SearXNG|Neuledge|Jina|search_and_read|Context7|Tavily|Brave|Ollama" docs/fork/CLOUD_DEPENDENCY_INVENTORY.md docs/fork/UPSTREAM_MERGE_STRATEGY.md
npm test -- --test-name-pattern search
```

The first command protects dirty-worktree staging. The second command catches accidental full inventory duplication into active planning files. The third command checks that authoritative fork docs still describe the central local-first surfaces. The test command is a placeholder pattern for later implementation phases to replace with exact focused tests they add.

## Deferred Automation

Formal automated merge-gate enforcement is deferred. Phase 1 intentionally provides a checklist, inventory, and verification command pattern rather than a new gate. Revisit automation after Phases 2 through 6 have produced real provider-selection, docs-backend, page-extraction, and onboarding test evidence.
