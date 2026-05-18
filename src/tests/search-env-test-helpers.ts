export const SEARCH_ENV_KEYS = [
  "TAVILY_API_KEY",
  "BRAVE_API_KEY",
  "OLLAMA_API_KEY",
  "SEARXNG_BASE_URL",
  "JINA_BASE_URL",
  "JINA_API_KEY",
] as const

export type SearchEnvKey = typeof SEARCH_ENV_KEYS[number]
export type SearchEnvVars = Partial<Record<SearchEnvKey, string | undefined>>

export function withSearchEnv<T>(
  vars: SearchEnvVars,
  fn: () => T | Promise<T>,
): T | Promise<T> {
  const originals: SearchEnvVars = {}

  for (const key of SEARCH_ENV_KEYS) {
    originals[key] = process.env[key]
    delete process.env[key]
  }

  for (const key of SEARCH_ENV_KEYS) {
    const value = vars[key]
    if (value !== undefined) {
      process.env[key] = value
    }
  }

  const restore = () => {
    for (const key of SEARCH_ENV_KEYS) {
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
