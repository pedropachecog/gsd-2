# Phase 06: Local-First Onboarding And Provider UX - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-05-19
**Phase:** 06-local-first-onboarding-and-provider-ux
**Areas discussed:** Local-first setup ordering, Credential vs service configuration model, Status and welcome language, Cloud provider presentation

---

## Local-First Setup Ordering

| Option | Description | Selected |
|--------|-------------|----------|
| Local/self-hosted stack first | Local model, SearXNG, Neuledge, self-hosted Jina, then cloud providers. | yes |
| Model provider first, local tools next | Keep LLM setup first, then local/self-hosted services. | |
| Current provider list with better labels | Minimal reorder, mostly wording changes. | |

**User's choice:** 1a.
**Notes:** CLI onboarding/setup should put local/self-hosted setup first.

| Option | Description | Selected |
|--------|-------------|----------|
| Configurable in onboarding | Users can enter base URLs/CLI paths during setup. | yes |
| Readiness only | Show local services and send users to settings later. | |
| Hybrid | Configure SearXNG now, leave Neuledge/Jina for settings. | |

**User's choice:** 2a.
**Notes:** Web onboarding should allow direct configuration of local services.

| Option | Description | Selected |
|--------|-------------|----------|
| Never block | Local services are encouraged but optional. | yes |
| Soft block until dismissed | User must explicitly skip local setup. | |
| Block in local-first mode only | Depends on chosen user mode/profile. | |

**User's choice:** 3a.
**Notes:** Missing local services should not block onboarding.

| Option | Description | Selected |
|--------|-------------|----------|
| Inline practical examples | Show env var/base URL examples like `SEARXNG_BASE_URL=http://localhost:8080`. | yes |
| Short labels only | Keep UI compact, rely on docs/settings. | |
| Link/documentation focused | Show minimal UI plus links to setup docs. | |

**User's choice:** 4a.
**Notes:** Setup should include practical examples inline.

---

## Credential Vs Service Configuration Model

| Option | Description | Selected |
|--------|-------------|----------|
| Separate Local services from Hosted API keys | Makes base URLs/CLI paths visibly different from secrets. | yes |
| One provider catalog with clearer value labels | Use labels like Base URL and CLI path. | |
| One Integrations catalog grouped by local, hosted, and remote | Single catalog with grouping. | |

**User's choice:** all recommended.
**Notes:** User accepted all recommended choices in this area.

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse auth storage with non-secret value labels and safe display masking | Smallest portable patch, matches current key-manager direction. | yes |
| Move local service config into preferences/config files | Separate local service config from auth storage. | |
| Split base URLs in config/preferences and API keys in auth storage | More semantically strict, larger patch. | |

**User's choice:** all recommended.

| Option | Description | Selected |
|--------|-------------|----------|
| Service configuration | Base URL / CLI path, never API key. | yes |
| Tool credentials with type labels | Shared credential model with labels. | |
| Integration settings with helper text | Broader wording. | |

**User's choice:** all recommended.

| Option | Description | Selected |
|--------|-------------|----------|
| Lightweight validation when possible | URL shape/path existence only; no required live service calls. | yes |
| Live validation | Call SearXNG/Neuledge/Jina during setup. | |
| No validation | Save values and let tools report failures later. | |

**User's choice:** all recommended.

---

## Status And Welcome Language

| Option | Description | Selected |
|--------|-------------|----------|
| Compact local readiness badges | Show `SearXNG local`, `Neuledge local`, `Jina self-hosted`; cloud badges only when explicitly configured. | yes |
| Detailed readiness summary | Show configured/missing local services. | |
| Only model/provider | No tool/service badges. | |

**User's choice:** 1a.

| Option | Description | Selected |
|--------|-------------|----------|
| Show guidance only in setup/status/error contexts | Avoid noisy reminders. | |
| Always show local-first setup hints until configured | Persistent setup hints. | yes |
| Only after a tool fails | Reactive only. | |

**User's choice:** 2b.

| Option | Description | Selected |
|--------|-------------|----------|
| Configured local services and explicit hosted fallbacks | Show what local services are active and separately show cloud providers when explicitly configured. | yes |
| Only whether each feature is ready | Hide source of readiness. | |
| Full provider matrix with all missing options | Most complete, likely noisy. | |

**User's choice:** Asked for explanation, then chose option 1.

| Option | Description | Selected |
|--------|-------------|----------|
| Plain source labels | `local/self-hosted`, `direct local`, `hosted optional`, `explicit hosted fallback`. | yes |
| Short provider names only | Minimal labels. | |
| Warning-heavy labels whenever hosted providers exist | Strong warnings. | |

**User's choice:** 4a.
**Notes:** Later corrected wording: use `Cloud providers`, not `Hosted optional`.

---

## Cloud Provider Presentation

| Option | Description | Selected |
|--------|-------------|----------|
| After local/self-hosted services, under Cloud providers | Cloud providers remain available after local setup. | yes |
| Mixed into the same list by capability | Equal placement. | |
| Hidden behind advanced/compatibility section | Less visible. | |

**User's choice:** Use Cloud providers from now on. 1a.
**Notes:** User rejected `Hosted optional` as unclear.

| Option | Description | Selected |
|--------|-------------|----------|
| Brief cloud boundary text | Cloud providers send requests to third-party services. | yes |
| Strong warning text | More forceful warning every time. | |
| Explain only at execution time | Setup lists only say Cloud. | |

**User's choice:** Use the sentence: `Cloud providers send requests to third-party services.`
**Notes:** User explicitly said the sentence about local infrastructure is unnecessary.

| Option | Description | Selected |
|--------|-------------|----------|
| Effective local default plus cloud available as explicit fallback | Matches provider precedence decisions. | yes |
| Show all configured providers equally | Equal status. | |
| Only show effective provider | Compact but hides fallback availability. | |

**User's choice:** 3a.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, available after local setup with clear cloud-provider labeling | Preserves cloud setup without making it default. | yes |
| Only through settings/key manager after onboarding | Less available. | |
| Only if user chooses a hosted mode/profile | Mode-dependent. | |

**User's choice:** 4a.

---

## the agent's Discretion

- Exact component layout, icon choices, badge styling, short-form copy, helper names, and catalog file splits are left to planning and implementation, bounded by `06-CONTEXT.md`.

## Deferred Ideas

None.
