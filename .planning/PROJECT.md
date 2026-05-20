# GSD2 Local-First Fork

## What This Is

This project is the working plan for redefining this GSD 2 fork as a local-first coding-agent CLI while keeping it maintainable against upstream. The fork should preserve upstream compatibility where practical, but its product direction is now broader than a single SearXNG patch: local/self-hosted providers should be first-class, cloud APIs should be optional, and paid service assumptions should be visible and replaceable.

The codebase remains a standalone TypeScript CLI built on vendored Pi packages, bundled workflow extensions, a Next.js web mode, Rust native helpers, and editor integrations.

## Core Value

GSD2 must be usable with local or self-hosted infrastructure by default, while keeping fork-specific changes small enough to rebase onto upstream safely.

## Requirements

### Validated

- ✓ GSD runs as a Node.js CLI through `src/loader.ts` and `src/cli.ts` — existing
- ✓ The Pi agent runtime, model providers, TUI, and SDK packages are vendored under `packages/*` — existing
- ✓ The core GSD workflow engine is bundled as `src/resources/extensions/gsd` — existing
- ✓ Web mode is implemented through `src/web/*` services and the Next.js app in `web/` — existing
- ✓ Native performance helpers are implemented in Rust under `native/crates/*` with TypeScript wrappers in `packages/native` — existing
- ✓ Bundled search tooling has a SearXNG provider path in this fork — existing local change
- ✓ A brownfield codebase map exists under `.planning/codebase/` — existing
- ✓ Prior generated roadmap is invalidated and archived outside active planning — validated in Phase 1: Local-First Fork Baseline
- ✓ Local-first fork policy and authoritative fork docs exist — validated in Phase 1: Local-First Fork Baseline
- ✓ Paid/API-key/cloud dependency inventory exists with replacement classifications — validated in Phase 1: Local-First Fork Baseline
- ✓ SearXNG is the preferred self-hosted web search path when configured, with hosted provider compatibility preserved — validated in Phase 2: SearXNG-First Search
- ✓ Local search-and-read uses the local/self-hosted search path with hosted compatibility boundaries preserved — validated in Phase 3: Local Search and Read
- ✓ Neuledge Context is the preferred local documentation backend, with Context7 preserved as optional hosted compatibility — validated in Phase 4: Neuledge Documentation Context
- ✓ Self-hosted Jina Reader/page extraction is supported through `JINA_BASE_URL`, with direct local fallback and hosted Jina/Ollama Cloud kept explicit — validated in Phase 5: Self-Hosted Page Extraction
- ✓ Onboarding, key management, welcome/status, and web setup surfaces present local/self-hosted setup first while preserving hosted provider compatibility — validated in Phase 6: Local-First Onboarding And Provider UX
- ✓ Focused local-first verification and upstream merge discipline are documented with exact deterministic checks and fork-delta ownership — validated in Phase 7: Local-First Verification And Merge Discipline

### Active

- [ ] Replace Brave LLM Context dependence with a local composition path: search provider -> page extraction -> local ranking/budgeting.
- [ ] Keep future fork features behind narrow adapters, settings, and tests so upstream merges remain manageable.

### Out of Scope

- Voice/transcription changes — explicitly excluded for this milestone.
- Full rewrite of vendored Pi packages — too broad and harmful to upstream mergeability.
- Replacing every SaaS integration immediately — classify first, then replace in priority order.
- Large web UI redesign — only local-first onboarding/settings surfaces are in scope.
- Committing unrelated semantic worktree changes into planning or sync commits — status must be checked and only owned paths should be staged.

## Current Milestone: v0.2 Local-First Fork Definition

**Goal:** Redefine GSD2 as a local-first fork and plan the first implementation waves for self-hosted search, documentation, page extraction, and onboarding.

## Current State

Phase 7 complete — local-first behavior is protected by a focused deterministic verification command, TEST-01 through TEST-05 requirement mapping, and an authoritative upstream merge checklist in `docs/fork/UPSTREAM_MERGE_STRATEGY.md`. CLI onboarding, web onboarding, key management, provider doctor/status, welcome badges, and fork docs put local/self-hosted setup first while hosted provider flows stay compatible. The v0.2 local-first fork definition milestone is ready for milestone-level review.

## Authoritative Fork Docs

Dedicated fork documentation is authoritative for policy, dependency classification, merge discipline, and the invalid generated-roadmap archive:
- [Local-first fork policy](../docs/fork/LOCAL_FIRST_POLICY.md)
- [Cloud dependency inventory](../docs/fork/CLOUD_DEPENDENCY_INVENTORY.md)
- [Fork maintenance framework](../docs/fork/FORK_MAINTENANCE.md)
- [Upstream merge strategy](../docs/fork/UPSTREAM_MERGE_STRATEGY.md)
- [Invalid generated-roadmap archive](../docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md)

**Target features:**
- Local-first provider policy and fork-delta tracking.
- SearXNG-first search behavior and local `search_and_read` path.
- Neuledge Context support replacing Context7 as the preferred docs backend.
- Self-hosted Jina Reader/page extraction support.
- Onboarding/key-manager/welcome surfaces that guide users toward local/self-hosted setup.
- Paid/cloud dependency audit with replacement roadmap.

## Context

The user clarified that the previous generated phases are not valid because they were created without input. The actual goal is a GSD2 local-first fork, not just maintaining a small upstream patch. Upstream supports local model setup through configuration, but current UX and bundled integrations still assume hosted providers in multiple places.

Known local-first targets:
- Search: SearXNG should be first-class and preferably default when configured.
- Documentation context: Neuledge Context should be supported instead of requiring Context7.
- Page extraction: self-hosted Jina Reader should be supported; hosted Jina can remain optional.
- Search-and-read: Brave LLM Context should have a free/local replacement path using SearXNG plus local/self-hosted extraction.
- Onboarding: local model, SearXNG, Neuledge Context, and self-hosted reader setup should be surfaced before paid API-key flows.

Known paid/cloud surfaces to audit include Tavily, Brave Search, Brave LLM Context, Context7, hosted Jina, Ollama Cloud web search/fetch, Google/Gemini search, paid LLM provider onboarding, Slack/Discord/Telegram remote questions, GitHub SaaS workflows, and npm update checks. Voice/Groq transcription is intentionally out of scope for now.

## Constraints

- **Brownfield safety**: Existing semantic local changes must not be reverted or mixed into planning or sync commits. Verify `git status` first; do not assume the checkout is dirty by default.
- **Upstream compatibility**: Prefer additive adapters, env/config switches, and narrow extension points over broad rewrites.
- **Local-first defaults**: If a local/self-hosted provider is configured, it should win over paid hosted equivalents unless the user explicitly chooses hosted.
- **Runtime compatibility**: Node.js 22+ and npm remain the expected baseline.
- **Startup performance**: Heavy integrations such as browser rendering, Neuledge MCP, or Jina self-host calls must lazy-load or run only when invoked.
- **Platform support**: Windows, macOS, and Linux behavior must remain covered for paths, child processes, shells, and native modules.
- **Security**: Provider work must avoid leaking API keys, tokens, local URLs with secrets, or private documents into logs, tests, docs, or commits.
- **Privacy**: Hosted fallbacks must be visibly opt-in when they send URLs, page content, docs queries, or source context to third parties.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Invalidate the previous roadmap | It was generated before the user clarified the fork direction. | ✓ Replaced by v0.2 planning |
| Make local-first the fork identity | The fork exists to reduce dependence on paid APIs and hosted services. | ✓ Policy established in Phase 1; implementation pending |
| Keep hosted providers as optional fallbacks | Some users may still want Brave, Tavily, Context7, hosted Jina, or hosted LLMs. | ✓ Search providers verified in Phase 2; Context7 compatibility verified in Phase 4; hosted Jina/Ollama page extraction verified in Phase 5; other providers pending |
| Prefer configured SearXNG in search auto mode | A configured self-hosted search service should win over hosted search defaults. | ✓ Validated in Phase 2 |
| Prefer configured Neuledge Context in docs auto mode | A configured local documentation context should win over hosted docs lookup. | ✓ Validated in Phase 4 |
| Prefer configured self-hosted Jina Reader in page extraction auto mode | A configured local/self-hosted page reader should win over hosted page extraction. | ✓ Validated in Phase 5 |
| Put local setup first in onboarding and provider UX | First-run, web onboarding, key-manager, welcome, and doctor surfaces should guide users toward local/self-hosted setup before hosted providers. | ✓ Validated in Phase 6 |
| Keep local-first verification focused and deterministic | Upstream merge checks should prove fork-critical behavior without live hosted credentials or broad default suites. | ✓ Focused command and merge checklist validated in Phase 7 |
| Keep voice out of scope | User explicitly said not to touch voice now. | ✓ Boundary set |
| Favor small adapters over rewrites | This keeps upstream merges and review manageable. | ✓ Merge discipline documented in Phase 1 and updated in Phase 7; search/docs/page/onboarding adapters validated through Phase 6 |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition**:
1. Requirements invalidated? Move to Out of Scope with reason.
2. Requirements validated? Move to Validated with phase reference.
3. New requirements emerged? Add to Active.
4. Decisions to log? Add to Key Decisions.
5. "What This Is" still accurate? Update if drifted.

**After each milestone**:
1. Full review of all sections.
2. Core Value check: still local-first and upstream-mergeable?
3. Audit Out of Scope: reasons still valid?
4. Update Context with current implementation state.

---
*Last updated: 2026-05-19 after Phase 7 completion*
