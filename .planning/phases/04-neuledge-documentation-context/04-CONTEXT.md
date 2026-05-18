# Phase 04: Neuledge Documentation Context - Context

**Gathered:** 2026-05-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Add Neuledge Context as the preferred local documentation context backend while keeping Context7 available as optional hosted compatibility. The existing `resolve_library` and `get_library_docs` tool surface should remain stable unless planning finds a narrow compatibility reason to extend metadata without breaking callers.

</domain>

<decisions>
## Implementation Decisions

### Backend Selection Pattern
- **D-01:** Follow the Phase 2 SearXNG provider-selection pattern for documentation context: in `auto` mode, a configured local Neuledge backend wins over hosted Context7.
- **D-02:** If Neuledge is explicitly selected but not configured or unavailable, fail with Neuledge setup guidance. Do not silently send documentation queries to hosted Context7.
- **D-03:** If Context7 is explicitly selected and credentialed or otherwise available, keep it working as a hosted compatibility backend.
- **D-04:** If Context7 is explicitly selected but unavailable and Neuledge is configured, fall back to Neuledge with a clear notice that the hosted docs backend is unavailable and the local backend is being used.

### Tool Contract Compatibility
- **D-05:** Preserve the existing agent-facing tools: `resolve_library` and `get_library_docs`.
- **D-06:** Preserve existing input semantics where practical: library lookup first, then docs fetch by library ID with optional focused query/topic and budget.
- **D-07:** Backend-specific differences should be hidden behind a small adapter layer. Any result details added for backend visibility must be additive and must not break existing tool callers or prompt guidance.

### Local-First Messaging
- **D-08:** User-facing status, setup, and error text should describe Neuledge as the local-first documentation backend.
- **D-09:** Context7 should be labeled as hosted/optional where privacy or cost boundaries matter.
- **D-10:** When no documentation backend is configured, guidance should recommend Neuledge/local setup first, then mention Context7 as an explicit hosted fallback.

### Upstream Merge Discipline
- **D-11:** Keep the patch shape close to the Phase 2 search-provider approach: narrow provider resolution, backend adapters, focused tests, and targeted docs updates.
- **D-12:** Preserve lazy invocation. Neuledge integration must not add CLI startup network work or eager heavy imports.
- **D-13:** Update the Context7 row in `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` and the Neuledge docs context row in `docs/fork/UPSTREAM_MERGE_STRATEGY.md` when implementation changes behavior, files, or tests.

### the agent's Discretion
- Exact environment variable names, stored-auth IDs, adapter type names, and test file layout are left to research and planning, bounded by the SearXNG-style selection behavior above.
- Exact Neuledge invocation mechanism is left to research and planning, but it should prefer local/self-hosted operation and remain lazy.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase and requirements
- `.planning/ROADMAP.md` — Phase 4 goal, success criteria, and planned slices.
- `.planning/REQUIREMENTS.md` — `DOCS-01` through `DOCS-05` documentation context requirements.
- `.planning/phases/02-searxng-first-search/02-CONTEXT.md` — Provider-selection precedent to mimic for Neuledge/Context7.
- `.planning/phases/03-local-search-and-read/03-CONTEXT.md` — Hosted fallback boundary precedent for local-first tool behavior.

### Fork policy
- `docs/fork/LOCAL_FIRST_POLICY.md` — Local-first policy for documentation context.
- `docs/fork/CLOUD_DEPENDENCY_INVENTORY.md` — Current Context7 hosted dependency row and update rules.
- `docs/fork/UPSTREAM_MERGE_STRATEGY.md` — Neuledge docs context fork-delta row and merge checklist.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/resources/extensions/context7/index.ts` — Current native documentation extension registering `resolve_library` and `get_library_docs`; likely adapter extraction point.
- `src/resources/extensions/context7/extension-manifest.json` — Bundled extension manifest exposing docs tools and session hook.
- `src/resources/extensions/gsd/commands-config.ts` — Tool credential configuration surface currently listing Context7.
- `src/resources/extensions/gsd/key-manager.ts` — CLI key manager registry currently listing Context7 as a tool provider.
- `src/web/onboarding-service.ts` and `src/wizard.ts` — Existing setup/onboarding surfaces that hydrate optional tool credentials.

### Established Patterns
- Phase 2 established local-first provider precedence where configured SearXNG wins in `auto`, explicit hosted choices remain available, and explicit local choices fail with setup guidance instead of silently falling back to hosted providers.
- Search provider work keeps hosted compatibility while making local setup visible in command/status/error text.
- Existing Context7 extension already caches in-session results and performs network calls only when docs tools execute.

### Integration Points
- Documentation backend selection should sit behind the existing `resolve_library` / `get_library_docs` registration path.
- Stored configuration and environment hydration should follow existing tool-provider patterns while distinguishing local service configuration from hosted API keys.
- Tests should cover `neuledge`, `context7`, and `auto` backend-selection boundaries plus tool-contract stability.

</code_context>

<specifics>
## Specific Ideas

- User explicitly does not want a new discussion round for Phase 4.
- User direction: Neuledge documentation context should mimic what was done in the previous SearXNG phase.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 04-neuledge-documentation-context*
*Context gathered: 2026-05-18*
