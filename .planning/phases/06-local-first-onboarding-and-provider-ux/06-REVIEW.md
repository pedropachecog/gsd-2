---
phase: 06-local-first-onboarding-and-provider-ux
reviewed: 2026-05-19T18:42:49Z
depth: standard
files_reviewed: 25
files_reviewed_list:
  - docs/fork/CLOUD_DEPENDENCY_INVENTORY.md
  - docs/fork/LOCAL_FIRST_POLICY.md
  - docs/fork/UPSTREAM_MERGE_STRATEGY.md
  - src/local-first-setup.ts
  - src/onboarding.ts
  - src/resources/extensions/gsd/commands-bootstrap.ts
  - src/resources/extensions/gsd/commands-config.ts
  - src/resources/extensions/gsd/commands/catalog.ts
  - src/resources/extensions/gsd/commands/handlers/core.ts
  - src/resources/extensions/gsd/doctor-providers.ts
  - src/resources/extensions/gsd/key-manager.ts
  - src/resources/extensions/gsd/tests/doctor-providers.test.ts
  - src/resources/extensions/gsd/tests/key-manager.test.ts
  - src/tests/integration/web-mode-onboarding.test.ts
  - src/tests/onboarding-local-first.test.ts
  - src/tests/web-onboarding-contract.test.ts
  - src/tests/web-onboarding-presentation.test.ts
  - src/tests/welcome-screen.test.ts
  - src/web/onboarding-service.ts
  - src/welcome-screen.ts
  - src/wizard.ts
  - web/app/api/onboarding/route.ts
  - web/components/gsd/onboarding-gate.tsx
  - web/components/gsd/onboarding/step-optional.tsx
  - web/lib/gsd-workspace-store.tsx
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
status: issues_found
---

# Phase 06: Code Review Report

**Reviewed:** 2026-05-19T18:42:49Z
**Depth:** standard
**Files Reviewed:** 25
**Status:** issues_found

## Summary

Reviewed the listed local-first onboarding, provider status, key management, web onboarding, tests, and fork documentation files. The main regressions are in browser onboarding and credential status accounting: the web flow exposes local model setup as a service but does not let it satisfy required onboarding, and `/gsd keys` can report a provider as unconfigured when a valid key exists after an empty skip placeholder.

## Warnings

### WR-01: Web Local Model Setup Cannot Unlock Onboarding

**File:** `src/web/onboarding-service.ts:190`
**Issue:** The web onboarding required provider catalog contains only hosted/cloud-style LLM providers. The local model path is instead added as an optional service at `src/web/onboarding-service.ts:744`, and saving it stores `custom-openai` credentials and model config at `src/web/onboarding-service.ts:849-881`. Because `buildProviderState()` only iterates `REQUIRED_PROVIDER_CATALOG`, `buildState()` never sees `custom-openai` as a satisfying required provider, so a user who chooses the local/OpenAI-compatible model route remains locked with `required_setup`. This contradicts the local-first phase policy that setup starts with local model before cloud providers.
**Fix:**
```ts
const REQUIRED_PROVIDER_CATALOG: RequiredProviderCatalogEntry[] = [
  {
    id: "custom-openai",
    label: "Local/OpenAI-compatible model",
    supportsApiKey: true,
    supportsOAuth: false,
    recommended: true,
  },
  { id: "anthropic", label: "Anthropic (Claude)", supportsApiKey: true, supportsOAuth: true },
  // ...
];
```
Then route the local-model save flow through required-state satisfaction, or have `buildProviderState()` include a synthetic `custom-openai` provider whose `configured` state comes from `hasLocalModelConfig()`. Add a contract test asserting saving `local-model` unlocks onboarding and sets `required.satisfiedBy.providerId === "custom-openai"`.

### WR-02: Empty Placeholder Credential Hides Later Valid Keys

**File:** `src/resources/extensions/gsd/key-manager.ts:249`
**Issue:** `getAllKeyStatuses()` returns "not configured" as soon as the first credential for a provider is an empty API-key placeholder. `AuthStorage.set()` appends API-key credentials, and onboarding writes empty placeholders when users skip optional tool keys (`src/onboarding.ts:784-785`), so a later real key can exist after the empty placeholder but the dashboard still reports the provider as unconfigured and ignores the valid credential count.
**Fix:**
```ts
const usableCreds = creds.filter((cred) =>
  cred.type === "oauth" || ((cred as ApiKeyCredential).key?.trim().length ?? 0) > 0
);

if (usableCreds.length > 0) {
  const firstCred = usableCreds[0];
  const desc = usableCreds.length > 1
    ? `${usableCreds.length} ${getProviderValueKind(provider)}s (round-robin)`
    : describeCredentialForProvider(provider, firstCred);
  return {
    provider,
    configured: true,
    source: "auth.json" as const,
    credentialCount: usableCreds.length,
    description: desc,
    backedOff: auth.areAllCredentialsBackedOff(provider.id),
  };
}
```
Also add a key-manager test with `{ groq: [{ type: "api_key", key: "" }, { type: "api_key", key: "real-key" }] }` and assert the provider is configured.

---

_Reviewed: 2026-05-19T18:42:49Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
