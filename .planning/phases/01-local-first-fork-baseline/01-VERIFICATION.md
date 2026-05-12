---
phase: 01-local-first-fork-baseline
verified: 2026-05-12T22:24:19Z
status: passed
score: 12/12 must-haves verified
overrides_applied: 0
gaps: []
deferred: []
human_verification: []
advisory_residual_risks:
  - "01-REVIEW WR-01: inventory audit command scope omits some root/workspace paths; advisory because required inventory rows and source-backed docs exist."
  - "01-REVIEW WR-02: npm update row omits web and slash-command update paths; advisory because npm update checks are classified, but citations should be expanded later."
  - "01-REVIEW WR-03: GitHub gist sharing row omits PI_SHARE_VIEWER_URL hosted viewer boundary; advisory because gist sharing is classified, but the row should be refined later."
---

# Phase 1: Local-First Fork Baseline Verification Report

**Phase Goal:** Maintainers have an explicit local-first policy and know which cloud dependencies will be replaced or retained as opt-in.
**Verified:** 2026-05-12T22:24:19Z
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Previous generated phases are marked invalid. | VERIFIED | `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` exists and explains the invalid generated roadmap, old phase names, old requirement IDs, and current disposition. `.planning/ROADMAP.md` lists the current local-first Phase 1 authoritative docs. |
| 2 | Cloud/API-key dependency inventory exists. | VERIFIED | `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` exists with the required inventory table header and source-backed rows for hosted, paid, API-key, external-network, local replacement, and out-of-scope surfaces. |
| 3 | Fork-delta preservation rules are documented. | VERIFIED | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` contains `## Local-First Change Checklist`, `## Fork-Delta Inventory`, vendored package boundary rules, dirty-worktree discipline, and deferred automation scope. |
| 4 | Voice is explicitly excluded from this milestone. | VERIFIED | `docs/fork/LOCAL_FIRST_POLICY.md` states `Voice/transcription changes are excluded from v0.2.` The inventory row `Voice / Groq transcription` is `out of scope`. `.planning/PROJECT.md` also records the boundary. |
| 5 | Maintainers can read the local-first policy without opening source code. | VERIFIED | `docs/fork/LOCAL_FIRST_POLICY.md` exists with policy purpose, decision, non-negotiables, hosted fallback policy, privacy/security boundaries, upstream portability rules, validation, and references. |
| 6 | Maintainers can see which hosted, paid, API-key, and external-network dependencies exist. | VERIFIED | Inventory includes rows for Tavily, Brave, Ollama Cloud, Context7, hosted Jina, Google/Gemini, hosted LLM providers, remote questions, GitHub, CI/release, npm, Docker bootstrap, web boundary, update checks, and voice. |
| 7 | Hosted services are classified as optional fallback, replace-now, replace-later, out of scope, local replacement, or not cloud dependency. | VERIFIED | Inventory legend defines all allowed statuses and rows use those status strings. FORK-04 maps to the inventory in `.planning/REQUIREMENTS.md`. |
| 8 | Active planning files link to authoritative fork docs instead of duplicating full policy or inventory content. | VERIFIED | `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, and `.planning/STATE.md` contain targeted doc links; grep confirmed `Service \| Category \| Env/config` is absent from active planning summaries. |
| 9 | Maintainers can identify why the previous generated roadmap is invalid. | VERIFIED | Archive README explains the invalid-roadmap source commit `21cbb2643`, why it was superseded, old phase names, old requirement IDs, and comparison to the current roadmap. |
| 10 | Maintainers have a repeatable checklist for preserving local-first fork deltas during upstream merges. | VERIFIED | Merge strategy checklist includes `Local-first delta`, `Upstream touchpoint`, `Isolation rationale`, `Vendored package impact`, `Tests`, `Inventory update`, and `Dirty-worktree staging`. |
| 11 | Fork-specific changes are framed as small adapters, configured behavior, and root-extension-first patches before vendored package edits. | VERIFIED | Local-first policy non-negotiables and upstream merge strategy both state adapter/config/root-extension-first rules and vendored `packages/pi-*` boundaries. |
| 12 | Active roadmap and state files point to authoritative fork docs without importing archived content into active planning. | VERIFIED | `.planning/ROADMAP.md` links exact Phase 1 plan filenames and authoritative docs; `.planning/STATE.md` links `docs/fork/UPSTREAM_MERGE_STRATEGY.md`; archive content remains under `docs/fork/archive/`. |

**Score:** 12/12 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `docs/fork/LOCAL_FIRST_POLICY.md` | Authoritative local-first fork policy | VERIFIED | Exists, 88 lines, required headings/table/non-negotiables present, no realistic token/webhook patterns found. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Evidence-backed cloud dependency inventory | VERIFIED | Exists, 75 lines, required table header/statuses/rows/source paths present, no realistic token/webhook patterns found. |
| `.planning/PROJECT.md` | Targeted planning summary links | VERIFIED | Contains `## Authoritative Fork Docs` and links policy, inventory, merge strategy, and archive. |
| `.planning/REQUIREMENTS.md` | Requirement traceability links | VERIFIED | Contains `## Phase 1 authoritative docs` mapping `FORK-01` through `FORK-04` to dedicated docs. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Merge discipline and fork-delta inventory | VERIFIED | Exists, 98 lines, required checklist, fork-delta table, vendored boundary, and deferred automation statement present. |
| `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` | Invalid generated roadmap archive audit | VERIFIED | Exists, 98 lines, cites commit `21cbb2643`; `git ls-tree` check found zero old `.planning/phases` artifacts. |
| `.planning/ROADMAP.md` | Targeted Phase 1 plan filename links | VERIFIED | Contains `01-01-PLAN.md`, `01-02-PLAN.md`, and authoritative Phase 1 doc links. |
| `.planning/STATE.md` | Targeted state summary for Phase 1 baseline docs | VERIFIED | Contains `Phase 1 baseline docs` and `docs/fork/UPSTREAM_MERGE_STRATEGY.md`. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `.planning/PROJECT.md` | `docs/fork/LOCAL_FIRST_POLICY.md` | Authoritative Fork Docs section | VERIFIED | Manual `rg` found `../docs/fork/LOCAL_FIRST_POLICY.md`. |
| `.planning/PROJECT.md` | `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Authoritative Fork Docs section | VERIFIED | Manual `rg` found `../docs/fork/CLOUD_DEPENDENCY_INVENTORY.md`. |
| `.planning/REQUIREMENTS.md` | `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Phase 1 authoritative docs note | VERIFIED | Manual `rg` found `FORK-04` mapped to the inventory link. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | Inventory update checklist row | VERIFIED | Manual `rg` found central inventory links in strategy/checklist/update rules. |
| `.planning/ROADMAP.md` | `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` | Phase 1 authoritative docs note | VERIFIED | Manual `rg` found the archive path in the Phase 1 authoritative docs line. |
| `.planning/STATE.md` | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | Current focus or decisions summary | VERIFIED | Manual `rg` found the merge strategy link in decisions. |

Note: `gsd-sdk query verify.key-links` reported false negatives because it searched for YAML regex literals including surrounding single quotes. Manual wiring checks verified the links.

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Phase 1 docs and planning files | N/A | Static documentation | N/A | SKIPPED - no dynamic rendered data. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Policy contains required baseline and no realistic secrets | Plan 01 Task 1 acceptance command | Exit 0 | PASS |
| Inventory contains required rows/statuses/sources and no realistic secrets | Plan 01 Task 2 acceptance command | Exit 0 | PASS |
| Planning files contain targeted links and no copied inventory header | Plan 01 Task 3 acceptance command | Exit 0 | PASS |
| Merge strategy contains checklist/fork-delta inventory and no realistic secrets | Plan 02 Task 1 acceptance command | Exit 0 | PASS |
| Archive cites old roadmap evidence and remains outside `.planning` | Plan 02 Task 2 acceptance command | Exit 0 | PASS |
| Roadmap/state contain targeted links and no copied inventory header | Plan 02 Task 3 acceptance command | Exit 0 | PASS |
| Prior invalid phase artifacts absent in source commit | `git ls-tree -r --name-only 21cbb2643 .planning/phases \| wc -l` | `0` | PASS |
| Realistic token/webhook scan across Phase 1 docs and planning links | Negative `rg` for OpenAI/GitHub/Slack/Discord/Google/Bearer patterns | Exit 0 | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FORK-01 | 01-01, 01-02 | Planning artifacts state the prior generated roadmap is invalid and replaced by the local-first fork plan. | SATISFIED | Archive README documents invalid roadmap evidence and current replacement; `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, and `.planning/ROADMAP.md` link current authoritative docs. |
| FORK-02 | 01-02 | Fork-specific changes are organized as small adapters/configured behavior rather than broad rewrites. | SATISFIED | Local-first policy non-negotiables and merge strategy checklist/vendored boundary document adapter-first and root-extension-first rules. |
| FORK-03 | 01-02 | A fork-delta inventory identifies local-first changes to preserve during upstream merges. | SATISFIED | `docs/fork/UPSTREAM_MERGE_STRATEGY.md` contains `## Fork-Delta Inventory` with deltas, files, upstream touchpoints, tests, owner phases, and notes. |
| FORK-04 | 01-01 | Hosted services are classified as optional fallback, replace-now, replace-later, or out of scope. | SATISFIED | `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` defines and applies replacement statuses; `.planning/REQUIREMENTS.md` maps FORK-04 to the inventory. |

No orphaned Phase 1 requirement IDs were found: `.planning/ROADMAP.md` and `.planning/REQUIREMENTS.md` both list `FORK-01`, `FORK-02`, `FORK-03`, and `FORK-04`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `docs/fork/LOCAL_FIRST_POLICY.md` | 33, 52 | `placeholders` / token guidance | Info | Intentional policy language requiring env var names/placeholders only; not a stub. |
| `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` | 11, 75 | `placeholders` / token guidance | Info | Intentional inventory rule; not a stub. |
| `docs/fork/UPSTREAM_MERGE_STRATEGY.md` | 94 | `placeholder pattern` | Info | Describes a future test command pattern; no runtime implementation is stubbed. |
| `.planning/STATE.md` | 71 | `Pending Todos` | Info | Workflow state text, not an implementation TODO blocking the phase goal. |

### Advisory Residual Risks

The Phase 1 code review found three warnings. They do not block the phase goal because the relevant services are classified and the docs exist, but they should be addressed when the inventory is next touched:

- WR-01: The inventory's documented audit commands do not cover root/workspace paths such as `Dockerfile`, `package.json`, `native/`, `studio/`, and `vscode-extension/`.
- WR-02: The `npm update checks` row should cite web and slash-command update paths in addition to CLI update files.
- WR-03: The `GitHub gist sharing` row should include `PI_SHARE_VIEWER_URL` and the default hosted viewer URL boundary.

### Human Verification Required

None. Phase 1 is documentation and inventory; all requested checks were programmatically verifiable.

### Gaps Summary

No blocking gaps found. The phase goal is achieved: maintainers have an explicit local-first policy, an inventory of cloud/API-key dependencies with replacement classifications, fork-delta preservation rules, invalid-roadmap archive evidence, and an explicit v0.2 voice/transcription exclusion.

---

_Verified: 2026-05-12T22:24:19Z_
_Verifier: Claude (gsd-verifier)_
