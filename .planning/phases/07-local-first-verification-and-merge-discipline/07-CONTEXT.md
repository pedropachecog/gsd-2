# Phase 07: Local-First Verification And Merge Discipline - Context

**Gathered:** 2026-05-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 07 closes the v0.2 local-first milestone by making the fork's local-first behavior quick to verify after upstream merges. It should add or organize focused tests for the local-first provider paths, prove hosted fallback behavior remains opt-in, map fork deltas to files and tests, and document practical upstream merge verification commands.

This phase does not add new provider capabilities, change local-first precedence rules, redesign UI surfaces, or replace additional hosted services. Those behaviors were defined in Phases 2 through 6; Phase 07 protects them.

</domain>

<decisions>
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

### the agent's Discretion
- The user delegated all Phase 07 discussion areas to the builder. Planner may choose exact test grouping, exact command ordering, whether to add a compact matrix in `UPSTREAM_MERGE_STRATEGY.md`, and the smallest documentation edits needed to make the merge discipline usable.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Active Planning Source
- `.planning/ROADMAP.md` — Phase 07 goal, dependencies, requirements, success criteria, and two planned work items.
- `.planning/REQUIREMENTS.md` — `TEST-01` through `TEST-05` define the verification requirements this phase closes.
- `.planning/PROJECT.md` — Local-first fork identity, constraints, validated phase outcomes, and current milestone state.
- `.planning/STATE.md` — Current state, dirty-worktree warning, and recent Phase 5/6 decisions affecting verification.

### Prior Phase Decisions
- `.planning/phases/02-searxng-first-search/02-CONTEXT.md` — SearXNG search precedence, hosted fallback behavior, query contract, messaging, and verification scope.
- `.planning/phases/03-local-search-and-read/03-CONTEXT.md` — `search_and_read` hosted fallback boundaries and local composition expectations.
- `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md` — Neuledge/Context7 backend selection, tool compatibility, lazy invocation, and merge discipline.
- `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md` — Page extraction provider precedence, fallback behavior, private URL guard, and verification emphasis.
- `.planning/phases/06-local-first-onboarding-and-provider-ux/06-CONTEXT.md` — Local-first setup ordering, service configuration wording, status/welcome language, and cloud provider presentation.

### Authoritative Fork Docs
- `docs/fork/LOCAL_FIRST_POLICY.md` — Policy constraints for local-first defaults and hosted opt-in behavior.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` — Hosted/local dependency classifications that Phase 07 should keep current when verification reveals drift.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` — Existing fork-delta inventory, dirty-worktree rules, checklist, and merge verification command pattern to update.

### Codebase Maps
- `.planning/codebase/TESTING.md` — Existing test commands, focused test areas, integration risks, and practical test selection.
- `.planning/codebase/INTEGRATIONS.md` — Search, documentation, page extraction, onboarding, web, Git, and hosted integration touchpoints.
- `.planning/codebase/CONVENTIONS.md` — TypeScript, persistence, testing, and safety conventions.
- `.planning/codebase/ARCHITECTURE.md` — Extension, web, state, native, and release architecture.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/tests/provider.test.ts` — Existing provider-resolution coverage that can anchor local-first search/search-and-read hosted fallback checks.
- `src/tests/search-searxng.test.ts`, `src/tests/search-provider-command.test.ts`, and `src/tests/search-tavily.test.ts` — Existing search provider behavior and command tests.
- `src/tests/llm-context-searxng.test.ts` and `src/tests/llm-context-tavily.test.ts` — Existing `search_and_read` focused coverage.
- `src/tests/docs-backend-provider.test.ts`, `src/tests/docs-neuledge.test.ts`, and `src/tests/docs-context7-compat.test.ts` — Existing docs backend selection and compatibility coverage.
- `src/tests/fetch-page-provider.test.ts` and `src/tests/url-utils.test.ts` — Existing page extraction provider and URL guard coverage.
- `src/tests/onboarding-local-first.test.ts`, `src/tests/web-onboarding-contract.test.ts`, `src/tests/web-onboarding-presentation.test.ts`, `src/tests/integration/web-mode-onboarding.test.ts`, `src/resources/extensions/gsd/tests/key-manager.test.ts`, `src/resources/extensions/gsd/tests/doctor-providers.test.ts`, and `src/tests/welcome-screen.test.ts` — Existing local-first onboarding/provider UX coverage named in the merge strategy.

### Established Patterns
- Root tests use Node's built-in test runner with TypeScript stripping and repo-specific resolver hooks.
- Local-first provider work is already organized around narrow adapters, provider selection modules, setup/status surfaces, and focused tests.
- Prior phases rely on mocked provider behavior rather than live hosted services for verification.
- Fork policy and merge discipline are centralized under `docs/fork/`, with active `.planning` files linking rather than duplicating full inventories.

### Integration Points
- `src/resources/extensions/search-the-web/*` owns search, `search_and_read`, page extraction provider selection, and related command behavior.
- `src/resources/extensions/context7/*` owns docs backend selection and Neuledge/Context7 compatibility.
- `src/local-first-setup.ts`, onboarding files, key manager, provider doctor/status, welcome screen, and web onboarding files own the local-first setup UX surface.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` is the right integration point for the operational fork-delta and post-merge verification checklist.

</code_context>

<specifics>
## Specific Ideas

- Prefer one command/checklist path a maintainer can run after an upstream merge, with feature-specific branches when only one local-first surface changed.
- Keep verification local and cheap by default; live-provider checks are escalation only.
- Treat the fork-delta inventory as operational review material: every row should connect behavior -> files -> tests -> merge notes.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 07-local-first-verification-and-merge-discipline*
*Context gathered: 2026-05-19*
