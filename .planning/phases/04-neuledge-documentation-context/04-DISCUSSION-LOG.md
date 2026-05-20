# Phase 04: Neuledge Documentation Context - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions captured in CONTEXT.md — this log preserves the conversation.

**Date:** 2026-05-18T15:40:12Z
**Phase:** 04-neuledge-documentation-context
**Mode:** discuss
**Areas presented:** Backend selection contract, tool contract compatibility, configuration and setup surface, hosted fallback privacy boundary

## Prompt Presented

The workflow routed from `$gsd-next` to Phase 4 discussion because Phase 3 was complete and Phase 4 had no context or plans.

Presented Phase 4 boundary:

- Add Neuledge Context as the preferred local documentation backend.
- Keep `resolve_library` and `get_library_docs` stable.
- Keep Context7 as optional hosted compatibility.
- Preserve lazy loading and local-first behavior.

## User Direction

The user declined further discussion and gave a direct implementation preference:

> i don't want to discuss it, it should mimic what we did in a previous phase with searxng.

## Decisions Captured

### Backend Selection Pattern
| Decision | Source |
|----------|--------|
| Follow the Phase 2 SearXNG provider-selection pattern for Neuledge/Context7. | User direction |
| In `auto`, configured local Neuledge wins over hosted Context7. | Phase 2 precedent adapted to Phase 4 |
| Explicit Neuledge should fail with setup guidance if unavailable instead of silently using hosted Context7. | Phase 2 explicit SearXNG precedent |
| Explicit Context7 remains available as hosted compatibility. | Roadmap and requirements |
| Explicit Context7 may fall back to configured Neuledge with a clear notice when Context7 is unavailable. | Phase 2 explicit hosted fallback precedent |

### Tool Contract Compatibility
| Decision | Source |
|----------|--------|
| Preserve `resolve_library` and `get_library_docs`. | `DOCS-03`, roadmap success criteria |
| Hide backend-specific differences behind a small adapter. | Phase 1 fork-delta rules and Phase 2 pattern |
| Add backend visibility only in a compatible, additive way. | Upstream compatibility constraint |

### Local-First Messaging
| Decision | Source |
|----------|--------|
| Error/setup guidance should recommend Neuledge first. | SearXNG local-first messaging precedent |
| Context7 should be labeled hosted/optional where privacy or cost matters. | Fork policy and dependency inventory |

## Deferred Ideas

None.
