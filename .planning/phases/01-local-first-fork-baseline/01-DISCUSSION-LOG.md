# Phase 1: Local-First Fork Baseline - Discussion Log

> Audit trail only. Do not use as input to planning, research, or execution agents.
> Decisions captured in `01-CONTEXT.md` are authoritative.

**Date:** 2026-05-12
**Phase:** 01-local-first-fork-baseline
**Mode:** discuss, text mode
**Areas discussed:** Cloud Inventory Scope, Fork-Delta Rules, Invalid Roadmap Handling, Documentation Shape

## Selected Gray Areas

The user selected all presented gray areas:
- Cloud inventory scope
- Fork-delta rules
- Invalid roadmap handling
- Documentation shape

## Questions And Answers

### Cloud Inventory Scope

| Question | Options Presented | User Answer |
|---|---|---|
| How strict should the Phase 1 inventory be? | Broad inventory; Milestone inventory; Provider-only inventory | Broad inventory: include every hosted, paid, API-key, or external-network dependency identified, even if replacement is deferred. |
| What classification buckets should the inventory use? | Use roadmap buckets; Add stricter risk buckets (Recommended); Keep it simple | Add stricter risk buckets: roadmap replacement status plus privacy, cost, runtime/startup, and merge-risk notes. |
| How traceable should each inventory item be? | Summary-level; Evidence-backed rows (Recommended); Deep call graph | Evidence-backed rows with service name, category, env/config key if known, current default/opt-in behavior, replacement status, risk notes, and source file/doc references. |
| How should Phase 1 handle dependencies that are outside v0.2 replacement work? | Classify and defer (Recommended); Exclude from Phase 1 docs; Classify and create immediate follow-up phases | Classify and defer: include them in broad inventory, mark them `replace later` or `out of scope`, and do not plan implementation work for them now. |

### Fork-Delta Rules

| Question | Options Presented | User Answer |
|---|---|---|
| How strict should the upstream-merge rules be? | Policy-only; Decision checklist (Recommended); Formal gate | Decision checklist: every local-first change should name upstream touchpoints, explain why it is additive or isolated, and identify tests that protect it. |
| Where should fork-delta ownership live? | Central inventory only; Central inventory plus phase notes (Recommended); Per-feature only | Central inventory plus phase notes. |
| What should the rule be for touching vendored Pi packages? | Avoid unless necessary (Recommended); Allowed if cleaner; Never touch vendored packages | Avoid vendored Pi package edits unless necessary; prefer root extension/adapters/config surfaces first. |
| How should future implementation phases handle existing dirty worktree changes? | Ignore unrelated dirty files (Recommended); Inventory all dirty files first; Require a clean branch | Ignore unrelated dirty files; plan and stage only files owned by the phase; never clean or revert unrelated changes. |

#### Discussion Note

The user asked what was wrong with a formal gate. The answer clarified that a formal gate is coherent but could push Phase 1 into enforcement design before provider phases discover exact touchpoints. The final decision stayed with the decision checklist.

### Invalid Roadmap Handling

| Question | Options Presented | User Answer |
|---|---|---|
| How visible should the invalidated previous generated phases be? | Minimal note; Explicit invalidation section (Recommended); Archive with comparison | Archive with comparison, preserving old phase details while marking them non-authoritative. |
| What should the comparison include? | Old-to-new mapping only; Mapping plus reason (Recommended); Full narrative audit | Full narrative audit: how the old roadmap was generated, why it failed, and how each old item changed. |
| Should old phase directories/artifacts be moved, renamed, or left alone? | Leave files alone, document invalidation (Recommended); Move old artifacts into an archive folder; Delete old artifacts | Move old artifacts into an archive folder where applicable. |
| How should the archived content be labeled so future agents do not treat it as active context? | Folder name only; Archive README plus file headers (Recommended); Quarantine completely | Quarantine archived old content outside `.planning/` so normal GSD scans do not treat it as active context. |

### Documentation Shape

| Question | Options Presented | User Answer |
|---|---|---|
| Where should Phase 1 put the local-first policy? | PROJECT.md only; Dedicated policy doc plus PROJECT summary (Recommended); ROADMAP/REQUIREMENTS only | Dedicated policy doc plus `PROJECT.md` summary. |
| Where should the broad cloud dependency inventory live? | Dedicated inventory doc (Recommended); Inside policy doc; Inside REQUIREMENTS.md | Dedicated inventory doc. |
| Where should upstream merge strategy and fork-delta boundaries live? | Dedicated merge strategy doc (Recommended); Inside inventory doc; Only in phase summaries | Dedicated merge strategy doc. |
| How much should Phase 1 update existing `PROJECT.md`, `REQUIREMENTS.md`, and `ROADMAP.md`? | Minimal links only; Targeted summaries and links (Recommended); Rewrite all three around the new docs | Targeted summaries and links, with dedicated docs authoritative. |

## Corrections During Workflow

- User instructed that discussion workflows must not auto-accept defaults when interactive prompts are unavailable. The repo was updated with this rule in `AGENTS.md`, and `.planning/config.json` was set to `workflow.text_mode: true`.
- User pointed out that question options must show which option is recommended. Subsequent questions marked the recommended choice explicitly.

## Deferred Ideas

- Automating a formal upstream-merge gate is deferred until later phases reveal real enforcement needs.
- Immediate replacement of every hosted dependency is deferred; Phase 1 classifies broad dependencies but does not expand implementation scope.
