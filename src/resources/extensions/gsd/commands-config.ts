/**
 * GSD Config — provider and service configuration.
 *
 * Contains: TOOL_KEYS, loadToolApiKeys, getConfigAuthStorage, handleConfig
 * User-facing groups: Local services, Cloud providers.
 * Boundary copy: Cloud providers send requests to third-party services.
 */

import type { ExtensionCommandContext } from "@gsd/pi-coding-agent";
import { AuthStorage } from "@gsd/pi-coding-agent";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { gsdHome } from "./gsd-home.js";

const LOCAL_SERVICES_LABEL = "Local services";
const CLOUD_PROVIDERS_LABEL = "Cloud providers";
const CLOUD_BOUNDARY_COPY = "Cloud providers send requests to third-party services.";
type ToolConfigGroup = "Local services" | "Cloud providers";
const LOCAL_SERVICE_CONFIGS = [
  {
    id: "searxng",
    env: "SEARXNG_BASE_URL",
    label: "SearXNG",
    valueLabel: "Base URL",
    example: "SEARXNG_BASE_URL=http://localhost:8080",
  },
  {
    id: "neuledge",
    env: "NEULEDGE_CONTEXT_BIN",
    label: "Neuledge Context",
    valueLabel: "CLI path",
    example: "NEULEDGE_CONTEXT_BIN=/usr/local/bin/neuledge",
  },
  {
    id: "jina-base-url",
    env: "JINA_BASE_URL",
    label: "Jina Reader self-hosted",
    valueLabel: "Base URL",
    example: "JINA_BASE_URL=http://127.0.0.1:3000",
  },
] as const;

type ToolKeyConfig = {
  readonly id: string;
  readonly env: string;
  readonly label: string;
  readonly hint: string;
  readonly inputLabel?: string;
  readonly group: ToolConfigGroup;
};

function validateServiceConfigValue(
  serviceId: string,
  value: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const service = LOCAL_SERVICE_CONFIGS.find((config) => config.id === serviceId);
  if (!service) return { ok: false, message: `Unknown local service: ${serviceId}` };

  const trimmed = value.trim();
  if (!trimmed) return { ok: false, message: `${service.valueLabel} is required` };
  if (service.valueLabel !== "Base URL") return { ok: true, value: trimmed };

  const normalized = trimmed.replace(/\/+$/, "");
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, message: "Base URL must start with http:// or https://" };
    }
    return { ok: true, value: normalized };
  } catch {
    return { ok: false, message: "Base URL must be a valid URL" };
  }
}

/**
 * Provider and service configurations.
 * This is the source of truth for /gsd config and session startup env hydration.
 */
export const TOOL_KEYS: readonly ToolKeyConfig[] = [
  ...LOCAL_SERVICE_CONFIGS.map((service) => ({
    id: service.id,
    env: service.env,
    label: service.label,
    hint: service.example,
    inputLabel: service.valueLabel,
    group: LOCAL_SERVICES_LABEL as ToolConfigGroup,
  } satisfies ToolKeyConfig)),
  { id: "tavily", env: "TAVILY_API_KEY", label: "Tavily Search", hint: "tavily.com/app/api-keys", inputLabel: "API key", group: CLOUD_PROVIDERS_LABEL as ToolConfigGroup },
  { id: "brave", env: "BRAVE_API_KEY", label: "Brave Search", hint: "brave.com/search/api", inputLabel: "API key", group: CLOUD_PROVIDERS_LABEL as ToolConfigGroup },
  { id: "context7", env: "CONTEXT7_API_KEY", label: "Context7 Docs", hint: "context7.com/dashboard", inputLabel: "API key", group: CLOUD_PROVIDERS_LABEL as ToolConfigGroup },
  { id: "jina", env: "JINA_API_KEY", label: "Jina Reader hosted", hint: "hosted Reader API key from jina.ai/api", inputLabel: "API key", group: CLOUD_PROVIDERS_LABEL as ToolConfigGroup },
  { id: "groq", env: "GROQ_API_KEY", label: "Groq Voice", hint: "console.groq.com", inputLabel: "API key", group: CLOUD_PROVIDERS_LABEL as ToolConfigGroup },
];

export function getStoredToolKey(auth: AuthStorage, providerId: string): string | undefined {
  const creds = auth.getCredentialsForProvider(providerId);
  const cred = creds.find((c) => c.type === "api_key" && c.key);
  return cred?.type === "api_key" ? cred.key : undefined;
}

/**
 * Load provider and service values from auth.json into environment variables.
 * Called at session startup to ensure integrations have access to their config.
 */
export function loadToolApiKeys(): void {
  try {
    const authPath = join(gsdHome(), "agent", "auth.json");
    if (!existsSync(authPath)) return;

    const auth = AuthStorage.create(authPath);
    for (const tool of TOOL_KEYS) {
      const key = getStoredToolKey(auth, tool.id);
      if (key && !process.env[tool.env]) {
        process.env[tool.env] = key;
      }
    }
  } catch {
    // Failed to load tool keys — ignore, they can still be set via env vars
  }
}

export function getConfigAuthStorage(): AuthStorage {
  const authPath = join(gsdHome(), "agent", "auth.json");
  mkdirSync(dirname(authPath), { recursive: true });
  return AuthStorage.create(authPath);
}

export async function handleConfig(ctx: ExtensionCommandContext): Promise<void> {
  const auth = getConfigAuthStorage();

  // Show current status
  const statusLines = ["GSD Tool Configuration\n"];
  for (const group of [LOCAL_SERVICES_LABEL, CLOUD_PROVIDERS_LABEL]) {
    statusLines.push(group === CLOUD_PROVIDERS_LABEL ? `\n${group}` : group);
    if (group === CLOUD_PROVIDERS_LABEL) statusLines.push(`  ${CLOUD_BOUNDARY_COPY}`);
    for (const tool of TOOL_KEYS.filter((entry) => entry.group === group)) {
      const hasKey = !!process.env[tool.env] || !!getStoredToolKey(auth, tool.id);
      const action = tool.inputLabel === "API key" ? `get key at ${tool.hint}` : `set ${tool.inputLabel} (${tool.hint})`;
      statusLines.push(`  ${hasKey ? "\u2713" : "\u2717"} ${tool.label}${hasKey ? "" : ` \u2014 ${action}`}`);
    }
  }
  ctx.ui.notify(statusLines.join("\n"), "info");

  // Ask which tools to configure
  const options = TOOL_KEYS.map(t => {
    const hasKey = !!process.env[t.env] || !!getStoredToolKey(auth, t.id);
    return `${t.label} ${hasKey ? "(configured \u2713)" : "(not set)"}`;
  });
  options.push("(done)");

  let changed = false;
  while (true) {
    const choice = await ctx.ui.select("Configure which tool? Press Escape when done.", options);
    if (!choice || typeof choice !== "string" || choice === "(done)") break;

    const toolIdx = TOOL_KEYS.findIndex(t => choice.startsWith(t.label));
    if (toolIdx === -1) break;

    const tool = TOOL_KEYS[toolIdx];
    const input = await ctx.ui.input(
      `${tool.inputLabel ?? "API key"} for ${tool.label} (${tool.hint}):`,
      tool.inputLabel === "Base URL" ? "paste the URL here" : tool.inputLabel === "CLI path" ? "paste the CLI path here" : "paste your key here",
    );

    if (input !== null && input !== undefined) {
      let key = input.trim();
      if (tool.group === LOCAL_SERVICES_LABEL && key) {
        const result = validateServiceConfigValue(tool.id, key);
        if (!result.ok) {
          ctx.ui.notify(result.message, "warning");
          continue;
        }
        key = result.value;
      }
      if (key) {
        auth.set(tool.id, { type: "api_key", key });
        process.env[tool.env] = key;
        ctx.ui.notify(`${tool.label} ${tool.inputLabel ?? "value"} saved and activated.`, "info");
        // Update option label
        options[toolIdx] = `${tool.label} (configured \u2713)`;
        changed = true;
      }
    }
  }

  if (changed) {
    await ctx.waitForIdle();
    await ctx.reload();
    ctx.ui.notify("Configuration saved. Extensions reloaded with new keys.", "info");
  }
}
