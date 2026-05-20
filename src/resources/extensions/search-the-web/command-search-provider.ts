/**
 * /search-provider slash command.
 *
 * Lets users switch between tavily, brave, and auto search backends.
 * Supports direct arg (`/search-provider tavily`) or interactive select UI.
 * Tab completion provides the three valid options with key status.
 *
 * All provider logic lives in provider.ts (S01) — this is pure UI wiring.
 */

import type { ExtensionAPI } from '@gsd/pi-coding-agent'
import type { AutocompleteItem } from '@gsd/pi-tui'
import {
  getTavilyApiKey,
  getBraveApiKey,
  getOllamaApiKey,
  getSearxngBaseUrl,
  getSearchProviderPreference,
  setSearchProviderPreference,
  resolveSearchProviderDetails,
  type SearchProviderPreference,
} from './provider.js'

const VALID_PREFERENCES: SearchProviderPreference[] = ['tavily', 'brave', 'ollama', 'searxng', 'auto']

function providerStatus(provider: 'tavily' | 'brave' | 'ollama' | 'searxng'): string {
  if (provider === 'tavily') return getTavilyApiKey() ? '✓' : '✗'
  if (provider === 'ollama') return getOllamaApiKey() ? '✓' : '✗'
  if (provider === 'searxng') return getSearxngBaseUrl() ? '✓' : '✗'
  return getBraveApiKey() ? '✓' : '✗'
}

function buildSelectOptions(): string[] {
  return [
    `tavily (hosted fallback, key: ${providerStatus('tavily')})`,
    `brave (hosted fallback, key: ${providerStatus('brave')})`,
    `ollama (hosted fallback, key: ${providerStatus('ollama')})`,
    `searxng (local/self-hosted, url: ${providerStatus('searxng')})`,
    `auto`,
  ]
}

function parseSelectChoice(choice: string): SearchProviderPreference {
  if (choice.startsWith('tavily')) return 'tavily'
  if (choice.startsWith('brave')) return 'brave'
  if (choice.startsWith('ollama')) return 'ollama'
  if (choice.startsWith('searxng')) return 'searxng'
  return 'auto'
}

export function registerSearchProviderCommand(pi: ExtensionAPI): void {
  pi.registerCommand('search-provider', {
    description: 'Switch search provider (auto is local-first: SearXNG via SEARXNG_BASE_URL, then hosted Tavily, Brave, or Ollama Cloud fallbacks)',

    getArgumentCompletions(prefix: string): AutocompleteItem[] | null {
      const trimmed = prefix.trim().toLowerCase()
      return VALID_PREFERENCES
        .filter((p) => p.startsWith(trimmed))
        .map((p) => {
          let description: string
          if (p === 'auto') {
            description = `Local-first auto: SearXNG (SEARXNG_BASE_URL) first; hosted fallbacks: Tavily, Brave, Ollama Cloud`
          } else if (p === 'searxng') {
            description = `local/self-hosted, url: ${providerStatus(p)}`
          } else {
            description = `hosted fallback, key: ${providerStatus(p)}`
          }
          return { value: p, label: p, description }
        })
    },

    async handler(args, ctx) {
      const trimmed = args.trim().toLowerCase()

      let chosen: SearchProviderPreference

      if (trimmed && (VALID_PREFERENCES as string[]).includes(trimmed)) {
        // Direct arg — apply immediately, no select UI
        chosen = trimmed as SearchProviderPreference
      } else {
        // No arg or invalid arg — show interactive select
        const current = getSearchProviderPreference()
        const options = buildSelectOptions()
        const result = await ctx.ui.select(
          `Search provider (current: ${current})`,
          options,
        )

        if (result === undefined) {
          // User cancelled — bail silently
          return
        }

        chosen = parseSelectChoice(Array.isArray(result) ? result[0] : result)
      }

      setSearchProviderPreference(chosen)
      const resolution = resolveSearchProviderDetails()
      const isAnthropic = ctx.model?.provider === 'anthropic'
      const nativeNote = isAnthropic ? '\nNote: Native Anthropic web search is also active (automatic, no API key needed).' : ''
      const resolutionNote = resolution.notice
        ? ` ${resolution.notice}`
        : resolution.setupGuidance
          ? ` ${resolution.setupGuidance}`
          : ''
      ctx.ui.notify(
        `Search provider set to ${chosen}. Effective provider: ${resolution.provider ?? 'none'}${resolutionNote}${nativeNote}`,
        'info',
      )
    },
  })
}
