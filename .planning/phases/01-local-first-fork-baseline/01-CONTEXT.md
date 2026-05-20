# Phase 1: Local-First Fork Baseline - Context

**Gathered:** 2026-05-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 delivers the local-first fork baseline. It replaces the invalid generated roadmap with explicit fork policy, a broad cloud/API-key/external-network dependency inventory, and upstream-merge rules for preserving local fork deltas. It is documentation and inventory work only; implementation of provider replacements belongs to later phases.

</domain>

<decisions>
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

### the agent's Discretion
- Exact filenames and directory layout for the dedicated policy, inventory, and merge strategy docs are left to planning, as long as they are durable and linked from the planning files.
- Exact table schema is flexible, but it must satisfy the evidence-backed and risk-classified inventory requirements above.
- Exact archive/quarantine path is flexible, but archived old roadmap artifacts must not remain in the active `.planning/` scan path.

</decisions>

<specifics>
## Specific Ideas

- User challenged the recommendation against a formal merge gate. Final decision is a decision checklist now, not a full automated gate in Phase 1.
- User chose stricter invalid roadmap handling than initially recommended: old artifacts should be moved and quarantined outside `.planning/`, with a full narrative audit.
- The broad inventory should include known cloud surfaces such as Tavily, Brave Search, Brave LLM Context, Context7, hosted Jina, Ollama Cloud web search/fetch, Google/Gemini search, paid LLM provider onboarding, Slack/Discord/Telegram remote questions, GitHub SaaS workflows, npm update checks, and any other hosted/API-key/external-network dependency found during inventory. Voice/transcription remains explicitly out of scope for this milestone, but can be listed as out of scope if encountered.

</specifics>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Active Planning Source
- `.planning/ROADMAP.md` — Phase 1 goal, success criteria, plan count, and phase ordering.
- `.planning/PROJECT.md` — Local-first fork identity, core value, constraints, active requirements, and key decisions.
- `.planning/REQUIREMENTS.md` — FORK-01 through FORK-04 and v0.2 replacement/deferment categories.
- `.planning/STATE.md` — Current phase position, dirty-worktree concerns, and session continuity.

### Codebase Maps
- `.planning/codebase/CONVENTIONS.md` — Documentation, persistence, extension, testing, and safety conventions.
- `.planning/codebase/INTEGRATIONS.md` — Existing provider, search, documentation, remote-question, GitHub, and web integration surfaces.
- `.planning/codebase/CONCERNS.md` — Dirty worktree, startup, platform, provider/network, and documentation drift risks.
- `.planning/codebase/STRUCTURE.md` — Top-level source, docs, extension, package, web, and test layout.
- `.planning/codebase/TESTING.md` — Relevant test areas and practical test selection for future phases.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, and `.planning/STATE.md` already define the local-first fork direction and should be linked, not wholesale duplicated.
- `.planning/codebase/*.md` maps provide enough source topology for Phase 1 planning without broad code reads.
- `src/resources/extensions/search-the-web/*` contains current search, `fetch_page`, and `search_and_read` surfaces, including SearXNG, Brave, Tavily, Ollama, and page-fetch/provider behavior.
- `src/resources/extensions/context7/*`, `src/resources/extensions/google-search/*`, `src/resources/extensions/remote-questions/*`, and `src/resources/extensions/voice/*` identify hosted or external integration surfaces for inventory classification.
- `src/web/onboarding-service.ts`, `src/welcome-screen.ts`, and `src/wizard.ts` show current onboarding/status/key surfaces that mention hosted providers or env keys.
- `docs/remote-questions.md` documents Slack, Discord, and Telegram remote-question setup and should inform broad inventory classification.

### Established Patterns
- Planning documents under `.planning/` are active workflow inputs; obsolete generated planning artifacts should not remain there if they must be ignored by GSD scans.
- The repo favors additive adapters, config switches, lazy loading, explicit resource copies, and focused tests over broad rewrites.
- Provider and network changes must classify errors carefully and avoid leaking secrets into logs, docs, tests, or commits.
- The worktree is intentionally dirty, so every future phase must stage explicit file paths only.

### Integration Points
- Dedicated policy, inventory, and merge-strategy docs should be linked from the active planning files.
- The cloud dependency inventory should reference source files and docs directly rather than relying on memory or inferred provider lists.
- The fork-delta strategy should become the source of truth for preservation rules that later implementation phases update.

</code_context>

<deferred>
## Deferred Ideas

- Automating a formal merge gate is deferred. Phase 1 should document a checklist and planning requirement first; automation can be considered after provider phases expose the real enforcement needs.
- Replacing every hosted dependency immediately is deferred. Phase 1 classifies broad dependencies, but implementation remains limited to the roadmap phases.

</deferred>

---

*Phase: 01-local-first-fork-baseline*
*Context gathered: 2026-05-12*
