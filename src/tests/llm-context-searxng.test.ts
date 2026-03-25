import test from "node:test";
import assert from "node:assert/strict";

import { registerLLMContextTool } from "../resources/extensions/search-the-web/tool-llm-context.ts";

const ORIGINAL_ENV = {
  BRAVE_API_KEY: process.env.BRAVE_API_KEY,
  TAVILY_API_KEY: process.env.TAVILY_API_KEY,
  OLLAMA_API_KEY: process.env.OLLAMA_API_KEY,
  SEARXNG_BASE_URL: process.env.SEARXNG_BASE_URL,
  JINA_API_KEY: process.env.JINA_API_KEY,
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

  if (ORIGINAL_ENV.JINA_API_KEY === undefined) delete process.env.JINA_API_KEY;
  else process.env.JINA_API_KEY = ORIGINAL_ENV.JINA_API_KEY;
}

function createMockPI() {
  const toolsByName = new Map<string, any>();

  return {
    registerTool(tool: any) {
      if (typeof tool?.name === "string") {
        toolsByName.set(tool.name, tool);
      }
    },
    getRegisteredTool(name = "search_and_read") {
      return toolsByName.get(name);
    },
    writeTempFile: async (_content: string, _opts?: unknown) => "/tmp/llm-context-out.txt",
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

test("search_and_read uses SearXNG search results and fetches only the top maxUrls pages via the shared page reader", async () => {
  delete process.env.BRAVE_API_KEY;
  delete process.env.TAVILY_API_KEY;
  delete process.env.OLLAMA_API_KEY;
  delete process.env.JINA_API_KEY;
  process.env.SEARXNG_BASE_URL = "http://localhost:8086";

  const { captured, restore } = mockFetch((url) => {
    if (url.startsWith("http://localhost:8086/search")) {
      return new Response(JSON.stringify({
        query: "typescript handbook",
        results: [
          {
            url: "https://example.com/handbook",
            title: "TypeScript Handbook",
            content: "Handbook summary.",
            score: 0.97,
            publishedDate: "2025-01-10T10:00:00Z",
          },
          {
            url: "https://example.com/getting-started",
            title: "Getting Started",
            content: "Getting started summary.",
            score: 0.91,
            publishedDate: "2025-01-09T10:00:00Z",
          },
          {
            url: "https://example.com/deep-dive",
            title: "Deep Dive",
            content: "Deep dive summary.",
            score: 0.88,
            publishedDate: "2025-01-08T10:00:00Z",
          },
        ],
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url === "https://r.jina.ai/https://example.com/handbook") {
      return new Response(
        "Title: TypeScript Handbook\nURL Source: https://example.com/handbook\n\nTypeScript is a strongly typed language built on JavaScript. This handbook covers core language features and practical guidance.",
        { status: 200, headers: { "Content-Type": "text/plain" } },
      );
    }

    if (url === "https://r.jina.ai/https://example.com/getting-started") {
      return new Response(
        "Title: Getting Started\nURL Source: https://example.com/getting-started\n\nThis guide covers setup, tsconfig basics, compiler usage, and editor tooling for new TypeScript users in enough depth to pass extraction thresholds.",
        { status: 200, headers: { "Content-Type": "text/plain" } },
      );
    }

    assert.fail(`unexpected fetch URL: ${url}`);
  });

  try {
    const pi = createMockPI();
    registerLLMContextTool(pi as any);
    const tool = pi.getRegisteredTool();
    assert.ok(tool, "search_and_read tool should be registered");

    const result = await tool.execute(
      "call-searxng-llm-context",
      {
        query: "typescript handbook",
        maxTokens: 2048,
        maxUrls: 2,
        threshold: "strict",
        count: 10,
      },
      new AbortController().signal,
      () => {},
      { ui: { notify() {} } },
    );

    assert.equal(result.isError, undefined);
    assert.equal(result.details.provider, "searxng");
    assert.equal(result.details.sourceCount, 2, "should include only maxUrls sources");
    assert.equal(result.details.snippetCount, 2);
    assert.ok(result.details.estimatedTokens > 0);

    const searchRequest = captured.find((entry) => entry.url.startsWith("http://localhost:8086/search"));
    assert.ok(searchRequest, "should hit the SearXNG search endpoint");
    const searchUrl = new URL(searchRequest!.url);
    assert.equal(searchUrl.searchParams.get("format"), "json");
    assert.equal(searchUrl.searchParams.get("q"), "typescript handbook");

    const jinaFetches = captured
      .filter((entry) => entry.url.startsWith("https://r.jina.ai/"))
      .map((entry) => entry.url);
    assert.deepEqual(jinaFetches, [
      "https://r.jina.ai/https://example.com/handbook",
      "https://r.jina.ai/https://example.com/getting-started",
    ]);

    const text = result.content[0]?.type === "text" ? result.content[0].text : "";
    assert.match(text, /TypeScript Handbook/);
    assert.match(text, /Getting Started/);
    assert.doesNotMatch(text, /Deep Dive/);
  } finally {
    restore();
    restoreSearchEnv();
  }
});
