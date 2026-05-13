import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ORIGINAL_GSD_HOME = process.env.GSD_HOME;
const TEST_GSD_HOME = mkdtempSync(join(tmpdir(), "gsd-searxng-home-"));
mkdirSync(join(TEST_GSD_HOME, "agent"), { recursive: true });
process.env.GSD_HOME = TEST_GSD_HOME;

test.after(() => {
  if (ORIGINAL_GSD_HOME === undefined) delete process.env.GSD_HOME;
  else process.env.GSD_HOME = ORIGINAL_GSD_HOME;
  rmSync(TEST_GSD_HOME, { recursive: true, force: true });
});

const ORIGINAL_ENV = {
  BRAVE_API_KEY: process.env.BRAVE_API_KEY,
  TAVILY_API_KEY: process.env.TAVILY_API_KEY,
  OLLAMA_API_KEY: process.env.OLLAMA_API_KEY,
  SEARXNG_BASE_URL: process.env.SEARXNG_BASE_URL,
};

function restoreSearchEnv() {
  if (ORIGINAL_ENV.BRAVE_API_KEY === undefined) delete process.env.BRAVE_API_KEY;
  else process.env.BRAVE_API_KEY = ORIGINAL_ENV.BRAVE_API_KEY;

  if (ORIGINAL_ENV.TAVILY_API_KEY === undefined) delete process.env.TAVILY_API_KEY;
  else process.env.TAVILY_API_KEY = ORIGINAL_ENV.TAVILY_API_KEY;

  if (ORIGINAL_ENV.OLLAMA_API_KEY === undefined) delete process.env.OLLAMA_API_KEY;
  else process.env.OLLAMA_API_KEY = ORIGINAL_ENV.OLLAMA_API_KEY;

  if (ORIGINAL_ENV.SEARXNG_BASE_URL === undefined) delete process.env.SEARXNG_BASE_URL;
  else process.env.SEARXNG_BASE_URL = ORIGINAL_ENV.SEARXNG_BASE_URL;
}

function createMockPI() {
  const toolsByName = new Map<string, any>();

  return {
    registerCommand(_name: string, _command: unknown) {},
    registerTool(tool: any) {
      if (typeof tool?.name === "string") {
        toolsByName.set(tool.name, tool);
      }
    },
    getRegisteredTool(name = "search-the-web") {
      return toolsByName.get(name);
    },
    writeTempFile: async (_content: string, _opts?: unknown) => "/tmp/search-out.txt",
  };
}

function mockFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init?: RequestInit }> = [];

  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    captured.push({ url, init });
    return handler(url, init);
  };

  return {
    captured,
    restore() {
      globalThis.fetch = originalFetch;
    },
  };
}

async function loadSearchModules() {
  const toolModule = await import("../resources/extensions/search-the-web/tool-search.ts");
  const providerModule = await import("../resources/extensions/search-the-web/provider.ts");
  return {
    registerSearchTool: toolModule.registerSearchTool,
    setSearchProviderPreference: providerModule.setSearchProviderPreference,
  };
}

test("search-the-web uses SearXNG /search JSON endpoint, maps results, and ignores number_of_results=0", async () => {
  delete process.env.BRAVE_API_KEY;
  delete process.env.TAVILY_API_KEY;
  delete process.env.OLLAMA_API_KEY;
  process.env.SEARXNG_BASE_URL = "http://localhost:8086/";

  const { captured, restore } = mockFetch(() => new Response(JSON.stringify({
    query: "site:example.com typescript release notes",
    number_of_results: 0,
    answers: ["A concise answer from SearXNG."],
    results: [
      {
        url: "https://example.com/releases/typescript-5-9",
        title: "TypeScript 5.9",
        content: "Release notes for TypeScript 5.9.",
        score: 1.0,
        publishedDate: "2025-03-01T10:00:00Z",
      },
      {
        url: "https://example.com/releases/typescript-5-9",
        title: "TypeScript 5.9 duplicate",
        content: "Duplicate row that should be deduped.",
        score: 0.8,
      },
      {
        url: "https://example.com/blog/ts-roadmap",
        title: "Roadmap",
        content: "Roadmap summary.",
        score: 0.7,
        pubdate: "2025-02-10T08:00:00Z",
      },
    ],
  }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  }));

  try {
    const { registerSearchTool } = await loadSearchModules();
    const pi = createMockPI();
    registerSearchTool(pi as any);
    const tool = pi.getRegisteredTool();
    assert.ok(tool, "search tool should be registered");

    const result = await tool.execute(
      "call-searxng-search",
      {
        query: "typescript release notes",
        domain: "example.com",
        freshness: "week",
        summary: true,
      },
      new AbortController().signal,
      () => {},
      { ui: { notify() {} } },
    );

    assert.equal(result.isError, undefined);
    assert.equal(captured.length, 1, "should issue one SearXNG search request");

    const requestUrl = new URL(captured[0].url);
    assert.equal(requestUrl.origin + requestUrl.pathname, "http://localhost:8086/search");
    assert.equal(requestUrl.searchParams.get("format"), "json");
    assert.equal(requestUrl.searchParams.get("q"), "site:example.com typescript release notes");
    assert.equal(requestUrl.searchParams.get("time_range"), "week");

    assert.equal(result.details.provider, "searxng");
    assert.equal(result.details.count, 2, "duplicate URLs should be deduplicated");
    assert.equal(result.details.hasSummary, true, "SearXNG answers should surface as summary text");
    assert.equal(result.details.results[0].url, "https://example.com/releases/typescript-5-9");
    assert.equal(result.details.results[0].description, "Release notes for TypeScript 5.9.");
    assert.equal(result.details.results[1].url, "https://example.com/blog/ts-roadmap");
  } finally {
    restore();
    restoreSearchEnv();
  }
});

test("explicit SearXNG without SEARXNG_BASE_URL returns setup guidance", async () => {
  process.env.BRAVE_API_KEY = "BSA-test";
  process.env.TAVILY_API_KEY = "tvly-test";
  process.env.OLLAMA_API_KEY = "ollama-test";
  delete process.env.SEARXNG_BASE_URL;

  const { captured, restore } = mockFetch(() => {
    throw new Error("hosted provider URL should not be fetched");
  });

  try {
    const { registerSearchTool, setSearchProviderPreference } = await loadSearchModules();
    setSearchProviderPreference("searxng");

    const pi = createMockPI();
    registerSearchTool(pi as any);
    const tool = pi.getRegisteredTool();
    assert.ok(tool, "search tool should be registered");

    const result = await tool.execute(
      "call-searxng-missing-base",
      {
        query: "typescript release notes",
        freshness: "week",
      },
      new AbortController().signal,
      () => {},
      { ui: { notify() {} } },
    );

    assert.equal(result.isError, true);
    assert.equal(captured.length, 0, "hosted provider URLs are not fetched for explicit SearXNG without a base URL");
    assert.match(
      result.content[0].text,
      /Web search unavailable: SearXNG is selected but SEARXNG_BASE_URL is not set/,
    );
    assert.equal(result.details.error, "SearXNG setup required");
  } finally {
    restore();
    restoreSearchEnv();
  }
});
