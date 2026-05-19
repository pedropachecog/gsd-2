export const LOCAL_SERVICES_LABEL = "Local services";
export const CLOUD_PROVIDERS_LABEL = "Cloud providers";
export const CLOUD_BOUNDARY_COPY = "Cloud providers send requests to third-party services.";

export type ServiceValidationKind = "base_url" | "cli_path" | "api_key";

export type SetupConfig = {
  readonly id: string;
  readonly env: string;
  readonly label: string;
  readonly valueLabel: string;
  readonly example?: string;
  readonly readinessLabel?: string;
  readonly validation: ServiceValidationKind;
};

export const LOCAL_SERVICE_CONFIGS = [
  {
    id: "searxng",
    env: "SEARXNG_BASE_URL",
    label: "SearXNG",
    valueLabel: "Base URL",
    example: "SEARXNG_BASE_URL=http://localhost:8080",
    readinessLabel: "SearXNG local",
    validation: "base_url",
  },
  {
    id: "neuledge",
    env: "NEULEDGE_CONTEXT_BIN",
    label: "Neuledge Context",
    valueLabel: "CLI path",
    example: "NEULEDGE_CONTEXT_BIN=/usr/local/bin/neuledge",
    readinessLabel: "Neuledge local",
    validation: "cli_path",
  },
  {
    id: "jina-base-url",
    env: "JINA_BASE_URL",
    label: "Jina Reader self-hosted",
    valueLabel: "Base URL",
    example: "JINA_BASE_URL=http://127.0.0.1:3000",
    readinessLabel: "Jina self-hosted",
    validation: "base_url",
  },
] as const satisfies readonly SetupConfig[];

export const CLOUD_PROVIDER_CONFIGS = [
  { id: "anthropic", env: "ANTHROPIC_API_KEY", label: "Anthropic", valueLabel: "API key", validation: "api_key" },
  { id: "openai", env: "OPENAI_API_KEY", label: "OpenAI", valueLabel: "API key", validation: "api_key" },
  { id: "github-copilot", env: "GITHUB_COPILOT_TOKEN", label: "GitHub Copilot", valueLabel: "API key", validation: "api_key" },
  { id: "openai-codex", env: "OPENAI_CODEX_TOKEN", label: "OpenAI Codex", valueLabel: "API key", validation: "api_key" },
  { id: "google-gemini-cli", env: "GOOGLE_GEMINI_CLI_TOKEN", label: "Google Gemini CLI", valueLabel: "API key", validation: "api_key" },
  { id: "google-antigravity", env: "GOOGLE_ANTIGRAVITY_TOKEN", label: "Google Antigravity", valueLabel: "API key", validation: "api_key" },
  { id: "google", env: "GEMINI_API_KEY", label: "Google", valueLabel: "API key", validation: "api_key" },
  { id: "groq", env: "GROQ_API_KEY", label: "Groq", valueLabel: "API key", validation: "api_key" },
  { id: "xai", env: "XAI_API_KEY", label: "xAI", valueLabel: "API key", validation: "api_key" },
  { id: "openrouter", env: "OPENROUTER_API_KEY", label: "OpenRouter", valueLabel: "API key", validation: "api_key" },
  { id: "mistral", env: "MISTRAL_API_KEY", label: "Mistral", valueLabel: "API key", validation: "api_key" },
  { id: "tavily", env: "TAVILY_API_KEY", label: "Tavily", valueLabel: "API key", validation: "api_key" },
  { id: "brave", env: "BRAVE_API_KEY", label: "Brave", valueLabel: "API key", validation: "api_key" },
  { id: "context7", env: "CONTEXT7_API_KEY", label: "Context7", valueLabel: "API key", validation: "api_key" },
  { id: "jina", env: "JINA_API_KEY", label: "Jina Reader hosted", valueLabel: "API key", validation: "api_key" },
  { id: "ollama-cloud", env: "OLLAMA_API_KEY", label: "Ollama Cloud", valueLabel: "API key", validation: "api_key" },
] as const satisfies readonly SetupConfig[];

export function normalizeBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

export function validateServiceConfigValue(
  serviceId: string,
  value: string,
): { ok: true; value: string; warning?: string } | { ok: false; message: string } {
  const service = LOCAL_SERVICE_CONFIGS.find((config) => config.id === serviceId);
  if (!service) return { ok: false, message: `Unknown local service: ${serviceId}` };

  const trimmed = value.trim();
  if (!trimmed) return { ok: false, message: `${service.valueLabel} is required` };

  if (service.validation === "base_url") {
    const normalized = normalizeBaseUrl(trimmed);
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

  return { ok: true, value: trimmed };
}
