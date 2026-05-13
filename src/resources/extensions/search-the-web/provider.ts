/**
 * Search provider selection and preference management.
 *
 * Single source of truth for which search backend (Tavily vs Brave vs SearXNG) to use.
 * Reads API keys from process.env at call time (not module load time) so
 * hot-reloaded keys work. Preference is stored in auth.json under the
 * synthetic provider key `search_provider` as { type: "api_key", key: "tavily" | "brave" | "auto" }.
 *
 * @see S01-RESEARCH.md for the storage decision rationale (D002).
 */

import { AuthStorage } from '@gsd/pi-coding-agent'
import { homedir } from 'os'
import { join } from 'path'
import { resolveSearchProviderFromPreferences } from '../gsd/preferences.js'

// Compute authFilePath locally instead of importing from app-paths.ts,
// because extensions are copied to ~/.gsd/agent/extensions/ at runtime
// where the relative import '../../../app-paths.ts' doesn't resolve.
const gsdHome = process.env.GSD_HOME || join(homedir(), '.gsd')
const authFilePath = join(gsdHome, 'agent', 'auth.json')

export type SearchProvider = 'tavily' | 'brave' | 'ollama' | 'searxng'
export type SearchProviderPreference = SearchProvider | 'auto'

export interface SearchProviderResolution {
  preference: SearchProviderPreference
  provider: SearchProvider | null
  notice?: string
  setupGuidance?: string
}

const VALID_PREFERENCES = new Set<string>(['tavily', 'brave', 'ollama', 'searxng', 'auto'])
const PREFERENCE_KEY = 'search_provider'

/** Returns the Tavily API key from the environment, or empty string if not set. */
export function getTavilyApiKey(): string {
  return process.env.TAVILY_API_KEY || ''
}

/** Returns the Brave API key from the environment, or empty string if not set. */
export function getBraveApiKey(): string {
  return process.env.BRAVE_API_KEY || ''
}

/** Returns the SearXNG base URL from the environment, or empty string if not set. */
export function getSearxngBaseUrl(): string {
  return process.env.SEARXNG_BASE_URL?.trim() || ''
}

/** Standard headers for Brave Search API requests. */
export function braveHeaders(): Record<string, string> {
  return {
    "Accept": "application/json",
    "Accept-Encoding": "gzip",
    "X-Subscription-Token": getBraveApiKey(),
  }
}

/** Returns the Ollama API key from the environment, or empty string if not set. */
export function getOllamaApiKey(): string {
  return process.env.OLLAMA_API_KEY || ''
}

/**
 * Read the user's search provider preference from auth.json.
 * Returns 'auto' if no preference is stored or the stored value is invalid.
 *
 * @param authPath — Override auth.json path (for testing).
 */
export function getSearchProviderPreference(authPath?: string): SearchProviderPreference {
  const auth = AuthStorage.create(authPath ?? authFilePath)
  const cred = auth.get(PREFERENCE_KEY)
  if (cred?.type === 'api_key' && typeof cred.key === 'string' && VALID_PREFERENCES.has(cred.key)) {
    return cred.key as SearchProviderPreference
  }
  return 'auto'
}

/**
 * Write the user's search provider preference to auth.json.
 * Uses AuthStorage to go through file locking.
 *
 * @param pref — The preference to store.
 * @param authPath — Override auth.json path (for testing).
 */
export function setSearchProviderPreference(pref: SearchProviderPreference, authPath?: string): void {
  const auth = AuthStorage.create(authPath ?? authFilePath)
  auth.remove(PREFERENCE_KEY)
  auth.set(PREFERENCE_KEY, { type: 'api_key', key: pref })
}

function resolveEffectivePreference(overridePreference?: string): SearchProviderPreference {
  if (overridePreference && VALID_PREFERENCES.has(overridePreference)) {
    return overridePreference as SearchProviderPreference
  }

  // preferences.md takes priority over auth.json
  const mdPref = resolveSearchProviderFromPreferences()
  if (mdPref && mdPref !== 'auto' && mdPref !== 'native') {
    return mdPref as SearchProviderPreference
  }

  if (overridePreference !== undefined && !VALID_PREFERENCES.has(overridePreference)) {
    return 'auto'
  }

  return getSearchProviderPreference()
}

/**
 * Resolve which search provider to use with fallback notices and setup guidance.
 *
 * @param overridePreference — Optional override (e.g. from a tool parameter).
 */
export function resolveSearchProviderDetails(overridePreference?: string): SearchProviderResolution {
  const tavilyKey = getTavilyApiKey()
  const braveKey = getBraveApiKey()
  const ollamaKey = getOllamaApiKey()
  const searxngBaseUrl = getSearxngBaseUrl()

  const hasTavily = tavilyKey.length > 0
  const hasBrave = braveKey.length > 0
  const hasOllama = ollamaKey.length > 0
  const hasSearxng = searxngBaseUrl.length > 0

  const pref = resolveEffectivePreference(overridePreference)

  // Resolve based on preference
  if (pref === 'auto') {
    if (hasSearxng) return { preference: pref, provider: 'searxng' }
    if (hasTavily) return { preference: pref, provider: 'tavily' }
    if (hasBrave) return { preference: pref, provider: 'brave' }
    if (hasOllama) return { preference: pref, provider: 'ollama' }
    return { preference: pref, provider: null }
  }

  if (pref === 'tavily') {
    if (hasTavily) return { preference: pref, provider: 'tavily' }
    if (hasSearxng) {
      return {
        preference: pref,
        provider: 'searxng',
        notice: 'Selected Tavily is unavailable because TAVILY_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
      }
    }
    if (hasBrave) return { preference: pref, provider: 'brave' }
    if (hasOllama) return { preference: pref, provider: 'ollama' }
    return { preference: pref, provider: null }
  }

  if (pref === 'brave') {
    if (hasBrave) return { preference: pref, provider: 'brave' }
    if (hasSearxng) {
      return {
        preference: pref,
        provider: 'searxng',
        notice: 'Selected Brave is unavailable because BRAVE_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
      }
    }
    if (hasTavily) return { preference: pref, provider: 'tavily' }
    if (hasOllama) return { preference: pref, provider: 'ollama' }
    return { preference: pref, provider: null }
  }

  if (pref === 'ollama') {
    if (hasOllama) return { preference: pref, provider: 'ollama' }
    if (hasSearxng) {
      return {
        preference: pref,
        provider: 'searxng',
        notice: 'Selected Ollama Cloud is unavailable because OLLAMA_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
      }
    }
    if (hasTavily) return { preference: pref, provider: 'tavily' }
    if (hasBrave) return { preference: pref, provider: 'brave' }
    return { preference: pref, provider: null }
  }

  if (pref === 'searxng') {
    if (hasSearxng) return { preference: pref, provider: 'searxng' }
    return {
      preference: pref,
      provider: null,
      setupGuidance: 'SearXNG is selected but SEARXNG_BASE_URL is not set. Set SEARXNG_BASE_URL to your local/self-hosted SearXNG base URL; hosted providers are not used for an explicit SearXNG selection.',
    }
  }

  return { preference: pref, provider: null }
}

/**
 * Resolve which search provider to use based on available API keys and user preference.
 *
 * @param overridePreference — Optional override (e.g. from a tool parameter).
 */
export function resolveSearchProvider(overridePreference?: string): SearchProvider | null {
  return resolveSearchProviderDetails(overridePreference).provider
}
