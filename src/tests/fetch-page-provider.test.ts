import test from 'node:test'
import assert from 'node:assert/strict'

import { fetchOnePage, registerFetchPageTool } from '../resources/extensions/search-the-web/tool-fetch-page.ts'
import { withSearchEnv } from './search-env-test-helpers.ts'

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
  return withSearchEnv(vars, fn)
}

function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const originalFetch = globalThis.fetch
  const captured: Array<{ url: string; init?: RequestInit }> = []

  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url
    captured.push({ url, init })
    return handler(url, init)
  }

  return {
    captured,
    restore() {
      globalThis.fetch = originalFetch
    },
  }
}

function directHtml(title = "Direct Page", body = "Direct extraction content that is long enough to pass the page content extraction threshold.") {
  return `<!doctype html><html><head><title>${title}</title></head><body><main><p>${body}</p></main></body></html>`
}

function createMockPI() {
  const toolsByName = new Map<string, any>()

  return {
    registerTool(tool: any) {
      if (typeof tool?.name === "string") toolsByName.set(tool.name, tool)
    },
    getRegisteredTool(name = "fetch_page") {
      return toolsByName.get(name)
    },
    writeTempFile: async (_content: string, _opts?: unknown) => "/tmp/fetch-page-out.txt",
  }
}

async function executeRegisteredFetchPage(params: Record<string, unknown>) {
  const pi = createMockPI()
  registerFetchPageTool(pi as any)
  const tool = pi.getRegisteredTool()
  assert.ok(tool, 'fetch_page tool should be registered')

  return tool.execute(
    'call-fetch-page-provider-matrix',
    params,
    new AbortController().signal,
    () => {},
    { ui: { notify() {} } },
  )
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

test('fetchOnePage auto calls self-hosted Jina from JINA_BASE_URL without hosted authorization', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url === 'http://127.0.0.1:3000/https://example.com/self-hosted') {
          return new Response(
            'Title: Self Hosted\nURL Source: https://example.com/self-hosted\n\nSelf-hosted Jina content that is clean and useful for local page extraction.',
            { status: 200, headers: { 'Content-Type': 'text/plain' } },
          )
        }
        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await fetchOnePage('https://example.com/self-hosted', {})
        assert.equal(result.source, 'self-hosted-jina')
        assert.equal(result.title, 'Self Hosted')
        assert.match(result.content, /Self-hosted Jina content/)
        assert.equal(captured.length, 1)
        assert.equal((captured[0].init?.headers as Record<string, string>).Authorization, undefined)
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page auto uses self-hosted Jina from JINA_BASE_URL and keeps content clean', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url, init) => {
        if (url === 'http://127.0.0.1:3000/https://example.com/handbook') {
          const headers = init?.headers as Record<string, string>
          assert.equal(headers.Authorization, undefined)
          assert.equal(headers.Accept, 'text/plain')
          assert.equal(headers['X-Return-Format'], 'markdown')
          return new Response(
            'Title: Local Handbook\nURL Source: https://example.com/handbook\n\nSelf-hosted Jina extracted handbook content with enough useful text for the registered fetch_page result path.',
            { status: 200, headers: { 'Content-Type': 'text/plain' } },
          )
        }

        if (url.startsWith('https://r.jina.ai/') || url === 'https://ollama.com/api/web_fetch') {
          assert.fail(`hosted provider should not be fetched in auto mode with JINA_BASE_URL: ${url}`)
        }

        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await executeRegisteredFetchPage({
          url: 'https://example.com/handbook',
          maxChars: 8000,
        })

        assert.equal(result.isError, undefined)
        assert.equal(result.details.source, 'self-hosted-jina')
        assert.equal(captured[0].url, 'http://127.0.0.1:3000/https://example.com/handbook')
        assert.equal(captured.length, 1)

        const text = result.content[0]?.type === 'text' ? result.content[0].text : ''
        assert.match(text, /Self-hosted Jina extracted handbook content/)
        assert.doesNotMatch(text, /^Using self-hosted Jina/)
        assert.doesNotMatch(text, /^Jina failed/)
      } finally {
        restore()
      }
    },
  )
})

test('fetchOnePage auto uses direct extraction when JINA_BASE_URL is unset even with hosted keys', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url === 'https://example.com/direct') {
          return new Response(directHtml(), { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        assert.fail(`auto mode should not call hosted extraction: ${url}`)
      })

      try {
        const result = await fetchOnePage('https://example.com/direct', {})
        assert.equal(result.source, 'direct')
        assert.match(result.content, /Direct extraction content/)
        assert.deepEqual(captured.map((entry) => entry.url), ['https://example.com/direct'])
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page auto uses direct extraction without JINA_BASE_URL even when hosted keys exist', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url.startsWith('https://r.jina.ai/') || url === 'https://ollama.com/api/web_fetch') {
          assert.fail(`hosted provider should not be fetched in auto direct mode: ${url}`)
        }

        if (url === 'https://example.com/handbook') {
          return new Response(
            directHtml('Direct Handbook', 'Direct extraction content is selected before any hosted provider even when dummy hosted credentials exist.'),
            { status: 200, headers: { 'Content-Type': 'text/html' } },
          )
        }

        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await executeRegisteredFetchPage({
          url: 'https://example.com/handbook',
          maxChars: 8000,
        })

        assert.equal(result.isError, undefined)
        assert.equal(result.details.source, 'direct')
        assert.deepEqual(captured.map((entry) => entry.url), ['https://example.com/handbook'])
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page cache preserves explicit missing-provider setup guidance', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url === 'https://example.com/cache-guidance') {
          return new Response(
            directHtml('Cache Guidance', 'Direct extraction content is long enough for both cache identity paths to return useful content.'),
            { status: 200, headers: { 'Content-Type': 'text/html' } },
          )
        }

        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const autoResult = await executeRegisteredFetchPage({
          url: 'https://example.com/cache-guidance',
          maxChars: 8000,
        })
        assert.equal(autoResult.details.source, 'direct')
        assert.equal(autoResult.details.providerWarning, undefined)

        const hostedResult = await executeRegisteredFetchPage({
          url: 'https://example.com/cache-guidance',
          maxChars: 8000,
          provider: 'jina-hosted',
        })
        assert.equal(hostedResult.details.source, 'direct')
        assert.match(hostedResult.details.providerWarning, /Hosted Jina Reader is selected but JINA_API_KEY is not set/)
        assert.equal(captured.length, 2)
      } finally {
        restore()
      }
    },
  )
})

test('self-hosted Jina failure falls back to direct extraction only with structured warning', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url === 'http://127.0.0.1:3000/https://example.com/fallback') {
          return new Response('reader failed', { status: 500, statusText: 'Internal Server Error' })
        }
        if (url === 'https://example.com/fallback') {
          return new Response(directHtml('Fallback Page'), { status: 200, headers: { 'Content-Type': 'text/html' } })
        }
        assert.fail(`unexpected hosted fallback URL: ${url}`)
      })

      try {
        const result = await fetchOnePage('https://example.com/fallback', {})
        assert.equal(result.source, 'direct')
        assert.match(result.providerWarning ?? '', /Self-hosted Jina failed: Jina HTTP 500; used direct extraction\./)
        assert.deepEqual(captured.map((entry) => entry.url), [
          'http://127.0.0.1:3000/https://example.com/fallback',
          'https://example.com/fallback',
        ])
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page self-hosted Jina failure falls back to direct with details warning', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url === 'http://127.0.0.1:3000/https://example.com/fallback-tool') {
          return new Response('reader failed', { status: 500 })
        }

        if (url === 'https://example.com/fallback-tool') {
          return new Response(
            directHtml('Fallback Tool', 'Direct fallback content is returned after a self-hosted Jina failure without crossing hosted provider boundaries.'),
            { status: 200, headers: { 'Content-Type': 'text/html' } },
          )
        }

        if (url.startsWith('https://r.jina.ai/') || url === 'https://ollama.com/api/web_fetch') {
          assert.fail(`hosted provider should not be fetched after self-hosted failure: ${url}`)
        }

        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await executeRegisteredFetchPage({
          url: 'https://example.com/fallback-tool',
          maxChars: 8000,
        })

        assert.equal(result.isError, undefined)
        assert.equal(result.details.source, 'direct')
        assert.equal(result.details.jinaError, 'Jina HTTP 500')
        assert.match(result.details.providerWarning, /Self-hosted Jina failed: Jina HTTP 500; used direct extraction\./)
        assert.deepEqual(captured.map((entry) => entry.url), [
          'http://127.0.0.1:3000/https://example.com/fallback-tool',
          'https://example.com/fallback-tool',
        ])
      } finally {
        restore()
      }
    },
  )
})

test('explicit hosted Jina uses r.jina.ai and hosted authorization only', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: undefined,
    },
    async () => {
      const authScheme = 'Bearer'
      const { captured, restore } = mockFetch((url, init) => {
        if (url === 'https://r.jina.ai/https://example.com/hosted') {
          assert.equal((init?.headers as Record<string, string>).Authorization, `${authScheme} hosted-jina-key`)
          return new Response(
            'Title: Hosted Jina\nURL Source: https://example.com/hosted\n\nHosted Jina content from an explicit compatibility path.',
            { status: 200, headers: { 'Content-Type': 'text/plain' } },
          )
        }
        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await fetchOnePage('https://example.com/hosted', { providerPreference: 'jina-hosted' })
        assert.equal(result.source, 'hosted-jina')
        assert.equal(captured.length, 1)
      } finally {
        restore()
      }
    },
  )
})

test('explicit Ollama Cloud uses web_fetch only when selected', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: undefined,
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const authScheme = 'Bearer'
      const { captured, restore } = mockFetch((url, init) => {
        if (url === 'https://ollama.com/api/web_fetch') {
          assert.equal((init?.headers as Record<string, string>).Authorization, `${authScheme} ollama-key`)
          assert.equal(JSON.parse(String(init?.body)).url, 'https://example.com/ollama')
          return new Response(JSON.stringify({
            title: 'Ollama Cloud',
            content: 'Ollama Cloud explicit fetch content that is long enough for the result path.',
          }), { status: 200, headers: { 'Content-Type': 'application/json' } })
        }
        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await fetchOnePage('https://example.com/ollama', { providerPreference: 'ollama-cloud' })
        assert.equal(result.source, 'ollama-cloud')
        assert.equal(captured.length, 1)
      } finally {
        restore()
      }
    },
  )
})

test('blocked private URLs fail before any provider dispatch', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        assert.fail(`blocked URL should not be fetched: ${url}`)
      })

      try {
        await assert.rejects(
          () => fetchOnePage('http://localhost/admin', { providerPreference: 'jina-hosted' }),
          /Blocked URL: requests to private\/internal addresses are not allowed\./,
        )
        assert.equal(captured.length, 0)
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page passes provider parameter into fetchOnePage', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: undefined,
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: undefined,
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url === 'https://r.jina.ai/https://example.com/tool-provider') {
          return new Response(
            'Title: Tool Hosted\nURL Source: https://example.com/tool-provider\n\nExplicit provider content returned through the registered fetch page tool.',
            { status: 200, headers: { 'Content-Type': 'text/plain' } },
          )
        }
        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const pi = createMockPI()
        registerFetchPageTool(pi as any)
        const tool = pi.getRegisteredTool()
        assert.ok(tool, 'fetch_page tool should be registered')
        assert.deepEqual(tool.parameters.properties.provider.default, 'auto')

        const result = await tool.execute(
          'call-fetch-page-provider',
          {
            url: 'https://example.com/tool-provider',
            maxChars: 8000,
            provider: 'jina-hosted',
          },
          new AbortController().signal,
          () => {},
          { ui: { notify() {} } },
        )

        assert.equal(result.isError, undefined)
        assert.equal(result.details.source, 'hosted-jina')
        assert.equal(captured[0].url, 'https://r.jina.ai/https://example.com/tool-provider')
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page explicit Ollama Cloud uses web_fetch only when provider is selected', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const authScheme = 'Bearer'
      const { captured, restore } = mockFetch((url, init) => {
        if (url === 'https://ollama.com/api/web_fetch') {
          assert.equal((init?.headers as Record<string, string>).Authorization, `${authScheme} ollama-key`)
          assert.equal(JSON.parse(String(init?.body)).url, 'https://example.com/tool-ollama')
          return new Response(JSON.stringify({
            title: 'Tool Ollama Cloud',
            content: 'Explicit Ollama Cloud provider content returned through the registered fetch_page tool path.',
          }), { status: 200, headers: { 'Content-Type': 'application/json' } })
        }

        assert.fail(`unexpected fetch URL: ${url}`)
      })

      try {
        const result = await executeRegisteredFetchPage({
          url: 'https://example.com/tool-ollama',
          maxChars: 8000,
          provider: 'ollama-cloud',
        })

        assert.equal(result.isError, undefined)
        assert.equal(result.details.source, 'ollama-cloud')
        assert.deepEqual(captured.map((entry) => entry.url), ['https://ollama.com/api/web_fetch'])
      } finally {
        restore()
      }
    },
  )
})

test('registered fetch_page blocks private URLs before any provider dispatch', async () => {
  await withPageEnv(
    {
      JINA_BASE_URL: 'http://127.0.0.1:3000',
      JINA_API_KEY: 'hosted-jina-key',
      OLLAMA_API_KEY: 'ollama-key',
    },
    async () => {
      const blockedUrls = [
        'http://localhost/admin',
        'http://10.0.0.5/admin',
        'http://169.254.169.254/latest/meta-data',
      ]

      for (const blockedUrl of blockedUrls) {
        const { captured, restore } = mockFetch((url) => {
          assert.fail(`blocked URL should not reach any extraction provider: ${url}`)
        })

        try {
          const result = await executeRegisteredFetchPage({
            url: blockedUrl,
            maxChars: 8000,
            provider: 'jina-hosted',
          })

          assert.equal(result.isError, true)
          assert.equal(result.details.error, 'SSRF blocked')
          assert.equal(result.details.url, blockedUrl)
          assert.equal(captured.length, 0)
        } finally {
          restore()
        }
      }
    },
  )
})
