import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const { getOnboardingPresentation } = await import("../../../web/lib/gsd-workspace-store.tsx")
const repoRoot = process.cwd()

function makeOnboardingState(overrides: Record<string, unknown> = {}) {
  return {
    status: "blocked",
    locked: true,
    lockReason: "required_setup",
    required: {
      blocking: true,
      skippable: false,
      satisfied: false,
      satisfiedBy: null,
      providers: [
        {
          id: "openai",
          label: "OpenAI",
          required: true,
          recommended: false,
          configured: false,
          configuredVia: null,
          supports: {
            apiKey: true,
            oauth: false,
            oauthAvailable: false,
            usesCallbackServer: false,
          },
        },
      ],
    },
    optional: {
      blocking: false,
      skippable: true,
      sections: [],
      serviceGroups: [
        {
          id: "local_services",
          label: "Local services",
          boundaryCopy: null,
          providers: [
            {
              id: "local-model",
              label: "Local/OpenAI-compatible model",
              group: "local_services",
              valueLabel: "Base URL",
              example: "http://localhost:11434/v1",
              configured: false,
              configuredVia: null,
              status: "skipped",
              warning: null,
            },
            {
              id: "searxng",
              label: "SearXNG",
              group: "local_services",
              valueLabel: "Base URL",
              envVar: "SEARXNG_BASE_URL",
              example: "SEARXNG_BASE_URL=http://localhost:8080",
              configured: false,
              configuredVia: null,
              status: "skipped",
              warning: null,
            },
            {
              id: "neuledge",
              label: "Neuledge Context",
              group: "local_services",
              valueLabel: "CLI path",
              envVar: "NEULEDGE_CONTEXT_BIN",
              example: "NEULEDGE_CONTEXT_BIN=/usr/local/bin/neuledge",
              configured: false,
              configuredVia: null,
              status: "skipped",
              warning: null,
            },
            {
              id: "jina-base-url",
              label: "Jina Reader self-hosted",
              group: "local_services",
              valueLabel: "Base URL",
              envVar: "JINA_BASE_URL",
              example: "JINA_BASE_URL=http://127.0.0.1:3000",
              configured: false,
              configuredVia: null,
              status: "skipped",
              warning: null,
            },
          ],
        },
        {
          id: "cloud_providers",
          label: "Cloud providers",
          boundaryCopy: "Cloud providers send requests to third-party services.",
          providers: [
            {
              id: "openai",
              label: "OpenAI",
              group: "cloud_providers",
              valueLabel: "API key",
              envVar: "OPENAI_API_KEY",
              configured: false,
              configuredVia: null,
              status: "skipped",
              warning: null,
            },
          ],
        },
      ],
    },
    lastValidation: null,
    activeFlow: null,
    bridgeAuthRefresh: {
      phase: "idle",
      strategy: null,
      startedAt: null,
      completedAt: null,
      error: null,
    },
    ...overrides,
  }
}

function makeState(overrides: Record<string, unknown> = {}) {
  return {
    bootStatus: "ready",
    onboardingRequestState: "idle",
    boot: {
      onboarding: makeOnboardingState(),
    },
    ...overrides,
  } as Parameters<typeof getOnboardingPresentation>[0]
}

test("getOnboardingPresentation prefers bridge refresh pending over saving_api_key", () => {
  const presentation = getOnboardingPresentation(
    makeState({
      onboardingRequestState: "saving_api_key",
      boot: {
        onboarding: makeOnboardingState({
          status: "blocked",
          locked: true,
          lockReason: "bridge_refresh_pending",
          required: {
            blocking: true,
            skippable: false,
            satisfied: true,
            satisfiedBy: { providerId: "openai", source: "auth_file" },
            providers: [
              {
                id: "openai",
                label: "OpenAI",
                required: true,
                recommended: false,
                configured: true,
                configuredVia: "auth_file",
                supports: {
                  apiKey: true,
                  oauth: false,
                  oauthAvailable: false,
                  usesCallbackServer: false,
                },
              },
            ],
          },
          lastValidation: {
            status: "succeeded",
            providerId: "openai",
            method: "api_key",
            checkedAt: new Date().toISOString(),
            message: "OpenAI credentials validated",
            persisted: true,
          },
          bridgeAuthRefresh: {
            phase: "pending",
            strategy: "restart",
            startedAt: new Date().toISOString(),
            completedAt: null,
            error: null,
          },
        }),
      },
    }),
  )

  assert.equal(presentation.phase, "refreshing")
  assert.equal(presentation.label, "Refreshing bridge auth")
})

test("getOnboardingPresentation still shows validating when save is in flight and onboarding has not advanced", () => {
  const presentation = getOnboardingPresentation(
    makeState({
      onboardingRequestState: "saving_api_key",
      boot: {
        onboarding: makeOnboardingState(),
      },
    }),
  )

  assert.equal(presentation.phase, "validating")
  assert.equal(presentation.label, "Validating credentials")
})

test("getOnboardingPresentation reports local service config saves separately from API keys", () => {
  const presentation = getOnboardingPresentation(
    makeState({
      onboardingRequestState: "saving_service_config",
    }),
  )

  assert.equal(presentation.phase, "validating")
  assert.equal(presentation.label, "Saving service config")
  assert.match(presentation.detail, /local service value/)
})

test("Services step source keeps exact local-first copy and non-blocking continue control", () => {
  const source = readFileSync(join(repoRoot, "web/components/gsd/onboarding/step-optional.tsx"), "utf-8")
  const continueButtonAssertion = 'not.toHaveAttribute("disabled")'

  assert.match(source, /Services/)
  assert.match(source, /Save service/)
  assert.match(source, /Local services/)
  assert.match(source, /Cloud providers/)
  assert.match(source, /Cloud providers send requests to third-party services/)
  assert.match(source, /No local services configured/)
  assert.match(source, /We could not save this service value/)
  assert.match(source, /onboarding-optional-continue/)
  assert.doesNotMatch(source, /disabled=\{[^}]*noLocalServicesConfigured/)
  assert.equal(source.includes('data-testid="onboarding-optional-continue"'), true, continueButtonAssertion)
})

test("Onboarding gate keeps optional services reachable after required auth succeeds", () => {
  const source = readFileSync(join(repoRoot, "web/components/gsd/onboarding-gate.tsx"), "utf-8")
  const saveApiKeyBody = source.match(/onSaveApiKey=\{async[\s\S]*?return next\s*\n\s*\}\}/)?.[0] ?? ""
  const authSuccessEffectBody = source.match(/useEffect\(\(\) => \{\n\s*if \(!onboarding\) return[\s\S]*?window\.clearTimeout\(t\)\s*\n\s*\}, \[onboarding, goTo, stepIndex, authWasLockedOnArrival\]\)/)?.[0] ?? ""
  const authenticateBlock = source.match(/<StepAuthenticate[\s\S]*?bridgeRefreshError=\{onboarding\.bridgeAuthRefresh\.error\}\s*\/>/)?.[0] ?? ""

  assert.match(source, /continueAfterAuthSuccess/)
  assert.match(authSuccessEffectBody, /setContinueAfterAuthSuccess\(true\)/)
  assert.match(authSuccessEffectBody, /goTo\(4\)/)
  assert.match(saveApiKeyBody, /setContinueAfterAuthSuccess\(true\)/)
  assert.match(saveApiKeyBody, /goTo\(4\)/)
  assert.doesNotMatch(saveApiKeyBody, /setDismissedAfterSuccess\(true\)/)
  assert.match(authenticateBlock, /onNext=\{\(\) => goTo\(4\)\}/)
  assert.doesNotMatch(authenticateBlock, /onNext=\{\(\) => goTo\(2\)\}/)
})
