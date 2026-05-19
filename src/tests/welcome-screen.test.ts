/**
 * Welcome screen unit tests.
 */

import test from 'node:test'
import assert from 'node:assert/strict'

import { printWelcomeScreen } from '../../dist/welcome-screen.js'

function capture(opts: Parameters<typeof printWelcomeScreen>[0]): string {
  const chunks: string[] = []
  const original = process.stderr.write.bind(process.stderr)
  ;(process.stderr as any).write = (chunk: string) => { chunks.push(chunk); return true }
  const origIsTTY = (process.stderr as any).isTTY
  ;(process.stderr as any).isTTY = true

  try {
    printWelcomeScreen(opts)
  } finally {
    ;(process.stderr as any).write = original
    ;(process.stderr as any).isTTY = origIsTTY
  }

  return chunks.join('')
}

function withEnv(vars: Record<string, string | undefined>, fn: () => void): void {
  const saved: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(vars)) {
    saved[key] = process.env[key]
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  try {
    fn()
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

const WELCOME_PROVIDER_ENV = {
  SEARXNG_BASE_URL: undefined,
  NEULEDGE_CONTEXT_BIN: undefined,
  JINA_BASE_URL: undefined,
  BRAVE_API_KEY: undefined,
  TAVILY_API_KEY: undefined,
  CONTEXT7_API_KEY: undefined,
  JINA_API_KEY: undefined,
  OLLAMA_API_KEY: undefined,
} satisfies Record<string, string | undefined>

function strip(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/\x1b\[[0-9;]*m/g, '')
}

test('renders GSD logo', () => {
  const out = strip(capture({ version: '1.0.0' }))
  assert.ok(out.includes('██'), 'logo block characters missing')
})

test('renders version', () => {
  const out = strip(capture({ version: '2.38.0' }))
  assert.ok(out.includes('v2.38.0'), 'version missing')
  assert.ok(out.includes('Get Shit Done'), 'brand name missing')
})

test('renders model and provider', () => {
  const out = strip(capture({ version: '1.0.0', modelName: 'claude-opus-4-6', provider: 'Anthropic' }))
  assert.ok(out.includes('claude-opus-4-6'), 'model name missing')
  assert.ok(out.includes('Anthropic'), 'provider missing')
})

test('renders cwd hint', () => {
  const out = strip(capture({ version: '1.0.0' }))
  assert.ok(out.includes('/gsd to begin'), 'hint line missing')
})

test('skips when not a TTY', () => {
  const chunks: string[] = []
  const original = process.stderr.write.bind(process.stderr)
  ;(process.stderr as any).write = (chunk: string) => { chunks.push(chunk); return true }
  const origIsTTY = (process.stderr as any).isTTY
  ;(process.stderr as any).isTTY = false

  try {
    printWelcomeScreen({ version: '1.0.0' })
    assert.equal(chunks.join(''), '', 'should produce no output when not TTY')
  } finally {
    ;(process.stderr as any).write = original
    ;(process.stderr as any).isTTY = origIsTTY
  }
})

test('renders without model or provider', () => {
  const out = strip(capture({ version: '3.0.0' }))
  assert.ok(out.includes('v3.0.0'), 'version missing when no model provided')
})

test('renders local readiness badges first for local-only services', () => {
  withEnv({
    ...WELCOME_PROVIDER_ENV,
    SEARXNG_BASE_URL: 'http://localhost:8080',
    NEULEDGE_CONTEXT_BIN: '/usr/local/bin/neuledge',
    JINA_BASE_URL: 'http://127.0.0.1:3000',
  }, () => {
    const out = strip(capture({ version: '1.0.0' }))
    assert.ok(out.includes('SearXNG local'), 'SearXNG local badge missing')
    assert.ok(out.includes('Neuledge local'), 'Neuledge local badge missing')
    assert.ok(out.includes('Jina self-hosted'), 'Jina self-hosted badge missing')
    assert.ok(!out.includes('Brave cloud'), 'cloud badge should not render without cloud env')
  })
})

test('renders cloud badges only when cloud providers are configured', () => {
  withEnv({
    ...WELCOME_PROVIDER_ENV,
    BRAVE_API_KEY: 'brave-test',
    TAVILY_API_KEY: 'tavily-test',
    CONTEXT7_API_KEY: 'context7-test',
    JINA_API_KEY: 'jina-test',
    OLLAMA_API_KEY: 'ollama-test',
  }, () => {
    const out = strip(capture({ version: '1.0.0' }))
    assert.ok(out.includes('Brave cloud'), 'Brave cloud badge missing')
    assert.ok(out.includes('Tavily cloud'), 'Tavily cloud badge missing')
    assert.ok(out.includes('Context7 cloud'), 'Context7 cloud badge missing')
    assert.ok(out.includes('Jina cloud'), 'Jina cloud badge missing')
    assert.ok(out.includes('Ollama Cloud fallback'), 'Ollama cloud fallback badge missing')
    assert.ok(!out.includes('SearXNG local'), 'local badge should not render without local env')
  })
})

test('renders local readiness before cloud availability when both are configured', () => {
  withEnv({
    ...WELCOME_PROVIDER_ENV,
    SEARXNG_BASE_URL: 'http://localhost:8080',
    NEULEDGE_CONTEXT_BIN: '/usr/local/bin/neuledge',
    JINA_BASE_URL: 'http://127.0.0.1:3000',
    BRAVE_API_KEY: 'brave-test',
    TAVILY_API_KEY: 'tavily-test',
    CONTEXT7_API_KEY: 'context7-test',
    JINA_API_KEY: 'jina-test',
    OLLAMA_API_KEY: 'ollama-test',
  }, () => {
    const out = strip(capture({ version: '1.0.0' }))
    assert.ok(out.indexOf('SearXNG local') < out.indexOf('Brave cloud'), 'local badges should appear first')
    assert.ok(out.indexOf('Jina self-hosted') < out.indexOf('Jina cloud'), 'self-hosted Jina should appear before cloud Jina')
    assert.ok(out.indexOf('Context7 cloud') < out.indexOf('Ollama Cloud fallback'), 'cloud badges should keep compact order')
  })
})
