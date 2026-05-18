/**
 * Page extraction provider selection.
 *
 * Reads environment variables at call time so tests and long-running sessions
 * can change extraction routing without reloading this module.
 */

import { getOllamaApiKey } from "./provider.js";

export type PageExtractionProvider = "self-hosted-jina" | "hosted-jina" | "direct" | "ollama-cloud";
export type PageExtractionPreference = "auto" | "direct" | "jina-hosted" | "ollama-cloud";

export interface PageExtractionProviderResolution {
  preference: PageExtractionPreference;
  primary: PageExtractionProvider;
  hosted: boolean;
  baseUrl?: string;
  notice?: string;
  setupGuidance?: string;
}

const HOSTED_JINA_BASE_URL = "https://r.jina.ai";
const VALID_PREFERENCES = new Set<string>(["auto", "direct", "jina-hosted", "ollama-cloud"]);

export function normalizeJinaBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/g, "");
}

export function getJinaBaseUrl(): string {
  const baseUrl = process.env.JINA_BASE_URL;
  return baseUrl ? normalizeJinaBaseUrl(baseUrl) : "";
}

export function getJinaApiKey(): string {
  return process.env.JINA_API_KEY || "";
}

export function buildJinaReaderUrl(baseUrl: string, targetUrl: string): string {
  return `${normalizeJinaBaseUrl(baseUrl)}/${targetUrl}`;
}

function resolveEffectivePreference(overridePreference?: string): PageExtractionPreference {
  if (overridePreference && VALID_PREFERENCES.has(overridePreference)) {
    return overridePreference as PageExtractionPreference;
  }

  return "auto";
}

export function resolvePageExtractionProviderDetails(
  overridePreference?: string,
): PageExtractionProviderResolution {
  const pref = resolveEffectivePreference(overridePreference);
  const jinaBaseUrl = getJinaBaseUrl();
  const jinaApiKey = getJinaApiKey();
  const ollamaApiKey = getOllamaApiKey();

  if (pref === "auto") {
    if (jinaBaseUrl) {
      return {
        preference: pref,
        primary: "self-hosted-jina",
        hosted: false,
        baseUrl: jinaBaseUrl,
      };
    }

    return {
      preference: pref,
      primary: "direct",
      hosted: false,
    };
  }

  if (pref === "direct") {
    return {
      preference: pref,
      primary: "direct",
      hosted: false,
    };
  }

  if (pref === "jina-hosted") {
    if (jinaApiKey) {
      return {
        preference: pref,
        primary: "hosted-jina",
        hosted: true,
        baseUrl: HOSTED_JINA_BASE_URL,
        notice: "Hosted Jina Reader was explicitly selected; requested URLs are sent to the hosted Jina service.",
      };
    }

    return {
      preference: pref,
      primary: "direct",
      hosted: false,
      setupGuidance: "Hosted Jina Reader is selected but JINA_API_KEY is not set. JINA_API_KEY is hosted-only; set JINA_BASE_URL for self-hosted Jina Reader or choose direct extraction.",
    };
  }

  if (pref === "ollama-cloud") {
    if (ollamaApiKey) {
      return {
        preference: pref,
        primary: "ollama-cloud",
        hosted: true,
        notice: "Ollama Cloud web fetch was explicitly selected; requested URLs are sent to Ollama Cloud.",
      };
    }

    return {
      preference: pref,
      primary: "direct",
      hosted: false,
      setupGuidance: "Ollama Cloud fetch is selected but OLLAMA_API_KEY is not set. Set OLLAMA_API_KEY to use the hosted compatibility path or choose direct extraction.",
    };
  }

  return {
    preference: pref,
    primary: "direct",
    hosted: false,
  };
}
