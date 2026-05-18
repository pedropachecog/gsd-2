import test from 'node:test'
import assert from 'node:assert/strict'

const PAGE_ENV_KEYS = [
  "JINA_BASE_URL",
  "JINA_API_KEY",
  "OLLAMA_API_KEY",
] as const

type PageEnvKey = typeof PAGE_ENV_KEYS[number]
type PageEnvVars = Partial<Record<PageEnvKey, string | undefined>>

function withPageEnv<T>(
  vars: PageEnvVars,
  fn: () => T | Promise<T>,
): T | Promise<T> {
  const originals: PageEnvVars = {}

  for (const key of PAGE_ENV_KEYS) {
    originals[key] = process.env[key]
    delete process.env[key]
  }

  for (const key of PAGE_ENV_KEYS) {
    const value = vars[key]
    if (value !== undefined) {
      process.env[key] = value
    }
  }

  const restore = () => {
    for (const key of PAGE_ENV_KEYS) {
      const original = originals[key]
      if (original === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = original
      }
    }
  }

  try {
    const result = fn()
    if (result && typeof (result as Promise<T>).then === "function") {
      return (result as Promise<T>).finally(restore)
    }
    restore()
    return result
  } catch (error) {
    restore()
    throw error
  }
}

test('auto uses self-hosted Jina when JINA_BASE_URL is configured', async () => {
  const { resolvePageExtractionProviderDetails } = await import(
    '../resources/extensions/search-the-web/page-extraction-provider.ts'
  )

  withPageEnv(
    {
      JINA_BASE_URL: '  http://127.0.0.1:3000/// ',
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('auto'), {
        preference: 'auto',
        primary: 'self-hosted-jina',
        hosted: false,
        baseUrl: 'http://127.0.0.1:3000',
      })
    },
  )
})

test('auto uses direct extraction without JINA_BASE_URL even when hosted keys exist', async () => {
  const { resolvePageExtractionProviderDetails } = await import(
    '../resources/extensions/search-the-web/page-extraction-provider.ts'
  )

  withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: 'jina-test-key',
      OLLAMA_API_KEY: 'ollama-test-key',
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('auto'), {
        preference: 'auto',
        primary: 'direct',
        hosted: false,
      })
    },
  )
})

test('explicit hosted Jina requires JINA_API_KEY and never implies self-hosted routing', async () => {
  const { resolvePageExtractionProviderDetails } = await import(
    '../resources/extensions/search-the-web/page-extraction-provider.ts'
  )

  withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: 'jina-test-key',
      OLLAMA_API_KEY: undefined,
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('jina-hosted'), {
        preference: 'jina-hosted',
        primary: 'hosted-jina',
        hosted: true,
        baseUrl: 'https://r.jina.ai',
        notice: 'Hosted Jina Reader was explicitly selected; requested URLs are sent to the hosted Jina service.',
      })
    },
  )

  withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('jina-hosted'), {
        preference: 'jina-hosted',
        primary: 'direct',
        hosted: false,
        setupGuidance: 'Hosted Jina Reader is selected but JINA_API_KEY is not set. JINA_API_KEY is hosted-only; set JINA_BASE_URL for self-hosted Jina Reader or choose direct extraction.',
      })
    },
  )
})

test('explicit Ollama Cloud requires OLLAMA_API_KEY', async () => {
  const { resolvePageExtractionProviderDetails } = await import(
    '../resources/extensions/search-the-web/page-extraction-provider.ts'
  )

  withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: 'ollama-test-key',
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('ollama-cloud'), {
        preference: 'ollama-cloud',
        primary: 'ollama-cloud',
        hosted: true,
        notice: 'Ollama Cloud web fetch was explicitly selected; requested URLs are sent to Ollama Cloud.',
      })
    },
  )

  withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('ollama-cloud'), {
        preference: 'ollama-cloud',
        primary: 'direct',
        hosted: false,
        setupGuidance: 'Ollama Cloud fetch is selected but OLLAMA_API_KEY is not set. Set OLLAMA_API_KEY to use the hosted compatibility path or choose direct extraction.',
      })
    },
  )
})

test('explicit direct always uses direct extraction', async () => {
  const { resolvePageExtractionProviderDetails } = await import(
    '../resources/extensions/search-the-web/page-extraction-provider.ts'
  )

  withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'jina-test-key',
      OLLAMA_API_KEY: 'ollama-test-key',
    },
    () => {
      assert.deepEqual(resolvePageExtractionProviderDetails('direct'), {
        preference: 'direct',
        primary: 'direct',
        hosted: false,
      })
    },
  )
})

test('normalizes JINA_BASE_URL and builds Reader-compatible URLs', async () => {
  const {
    buildJinaReaderUrl,
    normalizeJinaBaseUrl,
  } = await import('../resources/extensions/search-the-web/page-extraction-provider.ts')

  assert.equal(normalizeJinaBaseUrl('  http://127.0.0.1:3000/// '), 'http://127.0.0.1:3000')
  assert.equal(
    buildJinaReaderUrl('  http://127.0.0.1:3000/// ', 'https://example.com/a'),
    'http://127.0.0.1:3000/https://example.com/a',
  )
})
