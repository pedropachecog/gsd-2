# Roadmap: GSD 2 Fork Maintenance

## Overview

This roadmap turns the current brownfield fork into a maintainable GSD project baseline. It starts by making planning context durable, then separates intended fork work from unrelated dirty-tree changes, preserves SearXNG provider behavior, and finishes with the verification path future upstream ports should reuse.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Planning Foundation** - Commit durable planning context and agent guidance for this brownfield fork.
- [ ] **Phase 2: Upstream Port Hygiene** - Make intended fork deltas explicit and keep upstream-port work isolated from unrelated local changes.
- [ ] **Phase 3: SearXNG Provider Preservation** - Preserve and document the SearXNG provider behavior across search tools.
- [ ] **Phase 4: Verification Readiness** - Lock in focused checks for future upstream ports.

## Phase Details

### Phase 1: Planning Foundation
**Goal**: Future GSD sessions can understand this brownfield fork without re-discovering the architecture or active scope.
**Depends on**: Nothing (first phase)
**Requirements**: [PLAN-01, PLAN-02, PLAN-03, PLAN-04]
**UI hint**: no
**Success Criteria** (what must be TRUE):
  1. Project context explains the fork, current brownfield state, and active scope.
  2. Workflow configuration exists and reflects tracked planning docs.
  3. Roadmap and state artifacts map every v1 requirement to a phase.
  4. Project instruction file exists for future agents.
**Plans**: 2 plans

Plans:
- [ ] 01-01: Finalize planning docs and traceability.
- [ ] 01-02: Generate and validate project guidance.

### Phase 2: Upstream Port Hygiene
**Goal**: Maintainers can port intended fork changes to current upstream without accidentally carrying unrelated local changes.
**Depends on**: Phase 1
**Requirements**: [SYNC-01, SYNC-02, SYNC-03]
**UI hint**: no
**Success Criteria** (what must be TRUE):
  1. Intended fork deltas are distinguished from unrelated dirty-tree changes.
  2. Upstream-port workflow is documented from clean worktree creation through merge.
  3. Verification commands for the upstream-port branch are recorded.
**Plans**: 2 plans

Plans:
- [ ] 02-01: Document upstream-port workflow and local-delta boundaries.
- [ ] 02-02: Capture verification commands and expected evidence.

### Phase 3: SearXNG Provider Preservation
**Goal**: SearXNG remains a supported local search provider through command selection, web search, and search-and-read flows.
**Depends on**: Phase 2
**Requirements**: [SRCH-01, SRCH-02, SRCH-03, SRCH-04]
**UI hint**: no
**Success Criteria** (what must be TRUE):
  1. Provider selection exposes `searxng` and reports base URL availability.
  2. Web search builds SearXNG JSON search URLs and maps supported freshness values.
  3. Search-and-read can use SearXNG results as source candidates.
  4. Result normalization handles common SearXNG response fields.
**Plans**: 3 plans

Plans:
- [ ] 03-01: Review command and provider-selection behavior.
- [ ] 03-02: Review web-search routing and normalization behavior.
- [ ] 03-03: Review search-and-read integration behavior.

### Phase 4: Verification Readiness
**Goal**: Future maintainers have focused tests and build commands to validate upstream ports quickly.
**Depends on**: Phase 3
**Requirements**: [TEST-01, TEST-02, TEST-03, TEST-04]
**UI hint**: no
**Success Criteria** (what must be TRUE):
  1. Provider preference and command tests cover SearXNG.
  2. Helper tests cover URL construction, freshness mapping, summaries, and normalization.
  3. Search-and-read tests cover SearXNG-backed context behavior.
  4. Build, typecheck, and focused test commands are documented for future ports.
**Plans**: 2 plans

Plans:
- [ ] 04-01: Review focused SearXNG test coverage.
- [ ] 04-02: Document repeatable verification command set.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Planning Foundation | 0/2 | Not started | - |
| 2. Upstream Port Hygiene | 0/2 | Not started | - |
| 3. SearXNG Provider Preservation | 0/3 | Not started | - |
| 4. Verification Readiness | 0/2 | Not started | - |
