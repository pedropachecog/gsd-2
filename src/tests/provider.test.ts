/**
 * Tests for search provider selection, preference persistence, and key helpers.
 *
 * Covers:
 * - All 8 resolveSearchProvider() scenarios (keys × preferences)
 * - Preference get/set round-trip via AuthStorage
 * - Key helper functions
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function withEnv(
  vars: Record<string, string | undefined>,
  fn: () => void | Promise<void>,
): void | Promise<void> {
  const originals: Record<string, string | undefined> = {}
  for (const key of Object.keys(vars)) {
    originals[key] = process.env[key]
    if (vars[key] === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = vars[key]
    }
  }
  const restore = () => {
    for (const key of Object.keys(originals)) {
      if (originals[key] === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = originals[key]
      }
    }
  }

  try {
    const result = fn()
    if (result && typeof (result as Promise<void>).then === 'function') {
      return (result as Promise<void>).finally(restore)
    }
    restore()
  } catch (error) {
    restore()
    throw error
  }
}

function makeTmpAuth(data: Record<string, unknown> = {}): { authPath: string; cleanup: () => void } {
  const tmp = mkdtempSync(join(tmpdir(), 'gsd-provider-test-'))
  const authPath = join(tmp, 'auth.json')
  writeFileSync(authPath, JSON.stringify(data))
  return { authPath, cleanup: () => rmSync(tmp, { recursive: true, force: true }) }
}

function withCwd<T>(cwd: string, fn: () => T): T {
  const previous = process.cwd()
  process.chdir(cwd)
  try {
    return fn()
  } finally {
    process.chdir(previous)
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. resolveSearchProvider — 8 scenarios
// ═══════════════════════════════════════════════════════════════════════════

test('resolveSearchProvider returns tavily when only TAVILY_API_KEY is set', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth()
  try {
    withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: undefined }, () => {
      // Override preference read to use our temp auth (auto)
      const result = resolveSearchProvider('auto')
      assert.equal(result, 'tavily')
    })
  } finally {
    cleanup()
  }
})

test('resolveSearchProvider returns brave when only BRAVE_API_KEY is set', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: 'BSA-test' }, () => {
    const result = resolveSearchProvider('auto')
    assert.equal(result, 'brave')
  })
})

test('resolveSearchProvider returns searxng when only SEARXNG_BASE_URL is set', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: 'http://localhost:8086' }, () => {
    const result = resolveSearchProvider('auto')
    assert.equal(result, 'searxng')
  })
})

test('resolveSearchProvider returns tavily when both keys set and preference is auto', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: 'BSA-test' }, () => {
    const result = resolveSearchProvider('auto')
    assert.equal(result, 'tavily')
  })
})

test('resolveSearchProvider returns tavily when both keys set and preference is tavily', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: 'BSA-test' }, () => {
    const result = resolveSearchProvider('tavily')
    assert.equal(result, 'tavily')
  })
})

test('resolveSearchProvider returns brave when both keys set and preference is brave', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: 'BSA-test' }, () => {
    const result = resolveSearchProvider('brave')
    assert.equal(result, 'brave')
  })
})

test('explicit hosted providers win when credentialed and SearXNG is configured', async () => {
  const { resolveSearchProvider, resolveSearchProviderDetails } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: 'http://localhost:8086',
    },
    () => {
      for (const provider of ['tavily', 'brave', 'ollama'] as const) {
        assert.equal(resolveSearchProvider(provider), provider)
        assert.deepEqual(resolveSearchProviderDetails(provider), {
          preference: provider,
          provider,
        })
      }
    },
  )
})

test('explicit hosted providers fall back to SearXNG with unavailable notice when selected credential is missing', async () => {
  const { resolveSearchProviderDetails } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )

  withEnv(
    {
      TAVILY_API_KEY: undefined,
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: 'http://localhost:8086',
    },
    () => {
      assert.deepEqual(resolveSearchProviderDetails('tavily'), {
        preference: 'tavily',
        provider: 'searxng',
        notice: 'Selected Tavily is unavailable because TAVILY_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
      })
    },
  )

  withEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: undefined,
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: 'http://localhost:8086',
    },
    () => {
      assert.deepEqual(resolveSearchProviderDetails('brave'), {
        preference: 'brave',
        provider: 'searxng',
        notice: 'Selected Brave is unavailable because BRAVE_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
      })
    },
  )

  withEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: undefined,
      SEARXNG_BASE_URL: 'http://localhost:8086',
    },
    () => {
      assert.deepEqual(resolveSearchProviderDetails('ollama'), {
        preference: 'ollama',
        provider: 'searxng',
        notice: 'Selected Ollama Cloud is unavailable because OLLAMA_API_KEY is not set; using SearXNG from SEARXNG_BASE_URL.',
      })
    },
  )
})

test('explicit SearXNG without SEARXNG_BASE_URL returns setup guidance and no hosted fallback', async () => {
  const { resolveSearchProvider, resolveSearchProviderDetails } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: undefined,
    },
    () => {
      assert.equal(resolveSearchProvider('searxng'), null)
      assert.deepEqual(resolveSearchProviderDetails('searxng'), {
        preference: 'searxng',
        provider: null,
        setupGuidance: 'SearXNG is selected but SEARXNG_BASE_URL is not set. Set SEARXNG_BASE_URL to your local/self-hosted SearXNG base URL; hosted providers are not used for an explicit SearXNG selection.',
      })
    },
  )
})

test('preferences.md explicit hosted provider remains selected over env-based auto when credentialed and SearXNG is configured', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const tmp = mkdtempSync(join(tmpdir(), 'gsd-provider-pref-test-'))
  try {
    mkdirSync(join(tmp, '.gsd'), { recursive: true })
    writeFileSync(join(tmp, '.gsd', 'preferences.md'), '---\nsearch_provider: brave\n---\n')

    withEnv(
      {
        TAVILY_API_KEY: 'tvly-test',
        BRAVE_API_KEY: 'BSA-test',
        OLLAMA_API_KEY: 'ollama-test',
        SEARXNG_BASE_URL: 'http://localhost:8086',
      },
      () => withCwd(tmp, () => {
        assert.equal(resolveSearchProvider(), 'brave')
      }),
    )
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test('auto prefers SearXNG when SEARXNG_BASE_URL is configured with hosted keys', async () => {
  const { resolveSearchProvider, resolveSearchProviderDetails } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv(
    {
      TAVILY_API_KEY: 'tvly-test',
      BRAVE_API_KEY: 'BSA-test',
      OLLAMA_API_KEY: 'ollama-test',
      SEARXNG_BASE_URL: 'http://localhost:8086',
    },
    () => {
      assert.equal(resolveSearchProvider('auto'), 'searxng')
      assert.deepEqual(resolveSearchProviderDetails('auto'), {
        preference: 'auto',
        provider: 'searxng',
      })
    },
  )
})

test('resolveSearchProvider returns searxng when preference is searxng and base URL exists', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: 'http://localhost:8086' }, () => {
    const result = resolveSearchProvider('searxng')
    assert.equal(result, 'searxng')
  })
})

test('resolveSearchProvider returns null when neither key is set', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: undefined }, () => {
    const result = resolveSearchProvider('auto')
    assert.equal(result, null)
  })
})

test('resolveSearchProvider treats invalid preference as auto', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: 'BSA-test' }, () => {
    const result = resolveSearchProvider('google')
    assert.equal(result, 'tavily', 'invalid preference falls back to auto → tavily first')
  })
})

test('resolveSearchProvider falls back to other provider when preferred key missing', async () => {
  const { resolveSearchProvider } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  // Prefer tavily but only brave key exists → falls back to brave
  withEnv({ TAVILY_API_KEY: undefined, BRAVE_API_KEY: 'BSA-test' }, () => {
    const result = resolveSearchProvider('tavily')
    assert.equal(result, 'brave', 'falls back to brave when tavily preferred but key missing')
  })
  // Prefer brave but only tavily key exists → falls back to tavily
  withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: undefined }, () => {
    const result = resolveSearchProvider('brave')
    assert.equal(result, 'tavily', 'falls back to tavily when brave preferred but key missing')
  })

  // Prefer searxng but only tavily key exists → falls back to tavily
  withEnv({ TAVILY_API_KEY: 'tvly-test', BRAVE_API_KEY: undefined, OLLAMA_API_KEY: undefined, SEARXNG_BASE_URL: undefined }, () => {
    const result = resolveSearchProvider('searxng')
    assert.equal(result, 'tavily', 'falls back to tavily when searxng preferred but base URL missing')
  })
})

// ═══════════════════════════════════════════════════════════════════════════
// 2. Preference get/set round-trip
// ═══════════════════════════════════════════════════════════════════════════

test('getSearchProviderPreference returns auto when no preference stored', async () => {
  const { getSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth()
  try {
    const pref = getSearchProviderPreference(authPath)
    assert.equal(pref, 'auto')
  } finally {
    cleanup()
  }
})

test('getSearchProviderPreference reads from auth.json via AuthStorage', async () => {
  const { getSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth({
    search_provider: { type: 'api_key', key: 'tavily' },
  })
  try {
    const pref = getSearchProviderPreference(authPath)
    assert.equal(pref, 'tavily')
  } finally {
    cleanup()
  }
})

test('setSearchProviderPreference writes to auth.json via AuthStorage', async () => {
  const { getSearchProviderPreference, setSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth()
  try {
    setSearchProviderPreference('brave', authPath)
    const pref = getSearchProviderPreference(authPath)
    assert.equal(pref, 'brave')

    // Round-trip: change to tavily
    setSearchProviderPreference('tavily', authPath)
    assert.equal(getSearchProviderPreference(authPath), 'tavily')

    // Round-trip: change to auto
    setSearchProviderPreference('auto', authPath)
    assert.equal(getSearchProviderPreference(authPath), 'auto')
  } finally {
    cleanup()
  }
})

test('getSearchProviderPreference returns auto for invalid stored value', async () => {
  const { getSearchProviderPreference } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  const { authPath, cleanup } = makeTmpAuth({
    search_provider: { type: 'api_key', key: 'google' },
  })
  try {
    const pref = getSearchProviderPreference(authPath)
    assert.equal(pref, 'auto', 'invalid stored value falls back to auto')
  } finally {
    cleanup()
  }
})

// ═══════════════════════════════════════════════════════════════════════════
// 3. Key helper functions
// ═══════════════════════════════════════════════════════════════════════════

test('getTavilyApiKey reads from process.env.TAVILY_API_KEY', async () => {
  const { getTavilyApiKey } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ TAVILY_API_KEY: 'tvly-test-key' }, () => {
    assert.equal(getTavilyApiKey(), 'tvly-test-key')
  })
  withEnv({ TAVILY_API_KEY: undefined }, () => {
    assert.equal(getTavilyApiKey(), '')
  })
})

test('getBraveApiKey reads from process.env.BRAVE_API_KEY', async () => {
  const { getBraveApiKey } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ BRAVE_API_KEY: 'BSA-test-key' }, () => {
    assert.equal(getBraveApiKey(), 'BSA-test-key')
  })
  withEnv({ BRAVE_API_KEY: undefined }, () => {
    assert.equal(getBraveApiKey(), '')
  })
})

test('getSearxngBaseUrl reads from process.env.SEARXNG_BASE_URL', async () => {
  const { getSearxngBaseUrl } = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )
  withEnv({ SEARXNG_BASE_URL: 'http://localhost:8086' }, () => {
    assert.equal(getSearxngBaseUrl(), 'http://localhost:8086')
  })
  withEnv({ SEARXNG_BASE_URL: undefined }, () => {
    assert.equal(getSearxngBaseUrl(), '')
  })
})

// ═══════════════════════════════════════════════════════════════════════════
// 4. Boundary contract — S01→S02 public API surface
// ═══════════════════════════════════════════════════════════════════════════

test('provider.ts exports exactly the 9 expected functions', async () => {
  const provider = await import(
    '../resources/extensions/search-the-web/provider.ts'
  )

  const expectedExports = [
    'resolveSearchProvider',
    'getTavilyApiKey',
    'getBraveApiKey',
    'getSearxngBaseUrl',
    'braveHeaders',
    'getOllamaApiKey',
    'getSearchProviderPreference',
    'setSearchProviderPreference',
    'resolveSearchProviderDetails',
  ] as const

  // Each expected export exists and is a function
  for (const name of expectedExports) {
    assert.equal(typeof provider[name], 'function', `${name} should be an exported function`)
  }

  // No unexpected function exports (types are erased at runtime, so only check functions)
  const actualFunctions = Object.keys(provider).filter(
    (k) => typeof (provider as Record<string, unknown>)[k] === 'function',
  )
  assert.deepEqual(
    actualFunctions.sort(),
    [...expectedExports].sort(),
    'provider.ts should export exactly the 9 expected functions (no extra function exports)',
  )
})
