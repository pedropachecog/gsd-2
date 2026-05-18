import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { registerLLMContextTool } from "../resources/extensions/search-the-web/tool-llm-context.ts";
import { withSearchEnv } from "./search-env-test-helpers.ts";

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

async function withJinaEnv<T>(value: string | undefined, fn: () => Promise<T>): Promise<T> {
  const original = process.env.JINA_API_KEY;
  if (value === undefined) delete process.env.JINA_API_KEY;
  else process.env.JINA_API_KEY = value;

  try {
    return await fn();
  } finally {
    if (original === undefined) delete process.env.JINA_API_KEY;
    else process.env.JINA_API_KEY = original;
  }
}

function withCwd<T>(cwd: string, fn: () => T | Promise<T>): T | Promise<T> {
  const previous = process.cwd();
  process.chdir(cwd);
  const restore = () => {
    process.chdir(previous);
  };

  try {
    const result = fn();
    if (result && typeof (result as Promise<T>).then === "function") {
      return (result as Promise<T>).finally(restore);
    }
    restore();
    return result;
  } catch (error) {
    restore();
    throw error;
  }
}

async function withSearchProviderPreference<T>(
  preference: "auto" | "tavily" | "brave" | "ollama" | "searxng",
  fn: () => Promise<T>,
): Promise<T> {
  const tmp = mkdtempSync(join(tmpdir(), "gsd-llm-context-pref-"));
  try {
    mkdirSync(join(tmp, ".gsd"), { recursive: true });
    writeFileSync(join(tmp, ".gsd", "preferences.md"), `---\nsearch_provider: ${preference}\n---\n`);
    return await withCwd(tmp, fn);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

test("search_and_read uses SearXNG search results and fetches only the top maxUrls pages via the shared page reader", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: undefined,
      TAVILY_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
      SEARXNG_BASE_URL: "http://localhost:8086",
    },
    async () => withJinaEnv(undefined, async () => {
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

        if (url === "https://example.com/handbook") {
          return new Response(
            "<html><head><title>TypeScript Handbook</title></head><body><main><p>TypeScript is a strongly typed language built on JavaScript. This handbook covers core language features and practical guidance.</p></main></body></html>",
            { status: 200, headers: { "Content-Type": "text/html" } },
          );
        }

        if (url === "https://example.com/getting-started") {
          return new Response(
            "<html><head><title>Getting Started</title></head><body><main><p>This guide covers setup, tsconfig basics, compiler usage, and editor tooling for new TypeScript users in enough depth to pass extraction thresholds.</p></main></body></html>",
            { status: 200, headers: { "Content-Type": "text/html" } },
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
        assert.equal(result.details.providerPreference, "auto");
        assert.equal(result.details.sourceCount, 2, "should include only maxUrls sources");
        assert.equal(result.details.snippetCount, 2);
        assert.ok(result.details.estimatedTokens > 0);

        const searchRequest = captured.find((entry) => entry.url.startsWith("http://localhost:8086/search"));
        assert.ok(searchRequest, "should hit the SearXNG search endpoint");
        const searchUrl = new URL(searchRequest!.url);
        assert.equal(searchUrl.searchParams.get("format"), "json");
        assert.equal(searchUrl.searchParams.get("q"), "typescript handbook");

        const pageFetches = captured
          .filter((entry) => entry.url.startsWith("https://example.com/"))
          .map((entry) => entry.url);
        assert.deepEqual(pageFetches, [
          "https://example.com/handbook",
          "https://example.com/getting-started",
        ]);

        const text = result.content[0]?.type === "text" ? result.content[0].text : "";
        assert.match(text, /TypeScript Handbook/);
        assert.match(text, /Getting Started/);
        assert.doesNotMatch(text, /Deep Dive/);
      } finally {
        restore();
      }
    }),
  );
});

test("search_and_read uses self-hosted Jina for SearXNG result pages when JINA_BASE_URL is configured", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: "BSA-test-key",
      TAVILY_API_KEY: "tvly-test-key",
      OLLAMA_API_KEY: "ollama-test-key",
      SEARXNG_BASE_URL: "http://localhost:8086",
      JINA_BASE_URL: "http://127.0.0.1:3000",
      JINA_API_KEY: "hosted-jina-key",
    },
    async () => {
      const { captured, restore } = mockFetch((url, init) => {
        if (
          url.startsWith("https://r.jina.ai/") ||
          url === "https://ollama.com/api/web_fetch" ||
          url.includes("api.tavily.com") ||
          url.includes("api.search.brave.com")
        ) {
          assert.fail(`hosted provider should not be fetched in SearXNG local-first auto mode: ${url}`);
        }

        if (url.startsWith("http://localhost:8086/search")) {
          return new Response(JSON.stringify({
            query: "typescript handbook self-hosted Jina",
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

        if (url === "http://127.0.0.1:3000/https://example.com/handbook") {
          const headers = init?.headers as Record<string, string>;
          assert.equal(headers.Authorization, undefined);
          return new Response(
            "Title: TypeScript Handbook\nURL Source: https://example.com/handbook\n\nSelf-hosted Jina content for the TypeScript handbook with enough extracted text to pass budgeting.",
            { status: 200, headers: { "Content-Type": "text/plain" } },
          );
        }

        if (url === "http://127.0.0.1:3000/https://example.com/getting-started") {
          const headers = init?.headers as Record<string, string>;
          assert.equal(headers.Authorization, undefined);
          return new Response(
            "Title: Getting Started\nURL Source: https://example.com/getting-started\n\nSelf-hosted Jina content for getting started guidance with enough extracted text to pass budgeting.",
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
          "call-searxng-self-hosted-jina",
          {
            query: "typescript handbook self-hosted Jina",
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
        assert.equal(result.details.providerPreference, "auto");
        assert.equal(result.details.sourceCount, 2);

        const fetchedUrls = captured.map((entry) => entry.url);
        assert.ok(fetchedUrls.some((url) => url.startsWith("http://localhost:8086/search")));
        assert.deepEqual(
          fetchedUrls.filter((url) => url.startsWith("http://127.0.0.1:3000/")),
          [
            "http://127.0.0.1:3000/https://example.com/handbook",
            "http://127.0.0.1:3000/https://example.com/getting-started",
          ],
        );
        assert.equal(fetchedUrls.some((url) => url.startsWith("https://r.jina.ai/")), false);
        assert.equal(fetchedUrls.some((url) => url === "https://ollama.com/api/web_fetch"), false);
      } finally {
        restore();
      }
    },
  );
});

test("search_and_read uses direct extraction for SearXNG pages without JINA_BASE_URL even when hosted keys exist", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: "BSA-test-key",
      TAVILY_API_KEY: "tvly-test-key",
      OLLAMA_API_KEY: "ollama-test-key",
      SEARXNG_BASE_URL: "http://localhost:8086",
      JINA_BASE_URL: undefined,
      JINA_API_KEY: "hosted-jina-key",
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (
          url.startsWith("https://r.jina.ai/") ||
          url === "https://ollama.com/api/web_fetch" ||
          url.includes("api.tavily.com") ||
          url.includes("api.search.brave.com")
        ) {
          assert.fail(`hosted provider should not be fetched in SearXNG direct auto mode: ${url}`);
        }

        if (url.startsWith("http://localhost:8086/search")) {
          return new Response(JSON.stringify({
            query: "typescript handbook direct",
            results: [
              {
                url: "https://example.com/direct-handbook",
                title: "Direct Handbook",
                content: "Direct handbook summary.",
                score: 0.97,
              },
            ],
          }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (url === "https://example.com/direct-handbook") {
          return new Response(
            "<html><head><title>Direct Handbook</title></head><body><main><p>Direct extraction handles SearXNG page results when no self-hosted Jina base URL is configured, even if hosted keys are present.</p></main></body></html>",
            { status: 200, headers: { "Content-Type": "text/html" } },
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
          "call-searxng-direct-page-extraction",
          {
            query: "typescript handbook direct",
            maxTokens: 2048,
            maxUrls: 1,
            threshold: "strict",
            count: 10,
          },
          new AbortController().signal,
          () => {},
          { ui: { notify() {} } },
        );

        assert.equal(result.isError, undefined);
        assert.equal(result.details.provider, "searxng");
        assert.equal(result.details.sourceCount, 1);
        assert.deepEqual(
          captured.map((entry) => entry.url).filter((url) => !url.startsWith("http://localhost:8086/search")),
          ["https://example.com/direct-handbook"],
        );
      } finally {
        restore();
      }
    },
  );
});

test("search_and_read skips private and internal SearXNG result URLs before extraction", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: undefined,
      TAVILY_API_KEY: undefined,
      OLLAMA_API_KEY: undefined,
      SEARXNG_BASE_URL: "http://localhost:8086",
    },
    async () => withJinaEnv(undefined, async () => {
      const { captured, restore } = mockFetch((url) => {
        if (
          url.includes("r.jina.ai/http://localhost") ||
          url.includes("r.jina.ai/http://10.0.0.5") ||
          url.includes("r.jina.ai/http://192.168.1.10") ||
          url.includes("r.jina.ai/http://169.254.169.254") ||
          url.startsWith("http://localhost/admin") ||
          url.startsWith("http://10.0.0.5/admin") ||
          url.startsWith("http://192.168.1.10/status") ||
          url.startsWith("http://169.254.169.254/latest/meta-data/")
        ) {
          assert.fail(`blocked SearXNG result URL should not be extracted: ${url}`);
        }

        if (url.startsWith("http://localhost:8086/search")) {
          return new Response(JSON.stringify({
            query: "blocked searxng result urls",
            results: [
              {
                url: "http://localhost/admin",
                title: "Localhost Admin",
                content: "Blocked localhost result.",
                score: 0.99,
              },
              {
                url: "http://10.0.0.5/admin",
                title: "Private Admin",
                content: "Blocked RFC1918 result.",
                score: 0.98,
              },
              {
                url: "http://192.168.1.10/status",
                title: "Private Status",
                content: "Blocked LAN result.",
                score: 0.97,
              },
              {
                url: "http://169.254.169.254/latest/meta-data/",
                title: "Metadata",
                content: "Blocked metadata result.",
                score: 0.96,
              },
              {
                url: "https://example.com/public-safe-page",
                title: "Public Safe Page",
                content: "Public safe summary.",
                score: 0.95,
              },
            ],
          }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (url === "https://example.com/public-safe-page") {
          return new Response(
            "<html><head><title>Public Safe Page</title></head><body><main><p>Public Safe Page content is available from a public example domain and contains enough safe readable text to satisfy extraction thresholds.</p></main></body></html>",
            { status: 200, headers: { "Content-Type": "text/html" } },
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
          "call-searxng-blocked-result-urls",
          {
            query: "blocked searxng result urls",
            maxTokens: 2048,
            maxUrls: 5,
            threshold: "strict",
            count: 10,
          },
          new AbortController().signal,
          () => {},
          { ui: { notify() {} } },
        );

        assert.equal(result.isError, undefined);
        assert.equal(result.details.provider, "searxng");
        assert.equal(result.details.providerPreference, "auto");
        assert.equal(result.details.sourceCount, 1);

        const text = result.content[0]?.type === "text" ? result.content[0].text : "";
        assert.match(text, /Public Safe Page/);
        assert.doesNotMatch(text, /localhost/);
        assert.doesNotMatch(text, /10\.0\.0\.5/);
        assert.doesNotMatch(text, /192\.168\.1\.10/);
        assert.doesNotMatch(text, /169\.254\.169\.254/);

        const fetchedUrls = captured.map((entry) => entry.url);
        assert.ok(fetchedUrls.some((url) => url.startsWith("http://localhost:8086/search")));
        assert.deepEqual(
          fetchedUrls.filter((url) => url.startsWith("https://example.com/")),
          ["https://example.com/public-safe-page"],
        );
      } finally {
        restore();
      }
    }),
  );
});

test("search_and_read skips private SearXNG result URLs before self-hosted or hosted page providers", async () => {
  await withSearchEnv(
    {
      BRAVE_API_KEY: "BSA-test-key",
      TAVILY_API_KEY: "tvly-test-key",
      OLLAMA_API_KEY: "ollama-test-key",
      SEARXNG_BASE_URL: "http://localhost:8086",
      JINA_BASE_URL: "http://127.0.0.1:3000",
      JINA_API_KEY: "hosted-jina-key",
    },
    async () => {
      const { captured, restore } = mockFetch((url) => {
        if (
          url.includes("127.0.0.1:3000/http://localhost") ||
          url.includes("127.0.0.1:3000/http://10.0.0.5") ||
          url.includes("127.0.0.1:3000/http://169.254.169.254") ||
          url.startsWith("http://localhost/admin") ||
          url.startsWith("http://10.0.0.5/admin") ||
          url.startsWith("http://169.254.169.254/latest/meta-data") ||
          url.startsWith("https://r.jina.ai/") ||
          url === "https://ollama.com/api/web_fetch"
        ) {
          assert.fail(`blocked SearXNG result URL should not reach any page extraction provider: ${url}`);
        }

        if (url.startsWith("http://localhost:8086/search")) {
          return new Response(JSON.stringify({
            query: "blocked private self-hosted pages",
            results: [
              {
                url: "http://localhost/admin",
                title: "Localhost Admin",
                content: "Blocked localhost result.",
                score: 0.99,
              },
              {
                url: "http://10.0.0.5/admin",
                title: "Private Admin",
                content: "Blocked RFC1918 result.",
                score: 0.98,
              },
              {
                url: "http://169.254.169.254/latest/meta-data",
                title: "Metadata",
                content: "Blocked metadata result.",
                score: 0.97,
              },
              {
                url: "https://example.com/public-safe-page-self-hosted",
                title: "Public Safe Page",
                content: "Public safe summary.",
                score: 0.96,
              },
            ],
          }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (url === "http://127.0.0.1:3000/https://example.com/public-safe-page-self-hosted") {
          return new Response(
            "Title: Public Safe Page\nURL Source: https://example.com/public-safe-page-self-hosted\n\nPublic safe self-hosted Jina content is extracted after private SearXNG results are skipped.",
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
          "call-searxng-blocked-self-hosted-result-urls",
          {
            query: "blocked private self-hosted pages",
            maxTokens: 2048,
            maxUrls: 4,
            threshold: "strict",
            count: 10,
          },
          new AbortController().signal,
          () => {},
          { ui: { notify() {} } },
        );

        assert.equal(result.isError, undefined);
        assert.equal(result.details.provider, "searxng");
        assert.equal(result.details.sourceCount, 1);

        const fetchedUrls = captured.map((entry) => entry.url);
        assert.deepEqual(
          fetchedUrls.filter((url) => url.startsWith("http://127.0.0.1:3000/")),
          ["http://127.0.0.1:3000/https://example.com/public-safe-page-self-hosted"],
        );
      } finally {
        restore();
      }
    },
  );
});

test("search_and_read explicit SearXNG without SEARXNG_BASE_URL returns setup guidance and no hosted fallback", async () => {
  await withSearchEnv(
    {
      TAVILY_API_KEY: "tvly-test-key",
      BRAVE_API_KEY: "BSA-test-key",
      OLLAMA_API_KEY: "ollama-test-key",
      SEARXNG_BASE_URL: undefined,
    },
    async () => withSearchProviderPreference("searxng", async () => {
      const { captured, restore } = mockFetch((url) => {
        assert.fail(`fetch should not be called for explicit SearXNG without SEARXNG_BASE_URL: ${url}`);
      });

      try {
        const pi = createMockPI();
        registerLLMContextTool(pi as any);
        const tool = pi.getRegisteredTool();
        assert.ok(tool, "search_and_read tool should be registered");

        const result = await tool.execute(
          "call-explicit-searxng-missing-base",
          { query: "explicit searxng setup guidance" },
          new AbortController().signal,
          () => {},
          { ui: { notify() {} } },
        );

        assert.equal(result.isError, true);
        assert.equal(result.details.providerPreference, "searxng");
        const text = result.content[0]?.type === "text" ? result.content[0].text : "";
        assert.match(
          text,
          /SearXNG is selected but SEARXNG_BASE_URL is not set\. Set SEARXNG_BASE_URL to your local\/self-hosted SearXNG base URL; hosted providers are not used for an explicit SearXNG selection\./,
        );
        assert.deepEqual(captured, []);
      } finally {
        restore();
      }
    }),
  );
});

test("search_and_read auto uses SearXNG before hosted providers when SEARXNG_BASE_URL is configured", async () => {
  await withSearchEnv(
    {
      TAVILY_API_KEY: "tvly-test-key",
      BRAVE_API_KEY: "BSA-test-key",
      OLLAMA_API_KEY: "ollama-test-key",
      SEARXNG_BASE_URL: "http://localhost:8086",
    },
    async () => withJinaEnv(undefined, async () => {
      const { captured, restore } = mockFetch((url) => {
        if (url.includes("api.tavily.com") || url.includes("api.search.brave.com") || url.includes("ollama.com")) {
          assert.fail(`hosted provider should not be fetched in auto mode with SearXNG configured: ${url}`);
        }

        if (url.startsWith("http://localhost:8086/search")) {
          return new Response(JSON.stringify({
            query: "local-first search",
            results: [
              {
                url: "https://example.com/local-first",
                title: "Local First",
                content: "Local-first summary.",
                score: 0.99,
              },
              {
                url: "https://example.com/self-hosted",
                title: "Self Hosted",
                content: "Self-hosted summary.",
                score: 0.94,
              },
              {
                url: "https://example.com/extra-hosted",
                title: "Extra Hosted",
                content: "Extra hosted summary.",
                score: 0.9,
              },
            ],
          }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        if (url === "https://example.com/local-first") {
          return new Response(
            "<html><head><title>Local First</title></head><body><main><p>Local-first search keeps query processing on the configured self-hosted SearXNG service before any hosted provider path is considered.</p></main></body></html>",
            { status: 200, headers: { "Content-Type": "text/html" } },
          );
        }

        if (url === "https://example.com/self-hosted") {
          return new Response(
            "<html><head><title>Self Hosted</title></head><body><main><p>Self-hosted search-and-read combines ranked SearXNG results with page extraction while preserving source and snippet metadata for formatted output.</p></main></body></html>",
            { status: 200, headers: { "Content-Type": "text/html" } },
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
          "call-auto-searxng-before-hosted",
          {
            query: "local-first search",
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
        assert.equal(result.details.providerPreference, "auto");
        assert.equal(result.details.sourceCount, 2);
        assert.equal(result.details.snippetCount, 2);
        assert.ok(result.details.estimatedTokens > 0);

        const fetchedUrls = captured.map((entry) => entry.url);
        assert.ok(fetchedUrls.some((url) => url.startsWith("http://localhost:8086/search")));
        assert.deepEqual(
          fetchedUrls.filter((url) => url.startsWith("https://example.com/")),
          [
            "https://example.com/local-first",
            "https://example.com/self-hosted",
          ],
        );
        assert.equal(fetchedUrls.some((url) => url.includes("api.tavily.com")), false);
        assert.equal(fetchedUrls.some((url) => url.includes("api.search.brave.com")), false);
        assert.equal(fetchedUrls.some((url) => url.includes("ollama.com")), false);
      } finally {
        restore();
      }
    }),
  );
});
