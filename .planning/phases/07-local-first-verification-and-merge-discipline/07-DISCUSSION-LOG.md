# Phase 07: Local-First Verification And Merge Discipline - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-19
**Phase:** 07-local-first-verification-and-merge-discipline
**Areas discussed:** Verification suite shape, Hosted fallback proof, Fork-delta inventory format, Merge verification commands

---

## Gray Area Selection

The user was presented with these areas:

| Option | Description | Selected |
|--------|-------------|----------|
| Verification suite shape | Decide how focused the Phase 07 test set should be across search, search-and-read, docs, page extraction, and onboarding. | x |
| Hosted fallback proof | Decide what "opt-in hosted fallback is proven" means: provider selection only, command/status messaging, or full tool behavior. | x |
| Fork-delta inventory format | Decide whether the inventory should extend the existing merge strategy table, add a dedicated checklist matrix, or split runtime/docs/test ownership into separate sections. | x |
| Merge verification commands | Decide whether the post-merge checklist should be minimal and fast, feature-by-feature, or include a broader final gate. | x |

**User's choice:** "i'll let you decide all that"
**Notes:** User delegated all gray areas to builder discretion. Decisions were made conservatively from prior phase context and existing repository patterns.

---

## Verification Suite Shape

| Option | Description | Selected |
|--------|-------------|----------|
| Fast focused suite | Reuse and organize existing provider-specific unit/contract tests; add only gap tests needed for quick post-merge verification. | x |
| Broad regression suite | Include larger integration/build/web/native gates by default. | |
| Live-provider suite | Require real local or hosted services for verification. | |

**User's choice:** Builder discretion.
**Notes:** Selected fast focused suite because Phase 07 is a merge-discipline phase and prior phases avoided live external-service requirements.

## Hosted Fallback Proof

| Option | Description | Selected |
|--------|-------------|----------|
| Provider selection only | Assert resolver choices but not downstream tool behavior or messaging. | |
| Provider selection plus tool/message boundaries | Assert local-first precedence, explicit hosted paths, no silent hosted fallback, and user-facing privacy/cost wording where it is behavioral. | x |
| Full live hosted behavior | Exercise hosted provider APIs end to end. | |

**User's choice:** Builder discretion.
**Notes:** Selected provider/tool/message boundary proof to protect the privacy and cost boundary without requiring hosted credentials.

## Fork-Delta Inventory Format

| Option | Description | Selected |
|--------|-------------|----------|
| Extend existing merge strategy table | Keep `docs/fork/UPSTREAM_MERGE_STRATEGY.md` authoritative and update rows with files, touchpoints, isolation rationale, tests, and notes. | x |
| Add compact matrix in same doc | Add a compact verification matrix only if the existing table becomes too dense. | x |
| Split inventory across multiple files | Separate runtime, docs, and tests into different inventories. | |

**User's choice:** Builder discretion.
**Notes:** Selected the existing merge strategy as canonical to avoid competing inventories. A compact matrix remains allowed inside the same doc if it improves usability.

## Merge Verification Commands

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal global command | Keep only a few broad commands for all upstream merges. | |
| Feature-by-feature checklist | Start with dirty-worktree/docs checks, then run exact focused tests for touched local-first surfaces. | x |
| Broad final gate always | Always require build, coverage, web, native, and live-provider checks. | |

**User's choice:** Builder discretion.
**Notes:** Selected feature-by-feature checklist because it is fast enough for frequent upstream merges and still maps directly to the fork-delta inventory.

## the agent's Discretion

- Exact test grouping and naming.
- Exact command ordering in the merge verification checklist.
- Whether to add a compact matrix inside `docs/fork/UPSTREAM_MERGE_STRATEGY.md`.
- Minimal documentation edits needed to keep the fork-delta inventory operational.

## Deferred Ideas

None.
