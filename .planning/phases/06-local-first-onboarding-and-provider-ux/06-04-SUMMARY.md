---
phase: 06-local-first-onboarding-and-provider-ux
plan: 04
subsystem: web-onboarding
tags: [local-first, onboarding, custom-openai, node-test]

requires:
  - phase: 06-local-first-onboarding-and-provider-ux
    provides: Web onboarding local service save path from 06-02
provides:
  - Web onboarding required provider satisfaction through saved local-model custom-openai config
  - Contract coverage proving local-model unlocks onboarding without hosted provider keys
  - Regression coverage keeping SearXNG, Neuledge, and self-hosted Jina optional and non-blocking
affects: [phase-06, web-onboarding, provider-ux, local-model]

tech-stack:
  added: []
  patterns: [required provider state can include local OpenAI-compatible config, auth-storage-backed local model readiness]

key-files:
  created:
    - .planning/phases/06-local-first-onboarding-and-provider-ux/06-04-SUMMARY.md
  modified:
    - src/web/onboarding-service.ts
    - src/tests/web-onboarding-contract.test.ts

key-decisions:
  - "custom-openai is included in required web onboarding provider state so saved local-model setup can unlock onboarding."
  - "Ambient models.json local model config only satisfies onboarding when paired with current custom OpenAI auth/env readiness, preventing stale global config from leaking into isolated tests."
  - "SearXNG, Neuledge, and self-hosted Jina saves remain optional service configuration and do not satisfy required provider onboarding."

patterns-established:
  - "Local model onboarding satisfaction reports providerId custom-openai and source auth_file."
  - "Contract tests use harmless local placeholders instead of secret-shaped provider keys."

requirements-completed: [UX-02, UX-05]

duration: 7min
completed: 2026-05-19
---

# Phase 06 Plan 04: Close Web Local-Model Onboarding Satisfaction Gap Summary

**Web onboarding now treats saved local/OpenAI-compatible model config as required provider setup through custom-openai while keeping other local services optional**

## Performance

- **Duration:** 7 min
- **Started:** 2026-05-19T19:29:47Z
- **Completed:** 2026-05-19T19:36:01Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Added `custom-openai` to required web onboarding provider state as `Local/OpenAI-compatible model`.
- Made saved `local-model` config satisfy required onboarding with `required.satisfiedBy.providerId === "custom-openai"` and `source === "auth_file"`.
- Added focused contract coverage for local-model unlock behavior and explicit non-blocking assertions for SearXNG, Neuledge, and self-hosted Jina saves.
- Preserved hosted provider IDs and hosted auth behavior, including env-backed `github-copilot` and saved `openai` contract assertions.

## Task Commits

1. **Task 1 RED: Add failing local-model onboarding contract** - `7ac64dc5b` (test)
2. **Task 1 GREEN: Make saved local-model config satisfy required onboarding** - `972d65f0e` (feat)
3. **Task 2: Verify local-service boundaries and hosted-provider regression safety** - `585054dac` (test)

## Files Created/Modified

- `src/web/onboarding-service.ts` - Required provider catalog now includes `custom-openai`; required provider state detects saved local model auth/config as `auth_file`.
- `src/tests/web-onboarding-contract.test.ts` - Added local-model unlock contract, required provider ID coverage, optional local service boundary assertions, and non-secret placeholders.
- `.planning/phases/06-local-first-onboarding-and-provider-ux/06-04-SUMMARY.md` - Plan execution summary.

## Decisions Made

- Put `custom-openai` first in the required provider catalog so local model setup is the local-first satisfaction path when configured.
- Require ambient `models.json` local model readiness to be paired with current custom OpenAI auth/env readiness; this avoids stale global config unlocking isolated test workspaces.
- Keep SearXNG, Neuledge, and Jina out of `REQUIRED_PROVIDER_CATALOG`; they remain optional local service values.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Prevented ambient models.json from unlocking isolated no-auth tests**
- **Found during:** Task 1 GREEN
- **Issue:** Adding `custom-openai` to required provider evaluation caused existing global `models.json` local model config to unlock tests that intentionally used empty in-memory auth.
- **Fix:** `hasLocalModelConfig()` now treats models.json readiness as active only when a current custom OpenAI key/env value is also present; saved local-model config still writes auth and env values.
- **Files modified:** `src/web/onboarding-service.ts`
- **Verification:** `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/web-onboarding-contract.test.ts` passed.
- **Committed in:** `972d65f0e`

**2. [Rule 2 - Information Disclosure] Removed secret-shaped placeholders from contract tests**
- **Found during:** Task 1 acceptance criteria
- **Issue:** Existing redaction tests used `sk-...` placeholder strings, failing the plan's negative secret-pattern grep.
- **Fix:** Replaced them with harmless local placeholders while preserving redaction assertions through `OPENAI_API_KEY ...` messages.
- **Files modified:** `src/tests/web-onboarding-contract.test.ts`
- **Verification:** `! rg -n "sk-[A-Za-z0-9]|Bearer [A-Za-z0-9]|xox[baprs]-|token=|password=" src/tests/web-onboarding-contract.test.ts` passed.
- **Committed in:** `972d65f0e`

---

**Total deviations:** 2 auto-fixed (1 Rule 3, 1 Rule 2)
**Impact on plan:** Both fixes were scoped to the plan's correctness and security gates; no additional product surface was introduced.

## Issues Encountered

- The worktree is intentionally very dirty. Only plan-owned files were staged and committed.

## Known Stubs

None. Stub-pattern scan found existing nullable state fields, OAuth prompt placeholder fields, and harmless test placeholder values; none are unwired UI/data stubs.

## Threat Flags

None. No new network endpoint, auth route, file access boundary, or schema trust boundary was introduced beyond the planned required-provider state evaluation.

## Verification

- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/web-onboarding-contract.test.ts` - PASS, 11 tests.
- `node --import ./src/resources/extensions/gsd/tests/resolve-ts.mjs --experimental-strip-types --test src/tests/web-onboarding-contract.test.ts src/tests/web-onboarding-presentation.test.ts` - PASS, 15 tests.
- `rg -n "custom-openai|Local/OpenAI-compatible model|REQUIRED_PROVIDER_CATALOG|buildProviderState|satisfiedBy" src/web/onboarding-service.ts` - PASS.
- `rg -n "local-model|custom-openai|required\\.satisfied|required\\.satisfiedBy|locked, false|lockReason, null|llama3\\.1:8b|ollama" src/tests/web-onboarding-contract.test.ts` - PASS.
- `rg -n "\"anthropic\"|\"openai\"|\"github-copilot\"|\"openai-codex\"|\"google-gemini-cli\"|\"google-antigravity\"|\"google\"|\"groq\"|\"xai\"|\"openrouter\"|\"mistral\"" src/tests/web-onboarding-contract.test.ts src/web/onboarding-service.ts` - PASS.
- `! rg -n "sk-[A-Za-z0-9]|Bearer [A-Za-z0-9]|xox[baprs]-|token=|password=" src/tests/web-onboarding-contract.test.ts` - PASS.
- `rg -n "searxng|neuledge|jina-base-url|required_setup|required\\.satisfied|locked" src/tests/web-onboarding-contract.test.ts` - PASS.
- `! rg -n "docker|SearXNG.*fetch|Neuledge.*exec|Jina.*fetch|real API key|Hosted optional" src/web/onboarding-service.ts src/tests/web-onboarding-contract.test.ts` - PASS.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

The Phase 06 verification blocker is closed: web local model setup now unlocks onboarding through `custom-openai`, hosted provider behavior is preserved, and local service saves remain optional.

## Self-Check: PASSED

- Verified `.planning/phases/06-local-first-onboarding-and-provider-ux/06-04-SUMMARY.md` exists.
- Verified task commits `7ac64dc5b`, `972d65f0e`, and `585054dac` exist in git history.
- Verified no plan-owned source files are left modified after task commits.

---
*Phase: 06-local-first-onboarding-and-provider-ux*
*Completed: 2026-05-19*
