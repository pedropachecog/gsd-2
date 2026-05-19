# Phase 06: Local-First Onboarding And Provider UX - Context

**Gathered:** 2026-05-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 06 reworks setup, onboarding, key-manager, welcome, and status surfaces so local/self-hosted options are explained and configurable before paid cloud providers. The phase owns CLI onboarding/setup language, web onboarding state and presentation, key-manager grouping and labels, welcome/status surfaces, and focused tests for `UX-01` through `UX-05`.

The phase does not change provider-selection policy itself. SearXNG, Neuledge, self-hosted Jina, direct extraction, and cloud fallback behavior were decided and implemented in earlier phases; Phase 06 makes those paths visible and understandable in user-facing setup surfaces.

</domain>

<decisions>
## Implementation Decisions

### Local-First Setup Ordering
- **D-01:** CLI onboarding/setup should present the local/self-hosted stack first: local model setup, SearXNG, Neuledge Context, and self-hosted Jina before cloud providers.
- **D-02:** Web onboarding should actively allow users to configure local service values during onboarding, including base URLs and local CLI paths. It should not only show passive readiness.
- **D-03:** Missing local services should not block onboarding. They are encouraged and visible, but users can continue without configuring them.
- **D-04:** Onboarding should include practical inline examples for local setup values, such as `SEARXNG_BASE_URL=http://localhost:8080`, rather than relying only on external docs.

### Credential And Service Configuration Model
- **D-05:** User-facing setup surfaces should separate **Local services** from **Cloud providers**. Base URLs and CLI paths should not be visually treated as API keys.
- **D-06:** To keep the patch small and portable, planning should prefer reusing existing auth storage for local service values, with non-secret value labels and safe display masking, unless research finds a concrete blocker.
- **D-07:** SearXNG, Neuledge, and self-hosted Jina inputs should be described as service configuration: `Base URL` or `CLI path`, never `API key`.
- **D-08:** Local service validation should be lightweight when possible: URL shape checks or path existence checks are acceptable, but onboarding should not require live network/service calls to continue.

### Status And Welcome Language
- **D-09:** The CLI welcome screen should show compact local readiness badges, such as `SearXNG local`, `Neuledge local`, and `Jina self-hosted`, while showing cloud-provider badges only when those are explicitly configured.
- **D-10:** Status surfaces should continue showing local-first setup hints until local services are configured. Keep the hints concise enough that startup/status surfaces do not become full reports.
- **D-11:** Web onboarding/status should emphasize configured local services and explicit cloud fallbacks, so users can quickly see the privacy/cost boundary.
- **D-12:** Source/status labels should use plain terms: `local/self-hosted`, `direct local`, `cloud provider`, and `explicit cloud fallback`.

### Cloud Provider Presentation
- **D-13:** Use **Cloud providers** as the grouping label from now on. Do not use `Hosted optional`; it is ambiguous because it can read as if the same service can optionally be hosted or self-hosted.
- **D-14:** Cloud providers should appear after local/self-hosted services in onboarding and setup lists.
- **D-15:** Use brief cloud boundary copy: `Cloud providers send requests to third-party services.` Do not add extra wording like `Local services stay on infrastructure you configure` unless a later UI-specific plan needs it.
- **D-16:** If both local and cloud options are configured, status should show the effective local default plus cloud availability as an explicit fallback.
- **D-17:** Cloud setup should remain easy from onboarding, but it should come after local setup and use clear cloud-provider labeling.

### the agent's Discretion
- Exact component layout, icon choices, badge styling, and short-form copy can be decided during planning and implementation, bounded by the decisions above and existing UI patterns.
- Exact internal helper names and catalog file splits can be decided during planning, but the user-facing grouping must distinguish Local services from Cloud providers.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Active Planning Source
- `.planning/ROADMAP.md` - Phase 06 goal, success criteria, planned slices, and dependencies on Phases 2, 4, and 5.
- `.planning/PROJECT.md` - Local-first fork identity, onboarding targets, constraints, and current milestone context.
- `.planning/REQUIREMENTS.md` - `UX-01` through `UX-05`, plus related verification requirements.
- `.planning/STATE.md` - Current phase position, dirty-worktree concerns, and explicit path-staging discipline.

### Prior Phase Decisions
- `.planning/phases/02-searxng-first-search/02-CONTEXT.md` - SearXNG precedence, search setup guidance, and Phase 6 deferral for broad onboarding/key-manager work.
- `.planning/phases/03-local-search-and-read/03-CONTEXT.md` - Local-first `search_and_read` setup/error guidance and cloud fallback boundaries.
- `.planning/phases/04-neuledge-documentation-context/04-CONTEXT.md` - Neuledge/Context7 backend selection pattern, local-first messaging, and tool/key-manager surfaces.
- `.planning/phases/05-self-hosted-page-extraction/05-CONTEXT.md` - Self-hosted Jina/direct extraction decisions, `JINA_BASE_URL` vs `JINA_API_KEY`, source visibility, and Phase 6 onboarding deferral.

### Authoritative Fork Docs
- `docs/fork/LOCAL_FIRST_POLICY.md` - Local-first provider policy and privacy boundaries.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` - Cloud dependency classifications that should inform cloud-provider labels and setup grouping.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` - Fork-delta discipline and expected documentation/test updates.

### Codebase Maps
- `.planning/codebase/INTEGRATIONS.md` - Existing onboarding, web, search, documentation, and provider integration surfaces.
- `.planning/codebase/STRUCTURE.md` - Source/test layout for CLI, web, bundled extensions, and tests.
- `.planning/codebase/TESTING.md` - Practical test selection for web onboarding and user-facing CLI/status changes.
- `.planning/codebase/CONCERNS.md` - Dirty worktree, startup, provider/network, and documentation drift risks.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/wizard.ts` - Hydrates stored provider values into environment variables at startup. It already includes `SEARXNG_BASE_URL`, `JINA_API_KEY`, and other provider keys, but should be checked for `JINA_BASE_URL` and Neuledge local service handling.
- `src/welcome-screen.ts` - CLI welcome/status surface that currently shows compact tool badges for cloud/API-key style providers.
- `src/web/onboarding-service.ts` - Web onboarding catalog and state model. It currently has required LLM providers and optional sections for web search, tool API keys, and remote questions.
- `web/components/gsd/onboarding/*` - Web onboarding presentation components, including provider selection and optional integration steps.
- `src/resources/extensions/gsd/key-manager.ts` - CLI key manager provider registry, status display, value labels, and URL masking helpers. It already has local-service-oriented entries such as SearXNG, Neuledge, and self-hosted Jina.
- `src/resources/extensions/gsd/commands-config.ts` - Tool configuration command catalog with labels, hints, and input labels for API keys, base URLs, and CLI paths.

### Established Patterns
- Prior phases prefer small adapters, narrow catalogs, and additive metadata over broad rewrites.
- Existing credential/status code can represent non-secret values with `valueLabel` such as `Base URL` and safe display masking.
- Web onboarding already distinguishes required blocking provider setup from optional integration sections.
- UI and CLI messaging should preserve hosted/cloud compatibility while making local setup the first path.
- Tests should stay focused and credential-safe; do not commit real API keys, tokens, local secrets, or secret-like values.

### Integration Points
- CLI setup/catalog changes should coordinate `src/wizard.ts`, `src/resources/extensions/gsd/commands-config.ts`, and `src/resources/extensions/gsd/key-manager.ts`.
- Welcome/status changes should coordinate `src/welcome-screen.ts` and relevant tests such as `src/tests/welcome-screen.test.ts`.
- Web onboarding changes should coordinate `src/web/onboarding-service.ts`, `web/components/gsd/onboarding/*`, `web/lib/gsd-workspace-store.tsx`, `web/app/api/onboarding/route.ts`, and tests such as `src/tests/web-onboarding-contract.test.ts`, `src/tests/web-onboarding-presentation.test.ts`, and `src/tests/integration/web-mode-onboarding.test.ts`.
- Fork docs should be updated when Phase 06 changes user-facing setup behavior, source-file ownership, or test coverage.

</code_context>

<specifics>
## Specific Ideas

- The user explicitly corrected the label `Hosted optional`; use `Cloud providers` instead.
- The exact cloud boundary sentence requested is: `Cloud providers send requests to third-party services.`
- Do not add the phrase `Local services stay on infrastructure you configure` to that boundary copy; the user said it is unnecessary.
- Missing local services should not block onboarding, but local-first setup hints should continue to appear until configured.

</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within Phase 06 scope.

</deferred>

---

*Phase: 06-local-first-onboarding-and-provider-ux*
*Context gathered: 2026-05-19*
