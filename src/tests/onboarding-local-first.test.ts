import assert from "node:assert/strict";
import test from "node:test";

import { AuthStorage } from "@gsd/pi-coding-agent";
import {
  CLOUD_BOUNDARY_COPY,
  CLOUD_PROVIDERS_LABEL,
  LOCAL_SERVICE_CONFIGS,
  validateServiceConfigValue,
} from "../local-first-setup.js";
import { loadStoredEnvKeys } from "../wizard.js";
import { TOOL_KEYS } from "../resources/extensions/gsd/commands-config.js";

test("local service setup catalog keeps local-first order and copy", () => {
  assert.deepEqual(
    LOCAL_SERVICE_CONFIGS.map((service) => service.label),
    ["SearXNG", "Neuledge Context", "Jina Reader self-hosted"],
  );
  assert.equal(CLOUD_PROVIDERS_LABEL, "Cloud providers");
  assert.equal(CLOUD_BOUNDARY_COPY, "Cloud providers send requests to third-party services.");
});

test("local service validation normalizes base URLs and accepts CLI paths", () => {
  assert.deepEqual(validateServiceConfigValue("searxng", " http://localhost:8080/ "), {
    ok: true,
    value: "http://localhost:8080",
  });
  assert.deepEqual(validateServiceConfigValue("jina-base-url", "http://127.0.0.1:3000/"), {
    ok: true,
    value: "http://127.0.0.1:3000",
  });

  assert.deepEqual(validateServiceConfigValue("neuledge", "/usr/local/bin/neuledge"), {
    ok: true,
    value: "/usr/local/bin/neuledge",
  });
  assert.deepEqual(validateServiceConfigValue("neuledge", "C:\\Users\\Pedro\\bin\\neuledge.exe"), {
    ok: true,
    value: "C:\\Users\\Pedro\\bin\\neuledge.exe",
  });
  assert.deepEqual(validateServiceConfigValue("neuledge", "/opt/homebrew/bin/neuledge"), {
    ok: true,
    value: "/opt/homebrew/bin/neuledge",
  });
});

test("loadStoredEnvKeys hydrates local service values from auth storage", () => {
  const previous = {
    SEARXNG_BASE_URL: process.env.SEARXNG_BASE_URL,
    NEULEDGE_CONTEXT_BIN: process.env.NEULEDGE_CONTEXT_BIN,
    JINA_BASE_URL: process.env.JINA_BASE_URL,
  };
  delete process.env.SEARXNG_BASE_URL;
  delete process.env.NEULEDGE_CONTEXT_BIN;
  delete process.env.JINA_BASE_URL;

  try {
    const auth = AuthStorage.inMemory({
      searxng: { type: "api_key", key: "http://localhost:8080" },
      neuledge: { type: "api_key", key: "/usr/local/bin/neuledge" },
      "jina-base-url": { type: "api_key", key: "http://127.0.0.1:3000" },
    });

    loadStoredEnvKeys(auth);

    assert.equal(process.env.SEARXNG_BASE_URL, "http://localhost:8080");
    assert.equal(process.env.NEULEDGE_CONTEXT_BIN, "/usr/local/bin/neuledge");
    assert.equal(process.env.JINA_BASE_URL, "http://127.0.0.1:3000");
  } finally {
    restoreEnv("SEARXNG_BASE_URL", previous.SEARXNG_BASE_URL);
    restoreEnv("NEULEDGE_CONTEXT_BIN", previous.NEULEDGE_CONTEXT_BIN);
    restoreEnv("JINA_BASE_URL", previous.JINA_BASE_URL);
  }
});

test("/gsd config TOOL_KEYS put local services first and use value-specific labels", () => {
  assert.deepEqual(
    TOOL_KEYS.slice(0, 3).map((tool) => tool.id),
    ["searxng", "neuledge", "jina-base-url"],
  );

  const labelsById = new Map(TOOL_KEYS.map((tool) => [tool.id, tool.inputLabel]));
  assert.equal(labelsById.get("searxng"), "Base URL");
  assert.equal(labelsById.get("neuledge"), "CLI path");
  assert.equal(labelsById.get("jina-base-url"), "Base URL");
  assert.equal(labelsById.get("brave"), "API key");
  assert.equal(labelsById.get("tavily"), "API key");
  assert.equal(labelsById.get("context7"), "API key");
});

function restoreEnv(name: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = value;
  }
}
