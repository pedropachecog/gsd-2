# Requirements: GSD2 Local-First Fork

**Defined:** 2026-05-12
**Core Value:** GSD2 must be usable with local or self-hosted infrastructure by default, while keeping fork-specific changes small enough to rebase onto upstream safely.

## v0.2 Requirements

### Fork Direction

- [ ] **FORK-01**: Planning artifacts state that the prior generated roadmap is invalid and replaced by the local-first fork plan.
- [ ] **FORK-02**: Fork-specific changes are organized as small adapters/configured behavior rather than broad rewrites.
- [ ] **FORK-03**: A fork-delta inventory identifies local-first changes that must be preserved during upstream merges.
- [ ] **FORK-04**: Hosted services are classified as optional fallback, replace-now, replace-later, or out of scope.

### Local Search

- [x] **SRCH-01**: SearXNG is documented and tested as the preferred self-hosted search provider when `SEARXNG_BASE_URL` is configured.
- [x] **SRCH-02**: Search provider auto-selection follows local-first policy without preventing explicit Tavily, Brave, or Ollama Cloud selection.
- [x] **SRCH-03**: `search-the-web` routes SearXNG queries through the JSON endpoint with supported freshness and domain behavior.
- [x] **SRCH-04**: Search provider UI/commands describe SearXNG as the local-first option, not an afterthought.

### Local Search-And-Read

- [ ] **READ-01**: `search_and_read` can use SearXNG results plus page extraction without requiring Brave LLM Context.
- [ ] **READ-02**: Brave LLM Context remains an explicit hosted fallback instead of the only high-context path.
- [ ] **READ-03**: Local search-and-read results are budgeted, ranked, formatted, and cached through the existing tool contract.
- [ ] **READ-04**: Error messages recommend local setup paths before paid hosted API keys where applicable.

### Documentation Context

- [ ] **DOCS-01**: Neuledge Context is supported as the preferred local documentation context backend.
- [ ] **DOCS-02**: Context7 remains available as an optional hosted compatibility backend.
- [ ] **DOCS-03**: The existing `resolve_library` and `get_library_docs` tool surface remains stable unless a planned migration explicitly changes it.
- [ ] **DOCS-04**: Documentation backend selection is configurable through environment, preferences, or auth storage without hardcoding Context7.
- [ ] **DOCS-05**: Neuledge integration is lazy-loaded or invoked only when documentation tools are used.

### Page Extraction

- [x] **PAGE-01**: Self-hosted Jina Reader is supported through a configurable base URL.
- [x] **PAGE-02**: Hosted Jina Reader is opt-in and clearly identified as hosted.
- [x] **PAGE-03**: Direct/local extraction remains available when no reader service is configured.
- [x] **PAGE-04**: Page extraction provider selection is shared by `fetch_page` and `search_and_read`.
- [x] **PAGE-05**: Private/internal URL blocking remains enforced before extraction providers are called.

### Local-First UX

- [x] **UX-01**: CLI onboarding presents local/self-hosted setup paths before paid API-key paths.
- [x] **UX-02**: Web onboarding exposes local model, SearXNG, Neuledge Context, and self-hosted page reader configuration.
- [x] **UX-03**: Key manager and setup commands distinguish API keys from local service base URLs.
- [x] **UX-04**: Welcome/status surfaces show configured local services without implying paid APIs are required.
- [x] **UX-05**: Existing hosted provider flows continue to work when explicitly configured.

### Verification

- [x] **TEST-01**: Focused tests cover local-first provider resolution and explicit hosted-provider overrides.
- [x] **TEST-02**: Focused tests cover SearXNG search and SearXNG-backed search-and-read behavior.
- [x] **TEST-03**: Focused tests cover Neuledge/Context7 backend selection boundaries.
- [x] **TEST-04**: Focused tests cover self-hosted Jina/hosted Jina/direct page extraction selection.
- [x] **TEST-05**: Onboarding/key-manager tests cover local service base URLs and hosted fallbacks.

## v0.3 Requirements

Deferred until the first local-first wave is implemented and verified.

### Additional Replacements

- **ALT-01**: Add optional local/self-hosted alternatives for Slack/Discord/Telegram remote questions, such as ntfy, Gotify, Matrix, local web inbox, or filesystem inbox.
- **ALT-02**: Add local/generic git workflows for users not on GitHub SaaS, such as Forgejo, Gitea, or file-backed issue tracking.
- **ALT-03**: Make update checks opt-in/configurable and document offline/local registry behavior.
- **ALT-04**: Evaluate whether Google/Gemini search extension should be disabled by default in local-first mode.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Voice/transcription replacement | User explicitly said not to touch voice now. |
| Full agent runtime rewrite | Too broad and would make upstream merges harder. |
| Immediate replacement of every hosted integration | The first milestone must classify and replace the highest-impact dependencies first. |
| Large web UI redesign | Current need is local-first setup and status, not a visual rebuild. |
| Removing hosted providers entirely | Hosted providers remain useful as explicit opt-in fallbacks. |

## Phase 1 authoritative docs

Phase 1 maps fork-direction requirements to dedicated docs instead of duplicating their full content: `FORK-01` is covered by the invalid generated-roadmap archive at [../docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md](../docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md), `FORK-02` and `FORK-03` are covered by the upstream merge strategy at [../docs/fork/UPSTREAM_MERGE_STRATEGY.md](../docs/fork/UPSTREAM_MERGE_STRATEGY.md), and `FORK-04` is covered by the cloud dependency inventory at [../docs/fork/CLOUD_DEPENDENCY_INVENTORY.md](../docs/fork/CLOUD_DEPENDENCY_INVENTORY.md).

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FORK-01 | Phase 1 | Pending |
| FORK-02 | Phase 1 | Pending |
| FORK-03 | Phase 1 | Pending |
| FORK-04 | Phase 1 | Pending |
| SRCH-01 | Phase 2 | Complete |
| SRCH-02 | Phase 2 | Complete |
| SRCH-03 | Phase 2 | Complete |
| SRCH-04 | Phase 2 | Complete |
| READ-01 | Phase 3 | Pending |
| READ-02 | Phase 3 | Pending |
| READ-03 | Phase 3 | Pending |
| READ-04 | Phase 3 | Pending |
| DOCS-01 | Phase 4 | Pending |
| DOCS-02 | Phase 4 | Pending |
| DOCS-03 | Phase 4 | Pending |
| DOCS-04 | Phase 4 | Pending |
| DOCS-05 | Phase 4 | Pending |
| PAGE-01 | Phase 5 | Complete |
| PAGE-02 | Phase 5 | Complete |
| PAGE-03 | Phase 5 | Complete |
| PAGE-04 | Phase 5 | Complete |
| PAGE-05 | Phase 5 | Complete |
| UX-01 | Phase 6 | Complete |
| UX-02 | Phase 6 | Complete |
| UX-03 | Phase 6 | Complete |
| UX-04 | Phase 6 | Complete |
| UX-05 | Phase 6 | Complete |
| TEST-01 | Phase 7 | Complete |
| TEST-02 | Phase 7 | Complete |
| TEST-03 | Phase 7 | Complete |
| TEST-04 | Phase 7 | Complete |
| TEST-05 | Phase 7 | Complete |

**Coverage:**
- v0.2 requirements: 32 total
- Mapped to phases: 32
- Unmapped: 0

---
*Requirements defined: 2026-05-12*
*Last updated: 2026-05-12 after local-first replanning*
