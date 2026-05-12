---
phase: 01-local-first-fork-baseline
plan: 01
subsystem: documentation
tags: [local-first, cloud-inventory, fork-policy, planning]

requires: []
provides:
  - Authoritative local-first fork policy
  - Evidence-backed hosted/cloud dependency inventory
  - Targeted planning links for Phase 1 fork docs
affects: [phase-02-search, phase-03-search-and-read, phase-04-docs-context, phase-05-page-extraction, phase-06-onboarding, phase-07-verification]

tech-stack:
  added: []
  patterns:
    - ADR-style policy documentation
    - Evidence-backed dependency inventory table
    - Planning files link to authoritative docs without duplicating full content

key-files:
  created:
    - docs/fork/LOCAL_FIRST_POLICY.md
    - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  modified:
    - .planning/PROJECT.md
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Use dedicated docs/fork policy and inventory files as authoritative Phase 1 references."
  - "Classify hosted dependencies by replacement status, risk, source evidence, and phase ownership."
  - "Keep active planning files concise with links instead of duplicated policy or inventory content."

patterns-established:
  - "Fork docs are authoritative; .planning files contain summaries and links only."
  - "Cloud dependency rows must include source paths and explicit privacy/cost/runtime/merge-risk notes."

requirements-completed: [FORK-01, FORK-04]

duration: 7min
completed: 2026-05-12
---

# Phase 01 Plan 01: Document Local-First Policy And Cloud Dependency Inventory Summary

**Local-first fork policy and evidence-backed hosted dependency inventory with targeted planning traceability links**

## Performance

- **Duration:** 7 min
- **Started:** 2026-05-12T21:59:29Z
- **Completed:** 2026-05-12T22:06:27Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Created `docs/fork/LOCAL_FIRST_POLICY.md` with required non-negotiables, hosted fallback policy, privacy/security boundaries, validation rules, and authoritative references.
- Created `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` with source-backed rows for hosted, paid, API-key, external-network, local replacement, and out-of-scope surfaces.
- Added concise active-planning links in `.planning/PROJECT.md` and `.planning/REQUIREMENTS.md` without copying the full inventory table.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write the local-first fork policy** - `47f9807ed` (docs)
2. **Task 2: Write the evidence-backed cloud dependency inventory** - `548006221` (docs)
3. **Task 3: Add targeted planning links for policy and inventory** - `4ad7f88db` (docs)

## Files Created/Modified

- `docs/fork/LOCAL_FIRST_POLICY.md` - Authoritative local-first fork policy for v0.2.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Hosted/cloud dependency inventory with replacement status, risks, sources, and phase ownership.
- `.planning/PROJECT.md` - Added `Authoritative Fork Docs` links.
- `.planning/REQUIREMENTS.md` - Added `Phase 1 authoritative docs` traceability note.

## Decisions Made

- Dedicated fork docs are authoritative for policy and inventory; active planning files link to them.
- Hosted dependencies are classified with the statuses allowed by the plan: `local replacement`, `replace-now`, `replace-later`, `optional fallback`, `out of scope`, and `not cloud dependency`.
- Voice/Groq transcription is documented as out of scope and was not changed.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None. Stub scan matched the word "placeholders" in documentation rules requiring placeholder-only examples; this is intentional policy language, not an unwired stub.

## Auth Gates

None.

## Threat Flags

None. This plan added documentation only and did not introduce new runtime endpoints, auth paths, file access patterns, or schema changes.

## Issues Encountered

- The worktree has extensive unrelated dirty files. Only plan-owned paths were staged and committed.
- `.planning/STATE.md` was already dirty outside this plan's allowed staging list, so this executor did not update or stage it.

## Verification

- Task 1 acceptance check passed for policy headings, non-negotiables, hosted fallback table header, related doc links, and negative token/webhook patterns.
- Task 2 acceptance check passed for inventory headings, required row labels, status strings, source references, and negative token/webhook patterns.
- Task 3 acceptance check passed for planning links and confirmed `.planning` files do not contain the full inventory table header.
- Plan-level verification passed for required docs, planning link sections, and negative token/webhook patterns across owned files.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 01-02 can create the upstream merge strategy and invalid generated-roadmap archive that are already linked from the policy and planning files.

## Self-Check: PASSED

- Found all created/modified plan files.
- Found task commits `47f9807ed`, `548006221`, and `4ad7f88db`.
- Plan-level verification passed after summary creation.

---
*Phase: 01-local-first-fork-baseline*
*Completed: 2026-05-12*
