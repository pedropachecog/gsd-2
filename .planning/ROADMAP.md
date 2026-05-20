# Roadmap: GSD2 Local-First Fork

## Overview

The previous roadmap is invalid because it was created before the user clarified the desired fork direction. This roadmap restarts planning around a local-first GSD2 fork that reduces dependence on paid APIs and hosted services while preserving an upstream-mergeable patch shape.

The implementation order starts with policy and inventory, then replaces the most central cloud assumptions: search, search-and-read, documentation context, page extraction, onboarding, and focused verification.

## Phases

**Phase Numbering:**
- This roadmap resets phase meaning for the local-first fork.
- Phase directories from the old plan should not be reused as evidence.
- Each phase should be planned with `$gsd-plan-phase` before execution.

- [x] **Phase 1: Local-First Fork Baseline** - Replace the invalid roadmap with explicit fork policy, cloud dependency inventory, and upstream-merge rules. Completed 2026-05-12.
- [x] **Phase 2: SearXNG-First Search** - Make SearXNG the preferred self-hosted search path while preserving explicit hosted provider choices. Completed 2026-05-13.
- [x] **Phase 3: Local Search-And-Read** - Replace Brave LLM Context dependence with SearXNG plus page extraction and local budgeting. (completed 2026-05-18)
- [x] **Phase 4: Neuledge Documentation Context** - Add Neuledge Context as the preferred local docs backend while keeping Context7 optional. (completed 2026-05-18)
- [x] **Phase 5: Self-Hosted Page Extraction** - Support self-hosted Jina Reader and direct local extraction before hosted Jina/Ollama Cloud fetch. (completed 2026-05-18)
- [x] **Phase 6: Local-First Onboarding And Provider UX** - Rework setup, key manager, web onboarding, and status surfaces around local/self-hosted defaults. Gap-closure plan pending. (completed 2026-05-19)
- [x] **Phase 7: Local-First Verification And Merge Discipline** - Add focused tests and fork-delta documentation that make upstream merges repeatable. (completed 2026-05-19)

## Phase Details

### Phase 1: Local-First Fork Baseline
**Goal**: Maintainers have an explicit local-first policy and know which cloud dependencies will be replaced or retained as opt-in.
**Depends on**: Nothing
**Requirements**: [FORK-01, FORK-02, FORK-03, FORK-04]
**UI hint**: no
**Success Criteria**:
  1. Previous generated phases are marked invalid.
  2. Cloud/API-key dependency inventory exists.
  3. Fork-delta preservation rules are documented.
  4. Voice is explicitly excluded from this milestone.
**Authoritative docs:** docs/fork/LOCAL_FIRST_POLICY.md, docs/fork/CLOUD_DEPENDENCY_INVENTORY.md, docs/fork/UPSTREAM_MERGE_STRATEGY.md, docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md.
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md - Document local-first policy and paid/cloud dependency inventory.
- [x] 01-02-PLAN.md - Document upstream merge strategy and fork-delta boundaries.

### Phase 2: SearXNG-First Search
**Goal**: Web search prefers the configured self-hosted provider without removing hosted provider compatibility.
**Depends on**: Phase 1
**Requirements**: [SRCH-01, SRCH-02, SRCH-03, SRCH-04]
**UI hint**: no
**Success Criteria**:
  1. `SEARXNG_BASE_URL` is treated as the preferred local search path in auto mode.
  2. Explicit Tavily, Brave, or Ollama Cloud selection still works.
  3. Search command/status text reflects local-first search.
  4. SearXNG behavior remains covered by focused tests.
**Plans**: 3 plans

Plans:
- [x] 02-01: Update provider resolution and search-provider command language.
- [x] 02-02: Verify SearXNG search routing, freshness, domain behavior, and tests.
- [x] 02-03: Close ambient SearXNG test-environment gap.

### Phase 3: Local Search-And-Read
**Goal**: High-context web reading works without Brave LLM Context or other paid hosted context APIs.
**Depends on**: Phase 2
**Requirements**: [READ-01, READ-02, READ-03, READ-04]
**UI hint**: no
**Success Criteria**:
  1. SearXNG-backed `search_and_read` is the local path.
  2. Page extraction is shared with `fetch_page`.
  3. Content budgeting/ranking/caching remains compatible with existing output contracts.
  4. Brave LLM Context is retained only as explicit hosted fallback.
**Plans**: 3 plans

Plans:
- [x] 03-01: Refine SearXNG-backed search-and-read pipeline and provider messaging.
- [x] 03-02: Add focused tests for local context composition and hosted fallback boundaries.
- [x] 03-03: Close private/internal URL guard gap in shared page extraction.

### Phase 4: Neuledge Documentation Context
**Goal**: Library documentation lookups work through local Neuledge Context instead of requiring Context7.
**Depends on**: Phase 1
**Requirements**: [DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05]
**UI hint**: no
**Success Criteria**:
  1. Documentation backend selection supports `neuledge`, `context7`, and `auto`.
  2. Existing tools remain stable for agents.
  3. Neuledge invocation is lazy and local-first.
  4. Context7 is marked hosted/optional.
**Plans**: 3 plans

Plans:
- [x] 04-01-PLAN.md - Define documentation backend adapter contract.
- [x] 04-02-PLAN.md - Implement Neuledge backend integration through the existing docs tool surface.
- [x] 04-03-PLAN.md - Add tests and setup docs for Neuledge/Context7 selection.

### Phase 5: Self-Hosted Page Extraction
**Goal**: Page extraction can run through self-hosted services or direct local extraction without defaulting to hosted Jina.
**Depends on**: Phase 3
**Requirements**: [PAGE-01, PAGE-02, PAGE-03, PAGE-04, PAGE-05]
**UI hint**: no
**Success Criteria**:
  1. Self-hosted Jina Reader base URL is configurable.
  2. Hosted Jina is opt-in.
  3. Direct local extraction remains available.
  4. SSRF/private URL protections remain before provider dispatch.
**Plans**: 3 plans

Plans:
- [x] 05-01: Define page extraction provider selection contract.
- [x] 05-02: Implement self-hosted reader and hosted fallback behavior.
- [x] 05-03: Verify direct/local fallback, SSRF boundaries, and search-and-read sharing.

### Phase 6: Local-First Onboarding And Provider UX
**Goal**: Setup flows explain and configure local/self-hosted options before paid hosted providers.
**Depends on**: Phases 2, 4, 5
**Requirements**: [UX-01, UX-02, UX-03, UX-04, UX-05]
**UI hint**: yes
**Success Criteria**:
  1. CLI onboarding presents local model and local service setup first.
  2. Web onboarding exposes SearXNG, Neuledge, and self-hosted page reader.
  3. Key manager distinguishes base URLs from API keys.
  4. Hosted flows still work when selected.
**Plans**: 4 plans

Plans:
- [x] 06-01: Update CLI onboarding and setup command catalog.
- [x] 06-02: Update web onboarding state and presentation.
- [x] 06-03: Update welcome/key-manager/status surfaces and tests.
- [x] 06-04: Close web local-model onboarding satisfaction gap.

### Phase 7: Local-First Verification And Merge Discipline
**Goal**: Local-first behavior can be verified quickly after upstream merges.
**Depends on**: Phases 2, 3, 4, 5, 6
**Requirements**: [TEST-01, TEST-02, TEST-03, TEST-04, TEST-05]
**UI hint**: no
**Success Criteria**:
  1. Focused tests cover each local-first provider path.
  2. Hosted fallback tests prove opt-in behavior.
  3. Fork-delta inventory maps files and tests to each local-first feature.
  4. Upstream merge verification commands are documented.
**Plans**: 2 plans

Plans:
- [x] 07-01-PLAN.md - Add/organize focused local-first tests.
- [x] 07-02-PLAN.md - Write fork-delta inventory and upstream merge verification checklist.

## Progress

**Execution Order:**
Phase 1 starts the milestone. Phases 2, 4, and 5 can be planned independently after Phase 1. Phase 3 depends on search and page extraction contracts. Phase 6 depends on provider surfaces existing. Phase 7 closes the milestone.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Local-First Fork Baseline | 2/2 | Complete | 2026-05-12 |
| 2. SearXNG-First Search | 3/3 | Complete | 2026-05-13 |
| 3. Local Search-And-Read | 3/3 | Complete   | 2026-05-18 |
| 4. Neuledge Documentation Context | 3/3 | Complete   | 2026-05-18 |
| 5. Self-Hosted Page Extraction | 3/3 | Complete   | 2026-05-18 |
| 6. Local-First Onboarding And Provider UX | 4/4 | Complete   | 2026-05-19 |
| 7. Local-First Verification And Merge Discipline | 2/2 | Complete   | 2026-05-19 |
