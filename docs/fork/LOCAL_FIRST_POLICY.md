# Local-First Fork Policy

**Status:** Active
**Date:** 2026-05-12
**Scope:** GSD2 v0.2 local-first fork baseline
**Owner:** Fork maintainers

## Purpose

Define the policy that keeps this fork local-first, privacy-aware, and portable to upstream GSD 2 while preserving optional hosted compatibility for users who explicitly choose it.

This policy is authoritative for v0.2 planning and implementation. Active `.planning` files should link here instead of duplicating the full policy.

## Context

This fork is being replanned around local and self-hosted operation. The previous generated roadmap did not reflect the user's actual direction and is being replaced by documentation that states the fork identity, the cloud dependency boundary, and the upstream merge discipline.

The codebase already includes hosted, paid, API-key, and external-network surfaces across search, documentation lookup, page extraction, LLM providers, remote questions, GitHub workflows, release automation, update checks, package installation, Docker bootstrap, and web mode. Later phases may change runtime behavior, but this baseline phase is documentation and inventory only.

## Decision

GSD2 is a local-first fork. Local or self-hosted providers are the preferred path when configured. Hosted services are retained only as explicit opt-in fallbacks, compatibility paths, or deferred surfaces documented in the cloud dependency inventory.

Fork-specific behavior should be implemented as narrow, additive patches. Prefer root extension surfaces, adapters, settings, and tests before editing vendored `packages/pi-*` code. Heavy integrations must preserve lazy-loading and invocation-only behavior so CLI startup remains fast.

## Non-Negotiables

- Local/self-hosted providers win when configured unless the user explicitly chooses hosted.
- Hosted providers remain available only as explicit opt-in fallbacks.
- Fork-specific behavior is implemented through small adapters, configuration, and root extension surfaces before vendored package edits.
- Heavy integrations must lazy-load or run only when invoked.
- Voice/transcription changes are excluded from v0.2.
- Documentation must use env var names and placeholders only, never real or realistic tokens.

## Hosted Fallback Policy

| Surface | Local-first direction | Hosted fallback rule | Replacement phase | Notes |
|---------|-----------------------|----------------------|-------------------|-------|
| Web search | Prefer SearXNG when `SEARXNG_BASE_URL` is configured. | Tavily, Brave, and Ollama Cloud remain explicit user choices. | Phase 2 | Provider resolution must not remove explicit hosted selections. |
| Search and read | Compose local search results with page extraction and local budgeting. | Brave LLM Context and Tavily raw content remain opt-in compatibility paths. | Phase 3 | Shared formatting and cache contracts should remain stable. |
| Documentation context | Add Neuledge Context as the preferred local documentation backend. | Context7 remains optional hosted compatibility. | Phase 4 | Existing `resolve_library` and `get_library_docs` surfaces should stay stable unless a migration plan changes them. |
| Page extraction | In auto mode, use self-hosted Jina Reader when `JINA_BASE_URL` is configured; otherwise use direct local extraction. | Hosted Jina and Ollama Cloud fetch remain explicit compatibility paths only. | Phase 5 | Private/internal URL blocking must run before provider dispatch. |
| Onboarding and key management | Present local model and self-hosted service setup first. | Hosted API-key and OAuth flows remain available when selected. | Phase 6 | Base URLs and API keys must be described as different configuration classes. |
| Remote questions | Keep current Slack, Discord, and Telegram behavior documented as hosted. | Hosted channels remain opt-in until local alternatives are planned. | v0.3 candidate | Local inbox, ntfy, Gotify, Matrix, or filesystem workflows are deferred. |
| GitHub and release automation | Keep SaaS release workflows explicit and documented. | GitHub Actions, GHCR, and npm remain release infrastructure until alternatives are planned. | v0.3 candidate | Do not broaden v0.2 implementation scope for release infrastructure. |
| Voice transcription | No v0.2 replacement work. | Existing Groq voice surface is out of scope for this milestone. | Out of scope | Inventory may list it, but implementation must not touch voice in v0.2. |

## Privacy And Security Boundaries

Hosted providers may receive search queries, URLs, page content, documentation queries, source context, issue text, release notes, or authentication metadata depending on the surface. Every hosted dependency must be tracked in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` with privacy risk, cost risk, runtime/startup risk, merge-risk notes, source evidence, and phase ownership.

Documentation and tests must name environment variables and placeholders only. They must not include real or realistic API keys, bearer tokens, OAuth tokens, bot tokens, webhook URLs, or local URLs with embedded secrets.

Provider changes must preserve existing protections at trust boundaries, including private/internal URL blocking before page extraction and remote-channel identifier validation before remote question dispatch.

For page extraction specifically, `JINA_BASE_URL` identifies a trusted local or self-hosted Reader service. The recommended maintained service boundary is the official OSS Jina Reader container running outside this agent container, commonly exposed to GSD as `http://127.0.0.1:3000`. Bind it to loopback or a trusted network only, because the Reader service can fetch arbitrary public URLs reachable from that service. Hosted Jina remains `JINA_API_KEY` scoped and explicit; Ollama Cloud web fetch remains explicit; tests mock these providers instead of requiring a live Reader service.

## Phase 6 Setup And Status Policy

Phase 6 setup surfaces use this order: local model, SearXNG local, Neuledge local, Jina self-hosted, then Cloud providers. Local services are encouraged but non-blocking; users can continue and configure them later.

`SEARXNG_BASE_URL` and `JINA_BASE_URL` are Base URL service configuration values. `NEULEDGE_CONTEXT_BIN` is a CLI path service configuration value. These values are not API keys, and dashboards, prompts, welcome output, and doctor/status reports must not mask or describe them as hosted provider keys. URL displays must redact any embedded userinfo before rendering.

Cloud providers send requests to third-party services. Hosted providers remain available as explicit cloud provider or explicit cloud fallback flows when selected or configured, including Tavily, Brave, Context7, hosted Jina, Ollama Cloud, and hosted LLM/OAuth providers.

Welcome and provider status output should show compact local readiness first: SearXNG local, Neuledge local, and Jina self-hosted. Cloud badges or status rows appear only when cloud providers are explicitly configured or listed as optional cloud provider/fallback choices.

## Upstream Portability Rules

- Prefer changes under root extension surfaces such as `src/resources/extensions/*` before editing vendored package internals.
- Keep provider-selection behavior isolated behind small adapters and configuration reads.
- Preserve existing public tool contracts unless a plan explicitly scopes a migration.
- Add focused tests for every local-first behavior change in the phase that changes runtime code.
- Document every fork delta in the upstream merge strategy before depending on it.
- Ignore unrelated semantic worktree changes during every phase and stage only phase-owned paths.

## Validation

For this policy document:

1. Verify required headings and non-negotiable statements with the plan-level `rg` checks.
2. Verify related fork documentation links are present.
3. Run the negative token-pattern check against this Markdown file before committing.

For future implementation phases:

1. Check the inventory row for the surface being changed.
2. Confirm local/self-hosted configuration wins only when configured.
3. Confirm hosted behavior remains explicit and documented.
4. Confirm heavy providers are lazy-loaded or invoked only when needed.
5. Confirm focused tests protect the fork delta.

## Authoritative References

- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - hosted, paid, API-key, and external-network dependency classification.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - upstream portability checklist and fork-delta preservation rules.
- `docs/fork/archive/invalid-generated-roadmap-2026-05-12/README.md` - archive audit for the invalid generated roadmap.
- `.planning/PROJECT.md` - active planning summary for the local-first fork.
- `.planning/REQUIREMENTS.md` - requirement traceability for local-first fork work.
- `.planning/ROADMAP.md` - phase ordering and milestone success criteria.
