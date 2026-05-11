# Requirements: GSD 2 Fork Maintenance

**Defined:** 2026-05-11
**Core Value:** The fork must stay safely portable to upstream GSD 2 while retaining the local capabilities that matter.

## v1 Requirements

Requirements for the current fork-maintenance baseline. Each maps to roadmap phases.

### Planning Context

- [ ] **PLAN-01**: Project context documents the current brownfield architecture and active maintenance scope.
- [ ] **PLAN-02**: Workflow configuration declares mode, granularity, parallelization, git tracking, and model profile.
- [ ] **PLAN-03**: Roadmap and state files map all v1 requirements to executable phases.
- [ ] **PLAN-04**: Project instruction file gives future agents current project context and GSD workflow guidance.

### Upstream Hygiene

- [ ] **SYNC-01**: Maintainer can identify which local changes are intended fork modifications versus unrelated dirty worktree changes.
- [ ] **SYNC-02**: Maintainer can port intended fork modifications onto current upstream without carrying unrelated local files.
- [ ] **SYNC-03**: Maintainer can verify the upstream-port branch with focused build, typecheck, and test commands.

### Search Provider Preservation

- [ ] **SRCH-01**: User can select `searxng` through the search provider command and see whether its base URL is configured.
- [ ] **SRCH-02**: `search-the-web` can route SearXNG queries through `/search?format=json` with supported freshness mapping.
- [ ] **SRCH-03**: `search_and_read` can use SearXNG search results as source candidates for page extraction and context formatting.
- [ ] **SRCH-04**: SearXNG result normalization handles title, URL, content, score, and common published-date fields.

### Verification

- [ ] **TEST-01**: Focused tests cover provider preference resolution and command behavior for SearXNG.
- [ ] **TEST-02**: Focused tests cover SearXNG URL construction, freshness mapping, summary extraction, and result normalization.
- [ ] **TEST-03**: Focused tests cover `search_and_read` behavior with SearXNG-backed results.
- [ ] **TEST-04**: The relevant build/typecheck/test commands are documented for future upstream ports.

## v2 Requirements

Deferred to future milestones. Tracked but not in the current roadmap.

### Provider Expansion

- **PROV-01**: Add additional self-hosted or metasearch providers beyond SearXNG.
- **PROV-02**: Add provider health checks surfaced in the UI.
- **PROV-03**: Add provider-specific diagnostics to web mode settings.

### Automation

- **AUTO-01**: Automate upstream rebase/port verification with a dedicated workflow command.
- **AUTO-02**: Generate a fork-diff report that excludes known generated or planning files.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Full Pi package rewrite | Too broad for fork maintenance and risky while the tree is dirty. |
| New web UI redesign | Unrelated to preserving upstream-portable search provider work. |
| `.gsd/` runtime format migration | High data-loss risk and not needed for the current baseline. |
| Additional search providers | SearXNG preservation is the active provider scope. |
| Committing unrelated dirty worktree changes | Would obscure the planning baseline and upstream-port intent. |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PLAN-01 | TBD | Pending |
| PLAN-02 | TBD | Pending |
| PLAN-03 | TBD | Pending |
| PLAN-04 | TBD | Pending |
| SYNC-01 | TBD | Pending |
| SYNC-02 | TBD | Pending |
| SYNC-03 | TBD | Pending |
| SRCH-01 | TBD | Pending |
| SRCH-02 | TBD | Pending |
| SRCH-03 | TBD | Pending |
| SRCH-04 | TBD | Pending |
| TEST-01 | TBD | Pending |
| TEST-02 | TBD | Pending |
| TEST-03 | TBD | Pending |
| TEST-04 | TBD | Pending |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 0
- Unmapped: 15

---
*Requirements defined: 2026-05-11*
*Last updated: 2026-05-11 after initialization*
